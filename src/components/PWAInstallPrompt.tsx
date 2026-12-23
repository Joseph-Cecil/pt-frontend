// components/PWAInstallPrompt.tsx

import React, { useState, useEffect, useCallback } from 'react';
import { Download, X } from 'lucide-react';
import { m, AnimatePresence, useReducedMotion } from 'framer-motion';
import { usePWA } from '@/contexts/PWAContext';
import { cn } from '@/lib/utils';

interface PWAInstallPromptProps {
  className?: string;
}

/** Small "add to home screen" card; manual steps only when the browser can't install in one tap. */
const PWAInstallPrompt: React.FC<PWAInstallPromptProps> = ({ className = '' }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const reduceMotion = useReducedMotion();

  const {
    isInstallable,
    isInstalled,
    shouldShowPrompt,
    install,
    dismissPrompt,
    dismissTemporarily,
    getInstallInstructions,
  } = usePWA();

  useEffect(() => {
    if (shouldShowPrompt && !isInstalled) {
      const timer = setTimeout(() => setIsVisible(true), 2000);
      return () => clearTimeout(timer);
    }
    setIsVisible(false);
  }, [shouldShowPrompt, isInstalled]);

  const handleInstallClick = useCallback(async () => {
    if (!isInstallable) {
      setShowInstructions((v) => !v);
      return;
    }
    const success = await install();
    if (success) setIsVisible(false);
    else setShowInstructions(true);
  }, [install, isInstallable]);

  const handleDismiss = useCallback(() => {
    dismissPrompt();
    setIsVisible(false);
  }, [dismissPrompt]);

  const handleNotNow = useCallback(() => {
    dismissTemporarily();
    setIsVisible(false);
  }, [dismissTemporarily]);

  const platformInfo = getInstallInstructions();

  if (!shouldShowPrompt || isInstalled) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <m.div
          role="dialog"
          aria-label="Add AGO Deliver to your home screen"
          initial={reduceMotion ? false : { opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: 40 }}
          transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
          className={cn(
            'fixed bottom-4 left-3 right-3 z-50 mx-auto max-w-lg font-friendly md:left-auto md:right-4 md:w-96',
            className
          )}
        >
          <div className="rounded-[22px] border border-ago-line bg-white p-4 text-ago-ink shadow-[0_16px_40px_-12px_rgba(20,24,20,0.35)]">
            <div className="flex items-start gap-3">
              <img
                src="/logo.jpg"
                alt=""
                className="size-12 shrink-0 rounded-[14px] object-cover"
                width={48}
                height={48}
              />
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-extrabold leading-tight tracking-[-0.02em]">
                  Keep Ago on your home screen
                </p>
                <p className="mt-0.5 text-sm text-ago-muted">
                  One tap to order, and order updates straight to your phone.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDismiss}
                className="-mr-2 -mt-2 flex size-11 shrink-0 items-center justify-center rounded-full text-ago-muted transition-colors hover:bg-ago-sand hover:text-ago-ink"
                aria-label="Don't show this again"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>

            <AnimatePresence initial={false}>
              {showInstructions && (
                <m.ol
                  initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
                  className="mt-3 space-y-2 overflow-hidden rounded-2xl bg-ago-sand p-3"
                >
                  {platformInfo.steps.map((step, index) => (
                    <li key={step} className="flex items-start gap-2.5 text-sm">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-ago-green-deep">
                        {index + 1}
                      </span>
                      <span className="pt-0.5">{step}</span>
                    </li>
                  ))}
                </m.ol>
              )}
            </AnimatePresence>

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-ago-green px-4 text-[15px] font-bold text-white transition-transform hover:bg-ago-green-deep active:scale-[0.97]"
              >
                <Download className="size-4" aria-hidden />
                {isInstallable ? 'Add to home screen' : showInstructions ? 'Hide steps' : 'Show me how'}
              </button>
              <button
                type="button"
                onClick={handleNotNow}
                className="h-11 rounded-xl px-4 text-sm font-bold text-ago-muted transition-colors hover:bg-ago-sand hover:text-ago-ink"
              >
                Not now
              </button>
            </div>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
};

export default PWAInstallPrompt;
