import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface TutorialStep {
  id: string;
  target: string;
  title: string;
  content: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  action?: () => void;
  skipable?: boolean;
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
  }
};

export const TutorialProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [currentTutorial, setCurrentTutorial] = useState<TutorialConfig | null>(null);

  // Check if user has seen tutorial for a specific page
  const hasSeenTutorial = (page: string): boolean => {
    const seenTutorials = JSON.parse(localStorage.getItem('seenTutorials') || '{}');
    return seenTutorials[page] === true;
  };

  // Start tutorial for a specific page
  const startTutorial = (page: string) => {
    if (hasSeenTutorial(page)) {
      return; // Don't show if already seen
    }

    const config = TUTORIAL_CONFIGS[page];
    if (config) {
      setCurrentTutorial(config);
      setCurrentStep(0);
      setIsActive(true);
    }
  };

  // Navigate to next step
  const nextStep = () => {
    if (currentTutorial && currentStep < currentTutorial.steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      completeTutorial();
    }
  };

  // Navigate to previous step
  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Skip current tutorial
  const skipTutorial = () => {
    if (currentTutorial) {
      const seenTutorials = JSON.parse(localStorage.getItem('seenTutorials') || '{}');
      seenTutorials[currentTutorial.page] = true;
      localStorage.setItem('seenTutorials', JSON.stringify(seenTutorials));
    }
    setIsActive(false);
    setCurrentTutorial(null);
    setCurrentStep(0);
  };

  // Complete current tutorial
  const completeTutorial = () => {
    if (currentTutorial) {
      const seenTutorials = JSON.parse(localStorage.getItem('seenTutorials') || '{}');
      seenTutorials[currentTutorial.page] = true;
      localStorage.setItem('seenTutorials', JSON.stringify(seenTutorials));
    }
    setIsActive(false);
    setCurrentTutorial(null);
    setCurrentStep(0);
  };

  const value: TutorialContextType = {
    isActive,
    currentStep,
    currentTutorial,
    startTutorial,
    nextStep,
    prevStep,
    skipTutorial,
    completeTutorial,
    hasSeenTutorial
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
