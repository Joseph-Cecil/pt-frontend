import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/** Saved offsets per history entry, for back/forward. */
const positions = new Map<string, number>();

/** How long to keep trying while the next page mounts (exit animation + lazy chunk). */
const SETTLE_MS = 1500;
/** Longer than the 200ms route exit animation in Layout and LazyRoute. */
const EXIT_MS = 400;

/**
 * Router-level scroll manager, mounted once so it covers every route,
 * including the auth pages that render without Layout.
 *
 * - New navigation (PUSH/REPLACE) to another pathname: top of the page.
 * - Back/forward (POP): return to where that entry was left.
 * - #hash: scroll to the anchor once it exists.
 * - Search-param-only changes (filters, tabs, sort) keep the position.
 *
 * Pages animate out for ~200ms before the next one mounts, so each target is
 * re-applied every frame until the new page can hold it, or the user scrolls.
 */
const ScrollToTop = () => {
  const location = useLocation();
  const navType = useNavigationType();
  const keyRef = useRef(location.key);

  // We restore POP positions ourselves; the browser's own attempt fires while
  // the old page is still on screen and lands in the wrong place.
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      const previous = window.history.scrollRestoration;
      window.history.scrollRestoration = "manual";
      return () => {
        window.history.scrollRestoration = previous;
      };
    }
  }, []);

  useEffect(() => {
    const save = () => positions.set(keyRef.current, window.scrollY);
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, []);

  useLayoutEffect(() => {
    keyRef.current = location.key;

    const hashId = location.hash ? decodeURIComponent(location.hash.slice(1)) : "";
    const savedY = navType === "POP" ? positions.get(location.key) : undefined;

    const target = (): number | null => {
      if (hashId) {
        const el = document.getElementById(hashId);
        if (!el) return null;
        // Respect scroll-margin-top so anchors clear the sticky header.
        const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
        return el.getBoundingClientRect().top + window.scrollY - margin;
      }
      return savedY ?? 0;
    };

    // A fresh POP entry we never saw (e.g. after reload) keeps whatever it has.
    if (navType === "POP" && savedY === undefined && !hashId) return;

    let frame = 0;
    let cancelled = false;
    const started = performance.now();
    const stop = () => {
      cancelled = true;
    };
    // Any deliberate input wins over our restore.
    const inputs = ["wheel", "touchstart", "keydown", "mousedown"] as const;
    inputs.forEach((e) => window.addEventListener(e, stop, { passive: true, once: true }));

    const apply = () => {
      if (cancelled) return;
      const y = target();
      if (y !== null) {
        const maxY = document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo({ top: Math.min(y, Math.max(maxY, 0)), behavior: "instant" as ScrollBehavior });
        // Done once the page is tall enough to hold the offset and the old
        // page has finished its exit animation.
        if (maxY >= y && performance.now() - started > EXIT_MS) return;
      }
      if (performance.now() - started < SETTLE_MS) frame = requestAnimationFrame(apply);
    };
    apply();

    return () => {
      cancelAnimationFrame(frame);
      inputs.forEach((e) => window.removeEventListener(e, stop));
    };
    // Search params deliberately excluded: filters and tabs keep the position.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.hash]);

  return null;
};

export default ScrollToTop;
