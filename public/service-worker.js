/* AgoDeliver — single service worker (PWA shell + FCM).
 * Do not register firebase-messaging-sw.js separately.
 *
 * A new version installs in the background and waits. The app shows an
 * "Update available" toast and posts SKIP_WAITING when the user taps Reload,
 * so nobody gets swapped onto new code mid-checkout.
 */
const VERSION = "v7";
const SHELL_CACHE = `ago-shell-${VERSION}`;
const ASSET_CACHE = `ago-assets-${VERSION}`;
const IMAGE_CACHE = `ago-images-${VERSION}`;
const KEEP = [SHELL_CACHE, ASSET_CACHE, IMAGE_CACHE];

// Caps keep phone storage flat however long the app is used.
const MAX_ASSETS = 80;
const MAX_IMAGES = 60;

const OFFLINE_URL = "/offline.html";
const SHELL_URLS = [
  OFFLINE_URL,
  "/manifest.json",
  "/brand/agodeliver-app-icon-192.png?v=2",
  "/brand/badge-96.png?v=2",
];

// Vite dev-server modules change hash on every re-bundle. Serving them from
// cache mixes old and new copies of React and crashes lazy pages, so they
// always go straight to the network.
const DEV_MODULE = /^\/(@vite|@react-refresh|@fs|@id|node_modules|src)\//;
// Vite build output: content-hashed, so a cached copy never goes stale.
const HASHED_ASSET = /^\/assets\//;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_URLS))
      .catch((error) => console.error("[SW] install cache failed", error))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(names.filter((name) => !KEEP.includes(name)).map((name) => caches.delete(name)))
      )
      .then(() => self.clients.claim())
  );
});

/** Drop the oldest entries once a cache passes its cap (keys are insertion-ordered). */
async function trimCache(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  if (keys.length <= max) return;
  await Promise.all(keys.slice(0, keys.length - max).map((key) => cache.delete(key)));
}

/** Only store complete, same-origin successes — never a 404 page or a partial video. */
function cacheable(response) {
  return response && response.ok && response.status === 200 && response.type === "basic";
}

async function putAndTrim(name, max, request, response) {
  const cache = await caches.open(name);
  await cache.put(request, response);
  await trimCache(name, max);
}

/** Hashed build files: cache first, fetch once. */
function cacheFirst(event, name, max) {
  const { request } = event;
  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request).then((response) => {
          if (cacheable(response)) {
            event.waitUntil(putAndTrim(name, max, request, response.clone()));
          }
          return response;
        })
    )
  );
}

/** Images and fonts: answer from cache, refresh in the background. */
function staleWhileRevalidate(event, name, max) {
  const { request } = event;
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (cacheable(response)) {
            event.waitUntil(putAndTrim(name, max, request, response.clone()));
          }
          return response;
        })
        .catch(() => cached || Response.error());
      return cached || network;
    })
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (url.origin !== location.origin) return;
  if (request.method !== "GET") return;
  if (DEV_MODULE.test(url.pathname)) return;
  if (request.headers.has("range")) return;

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

  // Pages: always the live index.html, so it never points at deleted chunks.
  // No signal → the on-brand offline page.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() =>
        caches.match(OFFLINE_URL).then(
          (offline) =>
            offline ||
            new Response("You dey offline. Try again when you get signal.", {
              status: 503,
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            })
        )
      )
    );
    return;
  }

  if (HASHED_ASSET.test(url.pathname)) {
    cacheFirst(event, ASSET_CACHE, MAX_ASSETS);
    return;
  }

  if (request.destination === "image" || request.destination === "font") {
    staleWhileRevalidate(event, IMAGE_CACHE, MAX_IMAGES);
    return;
  }

  // Everything else (manifest, robots, …): network, falling back to the shell cache.
  event.respondWith(fetch(request).catch(() => caches.match(request).then((r) => r || Response.error())));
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
    const title = payload.notification?.title || "AgoDeliver";
    const options = {
      body: payload.notification?.body || "You have a new notification",
      icon: "/brand/agodeliver-app-icon-192.png?v=2",
      badge: "/brand/badge-96.png?v=2",
      tag: payload.data?.orderId || payload.data?.type || "ago-deliver-notification",
      data: {
        ...payload.data,
        url: notificationUrl(payload.data),
      },
    };
    return self.registration.showNotification(title, options);
  });
} catch (error) {
  console.error("[SW] Firebase messaging init failed", error);
}

/** Deep link for a push: an explicit same-origin path wins, then the order, then My Orders. */
function notificationUrl(data) {
  const explicit = data?.url || data?.link || data?.click_action;
  if (typeof explicit === "string") {
    try {
      const target = new URL(explicit, self.location.origin);
      if (target.origin === self.location.origin) return target.pathname + target.search + target.hash;
    } catch {
      // fall through
    }
  }
  return data?.orderId ? `/order-status/${data.orderId}` : "/order-status";
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  if (event.action === "dismiss") return;
  const url = notificationUrl(event.notification.data);
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      const existing = list.find((client) => new URL(client.url).origin === self.location.origin);
      if (existing) {
        // The open app routes there client-side (NotificationClickBridge),
        // keeping its state instead of reloading.
        existing.postMessage({ type: "NOTIFICATION_CLICK", payload: { url } });
        return existing.focus();
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
