import React from 'react';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Switch } from './ui/switch';
import { Alert, AlertDescription } from './ui/alert';
import { Bell, BellOff, TestTube, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

const NotificationSettings: React.FC = () => {
  const {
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
  } = usePushNotifications();

  const handleToggleNotifications = async () => {
    if (isSubscribed) {
      const success = await unsubscribe();
      if (success) {
        toast.success('Push notifications disabled');
      }
    } else {
      const success = await subscribe();
      if (success) {
        toast.success('Push notifications enabled');
      }
    }
  };

  const handleTestNotification = async () => {
    const success = await sendTestNotification();
    if (success) {
      toast.success('Test notification sent!');
    }
  };

  const handleRequestPermission = async () => {
    await checkPermission();
  };

  const handleRefreshToken = async () => {
    const newToken = await refreshToken();
    if (newToken) {
      toast.success('FCM token refreshed successfully');
    } else {
      toast.error('Failed to refresh FCM token');
    }
  };

  const handleClearError = () => {
    clearError();
  };

  if (!isSupported) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BellOff className="h-5 w-5" />
            Push Notifications Not Supported
          </CardTitle>
          <CardDescription>
            Your browser doesn't support push notifications.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Please use a modern browser like Chrome, Firefox, or Safari to enable push notifications.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Push Notifications
        </CardTitle>
        <CardDescription>
          Stay updated with order status and important notifications.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <XCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>{error}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearError}
                className="ml-2 h-6 px-2 text-xs"
              >
                Dismiss
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium">Enable Push Notifications</p>
            <p className="text-sm text-muted-foreground">
              Receive notifications about your orders and updates
            </p>
          </div>
          <Switch
            checked={isSubscribed}
            onCheckedChange={handleToggleNotifications}
            disabled={isLoading || permission === 'denied'}
          />
        </div>

        {permission === 'denied' && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Notification permission was denied. Please enable notifications in your browser settings.
            </AlertDescription>
          </Alert>
        )}

        {permission === 'default' && !isSubscribed && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Click the toggle above to request notification permission.
            </AlertDescription>
          </Alert>
        )}

        {isSubscribed && (
          <div className="flex items-center gap-2 text-sm text-green-600">
            <CheckCircle className="h-4 w-4" />
            Push notifications are enabled
          </div>
        )}

        {isSubscribed && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleTestNotification}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              <TestTube className="h-4 w-4" />
              Send Test Notification
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefreshToken}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              <Bell className="h-4 w-4" />
              Refresh Token
            </Button>
          </div>
        )}

        {fcmToken && (
          <div className="text-xs text-muted-foreground">
            <p className="font-medium">FCM Token:</p>
            <p className="break-all font-mono bg-muted p-2 rounded mt-1">
              {fcmToken.substring(0, 50)}...
            </p>
          </div>
        )}

        {permission === 'denied' && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleRequestPermission}
            className="flex items-center gap-2"
          >
            <Bell className="h-4 w-4" />
            Request Permission Again
          </Button>
        )}

        <div className="text-xs text-muted-foreground">
          <p>You'll receive notifications for:</p>
          <ul className="list-disc list-inside mt-1 space-y-1">
            <li>New order confirmations</li>
            <li>Order status updates</li>
            <li>Delivery notifications</li>
            <li>Payment confirmations</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default NotificationSettings;
