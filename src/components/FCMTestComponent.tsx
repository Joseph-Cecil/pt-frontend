import React, { useEffect, useState } from 'react';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Bell, 
  BellOff, 
  TestTube, 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Copy,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner';

const FCMTestComponent: React.FC = () => {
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

  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [`[${timestamp}] ${message}`, ...prev.slice(0, 9)]);
  };

  useEffect(() => {
    addLog('FCM Test Component initialized');
    if (isSupported) {
      addLog('✅ FCM is supported');
    } else {
      addLog('❌ FCM is not supported');
    }
  }, [isSupported]);

  useEffect(() => {
    if (fcmToken) {
      addLog(`🔄 FCM Token: ${fcmToken.substring(0, 20)}...`);
    }
  }, [fcmToken]);

  useEffect(() => {
    if (error) {
      addLog(`❌ Error: ${error}`);
    }
  }, [error]);

  const handleSubscribe = async () => {
    addLog('🔄 Attempting to subscribe to notifications...');
    const success = await subscribe();
    if (success) {
      addLog('✅ Successfully subscribed to notifications');
      toast.success('Notifications enabled!');
    } else {
      addLog('❌ Failed to subscribe to notifications');
      toast.error('Failed to enable notifications');
    }
  };

  const handleUnsubscribe = async () => {
    addLog('🔄 Attempting to unsubscribe from notifications...');
    const success = await unsubscribe();
    if (success) {
      addLog('✅ Successfully unsubscribed from notifications');
      toast.success('Notifications disabled!');
    } else {
      addLog('❌ Failed to unsubscribe from notifications');
      toast.error('Failed to disable notifications');
    }
  };

  const handleTestNotification = async () => {
    addLog('🔄 Sending test notification...');
    const success = await sendTestNotification();
    if (success) {
      addLog('✅ Test notification sent successfully');
      toast.success('Test notification sent!');
    } else {
      addLog('❌ Failed to send test notification');
      toast.error('Failed to send test notification');
    }
  };

  const handleRefreshToken = async () => {
    addLog('🔄 Refreshing FCM token...');
    const newToken = await refreshToken();
    if (newToken) {
      addLog('✅ FCM token refreshed successfully');
      toast.success('Token refreshed!');
    } else {
      addLog('❌ Failed to refresh FCM token');
      toast.error('Failed to refresh token');
    }
  };

  const handleCheckPermission = async () => {
    addLog('🔄 Checking notification permission...');
    await checkPermission();
    addLog(`📋 Permission status: ${permission}`);
  };

  const handleCopyToken = () => {
    if (fcmToken) {
      navigator.clipboard.writeText(fcmToken);
      toast.success('Token copied to clipboard!');
      addLog('📋 FCM token copied to clipboard');
    }
  };

  const handleClearLogs = () => {
    setLogs([]);
    addLog('🧹 Logs cleared');
  };

  const getPermissionBadge = () => {
    switch (permission) {
      case 'granted':
        return <Badge variant="default" className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />Granted</Badge>;
      case 'denied':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Denied</Badge>;
      case 'default':
        return <Badge variant="secondary"><AlertCircle className="w-3 h-3 mr-1" />Default</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            FCM Test Component
          </CardTitle>
          <CardDescription>
            Test Firebase Cloud Messaging functionality
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Status */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-sm font-medium">Support Status</p>
              <Badge variant={isSupported ? "default" : "destructive"}>
                {isSupported ? "Supported" : "Not Supported"}
              </Badge>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">Permission</p>
              {getPermissionBadge()}
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">Subscription</p>
              <Badge variant={isSubscribed ? "default" : "secondary"}>
                {isSubscribed ? "Subscribed" : "Not Subscribed"}
              </Badge>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">Loading</p>
              <Badge variant={isLoading ? "default" : "outline"}>
                {isLoading ? "Loading..." : "Ready"}
              </Badge>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription className="flex items-center justify-between">
                <span>{error}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearError}
                  className="ml-2 h-6 px-2 text-xs"
                >
                  Dismiss
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {/* FCM Token */}
          {fcmToken && (
            <div className="space-y-2">
              <p className="text-sm font-medium">FCM Token</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 p-2 bg-muted rounded text-xs break-all">
                  {fcmToken.substring(0, 50)}...
                </code>
                <Button aria-label="Copy FCM token"
                  variant="outline"
                  size="sm"
                  onClick={handleCopyToken}
                  className="h-8 px-2"
                >
                  <Copy aria-hidden="true" className="h-3 w-3" />
                </Button>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <Button
              onClick={handleSubscribe}
              disabled={isLoading || isSubscribed || !isSupported}
              className="flex items-center gap-2"
            >
              <Bell className="h-4 w-4" />
              Subscribe
            </Button>
            <Button
              onClick={handleUnsubscribe}
              disabled={isLoading || !isSubscribed || !isSupported}
              variant="outline"
              className="flex items-center gap-2"
            >
              <BellOff className="h-4 w-4" />
              Unsubscribe
            </Button>
            <Button
              onClick={handleTestNotification}
              disabled={isLoading || !isSubscribed || !isSupported}
              variant="outline"
              className="flex items-center gap-2"
            >
              <TestTube className="h-4 w-4" />
              Test Notification
            </Button>
            <Button
              onClick={handleRefreshToken}
              disabled={isLoading || !isSupported}
              variant="outline"
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh Token
            </Button>
            <Button
              onClick={handleCheckPermission}
              disabled={isLoading}
              variant="outline"
              className="flex items-center gap-2"
            >
              <AlertCircle className="h-4 w-4" />
              Check Permission
            </Button>
            <Button
              onClick={handleClearLogs}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Clear Logs
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Logs */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Activity Logs</CardTitle>
          <CardDescription>
            Real-time activity logs for debugging
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-muted p-4 rounded-lg max-h-64 overflow-y-auto">
            {logs.length === 0 ? (
              <p className="text-muted-foreground text-sm">No logs yet...</p>
            ) : (
              <div className="space-y-1">
                {logs.map((log, index) => (
                  <div key={index} className="text-xs font-mono">
                    {log}
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FCMTestComponent;
