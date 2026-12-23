import { useState, useEffect, useCallback } from 'react';
import { isPwaStandalone } from '@/lib/pwaDisplay';
import {
  consumeDeferredInstallPrompt,
  getDeferredInstallPrompt,
  subscribeInstallPrompt,
  wasInstalledThisSession,
} from '@/lib/installPrompt';

// ============================================
// Types & Interfaces
// ============================================

type Platform = 'ios' | 'android' | 'desktop' | 'unknown';

type PromptTiming = 'immediate' | 'engagement' | 'manual';

interface PWAInstallOptions {
  /** Minimum number of app loads before showing the prompt */
  minPageViews?: number;
  /** Minimum time spent in the app (in seconds) before showing the prompt */
  minTimeOnSite?: number;
  /** Days to wait before asking again after "Not now" or a declined native prompt */
  daysBeforeRetry?: number;
  /** When to show the install prompt */
  promptTiming?: PromptTiming;
  /** Send install events to gtag when it's on the page */
  enableAnalytics?: boolean;
  /** Enable console logging */
  enableLogging?: boolean;
  /** Custom conditions to check before showing the prompt */
  customConditions?: () => boolean;
}

interface InstallInstructions {
  platform: string;
  steps: string[];
  buttonText: string;
  canShowNativePrompt: boolean;
}

// ============================================
// Storage
// ============================================
const STORAGE_KEYS = {
  INSTALL_DECLINED: 'pwa_install_declined', // legacy: migrated to SNOOZED_UNTIL
  PERMANENTLY_DISMISSED: 'pwa_permanently_dismissed', // "Don't show this again"
  SNOOZED_UNTIL: 'pwa_snoozed_until',
  INSTALLED: 'pwa_installed',
  PAGE_VIEWS: 'pwa_page_views',
  TOTAL_TIME_ON_SITE: 'pwa_total_time',
} as const;

const DAY_MS = 24 * 60 * 60 * 1000;
// Engagement time is banked in coarse steps while the app is on screen.
const TICK_MS = 15_000;

const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // private mode / quota: the prompt just behaves as a first visit
  }
};

const readInt = (key: string) => parseInt(read(key) || '0', 10) || 0;

// Count each app load once, even when StrictMode mounts the provider twice.
let countedThisLoad = false;

// ============================================
// Platform Detection
// ============================================

const detectPlatform = (): Platform => {
  if (typeof navigator === 'undefined') return 'unknown';
  const ua = navigator.userAgent;
  // iPadOS 13+ reports itself as a Mac; touch support gives it away.
  const isIPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(ua) || isIPadOS) return 'ios';
  if (/Android/.test(ua)) return 'android';
  if (/Windows|Macintosh|Linux|CrOS/.test(ua)) return 'desktop';
  return 'unknown';
};

/** Only Safari can add a web app to the iOS home screen with our guide's steps. */
const detectIosSafari = (platform: Platform) => {
  if (platform !== 'ios') return false;
  const ua = navigator.userAgent;
  return /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA|FBAN|FBAV|Instagram|Line\//.test(ua);
};

const isInstalledNow = () =>
  isPwaStandalone() || wasInstalledThisSession() || read(STORAGE_KEYS.INSTALLED) === 'true';

// ============================================
// Main Hook
// ============================================

