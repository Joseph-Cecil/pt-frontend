// Firebase messaging service worker for background notifications
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

// Firebase configuration (will be injected by the main app)
const firebaseConfig = {
  apiKey: "AIzaSyBq6B7TW7T-4ft346yaDkWfFCHr2POQgPc",
  authDomain: "agodeliver-b8ac8.firebaseapp.com",
  projectId: "agodeliver-b8ac8",
  storageBucket: "agodeliver-b8ac8.firebasestorage.app",
  messagingSenderId: "323213757951",
  appId: "1:323213757951:web:your-app-id"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firebase Messaging
const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('Received background message:', payload);

  const notificationTitle = payload.notification?.title || 'AGO Deliver';
  const notificationOptions = {
    body: payload.notification?.body || 'You have a new notification',
    icon: '/logo.jpg',
    badge: '/logo.jpg',
    tag: payload.data?.type || 'ago-deliver-notification',
    requireInteraction: payload.data?.type === 'new_order',
    data: payload.data,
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
    ] : []
  };

  return self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handle notification click
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event);
  
  event.notification.close();

  if (event.action === 'view') {
    // Handle view action - navigate to order page
    const orderId = event.notification.data?.orderId;
    const url = orderId ? `/orders/${orderId}` : '/orders';
    
    event.waitUntil(
      clients.openWindow(url)
    );
  } else if (event.action === 'dismiss') {
    // Handle dismiss action - just close the notification
    return;
  } else {
    // Default click behavior - open the app
    event.waitUntil(
      clients.matchAll({ type: 'window' }).then((clientList) => {
        // If app is already open, focus it
        for (const client of clientList) {
          if (client.url.includes(self.location.origin) && 'focus' in client) {
            return client.focus();
          }
        }
        // Otherwise, open a new window
        if (clients.openWindow) {
          return clients.openWindow('/');
        }
      })
    );
  }
});

// Handle notification close
self.addEventListener('notificationclose', (event) => {
  console.log('Notification closed:', event);
  // You can add analytics or tracking here if needed
});

console.log('Firebase messaging service worker loaded successfully');
