import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/auth/AuthProvider';
import pushNotificationService from '@/services/pushNotificationService';
import { 
  UsePushNotificationsReturn, 
  FCMTokenData, 
  FCMError 
} from '@/types/firebase';

// Remove duplicate interface since it's now imported from types

export const usePushNotifications = (): UsePushNotificationsReturn => {
  const { token } = useAuth();
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [permission, setPermission] = useState<'granted' | 'denied' | 'default'>('default');
  const [fcmToken, setFcmToken] = useState<string | null>(null);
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
      setIsSubscribed(status.hasFCMToken);
    } catch (err) {
      console.error('Error checking FCM token status:', err);
      setError('Failed to check FCM token status');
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
      
      const fcmTokenData = await pushNotificationService.subscribeToPushNotifications(token);
      if (fcmTokenData) {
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

  const refreshToken = useCallback(async (): Promise<string | null> => {
    if (!isSupported) {
      setError('Push notifications not supported');
      return null;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      const newToken = await pushNotificationService.refreshFCMToken();
      if (newToken) {
        setFcmToken(newToken);
        console.log('🔄 FCM token refreshed in hook');
      }
      return newToken;
    } catch (err: any) {
      console.error('Error refreshing FCM token:', err);
      setError(err.message || 'Failed to refresh FCM token');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [isSupported]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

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

  // Set up token refresh listener
  useEffect(() => {
    if (!isSupported) return;

    const unsubscribe = pushNotificationService.onTokenRefresh((newToken) => {
      setFcmToken(newToken);
      console.log('🔄 Token refreshed in hook:', newToken);
    });

    return unsubscribe;
  }, [isSupported]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Cleanup is handled by the service singleton
    };
  }, []);

  return {
    isSupported,
    isSubscribed,
    isLoading,
    error,
    permission,
    fcmToken,
    subscribe,
    unsubscribe,
    sendTestNotification,
    checkPermission,
    refreshToken,
    clearError
  };
};
