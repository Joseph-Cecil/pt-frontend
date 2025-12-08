import { useState, useEffect, useCallback, useRef } from 'react';

// ============================================
// Types & Interfaces
// ============================================

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

type Platform = 'ios' | 'android' | 'desktop' | 'unknown';

type PromptTiming = 'immediate' | 'engagement' | 'manual';

interface PWAInstallOptions {
  /** Minimum number of page views before showing prompt */
  minPageViews?: number;
  /** Minimum time spent on site (in seconds) before showing prompt */
  minTimeOnSite?: number;
  /** Days to wait before showing prompt again after dismissal */
  daysBeforeRetry?: number;
  /** When to show the install prompt */
  promptTiming?: PromptTiming;
  /** Enable analytics tracking */
  enableAnalytics?: boolean;
  /** Enable console logging */
  enableLogging?: boolean;
  /** Custom conditions to check before showing prompt */
  customConditions?: () => boolean;
}

interface PWAInstallState {
  isInstallable: boolean;
  isInstalled: boolean;
  isStandalone: boolean;
  isFirstVisit: boolean;
  shouldShowPrompt: boolean;
  userAgent: string;
  platform: Platform;
  deferredPrompt: BeforeInstallPromptEvent | null;
  pageViews: number;
  timeOnSite: number; // in seconds
  engagementScore: number;
}

interface InstallInstructions {
  platform: string;
  icon: string;
  steps: string[];
  buttonText: string;
  canShowNativePrompt: boolean;
}

interface PWAMetrics {
  promptShownCount: number;
  installAttempts: number;
  installSuccesses: number;
  installDismissals: number;
  lastPromptTime: number | null;
  installTime: number | null;
}

// ============================================
// Storage Keys
// ============================================
const STORAGE_KEYS = {
  HAS_VISITED: 'pwa_has_visited',
  INSTALL_DECLINED: 'pwa_install_declined',
  PERMANENTLY_DISMISSED: 'pwa_permanently_dismissed',  // Never show again
  INSTALLED: 'pwa_installed',
  LAST_PROMPT_TIME: 'pwa_last_prompt_time',
  PAGE_VIEWS: 'pwa_page_views',
  TOTAL_TIME_ON_SITE: 'pwa_total_time',
  FIRST_VISIT_TIME: 'pwa_first_visit',
  METRICS: 'pwa_metrics',
} as const;

// ============================================
// Main Hook
// ============================================

