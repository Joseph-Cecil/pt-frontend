// contexts/TutorialContext.tsx

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';

// ============================================
// Types & Interfaces
// ============================================

interface TutorialStep {
  id: string;
  target: string;
  title: string;
  content: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  action?: () => void;
  skipable?: boolean;
  highlight?: boolean;
  scrollTo?: boolean;
  delay?: number; // Delay before showing this step
  validation?: () => boolean; // Optional validation before proceeding
}

interface TutorialConfig {
  page: string;
  title?: string;
  description?: string;
  steps: TutorialStep[];
  priority?: number; // Higher priority tutorials shown first
  prerequisites?: string[]; // Other tutorials that should be completed first
}

interface TutorialProgress {
  page: string;
  completedSteps: string[];
  lastStepIndex: number;
  completedAt?: number;
  skipped?: boolean;
  timeSpent?: number; // Total time spent on tutorial (ms)
  startedAt?: number;
}

interface TutorialAnalytics {
  page: string;
  started: number;
  completed: number;
  skipped: number;
  averageCompletion: number;
  dropOffPoints: Record<string, number>; // Step ID -> drop count
  averageTimePerStep: Record<string, number>; // Step ID -> avg time (ms)
}

interface TutorialContextType {
  isActive: boolean;
  currentStep: number;
  currentTutorial: TutorialConfig | null;
  progress: Record<string, TutorialProgress>;
  
  // Core actions
  startTutorial: (page: string, force?: boolean) => void;
  nextStep: () => void;
  prevStep: () => void;
  skipTutorial: () => void;
  completeTutorial: () => void;
  pauseTutorial: () => void;
  resumeTutorial: () => void;
  
  // Query methods
  hasSeenTutorial: (page: string) => boolean;
  hasCompletedTutorial: (page: string) => boolean;
  hasSeenAnyTutorial: () => boolean;
  canShowTutorialAgain: () => boolean;
  getTutorialProgress: (page: string) => TutorialProgress | null;
  getNextSuggestedTutorial: () => string | null;
  
  // Management
  resetTutorial: (page: string) => void;
  resetAllTutorials: () => void;
  
  // Analytics
  trackEvent: (event: string, data?: Record<string, any>) => void;
  getAnalytics: (page: string) => TutorialAnalytics | null;
}

const TutorialContext = createContext<TutorialContextType | undefined>(undefined);

// ============================================
// Storage Keys
// ============================================

const STORAGE_KEYS = {
  PROGRESS: 'tutorial_progress',
  ANALYTICS: 'tutorial_analytics',
  GLOBAL_SETTINGS: 'tutorial_global_settings',
  LAST_SHOWN: 'tutorial_last_shown',
} as const;

// ============================================
// Tutorial Configurations
// ============================================

