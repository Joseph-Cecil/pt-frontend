import React, { useState, useEffect } from 'react';
import { useAuth } from '../auth/AuthProvider';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Checkbox } from './ui/checkbox';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Bell, BellOff, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const NotificationSettings: React.FC = () => {
  const { 
    notificationPermission, 
    requestNotificationPermission, 
    subscribeToPushNotifications, 
    unsubscribeFromPushNotifications 
  } = useAuth();
  
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState<'idle' | 'checking' | 'subscribed' | 'unsubscribed'>('idle');

  useEffect(() => {
    checkSubscriptionStatus();
  }, []);

  const checkSubscriptionStatus = async () => {
    setSubscriptionStatus('checking');
    try {
      if ('serviceWorker' in navigator && 'PushManager' in window) {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        setSubscriptionStatus(subscription ? 'subscribed' : 'unsubscribed');
        setIsSubscribed(!!subscription);
      } else {
        setSubscriptionStatus('unsubscribed');
        setIsSubscribed(false);
      }
    } catch (error) {
      console.error('Error checking subscription status:', error);
      setSubscriptionStatus('unsubscribed');
      setIsSubscribed(false);
    }
  };

  const handlePermissionRequest = async () => {
    setIsLoading(true);
    try {
      const granted = await requestNotificationPermission();
      if (granted) {
        await handleSubscriptionToggle(true);
      }
    } catch (error) {
      console.error('Error requesting permission:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubscriptionToggle = async (enabled: boolean) => {
    setIsLoading(true);
    try {
      if (enabled) {
        const success = await subscribeToPushNotifications();
        if (success) {
          setIsSubscribed(true);
          setSubscriptionStatus('subscribed');
        }
      } else {
        const success = await unsubscribeFromPushNotifications();
        if (success) {
          setIsSubscribed(false);
          setSubscriptionStatus('unsubscribed');
        }
      }
    } catch (error) {
      console.error('Error toggling subscription:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getPermissionStatusDisplay = () => {
    switch (notificationPermission) {
      case 'granted':
        return { text: 'Granted', color: 'bg-green-100 text-green-800', icon: <CheckCircle className="w-4 h-4" /> };
      case 'denied':
        return { text: 'Denied', color: 'bg-red-100 text-red-800', icon: <XCircle className="w-4 h-4" /> };
      case 'default':
        return { text: 'Not Requested', color: 'bg-gray-100 text-gray-800', icon: <AlertCircle className="w-4 h-4" /> };
      default:
        return { text: 'Unknown', color: 'bg-gray-100 text-gray-800', icon: <AlertCircle className="w-4 h-4" /> };
    }
  };

  const getSubscriptionStatusDisplay = () => {
    switch (subscriptionStatus) {
      case 'checking':
        return { text: 'Checking...', color: 'bg-blue-100 text-blue-800', icon: <AlertCircle className="w-4 h-4" /> };
      case 'subscribed':
        return { text: 'Active', color: 'bg-green-100 text-green-800', icon: <CheckCircle className="w-4 h-4" /> };
      case 'unsubscribed':
        return { text: 'Inactive', color: 'bg-gray-100 text-gray-800', icon: <BellOff className="w-4 h-4" /> };
      default:
        return { text: 'Unknown', color: 'bg-gray-100 text-gray-800', icon: <AlertCircle className="w-4 h-4" /> };
    }
  };

  const permissionStatus = getPermissionStatusDisplay();
  const subscriptionStatusDisplay = getSubscriptionStatusDisplay();

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="w-5 h-5" />
          Push Notifications
        </CardTitle>
        <CardDescription>
          Manage your push notification preferences
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Permission Status */}
        <div className="flex items-center justify-between">
          <Label htmlFor="permission-status">Browser Permission</Label>
          <Badge className={permissionStatus.color}>
            <span className="flex items-center gap-1">
              {permissionStatus.icon}
              {permissionStatus.text}
            </span>
          </Badge>
        </div>

        {/* Subscription Status */}
        <div className="flex items-center justify-between">
          <Label htmlFor="subscription-status">Subscription Status</Label>
          <Badge className={subscriptionStatusDisplay.color}>
            <span className="flex items-center gap-1">
              {subscriptionStatusDisplay.icon}
              {subscriptionStatusDisplay.text}
            </span>
          </Badge>
        </div>

        {/* Notification Toggle */}
        <div className="flex items-center justify-between">
          <Label htmlFor="notifications-enabled">Enable Notifications</Label>
          <Checkbox
            id="notifications-enabled"
            checked={isSubscribed && notificationPermission === 'granted'}
            onCheckedChange={handleSubscriptionToggle}
            disabled={isLoading || notificationPermission !== 'granted'}
          />
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          {notificationPermission === 'default' && (
            <Button 
              onClick={handlePermissionRequest} 
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? 'Requesting...' : 'Request Permission'}
            </Button>
          )}

          {notificationPermission === 'granted' && (
            <Button
              variant="outline"
              onClick={() => handleSubscriptionToggle(!isSubscribed)}
              disabled={isLoading}
              className="w-full"
            >
              {isLoading 
                ? 'Updating...' 
                : isSubscribed 
                  ? 'Disable Notifications' 
                  : 'Enable Notifications'
              }
            </Button>
          )}

          {notificationPermission === 'denied' && (
            <div className="text-sm text-amber-600 bg-amber-50 p-3 rounded-md">
              <p className="font-medium">Permission Denied</p>
              <p className="text-xs mt-1">
                To receive notifications, please enable them in your browser settings and refresh the page.
              </p>
            </div>
          )}
        </div>

        {/* Info Text */}
        <div className="text-xs text-gray-500 space-y-1">
          <p>• You'll receive notifications for:</p>
          <ul className="list-disc list-inside ml-2 space-y-1">
            <li>New orders (shop owners & delivery)</li>
            <li>Order status updates (customers)</li>
            <li>Payment confirmations (superadmins)</li>
            <li>Delivery assignments (delivery personnel)</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default NotificationSettings;
