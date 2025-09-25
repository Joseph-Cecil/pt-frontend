import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/auth/AuthProvider';
import pushNotificationService, { PushSubscriptionData } from '@/services/pushNotificationService';

export interface UsePushNotificationsReturn {
  isSupported: boolean;
  isSubscribed: boolean;
  isLoading: boolean;
  error: string | null;
  permission: 'granted' | 'denied' | 'default';
  subscribe: () => Promise<boolean>;
  unsubscribe: () => Promise<boolean>;
  sendTestNotification: () => Promise<boolean>;
  checkPermission: () => Promise<void>;
}

export const usePushNotifications = (): UsePushNotificationsReturn => {
  const { token } = useAuth();
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [permission, setPermission] = useState<'granted' | 'denied' | 'default'>('default');
  const [isSupported] = useState(pushNotificationService.isSupported());

  const checkPermission = useCallback(async () => {
    if (!isSupported) return;
    
    try {
      const permissionStatus = await pushNotificationService.checkNotificationPermission();
      setPermission(permissionStatus.granted ? 'granted' : permissionStatus.denied ? 'denied' : 'default');
    } catch (err) {
      console.error('Error checking notification permission:', err);
    }
  }, [isSupported]);

  const checkSubscriptionStatus = useCallback(async () => {
    if (!token || !isSupported) return;
    
    try {
      setIsLoading(true);
      const status = await pushNotificationService.getSubscriptionStatus(token);
      setIsSubscribed(status.hasSubscription);
    } catch (err) {
      console.error('Error checking subscription status:', err);
      setError('Failed to check subscription status');
    } finally {
      setIsLoading(false);
    }
  }, [token, isSupported]);

  const subscribe = useCallback(async (): Promise<boolean> => {
    if (!token || !isSupported) {
      setError('Push notifications not supported or user not authenticated');
      return false;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      const subscription = await pushNotificationService.subscribeToPushNotifications(token);
      if (subscription) {
        setIsSubscribed(true);
        setPermission('granted');
        return true;
      }
      return false;
    } catch (err: any) {
      console.error('Error subscribing to push notifications:', err);
      setError(err.message || 'Failed to subscribe to push notifications');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [token, isSupported]);

  const unsubscribe = useCallback(async (): Promise<boolean> => {
    if (!token || !isSupported) {
      setError('Push notifications not supported or user not authenticated');
      return false;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      const success = await pushNotificationService.unsubscribeFromPushNotifications(token);
      if (success) {
        setIsSubscribed(false);
        return true;
      }
      return false;
    } catch (err: any) {
      console.error('Error unsubscribing from push notifications:', err);
      setError(err.message || 'Failed to unsubscribe from push notifications');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [token, isSupported]);

  const sendTestNotification = useCallback(async (): Promise<boolean> => {
    if (!token || !isSupported) {
      setError('Push notifications not supported or user not authenticated');
      return false;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      const success = await pushNotificationService.sendTestNotification(token);
      if (!success) {
        setError('Failed to send test notification');
      }
      return success;
    } catch (err: any) {
      console.error('Error sending test notification:', err);
      setError(err.message || 'Failed to send test notification');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [token, isSupported]);

  // Initialize on mount
  useEffect(() => {
    if (isSupported) {
      checkPermission();
    }
  }, [isSupported, checkPermission]);

  // Check subscription status when token changes
  useEffect(() => {
    if (token && isSupported) {
      checkSubscriptionStatus();
    }
  }, [token, isSupported, checkSubscriptionStatus]);

  return {
    isSupported,
    isSubscribed,
    isLoading,
    error,
    permission,
    subscribe,
    unsubscribe,
    sendTestNotification,
    checkPermission
  };
};
