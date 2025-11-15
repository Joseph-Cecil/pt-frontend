// Firebase messaging service worker for background notifications
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

console.log('🚀 Firebase messaging service worker loading...');

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBq6B7TW7T-4ft346yaDkWfFCHr2POQgPc",
  authDomain: "agodeliver-b8ac8.firebaseapp.com",
  projectId: "agodeliver-b8ac8",
  storageBucket: "agodeliver-b8ac8.firebasestorage.app",
  messagingSenderId: "323213757951",
  appId: "1:323213757951:web:4bcb49b12cd2fbd505abca"
};

// Initialize Firebase
try {
  firebase.initializeApp(firebaseConfig);
  console.log('✅ Firebase initialized in service worker');
} catch (error) {
  console.error('❌ Firebase initialization failed:', error);
}

// Initialize Firebase Messaging
const messaging = firebase.messaging();

// ✅ Handle background messages (when app is closed/minimized)
messaging.onBackgroundMessage((payload) => {
  console.log('🔔 ===== BACKGROUND MESSAGE RECEIVED =====');
  console.log('📨 Payload:', JSON.stringify(payload, null, 2));
  console.log('📧 Title:', payload.notification?.title);
  console.log('📝 Body:', payload.notification?.body);
  console.log('📦 Data:', payload.data);
  console.log('=========================================');

  const notificationTitle = payload.notification?.title || 'AGO Deliver';
  const notificationOptions = {
    body: payload.notification?.body || 'You have a new notification',
    icon: '/logo.jpg',
    badge: '/logo.jpg',
    tag: payload.data?.orderId || payload.data?.type || 'ago-deliver-notification',
    requireInteraction: payload.data?.type === 'new_order',
    data: {
      ...payload.data,
      timestamp: Date.now(),
      url: payload.data?.orderId ? `/orders/${payload.data.orderId}` : '/orders'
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

  console.log('📢 Showing notification with options:', notificationOptions);

  return self.registration.showNotification(notificationTitle, notificationOptions)
    .then(() => {
      console.log('✅ Notification displayed successfully!');
    })
    .catch((error) => {
      console.error('❌ Failed to show notification:', error);
    });
});

// Handle notification click
self.addEventListener('notificationclick', (event) => {
  console.log('🖱️ Notification clicked!');
  console.log('   Action:', event.action);
  console.log('   Data:', event.notification.data);
  
  event.notification.close();

  const notificationData = event.notification.data || {};
  const url = notificationData.url || '/orders';

  if (event.action === 'dismiss') {
    console.log('📱 Notification dismissed by user');
    return;
  }

  // Open or focus app window
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        console.log(`🔍 Found ${clientList.length} open window(s)`);
        
        // If app is already open, focus it
        for (const client of clientList) {
          if (client.url.includes(self.location.origin) && 'focus' in client) {
            console.log('✅ Focusing existing window:', client.url);
            
            // Send navigation message to the client
            client.postMessage({
              type: 'NOTIFICATION_CLICK',
              payload: { url, data: notificationData }
            });
            
            return client.focus();
          }
        }
        
        // Otherwise, open a new window
        if (clients.openWindow) {
          console.log('🆕 Opening new window:', url);
          return clients.openWindow(url);
        }
      })
      .catch((error) => {
        console.error('❌ Error handling notification click:', error);
      })
  );
});

// Handle notification close
self.addEventListener('notificationclose', (event) => {
  console.log('📱 Notification closed:', event.notification.tag);
});

// Service worker lifecycle events
self.addEventListener('install', (event) => {
  console.log('📦 Firebase messaging SW installed');
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('🔄 Firebase messaging SW activated');
  event.waitUntil(self.clients.claim());
});

console.log('✅ Firebase messaging service worker loaded successfully');