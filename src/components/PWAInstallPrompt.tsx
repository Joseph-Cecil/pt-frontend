// components/PWAInstallPrompt.tsx

import React, { useState, useEffect, useCallback } from 'react';
import { Bell, Download, Share, Smartphone, X, Zap } from 'lucide-react';
import { m, AnimatePresence, useReducedMotion } from 'framer-motion';
import { usePWA } from '@/contexts/PWAContext';
import { cn } from '@/lib/utils';

interface PWAInstallPromptProps {
  className?: string;
}

const BENEFITS = [
  { icon: Smartphone, text: 'Opens straight from your home screen' },
  { icon: Bell, text: 'Order updates as notifications' },
  { icon: Zap, text: 'Loads quicker on low data' },
];

/**
 * Shown only when installing can actually happen: Chrome/Edge/Android's
 * one-tap install, or the Add to Home Screen guide in iOS Safari.
 */
const PWAInstallPrompt: React.FC<PWAInstallPromptProps> = ({ className = '' }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [installing, setInstalling] = useState(false);
  const reduceMotion = useReducedMotion();

  const {
    isInstallable,
    isIosSafari,
    shouldShowPrompt,
    install,
    dismissPrompt,
    dismissTemporarily,
    getInstallInstructions,
  } = usePWA();

  useEffect(() => {
    if (!shouldShowPrompt) {
      setIsVisible(false);
      return;
    }
    // Let the page settle before sliding in.
    const timer = window.setTimeout(() => setIsVisible(true), 2000);
    return () => window.clearTimeout(timer);
  }, [shouldShowPrompt]);

  const handleInstall = useCallback(async () => {
    setInstalling(true);
    await install();
    setInstalling(false);
  }, [install]);

  const showIosGuide = isIosSafari && !isInstallable;
  const steps = getInstallInstructions().steps;

  return (
    <AnimatePresence>
      {isVisible && (isInstallable || showIosGuide) && (
        <m.div
          role="dialog"
          aria-labelledby="pwa-install-title"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            'fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-sm md:left-auto md:right-6 md:mx-0',
            className
          )}
        >
          <div className="overflow-hidden rounded-[24px] border border-ago-line bg-white font-friendly text-ago-ink shadow-2xl">
            <div className="flex items-start gap-3 p-4 pb-3">
              <img
                src="/brand/agodeliver-app-icon-192.png?v=2"
                alt=""
                width={48}
                height={48}
                className="size-12 flex-shrink-0 rounded-[12px]"
              />
              <div className="min-w-0 flex-1 pt-0.5">
                <h3 id="pwa-install-title" className="font-display text-lg font-extrabold leading-tight">
                  Install AgoDeliver
                </h3>
                <p className="text-sm text-ago-muted">Free · no app store needed</p>
              </div>
              <button
                type="button"
                onClick={dismissTemporarily}
                className="-mr-1 -mt-1 flex size-11 flex-shrink-0 items-center justify-center rounded-full text-ago-muted transition-colors hover:bg-ago-sand hover:text-ago-ink"
                aria-label="Not now"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>

            {showIosGuide ? (
              <ol className="mx-4 space-y-2 rounded-2xl bg-ago-sand p-3">
                {steps.map((step, index) => (
                  <li key={step} className="flex items-start gap-2.5 text-sm">
                    <span className="flex size-6 flex-shrink-0 items-center justify-center rounded-full bg-ago-green-deep text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    <span className="pt-0.5">
                      {step}
                      {index === 0 && (
                        <Share className="mb-0.5 ml-1.5 inline size-4 text-ago-green-deep" aria-label="(Share icon)" />
                      )}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <ul className="space-y-2 px-4">
                {BENEFITS.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-3 text-sm font-medium">
                    <span className="flex size-8 flex-shrink-0 items-center justify-center rounded-full bg-ago-green-tint">
                      <Icon className="size-4 text-ago-green-deep" aria-hidden />
                    </span>
                    {text}
                  </li>
                ))}
              </ul>
            )}

            <div className="flex items-center gap-2 p-4">
              <button
                type="button"
                onClick={dismissPrompt}
                className="min-h-[44px] flex-1 rounded-full px-3 text-sm font-medium text-ago-muted transition-colors hover:text-ago-ink"
              >
                Don't ask again
              </button>
              {showIosGuide ? (
                <button
                  type="button"
                  onClick={dismissTemporarily}
                  className="min-h-[44px] flex-1 rounded-full bg-ago-green-deep px-4 text-sm font-bold text-white transition-colors hover:bg-ago-green"
                >
                  Got it
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleInstall}
                  disabled={installing}
                  className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-ago-green-deep px-4 text-sm font-bold text-white transition-colors hover:bg-ago-green disabled:opacity-70"
                >
                  <Download className="size-4" aria-hidden />
                  Install app
                </button>
              )}
            </div>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
};

export default PWAInstallPrompt;
