// components/PWAInstallPrompt.tsx

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Download, Smartphone, Wifi, Bell, X, Zap, ChevronDown } from 'lucide-react';
import { m, AnimatePresence } from 'framer-motion';
import { usePWA } from '@/contexts/PWAContext';


interface PWAInstallPromptProps {
  className?: string;
}

const PWAInstallPrompt: React.FC<PWAInstallPromptProps> = ({ className = '' }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  const {
    isInstallable,
    isInstalled,
    shouldShowPrompt,
    engagementScore,
    install,
    dismissPrompt,
    dismissTemporarily,
    getInstallInstructions,
  } = usePWA();

  // Show prompt based on shouldShowPrompt from the hook
  useEffect(() => {
    if (shouldShowPrompt && !isInstalled) {
      // Delay showing the prompt for better UX
      const timer = setTimeout(() => setIsVisible(true), 2000);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
    }
  }, [shouldShowPrompt, isInstalled]);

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
    <AnimatePresence>
      {isVisible && (
        <m.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.95 }}
          transition={{ type: "spring", damping: 20, stiffness: 300 }}
          className={`fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 ${className}`}
        >
          <Card className="bg-gradient-to-br from-white to-ago-sand shadow-2xl border-2 border-ago-line overflow-hidden">
            <CardContent className="p-0">
              {/* Header with gradient */}
              <div className="bg-gradient-to-r from-ago-ink to-ago-ink p-4 text-white">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                      <Download className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">Install AGO Deliver</h3>
                      <p className="text-xs text-ago-muted">Get the best experience</p>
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
                <div className="mb-4">
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center gap-3 text-sm text-ago-ink">
                      <div className="w-8 h-8 bg-ago-sand rounded-full flex items-center justify-center flex-shrink-0">
                        <Wifi className="w-4 h-4 text-ago-green-deep" />
                      </div>
                      <span className="font-medium">Works offline – no internet needed</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-ago-ink">
                      <div className="w-8 h-8 bg-ago-sand rounded-full flex items-center justify-center flex-shrink-0">
                        <Bell className="w-4 h-4 text-ago-green-deep" />
                      </div>
                      <span className="font-medium">Get instant order notifications</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-ago-ink">
                      <div className="w-8 h-8 bg-ago-sand rounded-full flex items-center justify-center flex-shrink-0">
                        <Smartphone className="w-4 h-4 text-ago-green-deep" />
                      </div>
                      <span className="font-medium">Quick access from home screen</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-ago-ink">
                      <div className="w-8 h-8 bg-ago-sand rounded-full flex items-center justify-center flex-shrink-0">
                        <Zap className="w-4 h-4 text-ago-green-deep" />
                      </div>
                      <span className="font-medium">Faster loading & smoother experience</span>
                    </div>
                  </div>
                </div>

                {/* Platform-specific instructions (collapsible) */}
                {(!isInstallable || showInstructions) && (
                  <AnimatePresence>
                    <m.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="mb-4"
                    >
                      <div className="bg-ago-sand border border-ago-line rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xl">{platformInfo.icon}</span>
                          <span className="font-semibold text-sm text-ago-ink">
                            {platformInfo.platform} Installation:
                          </span>
                        </div>
                        <ol className="space-y-1.5">
                          {platformInfo.steps.map((step, index) => (
                            <li key={index} className="flex items-start gap-2 text-xs text-ago-ink">
                              <span className="flex-shrink-0 w-5 h-5 bg-ago-line rounded-full flex items-center justify-center text-ago-green-deep font-bold text-xs">
                                {index + 1}
                              </span>
                              <span className="pt-0.5">{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </m.div>
                  </AnimatePresence>
                )}

                {/* Install Button or Instructions Toggle */}
                {isInstallable && !showInstructions ? (
                  <div className="space-y-2">
                    <Button
                      onClick={handleInstallClick}
                      className="w-full bg-ago-green-deep hover:bg-ago-green-deep text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 group"
                    >
                      <Download className="w-4 h-4 mr-2 group-hover:animate-bounce" />
                      {platformInfo.buttonText}
                    </Button>

                    <button
                      onClick={() => setShowInstructions(true)}
                      className="w-full text-xs text-ago-muted hover:text-ago-ink transition-colors py-2 flex items-center justify-center gap-1"
                    >
                      <span>Show manual instructions</span>
                      <ChevronDown className="w-3 h-3" />
                    </button>

                    <button
                      onClick={handleDismissTemporary}
                      className="w-full text-sm text-ago-muted hover:text-ago-ink transition-colors py-2"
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
                        className="w-full bg-ago-green-deep hover:bg-ago-green-deep text-white font-semibold"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Try One-Click Install
                      </Button>
                    )}

                    <button
                      onClick={handleDismiss}
                      className="w-full text-sm text-ago-muted hover:text-ago-ink transition-colors py-2 font-medium"
                    >
                      Got it, thanks!
                    </button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </m.div>
      )}
    </AnimatePresence>
  );
};

export default PWAInstallPrompt;
