const PATTERNS = {
  /** A light tick: item added, toggle flipped. */
  tap: 12,
  /** Two quick pulses: order placed, payment confirmed. */
  success: [18, 60, 28],
  /** One firmer buzz: something went wrong. */
  error: [40, 50, 40],
} as const;

/**
 * Short vibration on phones that support it (Android Chrome; iOS ignores it).
 * Skipped when the user prefers reduced motion.
 */
export function haptic(kind: keyof typeof PATTERNS = "tap") {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  try {
    navigator.vibrate(PATTERNS[kind] as number | number[]);
  } catch {
    /* some browsers throw when called without a user gesture */
  }
}
