import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "react-query";
import { User } from "../types";
// Push notifications pull in the Firebase SDK (~63 KB). Load the service on
// demand so it stays out of the initial bundle instead of blocking first paint.
const loadPushService = async () =>
  (await import("../services/pushNotificationService")).pushNotificationService;
import { toast } from "sonner";
import apiClient from "../api/apiClient";

// ============================================
// Types
// ============================================

type AuthContextType = {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  sendOtp: (whatsappNumber: string, channel?: "whatsapp" | "sms") => Promise<void>;
  verifyOtp: (
    whatsappNumber: string,
    code: string,
    homeAreaId?: string,
    referralCode?: string
  ) => Promise<{ homeAreaId?: string }>;
  register: (email: string, password: string, extras?: Record<string, any>) => Promise<void>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  refreshUser: () => Promise<void>;
  requestNotificationPermission: () => Promise<boolean>;
  subscribeToPushNotifications: () => Promise<boolean>;
  unsubscribeFromPushNotifications: () => Promise<boolean>;
  notificationPermission: NotificationPermission | null;
  clearError: () => void;
};

interface AuthState {
  token: string | null;
  user: User | null;
  isLoading: boolean;
  error: string | null;
  isInitialized: boolean;
}

// ============================================
// Constants
// ============================================

const AUTH_CONTEXT = createContext<AuthContextType | undefined>(undefined);
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;
const TOKEN_REFRESH_INTERVAL = 15 * 60 * 1000; // 15 minutes
const STORAGE_KEYS = {
  USER: "auth_user",
  LAST_LOGIN: "auth_last_login",
  SESSION_ID: "auth_session_id",
} as const;

// ============================================
// Utilities
// ============================================

const generateSessionId = () => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};

const trackAuthEvent = (event: string, data?: Record<string, any>) => {
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', event, {
      event_category: 'Authentication',
      ...data,
    });
  }
};

