// Enhanced Notification Service for FCM Integration
import pushNotificationService from './pushNotificationService';
import { 
  FCMNotificationData, 
  NotificationService, 
} from '../types/firebase';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

export interface NotificationOptions {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  requireInteraction?: boolean;
  data?: FCMNotificationData;
  actions?: Array<{
    action: string;
    title: string;
    icon?: string;
  }>;
}

export interface SendNotificationRequest {
  userId?: string;
  fcmToken?: string;
  notification: NotificationOptions;
  priority?: 'high' | 'normal';
}

export interface SendNotificationResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}

class NotificationServiceClass implements NotificationService {
  private isInitialized = false;

  constructor() {
    this.initialize();
  }

  private async initialize(): Promise<void> {
    try {
      // Initialize the push notification service
      if (pushNotificationService.isSupported()) {
        this.isInitialized = true;
        console.log('✅ Notification service initialized');
      } else {
        console.warn('⚠️ Push notifications not supported');
      }
    } catch (error) {
      console.error('❌ Failed to initialize notification service:', error);
    }
  }

  // Check if notifications are supported
  isSupported(): boolean {
    return pushNotificationService.isSupported();
  }

  // Check notification permission
  async checkNotificationPermission() {
    return pushNotificationService.checkNotificationPermission();
  }

  // Request notification permission
  async requestNotificationPermission(): Promise<boolean> {
    return pushNotificationService.requestNotificationPermission();
  }

  // Get current FCM token
  async getCurrentFCMToken(): Promise<string | null> {
    return pushNotificationService.getCurrentFCMToken();
  }

  // Subscribe to push notifications
  async subscribeToPushNotifications(authToken: string) {
    return pushNotificationService.subscribeToPushNotifications(authToken);
  }

  // Unsubscribe from push notifications
  async unsubscribeFromPushNotifications(authToken: string): Promise<boolean> {
    return pushNotificationService.unsubscribeFromPushNotifications(authToken);
  }

  // Get subscription status
  async getSubscriptionStatus(authToken: string) {
    return pushNotificationService.getSubscriptionStatus(authToken);
  }

  // Send test notification
  async sendTestNotification(authToken: string): Promise<boolean> {
    return pushNotificationService.sendTestNotification(authToken);
  }

  // Refresh FCM token
  async refreshFCMToken(): Promise<string | null> {
    return pushNotificationService.refreshFCMToken();
  }

  // Subscribe to token refresh events
  onTokenRefresh(callback: (token: string) => void): () => void {
    return pushNotificationService.onTokenRefresh(callback);
  }

  // Subscribe to FCM messages
  onMessage(callback: (payload: any) => void): () => void {
    return pushNotificationService.onMessage(callback);
  }

  // Send notification to specific user
  async sendNotificationToUser(
    authToken: string, 
    userId: string, 
    notification: NotificationOptions
  ): Promise<SendNotificationResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/notifications/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({
          userId,
          notification
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      return {
        success: true,
        messageId: result.messageId
      };
    } catch (error: any) {
      console.error('❌ Failed to send notification to user:', error);
      return {
        success: false,
        error: error.message || 'Failed to send notification'
      };
    }
  }

  // Send notification to multiple users
  async sendNotificationToUsers(
    authToken: string, 
    userIds: string[], 
    notification: NotificationOptions
  ): Promise<SendNotificationResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/notifications/send-bulk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({
          userIds,
          notification
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      return {
        success: true,
        messageId: result.messageId
      };
    } catch (error: any) {
      console.error('❌ Failed to send bulk notification:', error);
      return {
        success: false,
        error: error.message || 'Failed to send bulk notification'
      };
    }
  }

  // Send notification to all users with specific role
  async sendNotificationToRole(
    authToken: string, 
    role: string, 
    notification: NotificationOptions
  ): Promise<SendNotificationResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/notifications/send-to-role`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({
          role,
          notification
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      return {
        success: true,
        messageId: result.messageId
      };
    } catch (error: any) {
      console.error('❌ Failed to send notification to role:', error);
      return {
        success: false,
        error: error.message || 'Failed to send notification to role'
      };
    }
  }

  // Show local notification (for foreground messages)
  showLocalNotification(notification: NotificationOptions): void {
    if (!('Notification' in window) || Notification.permission !== 'granted') {
      console.warn('⚠️ Cannot show local notification: permission not granted');
      return;
    }

    try {
      const notificationOptions: NotificationOptions = {
        title: notification.title,
        body: notification.body,
        icon: notification.icon || '/brand/agodeliver-app-icon-192.png?v=2',
        badge: notification.badge || '/brand/badge-96.png?v=2',
        tag: notification.tag || 'ago-deliver-notification',
        requireInteraction: notification.requireInteraction || false,
        data: notification.data,
        actions: notification.actions
      };

      new Notification(notification.title, notificationOptions);
    } catch (error) {
      console.error('❌ Failed to show local notification:', error);
    }
  }

  // Handle notification click
  handleNotificationClick(notification: Notification): void {
    const data = notification.data as FCMNotificationData;
    
    if (data?.orderId) {
      // Navigate to order page
      window.location.href = `/orders/${data.orderId}`;
    } else if (data?.url) {
      // Navigate to custom URL
      window.location.href = data.url;
    } else {
      // Navigate to home page
      window.location.href = '/';
    }
  }

  // Cleanup
  cleanup(): void {
    pushNotificationService.cleanup();
  }
}

// Create and export singleton instance
export const notificationService = new NotificationServiceClass();
export default notificationService;
