import React from 'react';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Switch } from './ui/switch';
import { Alert, AlertDescription } from './ui/alert';
import { Bell, BellOff, TestTube, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

const cardClass =
  'overflow-hidden rounded-2xl border border-ago-line bg-white shadow-[0_12px_28px_-18px_rgba(234,88,12,0.35)]';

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
      <Card className={cardClass}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-ago-ink">
            <BellOff className="h-5 w-5 text-ago-green-deep" />
            Push Notifications Not Supported
          </CardTitle>
          <CardDescription className="text-pretty text-ago-muted">
            Your browser doesn&apos;t support push notifications.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert className="border-ago-line bg-ago-sand">
            <AlertCircle className="h-4 w-4 text-ago-green-deep" />
            <AlertDescription className="text-ago-muted">
              Please use a modern browser like Chrome, Firefox, or Safari to enable push notifications.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cardClass}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-ago-ink">
          <Bell className="h-5 w-5 text-ago-green-deep" />
          Push Notifications
        </CardTitle>
        <CardDescription className="text-pretty text-ago-muted">
          Stay updated with order status and important notifications from AGO Deliver.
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
            <p className="text-sm font-medium text-ago-ink">Enable Push Notifications</p>
            <p className="text-sm text-ago-muted">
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
          <Alert className="border-ago-line bg-ago-sand">
            <AlertCircle className="h-4 w-4 text-ago-green-deep" />
            <AlertDescription className="text-ago-muted">
              Notification permission was denied. Please enable notifications in your browser settings.
            </AlertDescription>
          </Alert>
        )}

        {permission === 'default' && !isSubscribed && (
          <Alert className="border-ago-line bg-ago-sand">
            <AlertCircle className="h-4 w-4 text-ago-green-deep" />
            <AlertDescription className="text-ago-muted">
              Click the toggle above to request notification permission.
            </AlertDescription>
          </Alert>
        )}

        {isSubscribed && (
          <div className="flex items-center gap-2 text-sm text-ago-green-deep">
            <CheckCircle className="h-4 w-4" />
            Push notifications are enabled
          </div>
        )}

        {isSubscribed && (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleTestNotification}
              disabled={isLoading}
              className="flex items-center gap-2 border-ago-line text-ago-ink hover:bg-ago-sand"
            >
              <TestTube className="h-4 w-4" />
              Send Test Notification
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefreshToken}
              disabled={isLoading}
              className="flex items-center gap-2 border-ago-line text-ago-ink hover:bg-ago-sand"
            >
              <Bell className="h-4 w-4" />
              Refresh Token
            </Button>
          </div>
        )}

        {fcmToken && (
          <div className="text-xs text-ago-muted">
            <p className="font-medium text-ago-ink">FCM Token:</p>
            <p className="mt-1 break-all rounded-lg border border-ago-line bg-ago-sand p-2 font-mono">
              {fcmToken.substring(0, 50)}...
            </p>
          </div>
        )}

        {permission === 'denied' && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleRequestPermission}
            className="flex items-center gap-2 border-ago-line text-ago-ink hover:bg-ago-sand"
          >
            <Bell className="h-4 w-4" />
            Request Permission Again
          </Button>
        )}

        <div className="text-xs text-ago-muted">
          <p className="font-medium text-ago-ink">You&apos;ll receive notifications for:</p>
          <ul className="mt-1 list-inside list-disc space-y-1">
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
