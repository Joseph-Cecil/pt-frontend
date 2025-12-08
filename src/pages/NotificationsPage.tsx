import React, { useState, useEffect, useCallback } from "react";
import { Bell, BellOff, Filter, Trash2, Check, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
    getUserNotifications,
    markNotificationAsRead,
    markNotificationAsUnread,
    deleteNotification,
    markAllAsRead,
    deleteAllNotifications,
    Notification,
} from "@/api/notificationApi";
import { useAuth } from "@/auth/AuthProvider";
import { motion, AnimatePresence } from "framer-motion";
import { NotificationSkeleton } from "@/components/ui/skeleton";

const NotificationItem: React.FC<{
    notification: Notification;
    onMarkRead: () => void;
    onMarkUnread: () => void;
    onDelete: () => void;
}> = ({ notification, onMarkRead, onMarkUnread, onDelete }) => {
    const getNotificationIcon = (type: string) => {
        switch (type) {
            case "order":
                return "🛍️";
            case "delivery":
                return "🚚";
            case "payment":
                return "💰";
            case "mobile_money":
                return "📱";
            case "gas":
                return "⛽";
            case "wellness":
                return "💊";
            default:
                return "🔔";
        }
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return "Just now";
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;
        return date.toLocaleDateString();
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className={`group relative border-b last:border-b-0 p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${!notification.isRead ? "bg-blue-50/50 dark:bg-blue-900/10" : ""
                }`}
        >
            <div className="flex gap-3">
                <div className="flex-shrink-0 text-2xl mt-1">{getNotificationIcon(notification.type)}</div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white">
                                {notification.title}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                                {notification.body}
                            </p>
                            <p className="text-xs text-gray-400 mt-2">{formatTime(notification.createdAt)}</p>
                        </div>
                        {!notification.isRead && (
                            <div className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                {notification.isRead ? (
                    <Button variant="ghost" size="sm" onClick={onMarkUnread} className="text-xs">
                        <BellOff className="w-3 h-3 mr-1" />
                        Mark unread
                    </Button>
                ) : (
                    <Button variant="ghost" size="sm" onClick={onMarkRead} className="text-xs">
                        <Check className="w-3 h-3 mr-1" />
                        Mark read
                    </Button>
                )}
                <Button variant="ghost" size="sm" onClick={onDelete} className="text-xs text-red-600">
                    <Trash2 className="w-3 h-3 mr-1" />
                    Delete
                </Button>
            </div>
        </motion.div>
    );
};

const NotificationsPage: React.FC = () => {
    const { token } = useAuth();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [unreadCount, setUnreadCount] = useState(0);
    const [activeTab, setActiveTab] = useState<"all" | "unread">("all");
    const [typeFilter, setTypeFilter] = useState<string>("all");
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const loadNotifications = useCallback(
        async (reset = false) => {
            if (!token) return;

            try {
                setLoading(true);
                const params: any = {
                    page: reset ? 1 : page,
                    limit: 20,
                };

                if (activeTab === "unread") {
                    params.isRead = false;
                }

                if (typeFilter !== "all") {
                    params.type = typeFilter;
                }

                const data = await getUserNotifications(token, params);

                if (reset) {
                    setNotifications(data.notifications);
                    setPage(1);
                } else {
                    setNotifications((prev) => [...prev, ...data.notifications]);
                }

                setUnreadCount(data.unreadCount);
                setHasMore(data.notifications.length === 20);
            } catch (error) {
                console.error("Failed to load notifications:", error);
                toast.error("Failed to load notifications");
            } finally {
                setLoading(false);
            }
        },
        [token, activeTab, typeFilter, page]
    );

    useEffect(() => {
        loadNotifications(true);
    }, [activeTab, typeFilter]);

    const handleMarkRead = async (id: string) => {
        if (!token) return;
        try {
            await markNotificationAsRead(token, id);
            setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
            setUnreadCount((prev) => Math.max(0, prev - 1));
            toast.success("Marked as read");
        } catch (error) {
            toast.error("Failed to mark as read");
        }
    };

    const handleMarkUnread = async (id: string) => {
        if (!token) return;
        try {
            await markNotificationAsUnread(token, id);
            setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: false } : n)));
            setUnreadCount((prev) => prev + 1);
            toast.success("Marked as unread");
        } catch (error) {
            toast.error("Failed to mark as unread");
        }
    };

    const handleDelete = async (id: string) => {
        if (!token) return;
        try {
            await deleteNotification(token, id);
            const wasUnread = notifications.find((n) => n._id === id)?.isRead === false;
            setNotifications((prev) => prev.filter((n) =>

                n._id !== id));
            if (wasUnread) {
                setUnreadCount((prev) => Math.max(0, prev - 1));
            }
            toast.success("Notification deleted");
        } catch (error) {
            toast.error("Failed to delete notification");
        }
    };

    const handleMarkAllRead = async () => {
        if (!token) return;
        try {
            await markAllAsRead(token);
            setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
            setUnreadCount(0);
            toast.success("All notifications marked as read");
        } catch (error) {
            toast.error("Failed to mark all as read");
        }
    };

    const handleDeleteAll = async () => {
        if (!token) return;
        if (!window.confirm("Delete all notifications? This cannot be undone.")) return;

        try {
            await deleteAllNotifications(token);
            setNotifications([]);
            setUnreadCount(0);
            toast.success("All notifications deleted");
        } catch (error) {
            toast.error("Failed to delete all notifications");
        }
    };

    return (
        <div className="container max-w-4xl mx-auto py-8 px-4">
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                    <Bell className="w-8 h-8" />
                    Notifications
                </h1>
                {unreadCount > 0 && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                        You have {unreadCount} unread notification{unreadCount !== 1 ? "s" : ""}
                    </p>
                )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                        <SelectTrigger className="w-[180px]">
                            <Filter className="w-4 h-4 mr-2" />
                            <SelectValue placeholder="Filter by type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Types</SelectItem>
                            <SelectItem value="order">Orders</SelectItem>
                            <SelectItem value="delivery">Delivery</SelectItem>
                            <SelectItem value="payment">Payment</SelectItem>
                            <SelectItem value="mobile_money">Mobile Money</SelectItem>
                            <SelectItem value="gas">Gas</SelectItem>
                            <SelectItem value="wellness">Wellness</SelectItem>
                            <SelectItem value="system">System</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                        <Button variant="outline" size="sm" onClick={handleMarkAllRead}>
                            <CheckCheck className="w-4 h-4 mr-2" />
                            Mark all read
                        </Button>
                    )}
                    {notifications.length > 0 && (
                        <Button variant="outline" size="sm" onClick={handleDeleteAll} className="text-red-600">
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete all
                        </Button>
                    )}
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "all" | "unread")}>
                <TabsList className="grid w-full grid-cols-2 mb-6">
                    <TabsTrigger value="all">All ({notifications.length})</TabsTrigger>
                    <TabsTrigger value="unread">Unread ({unreadCount})</TabsTrigger>
                </TabsList>

                <TabsContent value="all" className="mt-0">
                    <Card className="overflow-hidden">
                        {loading && notifications.length === 0 ? (
                            <div className="p-12 text-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                                <p className="text-gray-500 mt-4">Loading notifications...</p>
                            </div>
                        ) : notifications.length === 0 ? (
                            <div className="p-12 text-center">
                                <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500 text-lg font-medium">No notifications</p>
                                <p className="text-gray-400 text-sm mt-2">
                                    You're all caught up! New notifications will appear here.
                                </p>
                            </div>
                        ) : (
                            <div>
                                <AnimatePresence>
                                    {notifications.map((notification) => (
                                        <NotificationItem
                                            key={notification._id}
                                            notification={notification}
                                            onMarkRead={() => handleMarkRead(notification._id)}
                                            onMarkUnread={() => handleMarkUnread(notification._id)}
                                            onDelete={() => handleDelete(notification._id)}
                                        />
                                    ))}
                                </AnimatePresence>
                                {hasMore && (
                                    <div className="p-4 text-center border-t">
                                        <Button
                                            variant="ghost"
                                            onClick={() => {
                                                setPage((p) => p + 1);
                                                loadNotifications(false);
                                            }}
                                            disabled={loading}
                                        >
                                            Load more
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}
                    </Card>
                </TabsContent>

                <TabsContent value="unread" className="mt-0">
                    <Card className="overflow-hidden">
                        {loading && notifications.length === 0 ? (
                            <div className="p-12 text-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                                <p className="text-gray-500 mt-4">Loading notifications...</p>
                            </div>
                        ) : notifications.filter((n) => !n.isRead).length === 0 ? (
                            <div className="p-12 text-center">
                                <CheckCheck className="w-16 h-16 text-green-500 mx-auto mb-4" />
                                <p className="text-gray-500 text-lg font-medium">All caught up!</p>
                                <p className="text-gray-400 text-sm mt-2">You have no unread notifications.</p>
                            </div>
                        ) : (
                            <div>
                                <AnimatePresence>
                                    {notifications
                                        .filter((n) => !n.isRead)
                                        .map((notification) => (
                                            <NotificationItem
                                                key={notification._id}
                                                notification={notification}
                                                onMarkRead={() => handleMarkRead(notification._id)}
                                                onMarkUnread={() => handleMarkUnread(notification._id)}
                                                onDelete={() => handleDelete(notification._id)}
                                            />
                                        ))}
                                </AnimatePresence>
                            </div>
                        )}
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default NotificationsPage;
