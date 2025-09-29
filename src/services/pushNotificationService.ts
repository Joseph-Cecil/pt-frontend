// Firebase Push Notification Service for AGO Deliver PWA
import { 
  messaging, 
  getToken, 
  onMessage, 
  getFCMToken, 
  onFCMMessage, 
  onFCMTokenRefresh, 
  triggerTokenRefresh,
  isFCMSupported,
  FCMError 
} from '../config/firebase';
import { 
  FCMTokenData, 
  NotificationPermission, 
  FCMStatusResponse, 
  NotificationService,
  FCMTokenSaveRequest,
  FCMTokenSaveResponse,
  ApiResponse
} from '../types/firebase';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

// Legacy interface for backward compatibility
export interface PushSubscriptionData {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

class PushNotificationService implements NotificationService {
  private vapidKey: string | null = null;
  private swRegistration: ServiceWorkerRegistration | null = null;
  private tokenRefreshUnsubscribe: (() => void) | null = null;
  private messageUnsubscribe: (() => void) | null = null;
  private tokenRefreshCallbacks: Set<(token: string) => void> = new Set();
  private messageCallbacks: Set<(payload: any) => void> = new Set();

  constructor() {
    this.initializeFirebaseMessaging();
  }

  private async initializeFirebaseMessaging(): Promise<void> {
    if (!messaging) {
      console.error('❌ Firebase messaging not initialized');
      return;
    }

    try {
      // Register the Firebase messaging service worker and keep the registration
      if ('serviceWorker' in navigator) {
        this.swRegistration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
        console.log('✅ Firebase messaging service worker registered successfully');
        
        // Send Firebase configuration to service worker
        if (this.swRegistration.active) {
          this.swRegistration.active.postMessage({
            type: 'FIREBASE_CONFIG',
            config: {
              apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
              authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
              projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
              storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
              messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
              appId: import.meta.env.VITE_FIREBASE_APP_ID
            }
          });
        }
      }

      // Set up token refresh listener
      this.tokenRefreshUnsubscribe = onFCMTokenRefresh((newToken) => {
        console.log('🔄 FCM token refreshed in service:', newToken);
        this.tokenRefreshCallbacks.forEach(callback => callback(newToken));
      });

      // Handle foreground messages
      this.messageUnsubscribe = onFCMMessage((payload) => {
        console.log('📨 Message received in foreground:', payload);
        
        // Notify all message callbacks
        this.messageCallbacks.forEach(callback => callback(payload));
        
        // Show notification in foreground if no custom handler
        if (payload.notification && this.messageCallbacks.size === 0) {
          this.showForegroundNotification(payload);
        }
      });
    } catch (error) {
      console.error('❌ Firebase messaging initialization failed:', error);
      throw new FCMError('Failed to initialize Firebase messaging', 'initialization_failed');
    }
  }

  private showForegroundNotification(payload: any): void {
    if (!payload.notification) return;

    const notificationTitle = payload.notification.title || 'AGO Deliver';
    const notificationOptions = {
      body: payload.notification.body || 'You have a new notification',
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

    // Show notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(notificationTitle, notificationOptions);
    }
  }

  private showUpdateNotification(): void {
    const banner = document.createElement('div');
    banner.innerHTML = `
      <div class="fixed bottom-4 right-4 bg-orange-600 text-white p-4 rounded-lg shadow-lg z-50 max-w-sm animate-slide-up">
        <p class="font-semibold mb-2">New version available</p>
        <p class="text-sm mb-3">Reload to get the latest improvements.</p>
        <div class="flex gap-2">
          <button id="fcm-update-now" class="px-4 py-2 bg-white text-orange-600 rounded hover:bg-gray-100 transition-colors">Reload</button>
          <button id="fcm-update-later" class="px-4 py-2 bg-orange-700 rounded hover:bg-orange-800 transition-colors">Later</button>
        </div>
      </div>`;
    document.body.appendChild(banner);
    document.getElementById('fcm-update-now')?.addEventListener('click', () => window.location.reload());
    document.getElementById('fcm-update-later')?.addEventListener('click', () => banner.remove());
  }

  async checkNotificationPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      throw new Error('This browser does not support notifications');
    }

