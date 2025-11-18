// public/sw.js - FIXED VERSION

const CACHE_NAME = 'ago-deliver-v3';
const urlsToCache = [
  '/',
  '/manifest.json',
  '/logo.jpg',
  '/offline.html' // Add an offline fallback page
];

// ============================================
// Install Event - Cache Resources
// ============================================
self.addEventListener('install', (event) => {
  console.log('📦 [SW] Installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('✅ [SW] Cache opened');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        console.log('✅ [SW] Installed successfully');
        // ❌ REMOVED: self.skipWaiting() - Don't auto-activate!
        // This was causing automatic reloads
      })
      .catch((error) => {
        console.error('❌ [SW] Installation failed:', error);
      })
  );
});

// ============================================
// Activate Event - Clean Old Caches
// ============================================
self.addEventListener('activate', (event) => {
  console.log('🔄 [SW] Activating...');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ [SW] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('✅ [SW] Activated successfully');
      // ⚠️ Only claim clients when explicitly told to
      // Don't auto-claim on every activation
      // return self.clients.claim();
    })
  );
});

// ============================================
// Fetch Event - Network First, Cache Fallback
// ============================================
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip cross-origin requests
  if (url.origin !== location.origin) {
    return;
  }

  // Skip API requests - always fetch fresh
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request).catch(() => {
        return new Response(
          JSON.stringify({ error: 'Offline - API unavailable' }),
          { headers: { 'Content-Type': 'application/json' } }
        );
      })
    );
    return;
  }

  // For navigation requests (HTML pages)
  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(
      fetch(request)
        .then(response => {
          // Cache the new version
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(request, responseClone);
          });
          return response;
        })
        .catch(() => {
          // Fallback to cache
          return caches.match(request)
            .then(cached => cached || caches.match('/offline.html'));
        })
    );
    return;
  }

  // For other requests - Cache First, Network Fallback
  event.respondWith(
    caches.match(request)
      .then(cached => {
        if (cached) {
          // Return cached version immediately
          // But also fetch and update cache in background
          fetch(request).then(response => {
            caches.open(CACHE_NAME).then(cache => {
              cache.put(request, response);
            });
          }).catch(() => {}); // Silently fail background update
          
          return cached;
        }
        
        // Not in cache, fetch from network
        return fetch(request).then(response => {
          // Cache for next time
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(request, responseClone);
          });
          return response;
        });
      })
  );
});

// ============================================
// Message Event - Handle Update Requests
// ============================================
self.addEventListener('message', (event) => {
  console.log('📨 [SW] Message received:', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    console.log('🔄 [SW] Skipping waiting - will reload app');
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'CLAIM_CLIENTS') {
    console.log('🔄 [SW] Claiming clients');
    self.clients.claim();
  }
});

// ============================================
// Background Sync
// ============================================
self.addEventListener('sync', (event) => {
  console.log('🔄 [SW] Background sync:', event.tag);
  
  if (event.tag === 'background-sync') {
    event.waitUntil(
      console.log('Performing background sync...')
    );
  }
});

console.log('✅ [SW] Service Worker script loaded');