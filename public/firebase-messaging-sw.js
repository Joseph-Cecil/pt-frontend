// Firebase messaging service worker for background notifications
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

// Firebase configuration - will be set by the main app
let firebaseConfig = null;

// Listen for configuration from the main app
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'FIREBASE_CONFIG') {
    firebaseConfig = event.data.config;
    console.log('Firebase config received in service worker');
  }
});

// Default configuration (fallback)
const defaultFirebaseConfig = {
  apiKey: "AIzaSyBq6B7TW7T-4ft346yaDkWfFCHr2POQgPc",
  authDomain: "agodeliver-b8ac8.firebaseapp.com",
  projectId: "agodeliver-b8ac8",
  storageBucket: "agodeliver-b8ac8.firebasestorage.app",
  messagingSenderId: "323213757951",
  appId: "1:323213757951:web:your-app-id"
};

// Initialize Firebase with fallback
const config = firebaseConfig || defaultFirebaseConfig;
firebase.initializeApp(config);

// Initialize Firebase Messaging
const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('📨 Received background message:', payload);

  const notificationTitle = payload.notification?.title || 'AGO Deliver';
  const notificationOptions = {
    body: payload.notification?.body || 'You have a new notification',
    icon: '/logo.jpg',
    badge: '/logo.jpg',
    tag: payload.data?.type || 'ago-deliver-notification',
    requireInteraction: payload.data?.type === 'new_order',
    data: {
      ...payload.data,
      timestamp: Date.now(),
      url: payload.data?.orderId ? `/orders/${payload.data.orderId}` : '/'
    },
    actions: payload.data?.type === 'new_order' ? [
      {
        action: 'view',
        title: 'View Order',
        icon: '/logo.jpg'
      },
      {
        action: 'dismiss',
        title: 'Dismiss'
      }
    ] : [],
    vibrate: [200, 100, 200],
    silent: false
  };

  return self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handle notification click
self.addEventListener('notificationclick', (event) => {
  console.log('🔔 Notification clicked:', event);
  
  event.notification.close();

  const notificationData = event.notification.data || {};
  const url = notificationData.url || '/';

  if (event.action === 'view') {
    // Handle view action - navigate to specific page
    event.waitUntil(
      clients.openWindow(url)
    );
  } else if (event.action === 'dismiss') {
    // Handle dismiss action - just close the notification
    console.log('📱 Notification dismissed');
    return;
  } else {
    // Default click behavior - open the app
    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
        // If app is already open, focus it and navigate to the URL
        for (const client of clientList) {
          const urlString = typeof client.url === 'string' ? client.url : '';
          if (urlString.includes(self.location.origin) && 'focus' in client) {
            // Send message to the client to navigate to the URL
            client.postMessage({
              type: 'NOTIFICATION_CLICK',
              payload: { url, data: notificationData }
            });
            return client.focus();
          }
        }
        // Otherwise, open a new window
        if (clients.openWindow) {
          return clients.openWindow(url);
        }
      })
    );
  }
});

// Handle notification close
self.addEventListener('notificationclose', (event) => {
  console.log('📱 Notification closed:', event);
  // You can add analytics or tracking here if needed
});

// Handle service worker activation
self.addEventListener('activate', (event) => {
  console.log('🔄 Service worker activated');
  event.waitUntil(self.clients.claim());
});

// Handle service worker installation
self.addEventListener('install', (event) => {
  console.log('📦 Service worker installed');
  self.skipWaiting();
});

// Send configuration to service worker from main app
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'FIREBASE_CONFIG') {
    firebaseConfig = event.data.config;
    console.log('✅ Firebase config received in service worker');
  }
});

console.log('✅ Firebase messaging service worker loaded successfully');
