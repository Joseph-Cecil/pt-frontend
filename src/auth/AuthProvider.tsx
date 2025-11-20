// auth/AuthProvider.tsx

import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom"; // Add this import
import { User } from "../types";
import { pushNotificationService } from "../services/pushNotificationService";
import { toast } from "sonner";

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
  TOKEN: "auth_token",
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
  // Google Analytics
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', event, {
      event_category: 'Authentication',
      ...data,
    });
  }

  // Custom analytics
  if (typeof window !== 'undefined') {
    fetch('/api/analytics/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event,
        timestamp: Date.now(),
        url: window.location.href,
        ...data,
      }),
    }).catch(() => {
      // Silent fail
    });
  }

  console.log('[Auth Analytics]', event, data);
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
        const storedToken = localStorage.getItem(STORAGE_KEYS.TOKEN);
        const storedUser = localStorage.getItem(STORAGE_KEYS.USER);

        if (storedToken) {
          setState(prev => ({ ...prev, token: storedToken, isLoading: true }));

          // Try to use cached user data first
          if (storedUser) {
            try {
              const parsedUser = JSON.parse(storedUser);
              setState(prev => ({ ...prev, user: parsedUser }));
            } catch (e) {
              console.warn('Failed to parse stored user data');
            }
          }

          // Fetch fresh user data
          await fetchUser(storedToken);
        }
      } catch (error) {
        console.error('Failed to initialize auth:', error);
        handleAuthError('Failed to restore session');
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
  // Auto Token Refresh
  // ============================================

  useEffect(() => {
    if (state.token && isAuthenticated) { // ✅ Use computed isAuthenticated
      // Set up token refresh interval
      tokenRefreshInterval.current = setInterval(async () => {
        try {
          await refreshToken();
        } catch (error) {
          console.error('Token refresh failed:', error);
        }
      }, TOKEN_REFRESH_INTERVAL);

      return () => {
        if (tokenRefreshInterval.current) {
          clearInterval(tokenRefreshInterval.current);
        }
      };
    }
  }, [state.token, isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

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

  const fetchUser = useCallback(async (jwt: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${jwt}`,
        },
      });

      if (response.ok) {
        const userData = await response.json();
        setState(prev => ({ ...prev, user: userData, error: null }));
        
        // Cache user data
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
        
        trackAuthEvent('user_data_fetched', {
          userId: userData.id,
          role: userData.role,
        });
      } else if (response.status === 401) {
        // Token expired or invalid
        handleLogout();
        handleAuthError('Session expired. Please log in again.');
      } else {
        throw new Error('Failed to fetch user data');
      }
    } catch (error) {
      console.error("Failed to fetch user data:", error);
      handleAuthError('Failed to load user profile');
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (state.token) {
      await fetchUser(state.token);
    }
  }, [state.token, fetchUser]);

  const updateUser = useCallback((updates: Partial<User>) => {
    setState(prev => {
      if (!prev.user) return prev;
      
      const updatedUser = { ...prev.user, ...updates };
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
      
      return { ...prev, user: updatedUser };
    });
  }, []);

  // ============================================
  // Token Refresh
  // ============================================

  const refreshToken = useCallback(async () => {
    if (!state.token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${state.token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setState(prev => ({ ...prev, token: data.token }));
        localStorage.setItem(STORAGE_KEYS.TOKEN, data.token);
        trackAuthEvent('token_refreshed');
      } else if (response.status === 401) {
        handleLogout();
        handleAuthError('Session expired. Please log in again.');
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
    }
  }, [state.token]);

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

  const afterAuth = useCallback(async (jwt: string, userData?: User) => {
    setState(prev => ({ ...prev, token: jwt, isLoading: false, error: null }));
    localStorage.setItem(STORAGE_KEYS.TOKEN, jwt);
    localStorage.setItem(STORAGE_KEYS.LAST_LOGIN, Date.now().toString());
    
    // Fetch or set user data
    if (userData) {
      setState(prev => ({ ...prev, user: userData }));
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
    } else {
      await fetchUser(jwt);
    }
    
    // Auto-subscribe to push notifications if permission already granted
    if (notificationPermission === "granted") {
      try {
        await subscribeToPushNotifications();
      } catch (e) {
        console.error("Push subscription failed", e);
      }
    }
  }, [fetchUser, notificationPermission, subscribeToPushNotifications]);

  const login = useCallback(async (email: string, password: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Login failed");
      }

      const data = await res.json();
      await afterAuth(data.token, data.user);
      
      toast.success("Welcome back!");
      trackAuthEvent('login_success', { 
        userId: data.user?.id,
        role: data.user?.role,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Login failed";
      handleAuthError(message);
      trackAuthEvent('login_failed', { error: message });
      throw error;
    }
  }, [afterAuth, handleAuthError]);

  const register = useCallback(async (
    email: string, 
    password: string, 
    extras?: Record<string, any>
  ) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, ...(extras || {}) }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Registration failed");
      }

      const data = await res.json();
      await afterAuth(data.token, data.user);
      
      toast.success("Account created successfully!");
      trackAuthEvent('registration_success', { 
        userId: data.user?.id,
        role: data.user?.role,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Registration failed";
      handleAuthError(message);
      trackAuthEvent('registration_failed', { error: message });
      throw error;
    }
  }, [afterAuth, handleAuthError]);

  const handleLogout = useCallback(() => {
    // Clear token refresh interval
    if (tokenRefreshInterval.current) {
      clearInterval(tokenRefreshInterval.current);
    }

    // Unsubscribe from push notifications
    unsubscribeFromPushNotifications().catch(console.error);

    // Clear state
    setState({
      token: null,
      user: null,
      isLoading: false,
      error: null,
      isInitialized: true,
    });

    // Clear storage
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.LAST_LOGIN);
    
    // Keep session ID for analytics
    trackAuthEvent('logout', { sessionId: sessionId.current });
  }, [unsubscribeFromPushNotifications]);

  const logout = useCallback(() => {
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