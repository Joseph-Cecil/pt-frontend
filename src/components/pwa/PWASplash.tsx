import { useEffect, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import {
  forcePwaSplashPreview,
  markPwaSplashShown,
  shouldShowPwaSplash,
} from "@/lib/pwaDisplay";

// Long enough for the wordmark to land, short enough that launch feels instant.
const MIN_VISIBLE_MS = 650;
const EXIT_MS = 320;
const easeLuxury = [0.22, 1, 0.36, 1] as const;

type PWASplashProps = {
  /** Keep splash up until auth (or other boot) is ready. */
  ready?: boolean;
};

/**
 * Cold-start intro for installed PWA only.
 * Plays once per browser session, then yields to the app.
 *
 * Prefers the inline HTML `#ago-pwa-boot` splash for zero-latency paint;
 * falls back to a React intro when that node is absent (e.g. preview mode).
 */
const PWASplash = ({ ready = true }: PWASplashProps) => {
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => shouldShowPwaSplash());
  const [ownsPaint, setOwnsPaint] = useState(false);
  const [minElapsed, setMinElapsed] = useState(false);

  useEffect(() => {
    if (!visible) return;

    const boot = document.getElementById("ago-pwa-boot");
    const bootVisible =
      !!boot && window.getComputedStyle(boot).display !== "none";
    // HTML splash already on screen → leave it in place until exit.
    // Otherwise React paints the intro itself.
    setOwnsPaint(!bootVisible);

    if (!forcePwaSplashPreview()) {
      markPwaSplashShown();
    }

    const hold = reduceMotion ? 200 : MIN_VISIBLE_MS;
    const timer = window.setTimeout(() => setMinElapsed(true), hold);
    return () => window.clearTimeout(timer);
  }, [visible, reduceMotion]);

  useEffect(() => {
    if (!visible || !minElapsed || !ready) return;

    const boot = document.getElementById("ago-pwa-boot");
    const bootVisible =
      !!boot && window.getComputedStyle(boot).display !== "none";
    if (bootVisible && boot) {
      boot.style.transition = `opacity ${EXIT_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`;
      boot.style.opacity = "0";
      const done = window.setTimeout(() => {
        boot.remove();
        setVisible(false);
      }, EXIT_MS);
      return () => window.clearTimeout(done);
    }

    if (boot) boot.remove();
    setVisible(false);
  }, [visible, minElapsed, ready]);

  // Boot splash is handling visuals; React only orchestrates lifecycle.
  if (!ownsPaint) return null;

  return (
    <AnimatePresence>
      {visible && (
        <m.div
          key="pwa-splash"
          role="presentation"
          aria-hidden="true"
          className="fixed inset-0 z-[10000] flex items-center justify-center overflow-hidden"
          style={{
            background: "#0E7C4A",
          }}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: EXIT_MS / 1000, ease: easeLuxury }}
        >
          <div className="relative flex flex-col items-center px-8 text-center">
            <m.div
              className="font-display text-[clamp(2.75rem,8vw,4.25rem)] font-extrabold leading-none tracking-[-0.03em]"
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, y: 14, filter: "blur(6px)" }
              }
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.45, ease: easeLuxury }}
            >
              <span className="text-white">Ago</span>
              <span className="text-ago-sun">Deliver</span>
            </m.div>

            <m.div
              className="mt-6 h-1 w-16 origin-center rounded-full bg-ago-sun"
              initial={reduceMotion ? false : { scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{
                duration: 0.4,
                ease: easeLuxury,
                delay: reduceMotion ? 0 : 0.2,
              }}
            />
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
};

export default PWASplash;
