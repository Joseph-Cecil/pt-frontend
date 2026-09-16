/* Deprecated dual-SW shim.
 * AGO Deliver uses a single worker at /service-worker.js (PWA + FCM).
 * Unregister this registration if an old client still points here.
 */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    self.registration
      .unregister()
      .then(() => self.clients.claim())
      .catch(() => undefined)
  );
});
