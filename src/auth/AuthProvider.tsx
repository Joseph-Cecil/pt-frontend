import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { User } from "../types";
import { pushNotificationService } from "../services/pushNotificationService";

type AuthContextType = {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, extras?: Record<string, any>) => Promise<void>;
  logout: () => void;
  requestNotificationPermission: () => Promise<boolean>;
  subscribeToPushNotifications: () => Promise<boolean>;
  unsubscribeFromPushNotifications: () => Promise<boolean>;
  notificationPermission: NotificationPermission | null;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;
// Legacy VAPID/web-push removed; using FCM via pushNotificationService

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("auth_token"));
  const [user, setUser] = useState<User | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | null>(null);

  const isAuthenticated = !!token;

  const fetchUser = useCallback(async (jwt: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${jwt}`,
        },
      });
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      }
    } catch (error) {
      console.error("Failed to fetch user data:", error);
    }
  }, []);

  const requestNotificationPermission = useCallback(async (): Promise<boolean> => {
    if (!("Notification" in window)) {
      console.warn("This browser does not support notifications");
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      
      if (permission === "granted") {
        console.log("Notification permission granted");
        return true;
      } else {
        console.log("Notification permission denied:", permission);
        return false;
      }
    } catch (error) {
      console.error("Error requesting notification permission:", error);
      return false;
    }
  }, []);

  const subscribeToPushNotifications = useCallback(async (): Promise<boolean> => {
    try {
      if (!token) return false;
      const res = await pushNotificationService.subscribeToPushNotifications(token);
      return !!res?.token;
    } catch (e) {
      console.error(e);
      return false;
    }
  }, [token]);

  const unsubscribeFromPushNotifications = useCallback(async (): Promise<boolean> => {
    if (!token) return false;
    return await pushNotificationService.unsubscribeFromPushNotifications(token);
  }, [token]);

  const afterAuth = useCallback(async (jwt: string) => {
    setToken(jwt);
    localStorage.setItem("auth_token", jwt);
    
    // Fetch user data
    await fetchUser(jwt);
    
    // Check notification permission and subscribe if granted
    if (notificationPermission === "granted") {
      try {
        await subscribeToPushNotifications();
      } catch (e) {
        console.error("Push subscription failed", e);
      }
    }
  }, [fetchUser, notificationPermission, subscribeToPushNotifications]);

  // Check notification permission on mount
  useEffect(() => {
    if ("Notification" in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  // Fetch user data on initial load if token exists
  useEffect(() => {
    if (token && !user) {
      fetchUser(token);
    }
  }, [token, user, fetchUser]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error("Login failed");
    const data = await res.json();
    await afterAuth(data.token);
  }, [afterAuth]);

  const register = useCallback(async (email: string, password: string, extras?: Record<string, any>) => {
    const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, ...(extras || {}) }),
    });
    if (!res.ok) throw new Error("Registration failed");
    const data = await res.json();
    await afterAuth(data.token);
  }, [afterAuth]);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("auth_token");
    
    // Unsubscribe from push notifications
    unsubscribeFromPushNotifications().catch(console.error);
  }, [unsubscribeFromPushNotifications]);

  const value: AuthContextType = {
    token,
    user,
    isAuthenticated,
    login,
    register,
    logout,
    requestNotificationPermission,
    subscribeToPushNotifications,
    unsubscribeFromPushNotifications,
    notificationPermission,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

