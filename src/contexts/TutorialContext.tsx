import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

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
}

interface TutorialConfig {
  page: string;
  steps: TutorialStep[];
}

interface TutorialContextType {
  isActive: boolean;
  currentStep: number;
  currentTutorial: TutorialConfig | null;
  startTutorial: (page: string) => void;
  nextStep: () => void;
  prevStep: () => void;
  skipTutorial: () => void;
  completeTutorial: () => void;
  hasSeenTutorial: (page: string) => boolean;
  hasSeenAnyTutorial: () => boolean;
  canShowTutorialAgain: () => boolean;
  resetTutorial: (page: string) => void;
  resetAllTutorials: () => void;
}

const TutorialContext = createContext<TutorialContextType | undefined>(undefined);
// Tutorial configurations for each page
const TUTORIAL_CONFIGS: Record<string, TutorialConfig> = {
  homepage: {
    page: 'homepage',
    steps: [
      {
        id: 'welcome',
        target: 'body',
        title: '🎉 Welcome to AGO Deliver!',
        content: 'Welcome to the best food delivery platform in Ghana! Let me show you around.',
        position: 'top',
        skipable: true
      },
      {
        id: 'search',
        target: '[data-tutorial="search-area"]',
        title: '🔍 Find Food Near You',
        content: 'Start by searching for your area to discover amazing restaurants nearby.',
        position: 'bottom'
      },
      {
        id: 'hero-features',
        target: '[data-tutorial="hero-features"]',
        title: '✨ Key Features',
        content: 'Discover our key features: fast delivery, mobile money payments, and real-time tracking.',
        position: 'top'
      },
      {
        id: 'cta-buttons',
        target: '[data-tutorial="cta-buttons"]',
        title: '🚀 Get Started',
        content: 'Ready to order? Click here to start browsing restaurants or make a quick order.',
        position: 'top'
      }
    ]
  },
  search: {
    page: 'search',
    steps: [
      {
        id: 'search-header',
        target: '[data-tutorial="search-header"]',
        title: '🍽️ Browse Restaurants',
        content: 'Here you can see all available restaurants in your area. Use filters to find exactly what you want!',
        position: 'bottom'
      },
      {
        id: 'filters',
        target: '[data-tutorial="filters"]',
        title: '🔧 Filter Options',
        content: 'Use these filters to narrow down your search by cuisine, price range, or delivery time.',
        position: 'bottom'
      },
      {
        id: 'restaurant-cards',
        target: '[data-tutorial="restaurant-card"]',
        title: '🏪 Restaurant Cards',
        content: 'Click on any restaurant card to view their menu and place an order.',
        position: 'top'
      }
    ]
  },
  restaurant_detail: {
    page: 'restaurant_detail',
    steps: [
      {
        id: 'restaurant-info',
        target: '[data-tutorial="restaurant-info"]',
        title: '🏪 Restaurant Details',
        content: 'Here you can see restaurant information, ratings, and delivery details.',
        position: 'bottom'
      },
      {
        id: 'menu-items',
        target: '[data-tutorial="menu-items"]',
        title: '🍕 Browse Menu',
        content: 'Browse through the restaurant\'s menu. Click on items to add them to your cart.',
        position: 'top'
      },
      {
        id: 'cart',
        target: '[data-tutorial="cart"]',
        title: '🛒 Your Cart',
        content: 'Your selected items will appear here. Review and proceed to checkout when ready.',
        position: 'top'
      }
    ]
  },
  order_status: {
    page: 'order_status',
    steps: [
      {
        id: 'order-tracking',
        target: '[data-tutorial="order-tracking"]',
        title: '📦 Track Your Order',
        content: 'Here you can see all your orders and their current status. Click on any order for details.',
        position: 'bottom'
      },
      {
        id: 'order-actions',
        target: '[data-tutorial="order-actions"]',
        title: '⚡ Order Actions',
        content: 'You can rate orders, reorder, or contact support directly from here.',
        position: 'top'
      }
    ]
  },
  manage_restaurant: {
    page: 'manage_restaurant',
    steps: [
      {
        id: 'restaurant-dashboard',
        target: '[data-tutorial="restaurant-dashboard"]',
        title: '🏪 Restaurant Dashboard',
        content: 'Welcome to your restaurant management dashboard! Here you can manage your restaurant and orders.',
        position: 'bottom'
      },
      {
        id: 'analytics',
        target: '[data-tutorial="analytics"]',
        title: '📊 Analytics',
        content: 'View your restaurant\'s performance with detailed analytics and insights.',
        position: 'top'
      },
      {
        id: 'order-management',
        target: '[data-tutorial="order-management"]',
        title: '📋 Order Management',
        content: 'Manage incoming orders, update their status, and track your restaurant\'s performance.',
        position: 'top'
      },
      {
        id: 'restaurant-settings',
        target: '[data-tutorial="restaurant-settings"]',
        title: '⚙️ Restaurant Settings',
        content: 'Update your restaurant information, menu items, and other settings here.',
        position: 'top'
      }
    ]
  },
  delivery_dashboard: {
    page: 'delivery_dashboard',
    steps: [
      {
        id: 'delivery-welcome',
        target: '[data-tutorial="delivery-welcome"]',
        title: '🚚 Delivery Dashboard',
        content: 'Welcome to your delivery dashboard! Here you can manage your assigned orders and track earnings.',
        position: 'bottom'
      },
      {
        id: 'active-orders',
        target: '[data-tutorial="active-orders"]',
        title: '📦 Active Orders',
        content: 'View and manage your currently assigned orders. Update their status as you complete deliveries.',
        position: 'top'
      },
      {
        id: 'earnings',
        target: '[data-tutorial="earnings"]',
        title: '💰 Earnings',
        content: 'Track your weekly earnings and payout information here.',
        position: 'top'
      },
      {
        id: 'mobile-money',
        target: '[data-tutorial="mobile-money"]',
        title: '📱 Mobile Money',
        content: 'Handle mobile money requests and transactions assigned to you.',
        position: 'top'
      }
    ]
  },
  super_admin: {
    page: 'super_admin',
    steps: [
      {
        id: 'admin-welcome',
        target: '[data-tutorial="admin-welcome"]',
        title: '👑 Super Admin Dashboard',
        content: 'Welcome to the super admin dashboard! Here you can manage the entire platform.',
        position: 'bottom'
      },
      {
        id: 'system-overview',
        target: '[data-tutorial="system-overview"]',
        title: '📊 System Overview',
        content: 'Monitor system-wide metrics, orders, and platform performance.',
        position: 'top'
      },
      {
        id: 'user-management',
        target: '[data-tutorial="user-management"]',
        title: '👥 User Management',
        content: 'Manage users, restaurants, and delivery personnel across the platform.',
        position: 'top'
      },
      {
        id: 'financial-controls',
        target: '[data-tutorial="financial-controls"]',
        title: '💳 Financial Controls',
        content: 'Monitor payments, payouts, and financial transactions.',
        position: 'top'
      }
    ]
  },
  search_area: {
    page: 'search_area',
    steps: [
      {
        id: 'welcome',
        target: 'body',
        title: '🛍️ Welcome to Shop Directory!',
        content: 'Let me guide you through finding shops and products in your area. This is your one-stop destination for local shopping!',
        position: 'top',
        skipable: true
      },
      {
        id: 'area-selection',
        target: '[data-tutorial="area-dropdown"]',
        title: '📍 Select Your Area',
        content: 'Start by choosing your shopping area from this dropdown. This will show you all available shops in that location.',
        position: 'bottom',
        highlight: true
      },
      {
        id: 'shop-dropdown',
        target: '[data-tutorial="shop-dropdown"]',
        title: '🏪 Quick Shop Access',
        content: 'Once you\'ve selected an area, you can jump directly to a specific shop using this dropdown, or browse all shops below.',
        position: 'bottom'
      },
      {
        id: 'search-bar',
        target: '[data-tutorial="search-bar"]',
        title: '🔍 Search for Items',
        content: 'Use the search bar to find specific items across all shops in your selected area. Try searching for "rice" or "water"!',
        position: 'top'
      },
      {
        id: 'filters',
        target: '[data-tutorial="filters-section"]',
        title: '🎯 Filter Results',
        content: 'Narrow down your search using these filters. You can filter by cuisine type, price range, and more!',
        position: 'right'
      },
      {
        id: 'mobile-filters',
        target: '[data-tutorial="mobile-filters-button"]',
        title: '📱 Mobile Filters',
        content: 'On mobile devices, tap this button to access all filtering options.',
        position: 'left',
        skipable: true
      },
      {
        id: 'shop-results',
        target: '[data-tutorial="shop-results"]',
        title: '🛒 Browse Shops',
        content: 'Here you\'ll see all shops in your selected area. Click on any shop to view their products and place an order.',
        position: 'top'
      },
      {
        id: 'quick-areas',
        target: '[data-tutorial="quick-areas"]',
        title: '⚡ Quick Area Selection',
        content: 'For faster access, you can also click on these popular areas to start browsing immediately.',
        position: 'top'
      }
    ]
  },
  mobile_money: {
    page: 'mobile_money',
    steps: [
      {
        id: 'welcome',
        target: 'body',
        title: '💰 Welcome to Mobile Money Service!',
        content: 'Welcome to AGO Deliver\'s Mobile Money service! Let me show you how to request mobile money transactions.',
        position: 'top',
        skipable: true
      },
      {
        id: 'customer-details',
        target: '[data-tutorial="customer-details"]',
        title: '👤 Customer Information',
        content: 'Start by entering the customer\'s name and phone number. Make sure the phone number is correct for the transaction.',
        position: 'bottom'
      },
      {
        id: 'network-selection',
        target: '[data-tutorial="network-selection"]',
        title: '📱 Network Provider',
        content: 'Select the mobile money network provider (MTN, Vodafone, or AirtelTigo) that the customer uses.',
        position: 'bottom'
      },
      {
        id: 'transaction-type',
        target: '[data-tutorial="transaction-type"]',
        title: '💸 Transaction Type',
        content: 'Choose whether this is a deposit (money going into the account) or withdrawal (money coming out of the account).',
        position: 'top'
      },
      {
        id: 'amount-input',
        target: '[data-tutorial="amount-input"]',
        title: '💵 Amount',
        content: 'Enter the transaction amount in Ghana Cedis. You can use the quick amount buttons for common values.',
        position: 'top'
      },
      {
        id: 'notes-section',
        target: '[data-tutorial="notes-section"]',
        title: '📝 Additional Notes',
        content: 'Add any helpful notes about the transaction. This information will be shared with the delivery personnel.',
        position: 'top'
      },
      {
        id: 'review-confirm',
        target: '[data-tutorial="review-confirm"]',
        title: '✅ Review & Confirm',
        content: 'Review all the details before confirming. Once submitted, a delivery personnel will be assigned to handle the transaction.',
        position: 'top'
      }
    ]
  },
  special_delivery: {
    page: 'special_delivery',
    steps: [
      {
        id: 'welcome',
        target: 'body',
        title: '🚚 Welcome to Special Delivery!',
        content: 'Welcome to AGO Deliver\'s Special Delivery service! Let me show you how to create and track special orders.',
        position: 'top',
        skipable: true
      },
      {
        id: 'tabs-navigation',
        target: '[data-tutorial="tabs-navigation"]',
        title: '📋 Service Options',
        content: 'Choose between creating a new special order or tracking an existing one using these tabs.',
        position: 'bottom'
      },
      {
        id: 'order-form',
        target: '[data-tutorial="order-form"]',
        title: '📝 Create Order',
        content: 'Fill out the order form with details about what you need delivered, your location, and contact information.',
        position: 'top'
      },
      {
        id: 'tracking-section',
        target: '[data-tutorial="tracking-section"]',
        title: '🔍 Track Orders',
        content: 'Enter your phone number to track all your special delivery orders and see their current status.',
        position: 'top'
      },
      {
        id: 'order-status',
        target: '[data-tutorial="order-status"]',
        title: '📊 Order Status',
        content: 'View detailed information about your orders including delivery progress, estimated time, and current status.',
        position: 'top'
      },
      {
        id: 'share-tracking',
        target: '[data-tutorial="share-tracking"]',
        title: '🔗 Share Tracking',
        content: 'Share tracking links with others so they can follow the delivery progress in real-time.',
        position: 'top'
      }
    ]
  },
  app_installation: {
    page: 'app_installation',
    steps: [
      {
        id: 'welcome',
        target: 'body',
        title: '📱 Install Our App!',
        content: 'Welcome to AGO Deliver! Install our app for the best experience with offline access, push notifications, and faster loading.',
        position: 'top',
        skipable: true
      },
      {
        id: 'install-benefits',
        target: '[data-tutorial="install-benefits"]',
        title: '✨ Why Install?',
        content: 'Installing our app gives you offline access, push notifications for order updates, and a faster, more reliable experience.',
        position: 'bottom'
      },
      {
        id: 'install-button',
        target: '[data-tutorial="install-button"]',
        title: '⬇️ Install Now',
        content: 'Click this button to install the app on your device. It will be added to your home screen for quick access.',
        position: 'top'
      },
      {
        id: 'browser-instructions',
        target: '[data-tutorial="browser-instructions"]',
        title: '🔧 Manual Installation',
        content: 'If the install button doesn\'t appear, look for the install option in your browser menu (usually three dots) or add to home screen.',
        position: 'top'
      },
      {
        id: 'ios-instructions',
        target: '[data-tutorial="ios-instructions"]',
        title: '🍎 iPhone Users',
        content: 'On iPhone, tap the Share button (square with arrow) and select "Add to Home Screen" to install the app.',
        position: 'top'
      },
      {
        id: 'android-instructions',
        target: '[data-tutorial="android-instructions"]',
        title: '🤖 Android Users',
        content: 'On Android, tap the menu (three dots) and select "Install app" or "Add to Home screen" to install.',
        position: 'top'
      }
    ]
  }
};

