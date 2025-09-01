import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { User } from "../types";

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
const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined;

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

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
    if (!VAPID_PUBLIC_KEY) {
      console.warn("VAPID public key not configured");
      return false;
    }

    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      console.warn("Push notifications not supported in this browser");
      return false;
    }

    if (notificationPermission !== "granted") {
      console.warn("Notification permission not granted");
      return false;
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      
      // Check if already subscribed
      const existingSubscription = await registration.pushManager.getSubscription();
      if (existingSubscription) {
        console.log("Already subscribed to push notifications");
        return true;
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });

      // Send subscription to backend
      if (token) {
        const response = await fetch(`${API_BASE_URL}/api/push/subscribe`, {
          method: "POST",
          headers: { 
            "Content-Type": "application/json", 
            Authorization: `Bearer ${token}` 
          },
          body: JSON.stringify(subscription),
        });

        if (response.ok) {
          console.log("Push notification subscription successful");
          return true;
        } else {
          console.error("Failed to save subscription to backend");
          return false;
        }
      } else {
        console.warn("No auth token available to save subscription");
        return false;
      }
    } catch (error) {
      console.error("Error subscribing to push notifications:", error);
      return false;
    }
  }, [VAPID_PUBLIC_KEY, notificationPermission, token]);

  const unsubscribeFromPushNotifications = useCallback(async (): Promise<boolean> => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      return false;
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      
      if (subscription) {
        await subscription.unsubscribe();
        
        // Remove subscription from backend
        if (token) {
          await fetch(`${API_BASE_URL}/api/push/unsubscribe`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          });
        }
        
        console.log("Unsubscribed from push notifications");
        return true;
      }
      
      return true;
    } catch (error) {
      console.error("Error unsubscribing from push notifications", error);
      return false;
    }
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