// ============================================
// Provider Component
// ============================================

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    token: null,
    user: null,
    isLoading: true,
    error: null,
    isInitialized: false,
  });

  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | null>(null);

  const tokenRefreshInterval = useRef<NodeJS.Timeout | null>(null);
  const sessionId = useRef<string>(
    sessionStorage.getItem(STORAGE_KEYS.SESSION_ID) || generateSessionId()
  );

  // Compute isAuthenticated from token
  const isAuthenticated = !!state.token;

  // Cached queries (profile, places, orders) are not keyed by user, so a
  // previous account's data would show until each query refetched.
  const queryClient = useQueryClient();
  const previousUserId = useRef<string | null>(null);
  const currentUserId = state.user?._id ? String(state.user._id) : null;
  useEffect(() => {
    if (previousUserId.current && previousUserId.current !== currentUserId) {
      void queryClient.resetQueries();
    }
    previousUserId.current = currentUserId;
  }, [currentUserId, queryClient]);

  // ============================================
  // Session Management
  // ============================================

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEYS.SESSION_ID, sessionId.current);
  }, []);

  // ============================================
  // Initialize Auth State
  // ============================================

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedUser = localStorage.getItem(STORAGE_KEYS.USER);

        // Try to use cached user data first
        if (storedUser) {
          try {
            const parsedUser = JSON.parse(storedUser);
            setState(prev => ({ ...prev, user: parsedUser }));
          } catch (e) {
            console.warn('Failed to parse stored user data');
          }
        }

        // Fetch fresh user data (session cookie will be sent automatically)
        await fetchUser();
      } catch (error) {
        console.error('Failed to initialize auth:', error);
        // Don't handle logout here if it's just a network error
        // handleAuthError('Failed to restore session');
      } finally {
        setState(prev => ({ ...prev, isLoading: false, isInitialized: true }));
      }
    };

    initializeAuth();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ============================================
  // Check Notification Permission
  // ============================================

  useEffect(() => {
    if ("Notification" in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  // ============================================
  // Error Handling
  // ============================================

  const handleAuthError = useCallback((message: string) => {
    setState(prev => ({ ...prev, error: message, isLoading: false }));
    toast.error(message);
    trackAuthEvent('auth_error', { message });
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // ============================================
  // User Data Management
  // ============================================

  const fetchUser = useCallback(async (): Promise<boolean> => {
    try {
      const response = await apiClient.get('/api/auth/me');

      if (response.status === 200) {
        const userData = response.data;
        setState(prev => ({
          ...prev,
          user: userData,
          token: 'cookie', // sentinel: cookie session, not a JWT for Authorization
          error: null
        }));

        // Cache user data
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));

        trackAuthEvent('user_data_fetched', {
          userId: userData.id,
          role: userData.role,
        });
        return true;
      }
      return false;
    } catch (error: any) {
      if (error.response?.status === 401) {
        handleLogout();
        // Only show error if we were expecting a session
        if (localStorage.getItem(STORAGE_KEYS.USER)) {
          handleAuthError('Session expired. Please log in again.');
        }
      } else {
        console.error("Failed to fetch user data:", error);
        // handleAuthError('Failed to load user profile');
      }
      return false;
    }
  }, []);

  const refreshUser = useCallback(async () => {
    await fetchUser();
  }, [fetchUser]);

  const updateUser = useCallback((updates: Partial<User>) => {
    setState(prev => {
      if (!prev.user) return prev;

      const updatedUser = { ...prev.user, ...updates };
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));

      return { ...prev, user: updatedUser };
    });
  }, []);

  // ============================================
  // Push Notifications
  // ============================================

  const requestNotificationPermission = useCallback(async (): Promise<boolean> => {
    if (!("Notification" in window)) {
      console.warn("This browser does not support notifications");
      toast.error("Notifications are not supported in this browser");
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);

      if (permission === "granted") {
        console.log("Notification permission granted");
        toast.success("Notifications enabled!");
        trackAuthEvent('notification_permission_granted');
        return true;
      } else {
        console.log("Notification permission denied:", permission);
        toast.warning("Notification permission denied");
        trackAuthEvent('notification_permission_denied');
        return false;
      }
    } catch (error) {
      console.error("Error requesting notification permission:", error);
      toast.error("Failed to request notification permission");
      return false;
    }
  }, []);

  const subscribeToPushNotifications = useCallback(async (): Promise<boolean> => {
    try {
      if (!state.token) {
        console.warn('Cannot subscribe to push notifications: not authenticated');
        return false;
      }

      const pushNotificationService = await loadPushService();
      const res = await pushNotificationService.subscribeToPushNotifications(state.token);

      if (res?.token) {
        trackAuthEvent('push_notifications_subscribed');
        toast.success("Push notifications enabled!");
        return true;
      }

      return false;
    } catch (e) {
      console.error('Push subscription failed:', e);
      toast.error("Failed to enable push notifications");
      trackAuthEvent('push_subscription_failed', { error: String(e) });
      return false;
    }
  }, [state.token]);

  const unsubscribeFromPushNotifications = useCallback(async (): Promise<boolean> => {
    if (!state.token) return false;

    try {
      const pushNotificationService = await loadPushService();
      const success = await pushNotificationService.unsubscribeFromPushNotifications(state.token);
      if (success) {
        trackAuthEvent('push_notifications_unsubscribed');
        toast.success("Push notifications disabled");
      }
      return success;
    } catch (e) {
      console.error('Push unsubscription failed:', e);
      return false;
    }
  }, [state.token]);

  // ============================================
  // Authentication Actions
  // ============================================

  const login = useCallback(async (email: string, password: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      // The backend sets an HttpOnly cookie on this response.
      // We intentionally do NOT store the JWT from the response body —
      // fetchUser() will hydrate user state via the cookie instead.
      await apiClient.post('/api/auth/login', { email, password });
      const sessionOk = await fetchUser();
      if (!sessionOk) {
        throw Object.assign(new Error("Could not establish a session"), {
          response: {
            data: {
              message:
                "Signed in, but the session cookie was blocked. Allow cookies for localhost and try again.",
            },
          },
        });
      }
      setState(prev => ({ ...prev, isLoading: false }));
      localStorage.setItem(STORAGE_KEYS.LAST_LOGIN, Date.now().toString());
      toast.success("Welcome back!");
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Login failed";
      handleAuthError(message);
      trackAuthEvent('login_failed', { error: message });
      throw error;
    }
  }, [handleAuthError, fetchUser]);

  const sendOtp = useCallback(async (whatsappNumber: string, channel: "whatsapp" | "sms" = "whatsapp") => {
    await apiClient.post("/api/auth/otp/send", { whatsappNumber, channel });
  }, []);

  const verifyOtp = useCallback(async (
    whatsappNumber: string,
    code: string,
    homeAreaId?: string,
    referralCode?: string
  ) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    try {
      const { data } = await apiClient.post("/api/auth/otp/verify", {
        whatsappNumber,
        code,
        homeAreaId,
        referralCode: referralCode || undefined,
      });
      const sessionOk = await fetchUser();
      if (!sessionOk) {
        throw Object.assign(new Error("Could not establish a session"), {
          response: {
            data: {
              message:
                "Signed in, but the session cookie was blocked. Allow cookies for localhost and try again.",
            },
          },
        });
      }
      setState(prev => ({ ...prev, isLoading: false }));
      localStorage.setItem(STORAGE_KEYS.LAST_LOGIN, Date.now().toString());
      const resolvedHomeAreaId = data?.user?.homeAreaId
        ? String(data.user.homeAreaId)
        : undefined;
      return { homeAreaId: resolvedHomeAreaId };
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Could not verify the code";
      handleAuthError(message);
      throw error;
    }
  }, [handleAuthError, fetchUser]);

  const register = useCallback(async (
    email: string,
    password: string,
    extras?: Record<string, any>
  ) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      // Same pattern as login — backend sets the HttpOnly cookie,
      // we hydrate state from it rather than storing the raw JWT.
      await apiClient.post('/api/auth/register', { email, password, ...(extras || {}) });
      await fetchUser();
      setState(prev => ({ ...prev, isLoading: false }));
      localStorage.setItem(STORAGE_KEYS.LAST_LOGIN, Date.now().toString());
      toast.success("Account created successfully!");
    } catch (error: any) {
      const message = error.response?.data?.message || "Registration failed";
      handleAuthError(message);
      trackAuthEvent('registration_failed', { error: message });
      throw error;
    }
  }, [handleAuthError, fetchUser]);

  const handleLogout = useCallback(() => {
    // Clear token refresh interval
    if (tokenRefreshInterval.current) {
      clearInterval(tokenRefreshInterval.current);
    }

    // Unsubscribe from push notifications
    if (state.token) {
      unsubscribeFromPushNotifications().catch(console.error);
    }

    // Clear state
    setState({
      token: null,
      user: null,
      isLoading: false,
      error: null,
      isInitialized: true,
    });

    // Clear storage
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.LAST_LOGIN);

    // Keep session ID for analytics
    trackAuthEvent('logout', { sessionId: sessionId.current });
  }, [state.token, unsubscribeFromPushNotifications]);

  const logout = useCallback(async () => {
    try {
      await apiClient.post('/api/auth/logout');
    } catch (error) {
      console.error('Logout request failed:', error);
    }
    handleLogout();
    toast.success("Logged out successfully");
  }, [handleLogout]);

  // ============================================
  // Context Value
  // ============================================

  const value: AuthContextType = {
    token: state.token,
    user: state.user,
    isAuthenticated, // ✅ Use computed value
    isLoading: state.isLoading,
    isInitialized: state.isInitialized,
    error: state.error,
    login,
    sendOtp,
    verifyOtp,
    register,
    logout,
    updateUser,
    refreshUser,
    requestNotificationPermission,
    subscribeToPushNotifications,
    unsubscribeFromPushNotifications,
    notificationPermission,
    clearError,
  };

  return (
    <AUTH_CONTEXT.Provider value={value}>
      {children}
    </AUTH_CONTEXT.Provider>
  );
};

// ============================================
// Hook
// ============================================

export const useAuth = () => {
  const context = useContext(AUTH_CONTEXT);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

// ============================================
// Utility Hooks
// ============================================

/**
 * Hook to check if user has specific role
 */
export const useRole = (requiredRole: string | string[]) => {
  const { user } = useAuth();
  const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
  return user ? roles.includes(user.role) : false;
};

/**
 * Hook to require authentication
 */
export const useRequireAuth = (redirectTo: string = '/login') => {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate(redirectTo);
    }
  }, [isAuthenticated, isLoading, navigate, redirectTo]);

  return { isAuthenticated, isLoading };
};

/**
 * Hook to get session information
 */
export const useSession = () => {
  const { user, isAuthenticated, token } = useAuth();
  const lastLogin = localStorage.getItem(STORAGE_KEYS.LAST_LOGIN);

  return {
    isAuthenticated,
    user,
    token,
    sessionId: sessionStorage.getItem(STORAGE_KEYS.SESSION_ID),
    lastLogin: lastLogin ? new Date(parseInt(lastLogin)) : null,
  };
};