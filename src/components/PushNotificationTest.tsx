import React from 'react';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Bell, TestTube, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const PushNotificationTest: React.FC = () => {
  const {
    isSupported,
    isSubscribed,
    isLoading,
    error,
    permission,
    subscribe,
    unsubscribe,
    sendTestNotification
  } = usePushNotifications();

  const getStatusIcon = () => {
    if (isLoading) return <AlertCircle className="h-4 w-4 animate-spin" />;
    if (isSubscribed) return <CheckCircle className="h-4 w-4 text-green-500" />;
    return <XCircle className="h-4 w-4 text-gray-400" />;
  };

  const getStatusText = () => {
    if (isLoading) return 'Loading...';
    if (isSubscribed) return 'Subscribed';
    return 'Not Subscribed';
  };

  const getPermissionBadge = () => {
    switch (permission) {
      case 'granted':
        return <Badge className="bg-green-100 text-green-800">Granted</Badge>;
      case 'denied':
        return <Badge className="bg-red-100 text-red-800">Denied</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Not Requested</Badge>;
    }
  };

  if (!isSupported) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Push Notifications Test
          </CardTitle>
          <CardDescription>
            Push notifications are not supported in this browser
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center text-gray-500">
            <AlertCircle className="h-8 w-8 mx-auto mb-2" />
            <p>Please use a modern browser like Chrome, Firefox, or Safari</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Push Notifications Test
        </CardTitle>
        <CardDescription>
          Test and manage push notification functionality
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Status Display */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <span className="text-sm font-medium">Status:</span>
            <span className="text-sm">{getStatusText()}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Permission:</span>
            {getPermissionBadge()}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          {!isSubscribed ? (
            <Button
              onClick={subscribe}
              disabled={isLoading || permission === 'denied'}
              className="w-full"
            >
              <Bell className="h-4 w-4 mr-2" />
              {isLoading ? 'Subscribing...' : 'Subscribe to Notifications'}
            </Button>
          ) : (
            <div className="space-y-2">
              <Button
                onClick={unsubscribe}
                disabled={isLoading}
                variant="outline"
                className="w-full"
              >
                <XCircle className="h-4 w-4 mr-2" />
                {isLoading ? 'Unsubscribing...' : 'Unsubscribe'}
              </Button>
              
              <Button
                onClick={sendTestNotification}
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                <TestTube className="h-4 w-4 mr-2" />
                {isLoading ? 'Sending...' : 'Send Test Notification'}
              </Button>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="text-xs text-gray-500 space-y-1">
          <p><strong>Supported:</strong> {isSupported ? 'Yes' : 'No'}</p>
          <p><strong>Permission:</strong> {permission}</p>
          <p><strong>Subscribed:</strong> {isSubscribed ? 'Yes' : 'No'}</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default PushNotificationTest;