const TUTORIAL_CONFIGS: Record<string, TutorialConfig> = {
  homepage: {
    page: 'homepage',
    title: 'Welcome Tour',
    description: 'Learn the basics of AGO Deliver',
    priority: 1,
    steps: [
      {
        id: 'welcome',
        target: 'body',
        title: '🎉 Welcome to AGO Deliver!',
        content: 'Welcome to the best food delivery platform in Ghana! Let me show you around.',
        position: 'top',
        skipable: true,
        scrollTo: false,
      },
      {
        id: 'search',
        target: '[data-tutorial="search-area"]',
        title: '🔍 Find Food Near You',
        content: 'Start by searching for your area to discover amazing restaurants nearby.',
        position: 'bottom',
        highlight: true,
      },
      {
        id: 'hero-features',
        target: '[data-tutorial="hero-features"]',
        title: '✨ Key Features',
        content: 'Discover our key features: fast delivery, mobile money payments, and real-time tracking.',
        position: 'top',
      },
      {
        id: 'cta-buttons',
        target: '[data-tutorial="cta-buttons"]',
        title: '🚀 Get Started',
        content: 'Ready to order? Click here to start browsing restaurants or make a quick order.',
        position: 'top',
        highlight: true,
      },
    ],
  },
  
  app_installation: {
    page: 'app_installation',
    title: 'Install Our App',
    description: 'Get the best experience with our PWA',
    priority: 2,
    prerequisites: ['homepage'],
    steps: [
      {
        id: 'welcome',
        target: 'body',
        title: '📱 Install Our App!',
        content: 'Welcome to AGO Deliver! Install our app for the best experience with offline access, push notifications, and faster loading.',
        position: 'top',
        skipable: true,
        scrollTo: false,
      },
      {
        id: 'install-benefits',
        target: '[data-tutorial="install-benefits"]',
        title: '✨ Why Install?',
        content: 'Installing our app gives you offline access, push notifications for order updates, and a faster, more reliable experience.',
        position: 'bottom',
      },
      {
        id: 'install-button',
        target: '[data-tutorial="install-button"]',
        title: '⬇️ Install Now',
        content: 'Click this button to install the app on your device. It will be added to your home screen for quick access.',
        position: 'top',
        highlight: true,
      },
      {
        id: 'browser-instructions',
        target: '[data-tutorial="browser-instructions"]',
        title: '🔧 Manual Installation',
        content: 'If the install button doesn\'t appear, look for the install option in your browser menu (usually three dots) or add to home screen.',
        position: 'top',
      },
    ],
  },

  search_area: {
    page: 'search_area',
    title: 'Shop Directory Guide',
    description: 'Learn to find and order from local shops',
    priority: 3,
    prerequisites: ['homepage'],
    steps: [
      {
        id: 'welcome',
        target: 'body',
        title: '🛍️ Welcome to Shop Directory!',
        content: 'Let me guide you through finding shops and products in your area. This is your one-stop destination for local shopping!',
        position: 'top',
        skipable: true,
        scrollTo: false,
      },
      {
        id: 'area-selection',
        target: '[data-tutorial="area-dropdown"]',
        title: '📍 Select Your Area',
        content: 'Start by choosing your shopping area from this dropdown. This will show you all available shops in that location.',
        position: 'bottom',
        highlight: true,
      },
      {
        id: 'shop-dropdown',
        target: '[data-tutorial="shop-dropdown"]',
        title: '🏪 Quick Shop Access',
        content: 'Once you\'ve selected an area, you can jump directly to a specific shop using this dropdown, or browse all shops below.',
        position: 'bottom',
      },
      {
        id: 'search-bar',
        target: '[data-tutorial="search-bar"]',
        title: '🔍 Search for Items',
        content: 'Use the search bar to find specific items across all shops in your selected area. Try searching for "rice" or "water"!',
        position: 'top',
        highlight: true,
      },
      {
        id: 'filters',
        target: '[data-tutorial="filters-section"]',
        title: '🎯 Filter Results',
        content: 'Narrow down your search using these filters. You can filter by cuisine type, price range, and more!',
        position: 'right',
      },
      {
        id: 'shop-results',
        target: '[data-tutorial="shop-results"]',
        title: '🛒 Browse Shops',
        content: 'Here you\'ll see all shops in your selected area. Click on any shop to view their products and place an order.',
        position: 'top',
      },
    ],
  },

  mobile_money: {
    page: 'mobile_money',
    title: 'Mobile Money Service',
    description: 'Request mobile money transactions',
    priority: 5,
    steps: [
      {
        id: 'welcome',
        target: 'body',
        title: '💰 Welcome to Mobile Money Service!',
        content: 'Welcome to AGO Deliver\'s Mobile Money service! Let me show you how to request mobile money transactions.',
        position: 'top',
        skipable: true,
        scrollTo: false,
      },
      {
        id: 'customer-details',
        target: '[data-tutorial="customer-details"]',
        title: '👤 Customer Information',
        content: 'Start by entering the customer\'s name and phone number. Make sure the phone number is correct for the transaction.',
        position: 'bottom',
        highlight: true,
      },
      {
        id: 'network-selection',
        target: '[data-tutorial="network-selection"]',
        title: '📱 Network Provider',
        content: 'Select the mobile money network provider (MTN, Vodafone, or AirtelTigo) that the customer uses.',
        position: 'bottom',
      },
      {
        id: 'transaction-type',
        target: '[data-tutorial="transaction-type"]',
        title: '💸 Transaction Type',
        content: 'Choose whether this is a deposit (money going into the account) or withdrawal (money coming out of the account).',
        position: 'top',
        highlight: true,
      },
      {
        id: 'amount-input',
        target: '[data-tutorial="amount-input"]',
        title: '💵 Amount',
        content: 'Enter the transaction amount in Ghana Cedis. You can use the quick amount buttons for common values.',
        position: 'top',
      },
      {
        id: 'review-confirm',
        target: '[data-tutorial="review-confirm"]',
        title: '✅ Review & Confirm',
        content: 'Review all the details before confirming. Once submitted, a delivery personnel will be assigned to handle the transaction.',
        position: 'top',
      },
    ],
  },

  // Add other tutorial configs here...
};

