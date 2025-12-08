import apiClient from "@/lib/apiClient";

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
    return apiClient.get<GetNotificationsResponse>('/api/notifications', params, { token });
};

// Get unread count
export const getUnreadCount = async (token: string): Promise<number> => {
    const data = await apiClient.get<{ count: number }>('/api/notifications/unread-count', undefined, { token });
    return data.count;
};

// Mark notification as read
export const markNotificationAsRead = async (token: string, id: string): Promise<Notification> => {
    const data = await apiClient.patch<{ notification: Notification }>(`/api/notifications/${id}/read`, undefined, { token });
    return data.notification;
};

// Mark notification as unread
export const markNotificationAsUnread = async (token: string, id: string): Promise<Notification> => {
    const data = await apiClient.patch<{ notification: Notification }>(`/api/notifications/${id}/unread`, undefined, { token });
    return data.notification;
};

// Delete notification
export const deleteNotification = async (token: string, id: string): Promise<void> => {
    await apiClient.delete(`/api/notifications/${id}`, { token });
};

// Mark all notifications as read
export const markAllAsRead = async (token: string): Promise<number> => {
    const data = await apiClient.patch<{ updatedCount: number }>('/api/notifications/mark-all-read', undefined, { token });
    return data.updatedCount;
};

// Delete all notifications
export const deleteAllNotifications = async (token: string): Promise<number> => {
    const data = await apiClient.delete<{ deletedCount: number }>('/api/notifications/delete-all', { token });
    return data.deletedCount;
};
