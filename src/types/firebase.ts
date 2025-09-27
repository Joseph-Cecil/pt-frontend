// Firebase Cloud Messaging Types
export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  vapidKey: string;
}

export interface FCMTokenData {
  token: string;
  expiresAt?: number;
}

export interface NotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  requireInteraction?: boolean;
  data?: Record<string, any>;
  actions?: NotificationAction[];
}

export interface NotificationAction {
  action: string;
  title: string;
  icon?: string;
}

export interface FCMNotificationData {
  type: 'new_order' | 'status_update' | 'order_paid' | 'order_ready' | 'delivery_update' | 'payment_confirmation';
  orderId?: string;
  timestamp?: string;
  [key: string]: any;
}

export interface FCMTokenResponse {
  ok: boolean;
  message: string;
  token?: string;
}

export interface FCMStatusResponse {
  hasFCMToken: boolean;
  hasPushSubscription: boolean;
  fcmToken: string | null;
  pushSubscription: any;
}

export interface NotificationPermission {
  granted: boolean;
  denied: boolean;
  default: boolean;
}

export interface TokenRefreshOptions {
  vapidKey: string;
  serviceWorkerRegistration?: ServiceWorkerRegistration;
}

// FCMError is defined in the firebase config file

// Service Worker Message Types
export interface ServiceWorkerMessage {
  type: 'FCM_TOKEN_REFRESH' | 'NOTIFICATION_CLICK' | 'NOTIFICATION_CLOSE';
  payload?: any;
}

export interface TokenRefreshMessage extends ServiceWorkerMessage {
  type: 'FCM_TOKEN_REFRESH';
  payload: {
    token: string;
    expiresAt: number;
  };
}

// Notification Settings Types
export interface NotificationSettings {
  enabled: boolean;
  orderUpdates: boolean;
  deliveryUpdates: boolean;
  paymentUpdates: boolean;
  marketingUpdates: boolean;
}

export interface NotificationPreferences {
  userId: string;
  settings: NotificationSettings;
  fcmToken?: string;
  lastUpdated: Date;
}

// API Response Types
export interface ApiResponse<T = any> {
  ok: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface FCMTokenSaveRequest {
  fcmToken: string;
}

export interface FCMTokenSaveResponse extends ApiResponse {
  data?: {
    token: string;
    saved: boolean;
  };
}

// Error Types
export interface FCMErrorCode {
  'messaging/permission-blocked': 'Notification permission denied';
  'messaging/unsupported-browser': 'Browser does not support push notifications';
  'messaging/failed-serviceworker-registration': 'Service worker registration failed';
  'messaging/token': 'Failed to get FCM token';
  'messaging/invalid-registration-token': 'FCM token is invalid';
  'messaging/registration-token-not-registered': 'FCM token not registered';
}

export type FCMErrorType = keyof FCMErrorCode;

// Hook Return Types
export interface UsePushNotificationsReturn {
  isSupported: boolean;
  isSubscribed: boolean;
  isLoading: boolean;
  error: string | null;
  permission: 'granted' | 'denied' | 'default';
  fcmToken: string | null;
  subscribe: () => Promise<boolean>;
  unsubscribe: () => Promise<boolean>;
  sendTestNotification: () => Promise<boolean>;
  checkPermission: () => Promise<void>;
  refreshToken: () => Promise<string | null>;
  clearError: () => void;
}

// Service Types
export interface NotificationService {
  isSupported(): boolean;
  checkNotificationPermission(): Promise<NotificationPermission>;
  requestNotificationPermission(): Promise<boolean>;
  getCurrentFCMToken(): Promise<string | null>;
  subscribeToPushNotifications(authToken: string): Promise<FCMTokenData | null>;
  unsubscribeFromPushNotifications(authToken: string): Promise<boolean>;
  getSubscriptionStatus(authToken: string): Promise<FCMStatusResponse>;
  sendTestNotification(authToken: string): Promise<boolean>;
  refreshFCMToken(): Promise<string | null>;
  onTokenRefresh(callback: (token: string) => void): () => void;
  onMessage(callback: (payload: any) => void): () => void;
}
