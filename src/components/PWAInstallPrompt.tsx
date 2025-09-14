import React, { useState, useEffect, useCallback } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Download, Smartphone, Wifi, Bell, X, CheckCircle, Share, Menu } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import TutorialTrigger from './TutorialTrigger';
import { useTutorial } from '@/contexts/TutorialContext';
import { usePWAInstall } from '@/hooks/usePWAInstall';

interface PWAInstallPromptProps {
  className?: string;
}

const PWAInstallPrompt: React.FC<PWAInstallPromptProps> = ({ className = '' }) => {
  const [isVisible, setIsVisible] = useState(false);
  const { hasSeenTutorial } = useTutorial();
  const {
    isInstallable,
    isInstalled,
    shouldShowPrompt,
    platform,
    install,
    dismissPrompt,
    getInstallInstructions,
  } = usePWAInstall();

  // Show prompt based on shouldShowPrompt from the hook
  useEffect(() => {
    if (shouldShowPrompt && !isInstalled) {
      // Delay showing the prompt for better UX
      const timer = setTimeout(() => setIsVisible(true), 2000);
      return () => clearTimeout(timer);
    }
  }, [shouldShowPrompt, isInstalled]);

  // Handle install button click
  const handleInstallClick = useCallback(async () => {
    const success = await install();
    if (success) {
      setIsVisible(false);
    }
  }, [install]);

  // Handle dismiss
  const handleDismiss = useCallback(() => {
    dismissPrompt();
    setIsVisible(false);
  }, [dismissPrompt]);

  const platformInfo = getInstallInstructions();

  // Don't render if we shouldn't show the prompt
  if (!shouldShowPrompt || isInstalled) {
    return null;
  }

  return (
    <>
      {/* Tutorial Trigger - only show if prompt is visible */}
      {isVisible && (
        <TutorialTrigger 
          page="app_installation" 
          variant="floating" 
          position="top-right"
          autoStart={!hasSeenTutorial('app_installation')}
          delay={3000}
        />
      )}

      {/* Installation Prompt */}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className={`fixed bottom-4 left-4 right-4 z-50 max-w-md mx-auto ${className}`}
          >
            <Card className="bg-white shadow-2xl border-2 border-orange-200 overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                      <Download className="w-4 h-4 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Install AGO Deliver</h3>
                      <p className="text-xs text-gray-600">Get the best experience</p>
                    </div>
                  </div>
                  <button
                    onClick={handleDismiss}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label="Close install prompt"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Benefits */}
                <div className="mb-4" data-tutorial="install-benefits">
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                    <Wifi className="w-4 h-4" />
                    <span>Works offline</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                    <Bell className="w-4 h-4" />
                    <span>Get instant notifications</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Smartphone className="w-4 h-4" />
                    <span>Quick access from home screen</span>
                  </div>
                </div>

                {/* Install Button or Instructions */}
                {isInstallable ? (
                  <div className="space-y-2">
                    <Button
                      onClick={handleInstallClick}
                      className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                      data-tutorial="install-button"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      {platformInfo.buttonText}
                    </Button>
                    
                    <button
                      onClick={handleDismiss}
                      className="w-full text-sm text-gray-500 hover:text-gray-700 transition-colors py-2"
                    >
                      Not now
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Platform-specific instructions */}
                    <div className="bg-orange-50 rounded-lg p-3" data-tutorial={`${platformInfo.platform.toLowerCase()}-instructions`}>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">{platformInfo.icon}</span>
                        <span className="font-medium text-sm">{platformInfo.platform} Instructions:</span>
                      </div>
                      <ol className="text-xs text-gray-700 space-y-1">
                        {platformInfo.steps.map((step, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-orange-600 font-bold">{index + 1}.</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {/* Manual installation hint */}
                    <div className="text-center" data-tutorial="browser-instructions">
                      <p className="text-xs text-gray-500">
                        Look for the install option in your browser menu
                      </p>
                      <div className="flex justify-center gap-4 mt-2">
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <Menu className="w-3 h-3" />
                          <span>Menu</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <Share className="w-3 h-3" />
                          <span>Share</span>
                        </div>
                      </div>
                    </div>

                    {/* Dismiss button for manual instructions */}
                    <button
                      onClick={handleDismiss}
                      className="w-full text-sm text-gray-500 hover:text-gray-700 transition-colors py-2"
                    >
                      Got it, thanks
                    </button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default PWAInstallPrompt;