    const permission = Notification.permission;
    return {
      granted: permission === 'granted',
      denied: permission === 'denied',
      default: permission === 'default'
    };
  }

  async requestNotificationPermission(): Promise<boolean> {
    try {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }

  async getVapidKey(): Promise<string> {
    if (this.vapidKey) {
      return this.vapidKey;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/push/firebase-config`);
      if (!response.ok) {
        throw new Error('Failed to get Firebase config');
      }
      const data = await response.json();
      this.vapidKey = data.vapidKey;
      return this.vapidKey;
    } catch (error) {
      console.error('Error getting Firebase config:', error);
      throw error;
    }
  }

  async subscribeToPushNotifications(token: string): Promise<FCMTokenData | null> {
    if (!messaging) {
      throw new Error('Firebase messaging not initialized');
    }

    try {
      const permission = await this.checkNotificationPermission();
      if (!permission.granted) {
        const granted = await this.requestNotificationPermission();
        if (!granted) {
          throw new Error('Notification permission denied');
        }
      }

      const vapidKey = await this.getVapidKey();
      if (!vapidKey) {
        throw new Error('Missing VAPID key configuration');
      }

      // Ensure we have a registration to scope FCM token generation
      if (!this.swRegistration) {
        this.swRegistration = await navigator.serviceWorker.getRegistration('/firebase-messaging-sw.js')
          || await navigator.serviceWorker.ready;
      }

      const fcmToken = await getToken(messaging, { vapidKey, serviceWorkerRegistration: this.swRegistration as any });

      if (!fcmToken) {
        throw new Error('Failed to get FCM token');
      }

      // Send FCM token to server
      const response = await fetch(`${API_BASE_URL}/api/push/fcm-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ fcmToken })
      });

      if (!response.ok) {
        throw new Error('Failed to save FCM token');
      }

      console.log('Successfully subscribed to FCM notifications');
      return { token: fcmToken };
    } catch (error: any) {
      const raw = error?.code ?? error?.message ?? String(error);
      const code = typeof raw === 'string' ? raw : JSON.stringify(raw);
      console.error('Error subscribing to FCM notifications:', code);
      // Surface common causes in a friendly way
      if (typeof code === 'string' && (code.includes('messaging/permission-blocked') || code.includes('denied'))) {
        throw new Error('Notification permission denied');
      }
      if (typeof code === 'string' && code.includes('messaging/unsupported-browser')) {
        throw new Error('This browser does not support push notifications');
      }
      if (typeof code === 'string' && code.includes('messaging/failed-serviceworker-registration')) {
        throw new Error('Service worker registration failed. Hard refresh and try again');
      }
      if (typeof code === 'string' && code.includes('messaging/token')) {
        throw new Error('Failed to get FCM token. Check VAPID key and Firebase config');
      }
      throw new Error('Push service error');
    }
  }

  async unsubscribeFromPushNotifications(token: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/push/fcm-token`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to remove FCM token');
      }

      console.log('Successfully unsubscribed from FCM notifications');
      return true;
    } catch (error) {
      console.error('Error unsubscribing from FCM notifications:', error);
      return false;
    }
  }

  async getSubscriptionStatus(token: string): Promise<{ hasFCMToken: boolean; hasPushSubscription: boolean; fcmToken: string | null; pushSubscription: any }> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/push/fcm-status`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to get FCM token status');
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting FCM token status:', error);
      return { hasFCMToken: false, hasPushSubscription: false, fcmToken: null, pushSubscription: null };
    }
  }

  async sendTestNotification(token: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/push/test`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to send test notification');
      }

      console.log('Test notification sent successfully');
      return true;
    } catch (error) {
      console.error('Error sending test notification:', error);
      return false;
    }
  }

  // Check if push notifications are supported
  isSupported(): boolean {
    return isFCMSupported();
  }

  // Get current FCM token with enhanced error handling
  async getCurrentFCMToken(): Promise<string | null> {
    try {
      return await getFCMToken();
    } catch (error) {
      console.error('❌ Error getting current FCM token:', error);
      return null;
    }
  }

  // Refresh FCM token
  async refreshFCMToken(): Promise<string | null> {
    try {
      // Use the manual token refresh trigger
      const newToken = await triggerTokenRefresh();
      if (newToken) {
        console.log('🔄 FCM token refreshed successfully');
        this.tokenRefreshCallbacks.forEach(callback => callback(newToken));
      }
      return newToken;
    } catch (error) {
      console.error('❌ Error refreshing FCM token:', error);
      return null;
    }
  }

  // Subscribe to token refresh events
  onTokenRefresh(callback: (token: string) => void): () => void {
    this.tokenRefreshCallbacks.add(callback);
    
    return () => {
      this.tokenRefreshCallbacks.delete(callback);
    };
  }

  // Subscribe to FCM messages
  onMessage(callback: (payload: any) => void): () => void {
    this.messageCallbacks.add(callback);
    
    return () => {
      this.messageCallbacks.delete(callback);
    };
  }

  // Cleanup method
  cleanup(): void {
    if (this.tokenRefreshUnsubscribe) {
      this.tokenRefreshUnsubscribe();
      this.tokenRefreshUnsubscribe = null;
    }
    
    if (this.messageUnsubscribe) {
      this.messageUnsubscribe();
      this.messageUnsubscribe = null;
    }
    
    this.tokenRefreshCallbacks.clear();
    this.messageCallbacks.clear();
  }
}

// Create and export a singleton instance
export const pushNotificationService = new PushNotificationService();
export default pushNotificationService;