export const TutorialProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [currentTutorial, setCurrentTutorial] = useState<TutorialConfig | null>(null);
  const [seenTutorials, setSeenTutorials] = useState<Record<string, boolean>>({});
  const [tutorialCompletionTime, setTutorialCompletionTime] = useState<number | null>(null);

  // Load seen tutorials and completion time from localStorage on mount
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('seenTutorials') || '{}');
    const completionTime = localStorage.getItem('tutorialCompletionTime');
    setSeenTutorials(stored);
    setTutorialCompletionTime(completionTime ? parseInt(completionTime) : null);
  }, []);

  // Save to localStorage whenever seenTutorials or completion time changes
  useEffect(() => {
    localStorage.setItem('seenTutorials', JSON.stringify(seenTutorials));
  }, [seenTutorials]);

  useEffect(() => {
    if (tutorialCompletionTime) {
      localStorage.setItem('tutorialCompletionTime', tutorialCompletionTime.toString());
    } else {
      localStorage.removeItem('tutorialCompletionTime');
    }
  }, [tutorialCompletionTime]);

  // Check if user has seen tutorial for a specific page
  const hasSeenTutorial = useCallback((page: string): boolean => {
    return seenTutorials[page] === true;
  }, [seenTutorials]);

  // Check if user has seen any tutorial (global completion)
  const hasSeenAnyTutorial = useCallback((): boolean => {
    return Object.keys(seenTutorials).length > 0;
  }, [seenTutorials]);

  // Check if "Show Tutorial Again" button should be available (within 20 minutes)
  const canShowTutorialAgain = useCallback((): boolean => {
    if (!tutorialCompletionTime) return false;
    const twentyMinutesInMs = 20 * 60 * 1000; // 20 minutes in milliseconds
    const currentTime = Date.now();
    return (currentTime - tutorialCompletionTime) < twentyMinutesInMs;
  }, [tutorialCompletionTime]);

  // Start tutorial for a specific page
  const startTutorial = useCallback((page: string) => {
    const config = TUTORIAL_CONFIGS[page];
    if (config) {
      setCurrentTutorial(config);
      setCurrentStep(0);
      setIsActive(true);
      
      // Scroll to first element if needed
      const firstStep = config.steps[0];
      if (firstStep.scrollTo !== false) {
        setTimeout(() => {
          const element = document.querySelector(firstStep.target);
          element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    }
  }, []);

  // Navigate to next step
  const nextStep = useCallback(() => {
    if (currentTutorial && currentStep < currentTutorial.steps.length - 1) {
      const nextStepIndex = currentStep + 1;
      setCurrentStep(nextStepIndex);
      
      // Scroll to next element if needed
      const nextStepConfig = currentTutorial.steps[nextStepIndex];
      if (nextStepConfig.scrollTo !== false) {
        setTimeout(() => {
          const element = document.querySelector(nextStepConfig.target);
          element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
      
      // Execute action if defined
      nextStepConfig.action?.();
    } else {
      completeTutorial();
    }
  }, [currentTutorial, currentStep]);

  // Navigate to previous step
  const prevStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  }, [currentStep]);

  // Skip current tutorial
  const skipTutorial = useCallback(() => {
    if (currentTutorial) {
      setSeenTutorials(prev => ({
        ...prev,
        [currentTutorial.page]: true
      }));
    }
    setIsActive(false);
    setCurrentTutorial(null);
    setCurrentStep(0);
  }, [currentTutorial]);

  // Complete current tutorial
  const completeTutorial = useCallback(() => {
    if (currentTutorial) {
      setSeenTutorials(prev => ({
        ...prev,
        [currentTutorial.page]: true
      }));
      // Set completion time for the "Show Tutorial Again" button timer
      setTutorialCompletionTime(Date.now());
    }
    setIsActive(false);
    setCurrentTutorial(null);
    setCurrentStep(0);
  }, [currentTutorial]);

  // Reset tutorial for a specific page
  const resetTutorial = useCallback((page: string) => {
    setSeenTutorials(prev => {
      const updated = { ...prev };
      delete updated[page];
      return updated;
    });
  }, []);

  // Reset all tutorials
  const resetAllTutorials = useCallback(() => {
    setSeenTutorials({});
    setTutorialCompletionTime(null);
    localStorage.removeItem('seenTutorials');
    localStorage.removeItem('tutorialCompletionTime');
  }, []);

  const value: TutorialContextType = {
    isActive,
    currentStep,
    currentTutorial,
    startTutorial,
    nextStep,
    prevStep,
    skipTutorial,
    completeTutorial,
    hasSeenTutorial,
    hasSeenAnyTutorial,
    canShowTutorialAgain,
    resetTutorial,
    resetAllTutorials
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