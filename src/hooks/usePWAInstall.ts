import { useState, useEffect, useCallback } from 'react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface PWAInstallState {
  isInstallable: boolean;
  isInstalled: boolean;
  isFirstVisit: boolean;
  userAgent: string;
  platform: 'ios' | 'android' | 'desktop';
  deferredPrompt: BeforeInstallPromptEvent | null;
}

export const usePWAInstall = () => {
  const [state, setState] = useState<PWAInstallState>({
    isInstallable: false,
    isInstalled: false,
    isFirstVisit: false,
    userAgent: '',
    platform: 'desktop',
    deferredPrompt: null,
  });

  // Detect platform
  const detectPlatform = useCallback((userAgent: string): 'ios' | 'android' | 'desktop' => {
    if (/iPhone|iPad|iPod/.test(userAgent)) {
      return 'ios';
    } else if (/Android/.test(userAgent)) {
      return 'android';
    }
    return 'desktop';
  }, []);

  // Check if app is already installed
  const checkIfInstalled = useCallback(() => {
    // Check if running in standalone mode (installed)
    if (window.matchMedia('(display-mode: standalone)').matches || 
        (window.navigator as any).standalone === true) {
      return true;
    }
    return false;
  }, []);

  // Check if user is visiting for the first time
  const checkFirstVisit = useCallback(() => {
    const hasVisited = localStorage.getItem('pwa_has_visited');
    return !hasVisited;
  }, []);

  // Initialize state
  useEffect(() => {
    const userAgent = navigator.userAgent;
    const platform = detectPlatform(userAgent);
    const isInstalled = checkIfInstalled();
    const isFirstVisit = checkFirstVisit();

    setState(prev => ({
      ...prev,
      userAgent,
      platform,
      isInstalled,
      isFirstVisit,
    }));

    // Mark as visited
    if (isFirstVisit) {
      localStorage.setItem('pwa_has_visited', 'true');
    }
  }, [detectPlatform, checkIfInstalled, checkFirstVisit]);

  // Listen for beforeinstallprompt event
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setState(prev => ({
        ...prev,
        deferredPrompt: e as BeforeInstallPromptEvent,
        isInstallable: true,
      }));
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // Install function
  const install = useCallback(async () => {
    if (!state.deferredPrompt) return false;

    try {
      await state.deferredPrompt.prompt();
      const { outcome } = await state.deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        setState(prev => ({
          ...prev,
          isInstalled: true,
          isInstallable: false,
          deferredPrompt: null,
        }));
        return true;
      }
      
      setState(prev => ({
        ...prev,
        isInstallable: false,
        deferredPrompt: null,
      }));
      return false;
    } catch (error) {
      console.error('Error during installation:', error);
      return false;
    }
  }, [state.deferredPrompt]);

  // Get platform-specific instructions
  const getInstallInstructions = useCallback(() => {
    switch (state.platform) {
      case 'ios':
        return {
          platform: 'iOS',
          icon: '🍎',
          steps: [
            'Tap the Share button (square with arrow up)',
            'Scroll down and tap "Add to Home Screen"',
            'Tap "Add" to confirm'
          ],
          buttonText: 'Add to Home Screen'
        };
      case 'android':
        return {
          platform: 'Android',
          icon: '🤖',
          steps: [
            'Tap the menu button (three dots) in your browser',
            'Select "Install app" or "Add to Home screen"',
            'Tap "Install" to confirm'
          ],
          buttonText: 'Install App'
        };
      default:
        return {
          platform: 'Desktop',
          icon: '💻',
          steps: [
            'Look for the install icon in your browser\'s address bar',
            'Click the install icon or use the browser menu',
            'Follow the installation prompts'
          ],
          buttonText: 'Install App'
        };
    }
  }, [state.platform]);

  return {
    ...state,
    install,
    getInstallInstructions,
  };
};
