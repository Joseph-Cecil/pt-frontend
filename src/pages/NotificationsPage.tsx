import React, { useState, useEffect, useCallback } from "react";
import {
    Banknote,
    Bell,
    BellOff,
    Bike,
    Check,
    CheckCheck,
    Flame,
    HeartPulse,
    Info,
    ShoppingBag,
    Smartphone,
    Trash2,
    type LucideIcon,
} from "lucide-react";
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
import { m, AnimatePresence, useReducedMotion } from "framer-motion";
import AccountShell from "@/components/account/AccountShell";
import { Chip } from "@/components/service/ServiceUi";
import { cn } from "@/lib/utils";

const TYPE_FILTERS = [
    ["all", "All types"],
    ["order", "Orders"],
    ["delivery", "Delivery"],
    ["payment", "Payment"],
    ["mobile_money", "Mobile money"],
    ["gas", "Gas"],
    ["wellness", "Wellness"],
    ["system", "System"],
] as const;

const TYPE_ART: Record<string, { icon: LucideIcon; cls: string }> = {
    order: { icon: ShoppingBag, cls: "bg-ago-green-tint text-ago-green-deep" },
    delivery: { icon: Bike, cls: "bg-ago-sun-tint text-ago-sun-deep" },
    payment: { icon: Banknote, cls: "bg-ago-green-tint text-ago-green-deep" },
    mobile_money: { icon: Smartphone, cls: "bg-ago-ink text-ago-sun" },
    gas: { icon: Flame, cls: "bg-ago-sun-tint text-ago-sun-deep" },
    wellness: { icon: HeartPulse, cls: "bg-ago-green-tint text-ago-green-deep" },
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
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

const NotificationItem: React.FC<{
    notification: Notification;
    onMarkRead: () => void;
    onMarkUnread: () => void;
    onDelete: () => void;
}> = ({ notification, onMarkRead, onMarkUnread, onDelete }) => {
    const reduceMotion = useReducedMotion();
    const art = TYPE_ART[notification.type] || { icon: Info, cls: "bg-ago-sand text-ago-ink" };
    const Icon = art.icon;
    const unread = !notification.isRead;

    return (
        <m.li
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, x: -20 }}
            className={cn(
                "flex gap-3 rounded-[22px] border p-4",
                unread ? "border-ago-green bg-ago-green-tint/40" : "border-ago-line bg-white"
            )}
        >
            <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full", art.cls)}>
                <Icon className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                    <h3 className={cn("text-[15px] leading-snug", unread ? "font-bold" : "font-medium")}>
                        {notification.title}
                    </h3>
                    {unread && (
                        <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-ago-green">
                            <span className="sr-only">Unread</span>
                        </span>
                    )}
                </div>
                <p className="mt-0.5 text-pretty text-sm text-ago-muted">{notification.body}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-1 text-sm">
                    <span className="mr-2 text-xs text-ago-muted">{formatTime(notification.createdAt)}</span>
                    {notification.isRead ? (
                        <button
                            type="button"
                            onClick={onMarkUnread}
                            className="inline-flex h-9 items-center gap-1 rounded-full px-2 font-bold text-ago-green hover:bg-ago-green-tint"
                        >
                            <BellOff className="size-3.5" aria-hidden />
                            Mark unread
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={onMarkRead}
                            className="inline-flex h-9 items-center gap-1 rounded-full px-2 font-bold text-ago-green hover:bg-ago-green-tint"
                        >
                            <Check className="size-3.5" aria-hidden />
                            Mark read
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onDelete}
                        aria-label={`Delete notification: ${notification.title}`}
                        className="inline-flex h-9 items-center gap-1 rounded-full px-2 font-bold text-ago-muted hover:bg-ago-sand hover:text-ago-ink"
                    >
                        <Trash2 className="size-3.5" aria-hidden />
                        Delete
                    </button>
                </div>
            </div>
        </m.li>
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

    const visible = activeTab === "unread" ? notifications.filter((n) => !n.isRead) : notifications;

    return (
        <AccountShell
            title="Notifications"
            subtitle={
                unreadCount > 0
                    ? `You have ${unreadCount} unread notification${unreadCount !== 1 ? "s" : ""}.`
                    : "Order updates and news from Ago."
            }
        >
            <div role="tablist" aria-label="Notifications" className="mt-5 grid grid-cols-2 gap-1 rounded-full bg-ago-sand p-1">
                {(
                    [
                        ["all", `All (${notifications.length})`],
                        ["unread", `Unread (${unreadCount})`],
                    ] as const
                ).map(([id, label]) => (
                    <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === id}
                        onClick={() => setActiveTab(id)}
                        className={cn(
                            "h-11 rounded-full text-[15px] tabular-nums transition-colors",
                            activeTab === id
                                ? "bg-white font-bold text-ago-ink shadow-sm"
                                : "font-medium text-ago-muted hover:text-ago-ink"
                        )}
                    >
                        {label}
                    </button>
                ))}
            </div>

            <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden">
                {TYPE_FILTERS.map(([value, label]) => (
                    <Chip
                        key={value}
                        selected={typeFilter === value}
                        onClick={() => setTypeFilter(value)}
                        className="h-10 shrink-0 text-sm"
                    >
                        {label}
                    </Chip>
                ))}
            </div>

            {(unreadCount > 0 || notifications.length > 0) && (
                <div className="mt-3 flex flex-wrap justify-end gap-2">
                    {unreadCount > 0 && (
                        <button
                            type="button"
                            onClick={handleMarkAllRead}
                            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-ago-sand px-4 text-sm font-bold hover:bg-ago-green-tint"
                        >
                            <CheckCheck className="size-4" aria-hidden />
                            Mark all read
                        </button>
                    )}
                    {notifications.length > 0 && (
                        <button
                            type="button"
                            onClick={handleDeleteAll}
                            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-ago-line px-4 text-sm font-bold text-ago-muted hover:border-ago-ink hover:text-ago-ink"
                        >
                            <Trash2 className="size-4" aria-hidden />
                            Delete all
                        </button>
                    )}
                </div>
            )}

            <div className="mt-4">
                {loading && notifications.length === 0 ? (
                    <div className="space-y-2.5 motion-safe:animate-pulse" aria-busy="true">
                        <p className="sr-only">Loading notifications…</p>
                        {[0, 1, 2].map((i) => (
                            <div key={i} className="h-24 rounded-[22px] bg-ago-sand" aria-hidden />
                        ))}
                    </div>
                ) : visible.length === 0 ? (
                    <div className="rounded-[22px] bg-ago-sand px-5 py-12 text-center">
                        <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-ago-sun">
                            {activeTab === "unread" ? (
                                <CheckCheck className="size-6" aria-hidden />
                            ) : (
                                <Bell className="size-6" aria-hidden />
                            )}
                        </span>
                        <p className="font-display text-2xl font-extrabold tracking-[-0.02em]">
                            {activeTab === "unread" ? "All caught up!" : "No notifications"}
                        </p>
                        <p className="mt-1 text-[15px] text-ago-muted">
                            {activeTab === "unread"
                                ? "You have no unread notifications."
                                : "You're all caught up! New notifications will appear here."}
                        </p>
                    </div>
                ) : (
                    <>
                        <ul className="space-y-2.5">
                            <AnimatePresence>
                                {visible.map((notification) => (
                                    <NotificationItem
                                        key={notification._id}
                                        notification={notification}
                                        onMarkRead={() => handleMarkRead(notification._id)}
                                        onMarkUnread={() => handleMarkUnread(notification._id)}
                                        onDelete={() => handleDelete(notification._id)}
                                    />
                                ))}
                            </AnimatePresence>
                        </ul>
                        {activeTab === "all" && hasMore && (
                            <div className="mt-4 text-center">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setPage((p) => p + 1);
                                        loadNotifications(false);
                                    }}
                                    disabled={loading}
                                    className="inline-flex h-11 items-center rounded-full bg-ago-sand px-5 text-sm font-bold hover:bg-ago-green-tint disabled:opacity-50"
                                >
                                    {loading ? "Loading…" : "Load more"}
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </AccountShell>
    );
};

export default NotificationsPage;
