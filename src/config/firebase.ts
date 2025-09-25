import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';

// Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY

  // const firebaseConfig = {
  //   apiKey: "AIzaSyBq6B7TW7T-4ft346yaDkWfFCHr2POQgPc",
  //   authDomain: "agodeliver-b8ac8.firebaseapp.com",
  //   projectId: "agodeliver-b8ac8",
  //   storageBucket: "agodeliver-b8ac8.firebasestorage.app",
  //   messagingSenderId: "323213757951",
  //   appId: "1:323213757951:web:4bcb49b12cd2fbd505abca",
  //   measurementId: "G-0XB7BKQZ78"
  // };
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Cloud Messaging and get a reference to the service
let messaging: any = null;

// Check if we're in a browser environment and messaging is supported
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  try {
    messaging = getMessaging(app);
  } catch (error) {
    console.error('Failed to initialize Firebase messaging:', error);
  }
}

export { messaging, getToken, onMessage };
export default app;
