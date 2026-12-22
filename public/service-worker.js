/* AGO Deliver — single service worker (PWA shell + FCM).
 * Do not register firebase-messaging-sw.js separately.
 */
const CACHE_NAME = "ago-deliver-v5";

// Vite dev-server modules change hash on every re-bundle. Serving them from
// cache mixes old and new copies of React and crashes lazy pages, so they
// always go straight to the network.
const DEV_MODULE = /^\/(@vite|@react-refresh|@fs|@id|node_modules|src)\//;
const urlsToCache = ["/", "/manifest.json", "/logo.jpg", "/offline.html"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
      .catch((error) => console.error("[SW] install cache failed", error))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      )
    )
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (url.origin !== location.origin) return;
  if (request.method !== "GET") return;
  if (DEV_MODULE.test(url.pathname)) return;

  // Never invent successful API responses offline — ordering needs the network.
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(JSON.stringify({ message: "Offline — try again when you get signal" }), {
            status: 503,
            headers: { "Content-Type": "application/json" },
          })
      )
    );
    return;
  }

  if (request.mode === "navigate" || request.destination === "document") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match("/offline.html"))
        )
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        fetch(request)
          .then((response) => {
            caches.open(CACHE_NAME).then((cache) => cache.put(request, response));
          })
          .catch(() => undefined);
        return cached;
      }
      return fetch(request).then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        return response;
      });
    })
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
  if (event.data?.type === "CLAIM_CLIENTS") self.clients.claim();
});

/* —— Firebase Cloud Messaging (background) —— */
importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js");

try {
  firebase.initializeApp({
    apiKey: "AIzaSyBq6B7TW7T-4ft346yaDkWfFCHr2POQgPc",
    authDomain: "agodeliver-b8ac8.firebaseapp.com",
    projectId: "agodeliver-b8ac8",
    storageBucket: "agodeliver-b8ac8.firebasestorage.app",
    messagingSenderId: "323213757951",
    appId: "1:323213757951:web:4bcb49b12cd2fbd505abca",
  });
  const messaging = firebase.messaging();
  messaging.onBackgroundMessage((payload) => {
    const title = payload.notification?.title || "AGO Deliver";
    const options = {
      body: payload.notification?.body || "You have a new notification",
      icon: "/logo.jpg",
      badge: "/logo.jpg",
      tag: payload.data?.orderId || payload.data?.type || "ago-deliver-notification",
      data: {
        ...payload.data,
        url: payload.data?.orderId
          ? `/order-status/${payload.data.orderId}`
          : "/order-status",
      },
    };
    return self.registration.showNotification(title, options);
  });
} catch (error) {
  console.error("[SW] Firebase messaging init failed", error);
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  if (event.action === "dismiss") return;
  const url = event.notification.data?.url || "/order-status";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.includes(self.location.origin) && "focus" in client) {
          client.postMessage({ type: "NOTIFICATION_CLICK", payload: { url } });
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
