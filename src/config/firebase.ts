import { initializeApp, FirebaseApp } from 'firebase/app';
import { getMessaging, getToken, onMessage, Messaging, MessagePayload } from 'firebase/messaging';
import { FirebaseConfig } from '../types/firebase';

// Firebase configuration with validation
const firebaseConfig: FirebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY
};

// Validate Firebase configuration
const validateFirebaseConfig = (config: FirebaseConfig): void => {
  const requiredFields: (keyof FirebaseConfig)[] = [
    'apiKey', 'authDomain', 'projectId', 'storageBucket', 
    'messagingSenderId', 'appId', 'vapidKey'
  ];
  
  const missingFields = requiredFields.filter(field => !config[field]);
  
  if (missingFields.length > 0) {
    throw new Error(`Missing Firebase configuration: ${missingFields.join(', ')}`);
  }
};

// Initialize Firebase with error handling
let app: FirebaseApp;
let messaging: Messaging | null = null;

try {
  validateFirebaseConfig(firebaseConfig);
  app = initializeApp(firebaseConfig);
  
  // Initialize Firebase Cloud Messaging only in browser environment
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    messaging = getMessaging(app);
    console.log('✅ Firebase messaging initialized successfully');
  } else {
    console.warn('⚠️ Firebase messaging not available in this environment');
  }
} catch (error) {
  console.error('❌ Failed to initialize Firebase:', error);
  throw error;
}

// Token refresh callback storage
const tokenRefreshCallbacks: Set<(token: string) => void> = new Set();

// Note: onTokenRefresh is not available in v9 modular SDK
// Token refresh will be handled manually when needed

// Enhanced token retrieval with better error handling
export const getFCMToken = async (): Promise<string | null> => {
  if (!messaging) {
    throw new FCMError('Firebase messaging not initialized');
  }

  try {
    const token = await getToken(messaging, { 
      vapidKey: firebaseConfig.vapidKey 
    });
    
    if (!token) {
      console.warn('⚠️ No FCM token available');
      return null;
    }
    
    return token;
  } catch (error: any) {
    const fcmError = new FCMError(error.message || 'Failed to get FCM token');
    fcmError.code = error.code;
    throw fcmError;
  }
};

// Enhanced message listener with better error handling
export const onFCMMessage = (callback: (payload: MessagePayload) => void): (() => void) => {
  if (!messaging) {
    console.warn('⚠️ Firebase messaging not available');
    return () => {};
  }

  return onMessage(messaging, (payload) => {
    try {
      console.log('📨 FCM message received:', payload);
      callback(payload);
    } catch (error) {
      console.error('❌ Error handling FCM message:', error);
    }
  });
};

// Token refresh subscription (manual implementation since onTokenRefresh is not available in v9)
export const onFCMTokenRefresh = (callback: (token: string) => void): (() => void) => {
  tokenRefreshCallbacks.add(callback);
  
  return () => {
    tokenRefreshCallbacks.delete(callback);
  };
};

// Manual token refresh trigger
const triggerTokenRefresh = async (): Promise<string | null> => {
  try {
    const newToken = await getFCMToken();
    if (newToken) {
      console.log('🔄 FCM token refreshed manually:', newToken);
      tokenRefreshCallbacks.forEach(callback => callback(newToken));
    }
    return newToken;
  } catch (error) {
    console.error('❌ Failed to refresh FCM token manually:', error);
    return null;
  }
};

// Check if FCM is supported
export const isFCMSupported = (): boolean => {
  return typeof window !== 'undefined' && 
         'serviceWorker' in navigator && 
         'Notification' in window && 
         messaging !== null;
};

// Get Firebase configuration (for service worker)
export const getFirebaseConfig = (): FirebaseConfig => {
  return { ...firebaseConfig };
};

// Custom FCM Error class
export class FCMError extends Error {
  public code?: string;
  
  constructor(message: string, code?: string) {
    super(message);
    this.name = 'FCMError';
    this.code = code;
  }
}

export { messaging, getToken, onMessage, triggerTokenRefresh };
export default app;
