import { useAuth } from "@/auth/AuthProvider";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

export interface Notification {
    _id: string;
    user: string;
    title: string;
    body: string;
    type: "order" | "delivery" | "payment" | "system" | "mobile_money" | "gas" | "wellness";
    data?: Record<string, any>;
    isRead: boolean;
    readAt?: string;
    createdAt: string;
    updatedAt: string;
}

export interface GetNotificationsParams {
    page?: number;
    limit?: number;
    type?: string;
    isRead?: boolean;
}

export interface GetNotificationsResponse {
    notifications: Notification[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
    };
    unreadCount: number;
}

// Get user notifications with pagination and filtering
export const getUserNotifications = async (
    token: string,
    params?: GetNotificationsParams
): Promise<GetNotificationsResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.limit) queryParams.append("limit", params.limit.toString());
    if (params?.type) queryParams.append("type", params.type);
    if (params?.isRead !== undefined) queryParams.append("isRead", params.isRead.toString());

    const response = await fetch(`${API_BASE_URL}/api/notifications?${queryParams.toString()}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error("Failed to fetch notifications");
    }

    return response.json();
};

// Get unread count
export const getUnreadCount = async (token: string): Promise<number> => {
    const response = await fetch(`${API_BASE_URL}/api/notifications/unread-count`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error("Failed to fetch unread count");
    }

    const data = await response.json();
    return data.count;
};

// Mark notification as read
export const markNotificationAsRead = async (token: string, id: string): Promise<Notification> => {
    const response = await fetch(`${API_BASE_URL}/api/notifications/${id}/read`, {
        method: "PATCH",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error("Failed to mark as read");
    }

    const data = await response.json();
    return data.notification;
};

// Mark notification as unread
export const markNotificationAsUnread = async (token: string, id: string): Promise<Notification> => {
    const response = await fetch(`${API_BASE_URL}/api/notifications/${id}/unread`, {
        method: "PATCH",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error("Failed to mark as unread");
    }

    const data = await response.json();
    return data.notification;
};

// Delete notification
export const deleteNotification = async (token: string, id: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/api/notifications/${id}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error("Failed to delete notification");
    }
};

// Mark all notifications as read
export const markAllAsRead = async (token: string): Promise<number> => {
    const response = await fetch(`${API_BASE_URL}/api/notifications/mark-all-read`, {
        method: "PATCH",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error("Failed to mark all as read");
    }

    const data = await response.json();
    return data.updatedCount;
};

// Delete all notifications
export const deleteAllNotifications = async (token: string): Promise<number> => {
    const response = await fetch(`${API_BASE_URL}/api/notifications/delete-all`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error("Failed to delete all notifications");
    }

    const data = await response.json();
    return data.deletedCount;
};