// ============================================
// Tutorial Provider
// ============================================

export const TutorialProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // State
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [currentTutorial, setCurrentTutorial] = useState<TutorialConfig | null>(null);
  const [progress, setProgress] = useState<Record<string, TutorialProgress>>({});
  const [analytics, setAnalytics] = useState<Record<string, TutorialAnalytics>>({});

  // Refs
  const stepStartTime = useRef<number>(Date.now());
  const tutorialStartTime = useRef<number>(Date.now());

  // ============================================
  // Load from Storage
  // ============================================

  useEffect(() => {
    const storedProgress = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    const storedAnalytics = localStorage.getItem(STORAGE_KEYS.ANALYTICS);

    if (storedProgress) {
      try {
        setProgress(JSON.parse(storedProgress));
      } catch (e) {
        console.error('Failed to parse tutorial progress:', e);
      }
    }

    if (storedAnalytics) {
      try {
        setAnalytics(JSON.parse(storedAnalytics));
      } catch (e) {
        console.error('Failed to parse tutorial analytics:', e);
      }
    }
  }, []);

  // ============================================
  // Save to Storage
  // ============================================

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify(analytics));
  }, [analytics]);

  // ============================================
  // Analytics Tracking
  // ============================================

  const trackEvent = useCallback((event: string, data?: Record<string, any>) => {
    // Google Analytics
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', event, {
        event_category: 'Tutorial',
        ...data,
      });
    }

    // Custom analytics endpoint
    if (typeof window !== 'undefined') {
      fetch('/api/analytics/tutorial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event,
          timestamp: Date.now(),
          url: window.location.href,
          ...data,
        }),
      }).catch(() => {
        // Silent fail
      });
    }

    console.log('[Tutorial Analytics]', event, data);
  }, []);

  const updateAnalytics = useCallback((
    page: string,
    type: 'started' | 'completed' | 'skipped',
    stepId?: string,
    timeSpent?: number
  ) => {
    setAnalytics(prev => {
      const current = prev[page] || {
        page,
        started: 0,
        completed: 0,
        skipped: 0,
        averageCompletion: 0,
        dropOffPoints: {},
        averageTimePerStep: {},
      };

      const updated = { ...current };

      if (type === 'started') updated.started++;
      if (type === 'completed') updated.completed++;
      if (type === 'skipped') updated.skipped++;

      if (stepId && timeSpent) {
        const currentAvg = updated.averageTimePerStep[stepId] || 0;
        const count = (updated.dropOffPoints[stepId] || 0) + 1;
        updated.averageTimePerStep[stepId] = (currentAvg * (count - 1) + timeSpent) / count;
      }

      if (type === 'completed' || type === 'skipped') {
        updated.averageCompletion = updated.completed / Math.max(updated.started, 1);
      }

      return { ...prev, [page]: updated };
    });
  }, []);

  // ============================================
  // Query Methods
  // ============================================

  const hasSeenTutorial = useCallback((page: string): boolean => {
    return !!progress[page];
  }, [progress]);

  const hasCompletedTutorial = useCallback((page: string): boolean => {
    const prog = progress[page];
    return prog ? !!prog.completedAt && !prog.skipped : false;
  }, [progress]);

  const hasSeenAnyTutorial = useCallback((): boolean => {
    return Object.keys(progress).length > 0;
  }, [progress]);

  const canShowTutorialAgain = useCallback((): boolean => {
    const lastShown = localStorage.getItem(STORAGE_KEYS.LAST_SHOWN);
    if (!lastShown) return true;

    const twentyMinutes = 20 * 60 * 1000;
    return Date.now() - parseInt(lastShown) > twentyMinutes;
  }, []);

  const getTutorialProgress = useCallback((page: string): TutorialProgress | null => {
    return progress[page] || null;
  }, [progress]);

  const getNextSuggestedTutorial = useCallback((): string | null => {
    // Get all tutorials sorted by priority
    const sorted = Object.values(TUTORIAL_CONFIGS)
      .sort((a, b) => (b.priority || 0) - (a.priority || 0));

    // Find first tutorial that:
    // 1. User hasn't completed
    // 2. Prerequisites are met
    for (const config of sorted) {
      if (hasCompletedTutorial(config.page)) continue;

      // Check prerequisites
      if (config.prerequisites) {
        const allPrereqsMet = config.prerequisites.every(prereq => 
          hasCompletedTutorial(prereq)
        );
        if (!allPrereqsMet) continue;
      }

      return config.page;
    }

    return null;
  }, [progress, hasCompletedTutorial]);

  // ============================================
  // Core Actions
  // ============================================

  const startTutorial = useCallback((page: string, force: boolean = false) => {
    const config = TUTORIAL_CONFIGS[page];
    if (!config) {
      console.warn(`Tutorial config not found for page: ${page}`);
      return;
    }

    if (!force && hasSeenTutorial(page)) {
      return;
    }

    // Check prerequisites
    if (!force && config.prerequisites) {
      const allPrereqsMet = config.prerequisites.every(prereq => 
        hasCompletedTutorial(prereq)
      );
      if (!allPrereqsMet) {
        console.warn(`Prerequisites not met for tutorial: ${page}`);
        return;
      }
    }

    const startedAt = Date.now();

    setProgress((prev) => {
      if (prev[page]) {
        return prev;
      }
      return {
        ...prev,
        [page]: {
          page,
          completedSteps: [],
          lastStepIndex: 0,
          startedAt,
        },
      };
    });

    setCurrentTutorial(config);
    setCurrentStep(0);
    setIsActive(true);
    setIsPaused(false);
    tutorialStartTime.current = startedAt;
    stepStartTime.current = startedAt;

    // Update analytics
    updateAnalytics(page, 'started');
    trackEvent('tutorial_started', { page, steps: config.steps.length });

    // Mark last shown time
    localStorage.setItem(STORAGE_KEYS.LAST_SHOWN, Date.now().toString());

    // Scroll to first element
    const firstStep = config.steps[0];
    if (firstStep.scrollTo !== false) {
      setTimeout(() => {
        const element = document.querySelector(firstStep.target);
        element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, firstStep.delay || 100);
    }
  }, [hasCompletedTutorial, hasSeenTutorial, updateAnalytics, trackEvent]);

  const nextStep = useCallback(() => {
    if (!currentTutorial) return;

    const currentStepConfig = currentTutorial.steps[currentStep];
    const stepTime = Date.now() - stepStartTime.current;

    // Update analytics for this step
    updateAnalytics(
      currentTutorial.page,
      'started',
      currentStepConfig.id,
      stepTime
    );

    trackEvent('tutorial_step_completed', {
      page: currentTutorial.page,
      step: currentStepConfig.id,
      stepIndex: currentStep,
      timeSpent: stepTime,
    });

    if (currentStep < currentTutorial.steps.length - 1) {
      const nextStepIndex = currentStep + 1;
      const nextStepConfig = currentTutorial.steps[nextStepIndex];

      // Validate before proceeding (if validation defined)
      if (nextStepConfig.validation && !nextStepConfig.validation()) {
        console.warn('Step validation failed, cannot proceed');
        return;
      }

      setCurrentStep(nextStepIndex);
      stepStartTime.current = Date.now();

      // Scroll to next element
      if (nextStepConfig.scrollTo !== false) {
        setTimeout(() => {
          const element = document.querySelector(nextStepConfig.target);
          element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, nextStepConfig.delay || 100);
      }

      // Execute action
      nextStepConfig.action?.();
    } else {
      completeTutorial();
    }
  }, [currentTutorial, currentStep, updateAnalytics, trackEvent]);

  const prevStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      stepStartTime.current = Date.now();
      
      trackEvent('tutorial_step_back', {
        page: currentTutorial?.page,
        step: currentTutorial?.steps[currentStep - 1]?.id,
      });
    }
  }, [currentStep, currentTutorial, trackEvent]);

  const pauseTutorial = useCallback(() => {
    setIsPaused(true);
    trackEvent('tutorial_paused', { page: currentTutorial?.page });
  }, [currentTutorial, trackEvent]);

  const resumeTutorial = useCallback(() => {
    setIsPaused(false);
    stepStartTime.current = Date.now();
    trackEvent('tutorial_resumed', { page: currentTutorial?.page });
  }, [currentTutorial, trackEvent]);

  const skipTutorial = useCallback(() => {
    if (!currentTutorial) return;

    const totalTime = Date.now() - tutorialStartTime.current;

    setProgress(prev => {
      const existing = prev[currentTutorial.page];
      return {
        ...prev,
        [currentTutorial.page]: {
          page: currentTutorial.page,
          completedSteps: currentTutorial.steps.slice(0, currentStep + 1).map(s => s.id),
          lastStepIndex: currentStep,
          completedAt: Date.now(),
          skipped: true,
          timeSpent: totalTime,
          startedAt: existing?.startedAt ?? tutorialStartTime.current,
        },
      };
    });

    updateAnalytics(currentTutorial.page, 'skipped');
    trackEvent('tutorial_skipped', {
      page: currentTutorial.page,
      atStep: currentStep,
      totalSteps: currentTutorial.steps.length,
      timeSpent: totalTime,
    });

    setIsActive(false);
    setCurrentTutorial(null);
    setCurrentStep(0);
  }, [currentTutorial, currentStep, updateAnalytics, trackEvent]);

  const completeTutorial = useCallback(() => {
    if (!currentTutorial) return;

    const totalTime = Date.now() - tutorialStartTime.current;

    setProgress(prev => {
      const existing = prev[currentTutorial.page];
      return {
        ...prev,
        [currentTutorial.page]: {
          page: currentTutorial.page,
          completedSteps: currentTutorial.steps.map(s => s.id),
          lastStepIndex: currentTutorial.steps.length - 1,
          completedAt: Date.now(),
          skipped: false,
          timeSpent: totalTime,
          startedAt: existing?.startedAt ?? tutorialStartTime.current,
        },
      };
    });

    updateAnalytics(currentTutorial.page, 'completed');
    trackEvent('tutorial_completed', {
      page: currentTutorial.page,
      totalSteps: currentTutorial.steps.length,
      timeSpent: totalTime,
    });

    setIsActive(false);
    setCurrentTutorial(null);
    setCurrentStep(0);
  }, [currentTutorial, updateAnalytics, trackEvent]);

  const resetTutorial = useCallback((page: string) => {
    setProgress(prev => {
      const updated = { ...prev };
      delete updated[page];
      return updated;
    });

    trackEvent('tutorial_reset', { page });
  }, [trackEvent]);

  const resetAllTutorials = useCallback(() => {
    setProgress({});
    setAnalytics({});
    localStorage.removeItem(STORAGE_KEYS.PROGRESS);
    localStorage.removeItem(STORAGE_KEYS.ANALYTICS);
    localStorage.removeItem(STORAGE_KEYS.LAST_SHOWN);
    
    trackEvent('all_tutorials_reset');
  }, [trackEvent]);

  const getAnalytics = useCallback((page: string): TutorialAnalytics | null => {
    return analytics[page] || null;
  }, [analytics]);

  // ============================================
  // Context Value
  // ============================================

  const value: TutorialContextType = {
    isActive,
    currentStep,
    currentTutorial,
    progress,
    
    startTutorial,
    nextStep,
    prevStep,
    skipTutorial,
    completeTutorial,
    pauseTutorial,
    resumeTutorial,
    
    hasSeenTutorial,
    hasCompletedTutorial,
    hasSeenAnyTutorial,
    canShowTutorialAgain,
    getTutorialProgress,
    getNextSuggestedTutorial,
    
    resetTutorial,
    resetAllTutorials,
    
    trackEvent,
    getAnalytics,
  };

  return (
    <TutorialContext.Provider value={value}>
      {children}
    </TutorialContext.Provider>
  );
};

export const useTutorial = () => {
  const context = useContext(TutorialContext);
  if (context === undefined) {
    throw new Error('useTutorial must be used within a TutorialProvider');
  }
  return context;
};