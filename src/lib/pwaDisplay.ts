const SESSION_KEY = "ago-pwa-splash-session";

/** True when running as an installed PWA (standalone / fullscreen / iOS home screen). */
export function isPwaStandalone(): boolean {
  if (typeof window === "undefined") return false;

  const mediaStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    window.matchMedia("(display-mode: window-controls-overlay)").matches;

  const iosStandalone =
    "standalone" in window.navigator &&
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);

  return mediaStandalone || iosStandalone;
}

export function hasShownPwaSplashThisSession(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export function markPwaSplashShown(): void {
  try {
    sessionStorage.setItem(SESSION_KEY, "1");
  } catch {
    // ignore quota / private mode
  }
}

/** Preview in a normal browser tab: append ?pwaSplash=1 */
export function forcePwaSplashPreview(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return new URLSearchParams(window.location.search).get("pwaSplash") === "1";
  } catch {
    return false;
  }
}

export function shouldShowPwaSplash(): boolean {
  if (forcePwaSplashPreview()) return true;
  return isPwaStandalone() && !hasShownPwaSplashThisSession();
}
