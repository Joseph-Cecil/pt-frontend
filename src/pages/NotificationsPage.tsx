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
import { m, AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";

const cardClass =
    "overflow-hidden rounded-[4px] border border-divider bg-white shadow-none";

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
        <m.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className={`group relative border-b border-divider p-4 transition-colors last:border-b-0 hover:bg-paper ${
                !notification.isRead ? "bg-paper/80" : ""
            }`}
        >
            <div className="flex gap-3">
                <div className="mt-1 flex-shrink-0 text-2xl">{getNotificationIcon(notification.type)}</div>
                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                            <h3 className="text-sm font-semibold text-ink">
                                {notification.title}
                            </h3>
                            <p className="mt-1 text-sm text-pretty text-ink/70">
                                {notification.body}
                            </p>
                            <p className="mt-2 text-xs text-ink/50">{formatTime(notification.createdAt)}</p>
                        </div>
                        {!notification.isRead && (
                            <div className="mt-2 h-2 w-2 flex-shrink-0 rounded-full bg-gold-deep" />
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-3 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                {notification.isRead ? (
                    <Button variant="ghost" size="sm" onClick={onMarkUnread} className="text-xs text-ink/70">
                        <BellOff className="mr-1 h-3 w-3" />
                        Mark unread
                    </Button>
                ) : (
                    <Button variant="ghost" size="sm" onClick={onMarkRead} className="text-xs text-ink/70">
                        <Check className="mr-1 h-3 w-3" />
                        Mark read
                    </Button>
                )}
                <Button variant="ghost" size="sm" onClick={onDelete} className="text-xs text-red-600">
                    <Trash2 className="mr-1 h-3 w-3" />
                    Delete
                </Button>
            </div>
        </m.div>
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
            setNotifications((prev) => prev.filter((n) => n._id !== id));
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

    const renderEmptyState = (icon: React.ReactNode, title: string, subtitle: string) => (
        <div className="p-12 text-center">
            {icon}
            <p className="font-heading text-lg font-semibold text-ink">{title}</p>
            <p className="mt-2 text-sm text-pretty text-ink/60">{subtitle}</p>
        </div>
    );

    const renderLoadingState = () => (
        <div className="flex flex-col items-center p-12 text-center">
            <Loader2 className="h-10 w-10 animate-spin text-gold-deep" />
            <p className="mt-4 text-ink/60">Loading notifications…</p>
        </div>
    );

    return (
        <div className="mx-auto w-full max-w-4xl text-ink">
            <header className="mb-6">
                <p className="kicker">Alerts</p>
                <h1 className="font-heading text-3xl font-semibold text-balance">Notifications</h1>
                {unreadCount > 0 && (
                    <p className="mt-2 text-sm text-ink/60">
                        You have {unreadCount} unread notification{unreadCount !== 1 ? "s" : ""}
                    </p>
                )}
            </header>

            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-[180px] rounded-[4px] border-divider bg-white">
                        <Filter className="mr-2 h-4 w-4 text-ink/50" />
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

                <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleMarkAllRead}
                            className="rounded-[4px] border-divider text-ink hover:bg-paper"
                        >
                            <CheckCheck className="mr-2 h-4 w-4" />
                            Mark all read
                        </Button>
                    )}
                    {notifications.length > 0 && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleDeleteAll}
                            className="rounded-[4px] border-divider text-red-600 hover:bg-paper"
                        >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete all
                        </Button>
                    )}
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "all" | "unread")}>
                <TabsList className="mb-6 grid w-full grid-cols-2 rounded-[4px] border border-divider bg-white p-1 shadow-none">
                    <TabsTrigger
                        value="all"
                        className="rounded-[4px] data-[state=active]:bg-gold-deep data-[state=active]:text-white"
                    >
                        All ({notifications.length})
                    </TabsTrigger>
                    <TabsTrigger
                        value="unread"
                        className="rounded-[4px] data-[state=active]:bg-gold-deep data-[state=active]:text-white"
                    >
                        Unread ({unreadCount})
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="all" className="mt-0">
                    <Card className={cardClass}>
                        {loading && notifications.length === 0 ? (
                            renderLoadingState()
                        ) : notifications.length === 0 ? (
                            renderEmptyState(
                                <Bell className="mx-auto mb-4 h-16 w-16 text-ink/25" />,
                                "No notifications",
                                "You're all caught up! New notifications will appear here."
                            )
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
                                    <div className="border-t border-divider p-4 text-center">
                                        <Button
                                            variant="ghost"
                                            onClick={() => {
                                                setPage((p) => p + 1);
                                                loadNotifications(false);
                                            }}
                                            disabled={loading}
                                            className="text-ink/70 hover:bg-paper"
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
                    <Card className={cardClass}>
                        {loading && notifications.length === 0 ? (
                            renderLoadingState()
                        ) : notifications.filter((n) => !n.isRead).length === 0 ? (
                            renderEmptyState(
                                <CheckCheck className="mx-auto mb-4 h-16 w-16 text-gold-deep" />,
                                "All caught up!",
                                "You have no unread notifications."
                            )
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
