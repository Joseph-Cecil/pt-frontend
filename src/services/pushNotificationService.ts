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
      // Register the Firebase messaging service worker
      if ('serviceWorker' in navigator) {
        // Check for existing registrations
        const registrations = await navigator.serviceWorker.getRegistrations();
        console.log(`🔍 Found ${registrations.length} service worker(s)`);
        
        // Register Firebase messaging service worker
        this.swRegistration = await navigator.serviceWorker.register(
          '/firebase-messaging-sw.js',
          { scope: '/' }
        );
        
        console.log('✅ Firebase messaging SW registered:', this.swRegistration.scope);
        
        // Wait for it to be ready
        await navigator.serviceWorker.ready;
        console.log('✅ Firebase messaging SW ready');
      }

      // Set up token refresh listener
      this.tokenRefreshUnsubscribe = onFCMTokenRefresh((newToken) => {
        console.log('🔄 FCM token refreshed:', newToken.substring(0, 20) + '...');
        this.tokenRefreshCallbacks.forEach(callback => callback(newToken));
      });

      // Handle foreground messages (when app is open)
      this.messageUnsubscribe = onFCMMessage((payload) => {
        console.log('📨 ===== FOREGROUND MESSAGE RECEIVED =====');
        console.log('   📧 Title:', payload.notification?.title);
        console.log('   📝 Body:', payload.notification?.body);
        console.log('   📦 Data:', payload.data);
        console.log('=========================================');
        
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

    console.log('📢 Showing foreground notification...');

    const notificationTitle = payload.notification.title || 'AGO Deliver';
    const notificationOptions = {
      body: payload.notification.body || 'You have a new notification',
      icon: '/logo.jpg',
      badge: '/logo.jpg',
      tag: payload.data?.orderId || payload.data?.type || 'ago-deliver-notification',
      requireInteraction: payload.data?.type === 'new_order',
      data: payload.data,
      vibrate: [200, 100, 200]
    };

    // Check permission
    if ('Notification' in window && Notification.permission === 'granted') {
      const notification = new Notification(notificationTitle, notificationOptions);
      
      notification.onclick = () => {
        console.log('🖱️ Foreground notification clicked');
        const url = payload.data?.orderId ? `/orders/${payload.data.orderId}` : '/orders';
        window.focus();
        window.location.href = url;
        notification.close();
      };
      
      console.log('✅ Foreground notification shown');
    } else {
      console.warn('⚠️ Notification permission not granted');
    }
  }

  async checkNotificationPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      throw new Error('This browser does not support notifications');
    }

    const permission = Notification.permission;
    console.log('🔔 Notification permission:', permission);
    
    return {
      granted: permission === 'granted',
      denied: permission === 'denied',
      default: permission === 'default'
    };
  }

  async requestNotificationPermission(): Promise<boolean> {
    try {
      console.log('📢 Requesting notification permission...');
      const permission = await Notification.requestPermission();
      console.log('📢 Permission result:', permission);
      return permission === 'granted';
    } catch (error) {
      console.error('❌ Error requesting notification permission:', error);
      return false;
    }
  }

  async getVapidKey(): Promise<string> {
    console.log('🔍 Getting VAPID key...');
    console.log('   Cached key exists:', !!this.vapidKey);
    
    if (this.vapidKey) {
      console.log('   Using cached VAPID key');
      return this.vapidKey;
    }
  
    // Try environment variable first
    const envVapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
    console.log('   Environment variable exists:', !!envVapidKey);
    console.log('   Environment variable type:', typeof envVapidKey);
    
    if (envVapidKey) {
      this.vapidKey = envVapidKey;
      console.log('✅ VAPID key loaded from environment');
      console.log('   Key starts with:', this.vapidKey.substring(0, 5));
      console.log('   Key length:', this.vapidKey.length);
      return this.vapidKey;
    }
  
    // Fallback: fetch from backend
    try {
      console.log('   Fetching from backend:', `${API_BASE_URL}/api/push/firebase-config`);
      const response = await fetch(`${API_BASE_URL}/api/push/firebase-config`);
      
      console.log('   Backend response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`Failed to get Firebase config: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('   Backend response data:', data);
      console.log('   vapidKey in response:', !!data.vapidKey);
      console.log('   vapidKey type:', typeof data.vapidKey);
      
      if (!data.vapidKey) {
        throw new Error('Backend returned empty VAPID key');
      }
      
      this.vapidKey = data.vapidKey;
      console.log('✅ VAPID key retrieved from backend');
      console.log('   Key starts with:', this.vapidKey.substring(0, 5));
      console.log('   Key length:', this.vapidKey.length);
      
      return this.vapidKey;
    } catch (error: any) {
      console.error('❌ Error getting Firebase config:', error);
      console.error('   Error message:', error.message);
      throw error;
    }
  }

  async subscribeToPushNotifications(token: string): Promise<FCMTokenData | null> {
    if (!messaging) {
      throw new Error('Firebase messaging not initialized');
    }
  
    try {
      console.log('📝 Starting FCM subscription process...');
      
      // Check permission
      const permission = await this.checkNotificationPermission();
      if (!permission.granted) {
        console.log('⚠️ Permission not granted, requesting...');
        const granted = await this.requestNotificationPermission();
        if (!granted) {
          throw new Error('Notification permission denied');
        }
      }
  
      // Get VAPID key
      console.log('🔑 About to get VAPID key...');
      const vapidKey = await this.getVapidKey();
      
      // ✅ ADD DETAILED LOGGING HERE
      console.log('🔑 VAPID key received from getVapidKey():');
      console.log('   Value:', vapidKey);
      console.log('   Type:', typeof vapidKey);
      console.log('   Truthy:', !!vapidKey);
      console.log('   Length:', vapidKey?.length);
      console.log('   Starts with:', vapidKey?.substring(0, 10));
      
      if (!vapidKey) {
        console.error('❌ VAPID key is falsy!');
        console.error('   vapidKey === null:', vapidKey === null);
        console.error('   vapidKey === undefined:', vapidKey === undefined);
        console.error('   vapidKey === "":', vapidKey === '');
        throw new Error('Missing VAPID key configuration');
      }
  
      console.log('✅ VAPID key validation passed');
  
      // Ensure we have a registration
      if (!this.swRegistration) {
        console.log('⚠️ No SW registration, getting one...');
        this.swRegistration = await navigator.serviceWorker.getRegistration('/firebase-messaging-sw.js')
          || await navigator.serviceWorker.ready;
      }
  
      console.log('🔑 Getting FCM token from Firebase...');
      const fcmToken = await getToken(messaging, { 
        vapidKey, 
        serviceWorkerRegistration: this.swRegistration as any 
      });
  
      if (!fcmToken) {
        throw new Error('Failed to get FCM token from Firebase');
      }
  
      console.log('✅ FCM token received:', fcmToken.substring(0, 20) + '...');
  
      // Send FCM token to server
      console.log('📤 Sending FCM token to server...');
      const response = await fetch(`${API_BASE_URL}/api/push/fcm-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ fcmToken })
      });
  
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save FCM token');
      }
  
      console.log('✅ Successfully subscribed to FCM notifications');
      return { token: fcmToken };
      
    } catch (error: any) {
      const raw = error?.code ?? error?.message ?? String(error);
      const code = typeof raw === 'string' ? raw : JSON.stringify(raw);
      console.error('❌ Error subscribing to FCM notifications:', code);
      console.error('   Full error object:', error);
      
      // Surface common causes in a friendly way
      if (typeof code === 'string' && (code.includes('messaging/permission-blocked') || code.includes('denied'))) {
        throw new Error('Notification permission denied');
      }
      if (typeof code === 'string' && code.includes('messaging/unsupported-browser')) {
        throw new Error('This browser does not support push notifications');
      }
      if (typeof code === 'string' && code.includes('messaging/failed-serviceworker-registration')) {
        throw new Error('Service worker registration failed. Please refresh and try again');
      }
      if (typeof code === 'string' && code.includes('messaging/token')) {
        throw new Error('Failed to get FCM token. Check VAPID key and Firebase config');
      }
      throw new Error(error.message || 'Push service error');
    }
  }

  async unsubscribeFromPushNotifications(token: string): Promise<boolean> {
    try {
      console.log('📤 Unsubscribing from FCM notifications...');
      
      const response = await fetch(`${API_BASE_URL}/api/push/fcm-token`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to remove FCM token');
      }

      console.log('✅ Successfully unsubscribed from FCM notifications');
      return true;
    } catch (error) {
      console.error('❌ Error unsubscribing from FCM notifications:', error);
      return false;
    }
  }

  async getSubscriptionStatus(token: string): Promise<{ 
    hasFCMToken: boolean; 
    hasPushSubscription: boolean; 
    fcmToken: string | null; 
    pushSubscription: any 
  }> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/push/fcm-status`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to get FCM token status');
      }

      const status = await response.json();
      console.log('📊 FCM status:', status.hasFCMToken ? 'Subscribed' : 'Not subscribed');
      return status;
      
    } catch (error) {
      console.error('❌ Error getting FCM token status:', error);
      return { 
        hasFCMToken: false, 
        hasPushSubscription: false, 
        fcmToken: null, 
        pushSubscription: null 
      };
    }
  }

  async sendTestNotification(token: string): Promise<boolean> {
    try {
      console.log('🔔 Sending test notification...');
      
      const response = await fetch(`${API_BASE_URL}/api/push/test`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to send test notification');
      }

      console.log('✅ Test notification sent successfully');
      return true;
    } catch (error) {
      console.error('❌ Error sending test notification:', error);
      return false;
    }
  }

  // Check if push notifications are supported
  isSupported(): boolean {
    const supported = isFCMSupported();
    console.log('🔍 FCM supported:', supported);
    return supported;
  }

  // Get current FCM token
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
      console.log('🔄 Refreshing FCM token...');
      const newToken = await triggerTokenRefresh();
      if (newToken) {
        console.log('✅ FCM token refreshed successfully');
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