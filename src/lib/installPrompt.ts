/**
 * Captures Chrome/Edge/Android's `beforeinstallprompt` as early as possible.
 *
 * The browser fires it once per page load, often before React (and the
 * PWAProvider, which waits for auth) has mounted. Imported from main.tsx so
 * the listener is attached while the bundle evaluates; the hook reads the
 * stashed event whenever it mounts.
 */
export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt(): Promise<void>;
}

type Listener = () => void;

let deferred: BeforeInstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<Listener>();
const notify = () => listeners.forEach((listener) => listener());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    // Hold the mini-infobar back; the app shows its own prompt at a good moment.
    event.preventDefault();
    deferred = event as BeforeInstallPromptEvent;
    notify();
  });

  window.addEventListener("appinstalled", () => {
    installed = true;
    deferred = null;
    notify();
  });
}

export const getDeferredInstallPrompt = () => deferred;
export const wasInstalledThisSession = () => installed;

/** A deferred prompt can only be shown once; drop it after use. */
export const consumeDeferredInstallPrompt = () => {
  const event = deferred;
  deferred = null;
  notify();
  return event;
};

export const subscribeInstallPrompt = (listener: Listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
