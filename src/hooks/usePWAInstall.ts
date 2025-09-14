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
  shouldShowPrompt: boolean;
  userAgent: string;
  platform: 'ios' | 'android' | 'desktop';
  deferredPrompt: BeforeInstallPromptEvent | null;
}

export const usePWAInstall = () => {
  const [state, setState] = useState<PWAInstallState>({
    isInstallable: false,
    isInstalled: false,
    isFirstVisit: false,
    shouldShowPrompt: false,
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

  // Check if we should show the install prompt
  const checkShouldShowPrompt = useCallback(() => {
    const isInstalled = checkIfInstalled();
    const hasDeclinedInstall = localStorage.getItem('pwa_install_declined') === 'true';
    const hasInstalledBefore = localStorage.getItem('pwa_installed') === 'true';
    const lastPromptTime = localStorage.getItem('pwa_last_prompt_time');
    
    // Don't show if already installed
    if (isInstalled || hasInstalledBefore) {
      return false;
    }
    
    // Don't show if user has declined
    if (hasDeclinedInstall) {
      return false;
    }
    
    // Don't show if we've already shown it recently (within 7 days)
    if (lastPromptTime) {
      const daysSinceLastPrompt = (Date.now() - parseInt(lastPromptTime)) / (1000 * 60 * 60 * 24);
      if (daysSinceLastPrompt < 7) {
        return false;
      }
    }
    
    return true;
  }, [checkIfInstalled]);

  // Initialize state
  useEffect(() => {
    const userAgent = navigator.userAgent;
    const platform = detectPlatform(userAgent);
    const isInstalled = checkIfInstalled();
    const isFirstVisit = checkFirstVisit();
    const shouldShowPrompt = checkShouldShowPrompt();

    setState(prev => ({
      ...prev,
      userAgent,
      platform,
      isInstalled,
      isFirstVisit,
      shouldShowPrompt,
    }));

    // Mark as visited
    if (isFirstVisit) {
      localStorage.setItem('pwa_has_visited', 'true');
    }
  }, [detectPlatform, checkIfInstalled, checkFirstVisit, checkShouldShowPrompt]);

  // Listen for beforeinstallprompt event
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      
      // Only set the deferred prompt if we should show it
      if (checkShouldShowPrompt()) {
        setState(prev => ({
          ...prev,
          deferredPrompt: e as BeforeInstallPromptEvent,
          isInstallable: true,
        }));
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, [checkShouldShowPrompt]);

  // Install function
  const install = useCallback(async () => {
    if (!state.deferredPrompt) return false;

    try {
      // Mark that we've shown the prompt
      localStorage.setItem('pwa_last_prompt_time', Date.now().toString());
      
      await state.deferredPrompt.prompt();
      const { outcome } = await state.deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        // Mark as installed
        localStorage.setItem('pwa_installed', 'true');
        setState(prev => ({
          ...prev,
          isInstalled: true,
          isInstallable: false,
          shouldShowPrompt: false,
          deferredPrompt: null,
        }));
        return true;
      } else {
        // Mark as declined
        localStorage.setItem('pwa_install_declined', 'true');
      }
      
      setState(prev => ({
        ...prev,
        isInstallable: false,
        shouldShowPrompt: false,
        deferredPrompt: null,
      }));
      return false;
    } catch (error) {
      console.error('Error during installation:', error);
      return false;
    }
  }, [state.deferredPrompt]);

  // Dismiss the prompt without installing
  const dismissPrompt = useCallback(() => {
    localStorage.setItem('pwa_install_declined', 'true');
    setState(prev => ({
      ...prev,
      shouldShowPrompt: false,
      isInstallable: false,
    }));
  }, []);

  // Reset the declined status (useful for testing or giving users another chance)
  const resetPromptStatus = useCallback(() => {
    localStorage.removeItem('pwa_install_declined');
    localStorage.removeItem('pwa_last_prompt_time');
    setState(prev => ({
      ...prev,
      shouldShowPrompt: checkShouldShowPrompt(),
    }));
  }, [checkShouldShowPrompt]);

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
    dismissPrompt,
    resetPromptStatus,
    getInstallInstructions,
  };
};