// components/PWAInstallPrompt.tsx

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Download, Smartphone, Wifi, Bell, X, Zap, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import TutorialTrigger from './TutorialTrigger';
import { useTutorial } from '@/contexts/TutorialContext';
import { usePWA } from '@/contexts/PWAContext';


interface PWAInstallPromptProps {
  className?: string;
}

const PWAInstallPrompt: React.FC<PWAInstallPromptProps> = ({ className = '' }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const { hasSeenTutorial, isActive: tutorialActive } = useTutorial();

  const {
    isInstallable,
    isInstalled,
    shouldShowPrompt,
    platform,
    engagementScore,
    install,
    dismissPrompt,
    dismissTemporarily,
    getInstallInstructions,
  } = usePWA();

  // Show prompt based on shouldShowPrompt from the hook
  // BUT don't show if tutorial is active to avoid annoying double banners
  useEffect(() => {
    if (shouldShowPrompt && !isInstalled && !tutorialActive) {
      // Delay showing the prompt for better UX
      const timer = setTimeout(() => setIsVisible(true), 2000);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
    }
  }, [shouldShowPrompt, isInstalled, tutorialActive]);

  // Handle install button click
  const handleInstallClick = useCallback(async () => {
    const success = await install();
    if (success) {
      setIsVisible(false);
    } else if (!isInstallable) {
      // Show instructions if native prompt not available
      setShowInstructions(true);
    }
  }, [install, isInstallable]);

  // Handle dismiss
  const handleDismiss = useCallback(() => {
    dismissPrompt();  // Permanent dismissal
    setIsVisible(false);
  }, [dismissPrompt]);

  // Handle temporary dismiss (just hide for this session)
  const handleDismissTemporary = useCallback(() => {
    dismissTemporarily();  // Temporary dismissal
    setIsVisible(false);
  }, [dismissTemporarily]);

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
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className={`fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 ${className}`}
          >
            <Card className="bg-gradient-to-br from-white to-orange-50 shadow-2xl border-2 border-orange-200 overflow-hidden">
              <CardContent className="p-0">
                {/* Header with gradient */}
                <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-4 text-white">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                        <Download className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">Install AGO Deliver</h3>
                        <p className="text-xs text-orange-100">Get the best experience</p>
                      </div>
                    </div>
                    <button
                      onClick={handleDismiss}
                      className="text-white/80 hover:text-white transition-colors p-1"
                      aria-label="Dismiss install prompt permanently"
                      title="Don't show this again"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Engagement Score (Dev Only) */}
                  {import.meta.env.DEV && (
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 bg-white/20 rounded-full h-2">
                        <div
                          className="bg-white h-2 rounded-full transition-all duration-500"
                          style={{ width: `${engagementScore}%` }}
                        />
                      </div>
                      <span className="text-xs text-white/80">{engagementScore}%</span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4">
                  {/* Benefits */}
                  <div className="mb-4" data-tutorial="install-benefits">
                    <div className="grid grid-cols-1 gap-2">
                      <div className="flex items-center gap-3 text-sm text-gray-700">
                        <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <Wifi className="w-4 h-4 text-orange-600" />
                        </div>
                        <span className="font-medium">Works offline – no internet needed</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-gray-700">
                        <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <Bell className="w-4 h-4 text-orange-600" />
                        </div>
                        <span className="font-medium">Get instant order notifications</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-gray-700">
                        <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <Smartphone className="w-4 h-4 text-orange-600" />
                        </div>
                        <span className="font-medium">Quick access from home screen</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-gray-700">
                        <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <Zap className="w-4 h-4 text-orange-600" />
                        </div>
                        <span className="font-medium">Faster loading & smoother experience</span>
                      </div>
                    </div>
                  </div>

                  {/* Platform-specific instructions (collapsible) */}
                  {(!isInstallable || showInstructions) && (
                    <AnimatePresence>
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="mb-4"
                      >
                        <div className="bg-orange-50 border border-orange-200 rounded-lg p-3" data-tutorial={`${platform}-instructions`}>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xl">{platformInfo.icon}</span>
                            <span className="font-semibold text-sm text-gray-800">
                              {platformInfo.platform} Installation:
                            </span>
                          </div>
                          <ol className="space-y-1.5">
                            {platformInfo.steps.map((step, index) => (
                              <li key={index} className="flex items-start gap-2 text-xs text-gray-700">
                                <span className="flex-shrink-0 w-5 h-5 bg-orange-200 rounded-full flex items-center justify-center text-orange-700 font-bold text-xs">
                                  {index + 1}
                                </span>
                                <span className="pt-0.5">{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  )}

                  {/* Install Button or Instructions Toggle */}
                  {isInstallable && !showInstructions ? (
                    <div className="space-y-2">
                      <Button
                        onClick={handleInstallClick}
                        className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 group"
                        data-tutorial="install-button"
                      >
                        <Download className="w-4 h-4 mr-2 group-hover:animate-bounce" />
                        {platformInfo.buttonText}
                      </Button>

                      <button
                        onClick={() => setShowInstructions(true)}
                        className="w-full text-xs text-gray-500 hover:text-gray-700 transition-colors py-2 flex items-center justify-center gap-1"
                      >
                        <span>Show manual instructions</span>
                        <ChevronDown className="w-3 h-3" />
                      </button>

                      <button
                        onClick={handleDismissTemporary}
                        className="w-full text-sm text-gray-500 hover:text-gray-700 transition-colors py-2"
                        title="Hide for now (will show again later)"
                      >
                        Not now
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {isInstallable && (
                        <Button
                          onClick={handleInstallClick}
                          className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Try One-Click Install
                        </Button>
                      )}

                      <button
                        onClick={handleDismiss}
                        className="w-full text-sm text-gray-600 hover:text-gray-800 transition-colors py-2 font-medium"
                      >
                        Got it, thanks!
                      </button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default PWAInstallPrompt;