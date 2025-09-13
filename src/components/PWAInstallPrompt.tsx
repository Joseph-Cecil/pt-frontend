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
  const [showPrompt, setShowPrompt] = useState(false);
  const { hasSeenTutorial } = useTutorial();
  const {
    isInstallable,
    isInstalled,
    isFirstVisit,
    platform,
    install,
    getInstallInstructions,
  } = usePWAInstall();

  // Show prompt for first-time visitors or if tutorial hasn't been seen
  useEffect(() => {
    if ((isFirstVisit || !hasSeenTutorial('app_installation')) && !isInstalled) {
      setTimeout(() => setShowPrompt(true), 2000);
    }
  }, [isFirstVisit, hasSeenTutorial, isInstalled]);

  // Handle install button click
  const handleInstallClick = useCallback(async () => {
    const success = await install();
    if (success) {
      setShowPrompt(false);
    }
  }, [install]);

  const platformInfo = getInstallInstructions();

  // Don't show if already installed
  if (isInstalled) {
    return null;
  }

  return (
    <>
      {/* Tutorial Trigger */}
      <TutorialTrigger 
        page="app_installation" 
        variant="floating" 
        position="top-right"
        autoStart={isFirstVisit && !hasSeenTutorial('app_installation')}
        delay={3000}
      />

      {/* Installation Prompt */}
      <AnimatePresence>
        {showPrompt && (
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
                    onClick={() => setShowPrompt(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Benefits */}
                <div className="mb-4" data-tutorial="install-benefits">
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                    <Wifi className="w-4 h-4" />
                    <span>Offline access</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                    <Bell className="w-4 h-4" />
                    <span>Push notifications</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Smartphone className="w-4 h-4" />
                    <span>Home screen access</span>
                  </div>
                </div>

                {/* Install Button */}
                {isInstallable ? (
                  <Button
                    onClick={handleInstallClick}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                    data-tutorial="install-button"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {platformInfo.buttonText}
                  </Button>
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
                  </div>
                )}

                {/* Dismiss button */}
                <button
                  onClick={() => setShowPrompt(false)}
                  className="w-full mt-2 text-xs text-gray-500 hover:text-gray-700 transition-colors"
                >
                  Maybe later
                </button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default PWAInstallPrompt;