export const usePWAInstall = (options: PWAInstallOptions = {}) => {
  const {
    minPageViews = 3,
    minTimeOnSite = 60, // 1 minute
    daysBeforeRetry = 7,
    promptTiming = 'engagement',
    enableAnalytics = true,
    enableLogging = false,
    customConditions,
  } = options;

  // State
  const [state, setState] = useState<PWAInstallState>({
    isInstallable: false,
    isInstalled: false,
    isStandalone: false,
    isFirstVisit: false,
    shouldShowPrompt: false,
    userAgent: '',
    platform: 'unknown',
    deferredPrompt: null,
    pageViews: 0,
    timeOnSite: 0,
    engagementScore: 0,
  });

  const [metrics, setMetrics] = useState<PWAMetrics>({
    promptShownCount: 0,
    installAttempts: 0,
    installSuccesses: 0,
    installDismissals: 0,
    lastPromptTime: null,
    installTime: null,
  });

  // Refs
  const sessionStartTime = useRef<number>(Date.now());
  const timeOnSiteInterval = useRef<NodeJS.Timeout | null>(null);

  // ============================================
  // Logging Utility
  // ============================================

  const log = useCallback((message: string, data?: any) => {
    if (enableLogging) {
      console.log(`[PWA Install] ${message}`, data || '');
    }
  }, [enableLogging]);

  // ============================================
  // Analytics
  // ============================================

  const trackEvent = useCallback((eventName: string, eventData?: Record<string, any>) => {
    if (!enableAnalytics) return;

    log(`Analytics: ${eventName}`, eventData);

    // Google Analytics
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', eventName, {
        event_category: 'PWA Install',
        ...eventData,
      });
    }

    // Custom analytics endpoint
    if (typeof window !== 'undefined') {
      fetch('/api/analytics/pwa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: eventName,
          timestamp: Date.now(),
          url: window.location.href,
          platform: state.platform,
          ...eventData,
        }),
      }).catch(() => {
        // Silent fail
      });
    }
  }, [enableAnalytics, log, state.platform]);

  // ============================================
  // Platform Detection
  // ============================================

  const detectPlatform = useCallback((userAgent: string): Platform => {
    if (/iPhone|iPad|iPod/.test(userAgent)) {
      return 'ios';
    } else if (/Android/.test(userAgent)) {
      return 'android';
    } else if (/(Windows|Macintosh|Linux)/.test(userAgent)) {
      return 'desktop';
    }
    return 'unknown';
  }, []);

  // ============================================
  // Installation Detection
  // ============================================

  const checkIfInstalled = useCallback(() => {
    // Check if running in standalone mode
    if (typeof window === 'undefined') return false;

    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;

    // Also check localStorage
    const markedAsInstalled = localStorage.getItem(STORAGE_KEYS.INSTALLED) === 'true';

    return isStandalone || markedAsInstalled;
  }, []);

  // ============================================
  // Engagement Scoring
  // ============================================

  const calculateEngagementScore = useCallback((pageViews: number, timeOnSite: number): number => {
    // Score from 0-100 based on page views and time on site
    const pageViewScore = Math.min((pageViews / minPageViews) * 50, 50);
    const timeScore = Math.min((timeOnSite / minTimeOnSite) * 50, 50);
    return Math.round(pageViewScore + timeScore);
  }, [minPageViews, minTimeOnSite]);

  // ============================================
  // First Visit Detection
  // ============================================

  const checkFirstVisit = useCallback(() => {
    const hasVisited = localStorage.getItem(STORAGE_KEYS.HAS_VISITED);
    return !hasVisited;
  }, []);

  // ============================================
  // Load Metrics from Storage
  // ============================================

  const loadMetrics = useCallback((): PWAMetrics => {
    const stored = localStorage.getItem(STORAGE_KEYS.METRICS);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        // Invalid JSON, return defaults
      }
    }
    return {
      promptShownCount: 0,
      installAttempts: 0,
      installSuccesses: 0,
      installDismissals: 0,
      lastPromptTime: null,
      installTime: null,
    };
  }, []);

  // ============================================
  // Save Metrics to Storage
  // ============================================

  const saveMetrics = useCallback((newMetrics: PWAMetrics) => {
    localStorage.setItem(STORAGE_KEYS.METRICS, JSON.stringify(newMetrics));
    setMetrics(newMetrics);
  }, []);

  // ============================================
  // Check if Should Show Prompt
  // ============================================

  const checkShouldShowPrompt = useCallback((
    pageViews: number,
    timeOnSite: number,
    currentMetrics: PWAMetrics
  ): boolean => {
    // Don't show if already installed
    if (checkIfInstalled()) {
      log('Prompt check: Already installed');
      return false;
    }

    // Don't show if user permanently dismissed (clicked X button)
    const isPermanentlyDismissed = localStorage.getItem(STORAGE_KEYS.PERMANENTLY_DISMISSED) === 'true';
    if (isPermanentlyDismissed) {
      log('Prompt check: User permanently dismissed');
      return false;
    }

    // Don't show if user has declined (temporary)
    const hasDeclined = localStorage.getItem(STORAGE_KEYS.INSTALL_DECLINED) === 'true';
    if (hasDeclined) {
      log('Prompt check: User previously declined');
      return false;
    }

    // Check if enough time has passed since last prompt
    if (currentMetrics.lastPromptTime) {
      const daysSinceLastPrompt =
        (Date.now() - currentMetrics.lastPromptTime) / (1000 * 60 * 60 * 24);

      if (daysSinceLastPrompt < daysBeforeRetry) {
        log(`Prompt check: Too soon (${daysSinceLastPrompt.toFixed(1)} days since last prompt)`);
        return false;
      }
    }

    // Check custom conditions
    if (customConditions && !customConditions()) {
      log('Prompt check: Custom conditions not met');
      return false;
    }

    // Timing-based checks
    switch (promptTiming) {
      case 'immediate':
        log('Prompt check: Immediate mode - showing');
        return true;

      case 'engagement':
        const hasEngagement = pageViews >= minPageViews && timeOnSite >= minTimeOnSite;
        log(`Prompt check: Engagement mode - ${hasEngagement ? 'showing' : 'not ready'}`, {
          pageViews,
          minPageViews,
          timeOnSite,
          minTimeOnSite,
        });
        return hasEngagement;

      case 'manual':
        log('Prompt check: Manual mode - not auto-showing');
        return false;

      default:
        return false;
    }
  }, [
    checkIfInstalled,
    daysBeforeRetry,
    minPageViews,
    minTimeOnSite,
    promptTiming,
    customConditions,
    log,
  ]);

  // ============================================
  // Initialize State
  // ============================================

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const userAgent = navigator.userAgent;
    const platform = detectPlatform(userAgent);
    const isInstalled = checkIfInstalled();
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    const isFirstVisit = checkFirstVisit();

    // Load page views
    const storedPageViews = parseInt(localStorage.getItem(STORAGE_KEYS.PAGE_VIEWS) || '0', 10);
    const pageViews = storedPageViews + 1;
    localStorage.setItem(STORAGE_KEYS.PAGE_VIEWS, pageViews.toString());

    // Load total time on site
    const storedTime = parseInt(localStorage.getItem(STORAGE_KEYS.TOTAL_TIME_ON_SITE) || '0', 10);

    // Load metrics
    const currentMetrics = loadMetrics();

    // Calculate if we should show prompt
    const shouldShowPrompt = checkShouldShowPrompt(pageViews, storedTime, currentMetrics);

    // Calculate engagement score
    const engagementScore = calculateEngagementScore(pageViews, storedTime);

    setState(prev => ({
      ...prev,
      userAgent,
      platform,
      isInstalled,
      isStandalone,
      isFirstVisit,
      pageViews,
      timeOnSite: storedTime,
      engagementScore,
      shouldShowPrompt,
    }));

    // Mark as visited
    if (isFirstVisit) {
      localStorage.setItem(STORAGE_KEYS.HAS_VISITED, 'true');
      localStorage.setItem(STORAGE_KEYS.FIRST_VISIT_TIME, Date.now().toString());
      trackEvent('first_visit', { platform });
    }

    // Track page view
    trackEvent('page_view', {
      pageViews,
      timeOnSite: storedTime,
      engagementScore,
      platform,
    });

    log('PWA Install initialized', {
      platform,
      isInstalled,
      isStandalone,
      pageViews,
      timeOnSite: storedTime,
      engagementScore,
      shouldShowPrompt,
    });
  }, [
    detectPlatform,
    checkIfInstalled,
    checkFirstVisit,
    checkShouldShowPrompt,
    calculateEngagementScore,
    trackEvent,
    log,
    loadMetrics,
  ]);

  // ============================================
  // Track Time on Site
  // ============================================

  useEffect(() => {
    if (typeof window === 'undefined' || state.isInstalled) return;

    // Update time on site every 5 seconds
    timeOnSiteInterval.current = setInterval(() => {
      const sessionTime = Math.floor((Date.now() - sessionStartTime.current) / 1000);
      const storedTime = parseInt(localStorage.getItem(STORAGE_KEYS.TOTAL_TIME_ON_SITE) || '0', 10);
      const totalTime = storedTime + sessionTime;

      // Update storage
      localStorage.setItem(STORAGE_KEYS.TOTAL_TIME_ON_SITE, totalTime.toString());

      // Update state
      setState(prev => {
        const newEngagementScore = calculateEngagementScore(prev.pageViews, totalTime);
        const newShouldShowPrompt = checkShouldShowPrompt(
          prev.pageViews,
          totalTime,
          metrics
        );

        return {
          ...prev,
          timeOnSite: totalTime,
          engagementScore: newEngagementScore,
          shouldShowPrompt: prev.deferredPrompt ? newShouldShowPrompt : prev.shouldShowPrompt,
        };
      });

      // Reset session timer
      sessionStartTime.current = Date.now();
    }, 5000); // Update every 5 seconds

    return () => {
      if (timeOnSiteInterval.current) {
        clearInterval(timeOnSiteInterval.current);
      }
    };
  }, [state.isInstalled, calculateEngagementScore, checkShouldShowPrompt, metrics]);

  // ============================================
  // Listen for beforeinstallprompt
  // ============================================

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      log('beforeinstallprompt event fired');

      const prompt = e as BeforeInstallPromptEvent;

      setState(prev => ({
        ...prev,
        deferredPrompt: prompt,
        isInstallable: true,
      }));

      trackEvent('install_prompt_available', {
        platform: state.platform,
        pageViews: state.pageViews,
        timeOnSite: state.timeOnSite,
      });
    };

    const handleAppInstalled = () => {
      log('App installed (appinstalled event)');

      localStorage.setItem(STORAGE_KEYS.INSTALLED, 'true');

      setState(prev => ({
        ...prev,
        isInstalled: true,
        isInstallable: false,
        shouldShowPrompt: false,
        deferredPrompt: null,
      }));

      const newMetrics = {
        ...metrics,
        installSuccesses: metrics.installSuccesses + 1,
        installTime: Date.now(),
      };
      saveMetrics(newMetrics);

      trackEvent('app_installed', {
        platform: state.platform,
        pageViews: state.pageViews,
        timeOnSite: state.timeOnSite,
      });
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [state.platform, state.pageViews, state.timeOnSite, metrics, saveMetrics, trackEvent, log]);

  // ============================================
  // Install Function
  // ============================================

  const install = useCallback(async (): Promise<boolean> => {
    if (!state.deferredPrompt) {
      log('Install failed: No deferred prompt available');
      trackEvent('install_failed', { reason: 'no_prompt' });
      return false;
    }

    try {
      log('Showing install prompt');

      // Update metrics
      const newMetrics = {
        ...metrics,
        promptShownCount: metrics.promptShownCount + 1,
        lastPromptTime: Date.now(),
        installAttempts: metrics.installAttempts + 1,
      };
      saveMetrics(newMetrics);

      trackEvent('install_prompt_shown', {
        platform: state.platform,
        pageViews: state.pageViews,
        timeOnSite: state.timeOnSite,
        engagementScore: state.engagementScore,
      });

      await state.deferredPrompt.prompt();
      const { outcome } = await state.deferredPrompt.userChoice;

      log(`User choice: ${outcome}`);

      if (outcome === 'accepted') {
        localStorage.setItem(STORAGE_KEYS.INSTALLED, 'true');

        setState(prev => ({
          ...prev,
          isInstalled: true,
          isInstallable: false,
          shouldShowPrompt: false,
          deferredPrompt: null,
        }));

        const successMetrics = {
          ...newMetrics,
          installSuccesses: newMetrics.installSuccesses + 1,
          installTime: Date.now(),
        };
        saveMetrics(successMetrics);

        trackEvent('install_accepted', {
          platform: state.platform,
          pageViews: state.pageViews,
          timeOnSite: state.timeOnSite,
        });

        return true;
      } else {
        localStorage.setItem(STORAGE_KEYS.INSTALL_DECLINED, 'true');

        const dismissMetrics = {
          ...newMetrics,
          installDismissals: newMetrics.installDismissals + 1,
        };
        saveMetrics(dismissMetrics);

        setState(prev => ({
          ...prev,
          isInstallable: false,
          shouldShowPrompt: false,
          deferredPrompt: null,
        }));

        trackEvent('install_dismissed', {
          platform: state.platform,
          pageViews: state.pageViews,
          timeOnSite: state.timeOnSite,
        });

        return false;
      }
    } catch (error) {
      log('Install error:', error);
      trackEvent('install_error', { error: String(error) });
      return false;
    }
  }, [state, metrics, saveMetrics, trackEvent, log]);

  // ============================================
  // Dismiss Prompt
  // ============================================

  // Permanently dismiss (never show again automatically)
  const dismissPrompt = useCallback(() => {
    log('Prompt permanently dismissed by user');

    localStorage.setItem(STORAGE_KEYS.PERMANENTLY_DISMISSED, 'true');
    localStorage.setItem(STORAGE_KEYS.INSTALL_DECLINED, 'true');

    const newMetrics = {
      ...metrics,
      lastPromptTime: Date.now(),
      installDismissals: metrics.installDismissals + 1,
    };
    saveMetrics(newMetrics);

    setState(prev => ({
      ...prev,
      shouldShowPrompt: false,
      isInstallable: false,
    }));

    trackEvent('prompt_permanently_dismissed', {
      platform: state.platform,
      pageViews: state.pageViews,
      timeOnSite: state.timeOnSite,
    });
  }, [state, metrics, saveMetrics, trackEvent, log]);

  // Temporarily dismiss (just for this session)
  const dismissTemporarily = useCallback(() => {
    log('Prompt temporarily dismissed');

    setState(prev => ({
      ...prev,
      shouldShowPrompt: false,
    }));

    trackEvent('prompt_dismissed_temporarily', {
      platform: state.platform,
      pageViews: state.pageViews,
      timeOnSite: state.timeOnSite,
    });
  }, [state, trackEvent, log]);

  // ============================================
  // Reset Prompt Status
  // ============================================

  const resetPromptStatus = useCallback(() => {
    log('Resetting prompt status');

    localStorage.removeItem(STORAGE_KEYS.INSTALL_DECLINED);
    localStorage.removeItem(STORAGE_KEYS.PERMANENTLY_DISMISSED);
    localStorage.removeItem(STORAGE_KEYS.LAST_PROMPT_TIME);

    const currentMetrics = loadMetrics();
    const shouldShow = checkShouldShowPrompt(
      state.pageViews,
      state.timeOnSite,
      currentMetrics
    );

    setState(prev => ({
      ...prev,
      shouldShowPrompt: shouldShow,
    }));

    trackEvent('prompt_status_reset');
  }, [state.pageViews, state.timeOnSite, loadMetrics, checkShouldShowPrompt, trackEvent, log]);

  // ============================================
  // Platform-Specific Instructions
  // ============================================

  const getInstallInstructions = useCallback((): InstallInstructions => {
    const canShowNativePrompt = !!state.deferredPrompt && state.platform !== 'ios';

    switch (state.platform) {
      case 'ios':
        return {
          platform: 'iOS',
          icon: '🍎',
          steps: [
            'Tap the Share button',
            'Scroll down and tap "Add to Home Screen"',
            'Tap "Add" to confirm',
          ],
          buttonText: 'Add to Home Screen',
          canShowNativePrompt: false,
        };

      case 'android':
        return {
          platform: 'Android',
          icon: '🤖',
          steps: canShowNativePrompt
            ? ['Tap the "Install" button below']
            : [
              'Tap the menu button (⋮) in your browser',
              'Select "Install app" or "Add to Home screen"',
              'Tap "Install" to confirm',
            ],
          buttonText: 'Install App',
          canShowNativePrompt,
        };

      case 'desktop':
        return {
          platform: 'Desktop',
          icon: '💻',
          steps: canShowNativePrompt
            ? ['Click the "Install" button below']
            : [
              'Look for the install icon (⊕) in your browser\'s address bar',
              'Click the install icon',
              'Click "Install" in the popup',
            ],
          buttonText: 'Install App',
          canShowNativePrompt,
        };

      default:
        return {
          platform: 'Browser',
          icon: '🌐',
          steps: ['Installation not available on this platform'],
          buttonText: 'Not Available',
          canShowNativePrompt: false,
        };
    }
  }, [state.platform, state.deferredPrompt]);

  // ============================================
  // Manual Trigger (for manual mode)
  // ============================================

  const showPrompt = useCallback(() => {
    if (promptTiming === 'manual') {
      setState(prev => ({
        ...prev,
        shouldShowPrompt: true,
      }));
      trackEvent('prompt_manually_triggered');
    }
  }, [promptTiming, trackEvent]);

  // ============================================
  // Return Public API
  // ============================================

  return {
    // State
    ...state,
    metrics,

    // Actions
    install,
    dismissPrompt,
    dismissTemporarily,
    resetPromptStatus,
    showPrompt,
    getInstallInstructions,

    // Utilities
    trackEvent,
    log,
  };
};