export const usePWAInstall = (options: PWAInstallOptions = {}) => {
  const {
    minPageViews = 3,
    minTimeOnSite = 60,
    daysBeforeRetry = 7,
    promptTiming = 'engagement',
    enableAnalytics = true,
    enableLogging = false,
    customConditions,
  } = options;

  const [platform] = useState<Platform>(detectPlatform);
  const [isIosSafari] = useState(() => detectIosSafari(platform));
  const [isStandalone] = useState(isPwaStandalone);
  const [isInstalled, setIsInstalled] = useState(isInstalledNow);
  const [canPrompt, setCanPrompt] = useState(() => !!getDeferredInstallPrompt());
  const [pageViews, setPageViews] = useState(() => readInt(STORAGE_KEYS.PAGE_VIEWS));
  const [timeOnSite, setTimeOnSite] = useState(() => readInt(STORAGE_KEYS.TOTAL_TIME_ON_SITE));
  const [dismissed, setDismissed] = useState(() => read(STORAGE_KEYS.PERMANENTLY_DISMISSED) === 'true');
  const [snoozedUntil, setSnoozedUntil] = useState(() => readInt(STORAGE_KEYS.SNOOZED_UNTIL));
  const [manuallyShown, setManuallyShown] = useState(false);

  const log = useCallback((message: string, data?: unknown) => {
    if (enableLogging) console.log(`[PWA Install] ${message}`, data ?? '');
  }, [enableLogging]);

  const trackEvent = useCallback((eventName: string, eventData?: Record<string, unknown>) => {
    if (!enableAnalytics) return;
    log(`Analytics: ${eventName}`, eventData);
    const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
    gtag?.('event', eventName, { event_category: 'PWA Install', platform, ...eventData });
  }, [enableAnalytics, log, platform]);

  const snooze = useCallback(() => {
    const until = Date.now() + daysBeforeRetry * DAY_MS;
    write(STORAGE_KEYS.SNOOZED_UNTIL, String(until));
    setSnoozedUntil(until);
  }, [daysBeforeRetry]);

  // Count this app load once, and carry over a legacy "declined" flag as a snooze.
  useEffect(() => {
    if (!countedThisLoad) {
      countedThisLoad = true;
      write(STORAGE_KEYS.PAGE_VIEWS, String(readInt(STORAGE_KEYS.PAGE_VIEWS) + 1));
    }
    setPageViews(readInt(STORAGE_KEYS.PAGE_VIEWS));

    if (read(STORAGE_KEYS.INSTALL_DECLINED) === 'true') {
      try {
        localStorage.removeItem(STORAGE_KEYS.INSTALL_DECLINED);
      } catch {
        // ignore
      }
      if (!read(STORAGE_KEYS.SNOOZED_UNTIL)) snooze();
    }
  }, [snooze]);

  // Follow the early-captured install event and the appinstalled signal.
  useEffect(() => {
    const sync = () => {
      setCanPrompt(!!getDeferredInstallPrompt());
      if (wasInstalledThisSession()) {
        write(STORAGE_KEYS.INSTALLED, 'true');
        setIsInstalled(true);
        trackEvent('app_installed');
      }
    };
    sync();
    return subscribeInstallPrompt(sync);
  }, [trackEvent]);

  const engaged = pageViews >= minPageViews && timeOnSite >= minTimeOnSite;

  // Bank time-in-app only while visible and only until the threshold is met,
  // so the timer never runs for people who will never see the prompt.
  useEffect(() => {
    if (isInstalled || dismissed || engaged || promptTiming !== 'engagement') return;

    let id: number | undefined;
    const start = () => {
      if (id !== undefined || document.hidden) return;
      id = window.setInterval(() => {
        const total = readInt(STORAGE_KEYS.TOTAL_TIME_ON_SITE) + TICK_MS / 1000;
        write(STORAGE_KEYS.TOTAL_TIME_ON_SITE, String(total));
        setTimeOnSite(total);
      }, TICK_MS);
    };
    const stop = () => {
      if (id !== undefined) window.clearInterval(id);
      id = undefined;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    start();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isInstalled, dismissed, engaged, promptTiming]);

  // Something to offer: Chrome/Edge/Android's one-tap install, or the iOS Safari guide.
  const isInstallable = canPrompt && !isInstalled;
  const canGuideIos = isIosSafari && !isInstalled;
  const hasSomethingToOffer = isInstallable || canGuideIos;

  const timingAllows =
    promptTiming === 'immediate' ||
    (promptTiming === 'engagement' && engaged) ||
    manuallyShown;

  const shouldShowPrompt =
    hasSomethingToOffer &&
    !isStandalone &&
    !dismissed &&
    (manuallyShown || Date.now() >= snoozedUntil) &&
    timingAllows &&
    (!customConditions || customConditions());

  const engagementScore = Math.round(
    Math.min(pageViews / minPageViews, 1) * 50 + Math.min(timeOnSite / minTimeOnSite, 1) * 50
  );

  // ============================================
  // Actions
  // ============================================

  const install = useCallback(async (): Promise<boolean> => {
    const prompt = consumeDeferredInstallPrompt();
    if (!prompt) {
      log('Install unavailable: no deferred prompt');
      return false;
    }

    try {
      trackEvent('install_prompt_shown', { pageViews, timeOnSite });
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;
      log(`User choice: ${outcome}`);

      if (outcome === 'accepted') {
        write(STORAGE_KEYS.INSTALLED, 'true');
        setIsInstalled(true);
        setManuallyShown(false);
        trackEvent('install_accepted');
        return true;
      }

      snooze();
      setManuallyShown(false);
      trackEvent('install_dismissed');
      return false;
    } catch (error) {
      log('Install error:', error);
      trackEvent('install_error', { error: String(error) });
      return false;
    }
  }, [log, trackEvent, pageViews, timeOnSite, snooze]);

  /** "Don't show this again." */
  const dismissPrompt = useCallback(() => {
    write(STORAGE_KEYS.PERMANENTLY_DISMISSED, 'true');
    setDismissed(true);
    setManuallyShown(false);
    trackEvent('prompt_permanently_dismissed');
  }, [trackEvent]);

  /** "Not now": ask again after `daysBeforeRetry`, not on the next visit. */
  const dismissTemporarily = useCallback(() => {
    snooze();
    setManuallyShown(false);
    trackEvent('prompt_snoozed', { days: daysBeforeRetry });
  }, [snooze, trackEvent, daysBeforeRetry]);

  const resetPromptStatus = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEYS.PERMANENTLY_DISMISSED);
      localStorage.removeItem(STORAGE_KEYS.SNOOZED_UNTIL);
    } catch {
      // ignore
    }
    setDismissed(false);
    setSnoozedUntil(0);
  }, []);

  /** Open the prompt on demand (e.g. from an "Install app" link). */
  const showPrompt = useCallback(() => {
    setManuallyShown(true);
    trackEvent('prompt_manually_triggered');
  }, [trackEvent]);

  // ============================================
  // Platform-Specific Instructions
  // ============================================

  const getInstallInstructions = useCallback((): InstallInstructions => {
    switch (platform) {
      case 'ios':
        return {
          platform: 'iPhone',
          steps: isIosSafari
            ? [
              'Tap the Share button in Safari’s toolbar',
              'Scroll down and tap “Add to Home Screen”',
              'Tap “Add” to confirm',
            ]
            : ['Open ago-deliver.com in Safari', 'Tap Share, then “Add to Home Screen”'],
          buttonText: 'Add to Home Screen',
          canShowNativePrompt: false,
        };

      case 'android':
        return {
          platform: 'Android',
          steps: canPrompt
            ? ['Tap “Install app” below']
            : [
              'Tap the menu button (⋮) in Chrome',
              'Tap “Install app” or “Add to Home screen”',
              'Tap “Install” to confirm',
            ],
          buttonText: 'Install app',
          canShowNativePrompt: canPrompt,
        };

      case 'desktop':
        return {
          platform: 'Desktop',
          steps: canPrompt
            ? ['Click “Install app” below']
            : [
              'Open AgoDeliver in Chrome or Edge',
              'Click the install icon at the right of the address bar',
              'Click “Install” in the popup',
            ],
          buttonText: 'Install app',
          canShowNativePrompt: canPrompt,
        };

      default:
        return {
          platform: 'this browser',
          steps: ['Open AgoDeliver in Chrome, Edge or Safari to install it'],
          buttonText: 'Not available',
          canShowNativePrompt: false,
        };
    }
  }, [platform, isIosSafari, canPrompt]);

  return {
    // State
    isInstallable,
    isInstalled,
    isStandalone,
    isIosSafari,
    shouldShowPrompt,
    platform,
    pageViews,
    timeOnSite,
    engagementScore,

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
