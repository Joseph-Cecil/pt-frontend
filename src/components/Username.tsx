// components/Username.tsx (or UsernameMenu.tsx)

import { 
  CircleUserRound, 
  Store, 
  Menu, 
  Package, 
  Truck, 
  Shield, 
  User, 
  LogOut,
  Settings,
  Bell,
  ChevronRight,
  MapPin,
  Star,
  Users,
  ShoppingBag,
  Wallet,
  MessageCircle,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuGroup,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { useAuth } from "@/auth/AuthProvider";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import { useState, useEffect } from "react";
import { getUnreadCount } from "@/api/notificationApi";
import { m } from "framer-motion";
import { cn } from "@/lib/utils";

// ============================================
// Types
// ============================================

interface MenuItem {
  icon: JSX.Element;
  label: string;
  path: string;
  description?: string;
  highlight?: boolean;
  badge?: string | number;
}

interface RoleMenuItems {
  customer: MenuItem[];
  shop_owner: MenuItem[];
  delivery: MenuItem[];
  handler: MenuItem[];
  superadmin: MenuItem[];
}

// ============================================
// Component
// ============================================

const UsernameMenu = () => {
  const { logout, user, token } = useAuth();
  const navigate = useNavigate();
  const userRole = user?.role || "customer";
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!token) {
      setUnread(0);
      return;
    }
    let cancelled = false;
    const load = () =>
      getUnreadCount(token)
        .then((n) => {
          if (!cancelled) setUnread(n);
        })
        .catch(() => undefined);
    void load();
    const id = window.setInterval(load, 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [token, open]);

  const getUserInitials = () => {
    if (!user?.name) return 'U';
    return user.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/');
  };

  // Role-specific menu items with proper typing
  const roleMenuItems: RoleMenuItems = {
    customer: [
      { 
        icon: <MapPin className="w-4 h-4" />, 
        label: "Find Shop", 
        path: "/search/areaName",
        description: "Browse nearby shops"
      },
      { 
        icon: <ShoppingBag className="w-4 h-4" />, 
        label: "Make An Order", 
        path: "/make-request",
        description: "Order from restaurants"
      },
      { 
        icon: <Package className="w-4 h-4" />, 
        label: "Order Status", 
        path: "/order-status",
        description: "Track your orders"
      },
      { 
        icon: <Star className="w-4 h-4" />, 
        label: "Special Request", 
        path: "/make-request",
        description: "Custom orders"
      },
    ],
    shop_owner: [
      { 
        icon: <Store className="w-4 h-4" />, 
        label: "My Shop", 
        path: "/manage-shop",
        description: "Manage your shop",
        highlight: true
      },
    ],
    delivery: [
      { 
        icon: <Truck className="w-4 h-4" />, 
        label: "Delivery Dashboard", 
        path: "/delivery-dashboard",
        description: "Manage deliveries",
        highlight: true
      },
    ],
    handler: [
      { 
        icon: <Users className="w-4 h-4" />, 
        label: "Handler Dashboard", 
        path: "/handler-dashboard",
        description: "Manage operations",
        highlight: true
      },
    ],
    superadmin: [
      { 
        icon: <Shield className="w-4 h-4" />, 
        label: "Super Admin", 
        path: "/super-admin",
        description: "System management",
        highlight: true
      },
      {
        icon: <Wallet className="w-4 h-4" />,
        label: "Finance",
        path: "/super-admin?tab=finance",
        description: "Platform earnings & rider pay",
        highlight: true
      },
      {
        icon: <MessageCircle className="w-4 h-4" />,
        label: "WhatsApp",
        path: "/super-admin?tab=whatsapp",
        description: "Outbound queue & retries",
        highlight: true
      },
    ],
  };

  // Common menu items for all users
  const commonMenuItems: MenuItem[] = [
    { 
      icon: <User className="w-4 h-4" />, 
      label: "My Profile", 
      path: "/user-profile" 
    },
    { 
      icon: <Settings className="w-4 h-4" />, 
      label: "Settings", 
      path: "/settings" 
    },
  ];

  const currentRoleItems = roleMenuItems[userRole as keyof RoleMenuItems] || [];

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button aria-label="Account menu" 
          variant="ghost" 
          className="group flex items-center gap-2 rounded-full px-2 py-2 hover:bg-ago-green-tint sm:px-3"
        >
          <Avatar className="size-8 border-2 border-ago-line group-hover:border-ago-green">
            <AvatarImage src={user?.avatar} alt={user?.name} />
            <AvatarFallback className="bg-ago-sun font-display text-xs font-extrabold text-ago-ink">
              {getUserInitials()}
            </AvatarFallback>
          </Avatar>
          <div className="hidden lg:flex flex-col items-start">
            <span className="text-sm font-semibold text-ago-ink dark:text-gray-100 max-w-[120px] truncate">
              {user?.name || "Account"}
            </span>
            <span className="text-xs text-ago-muted dark:text-gray-400 capitalize">
              {userRole.replace('_', ' ')}
            </span>
          </div>
          <Menu aria-hidden="true" className="size-4 text-ago-muted group-hover:text-ago-green-deep lg:hidden" />
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent 
        align="end" 
        className="w-[320px] sm:w-[360px] p-3 bg-white font-friendly text-ago-ink dark:bg-gray-900 border border-ago-line dark:border-gray-700 shadow-2xl rounded-xl"
      >
        {/* User Info Header */}
        <DropdownMenuLabel className="p-0 mb-3">
          <div className="flex items-center gap-3 rounded-[4px] border-2 border-ago-line p-3">
            <Avatar className="size-12 border-2 border-ago-line">
              <AvatarImage src={user?.avatar} alt={user?.name} />
              <AvatarFallback className="bg-ago-sun font-display font-extrabold text-ago-ink">
                {getUserInitials()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="truncate font-bold text-white">
                {user?.name || "Guest User"}
              </p>
              <p className="truncate text-xs text-white/85">
                {user?.email}
              </p>
              <Badge
                variant="secondary"
                className="mt-1.5 bg-ago-sun text-xs text-ago-ink hover:bg-ago-sun"
              >
                {userRole.replace('_', ' ').toUpperCase()}
              </Badge>
            </div>
          </div>
        </DropdownMenuLabel>

        {/* Role-specific Quick Actions */}
        {currentRoleItems.length > 0 && (
          <>
            <div className="px-2 py-1">
              <p className="text-xs font-semibold text-ago-muted dark:text-gray-400 uppercase tracking-wider">
                Quick Access
              </p>
            </div>
            <DropdownMenuGroup>
              {currentRoleItems.map((item, index) => (
                <DropdownMenuItem key={index} asChild>
                  <Link 
                    to={item.path} 
                    className={cn(
                      "flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 cursor-pointer group",
                      item.highlight
                        ? "bg-ago-green-tint hover:bg-ago-green-tint/70"
                        : "hover:bg-ago-sand dark:hover:bg-gray-800"
                    )}
                    onClick={() => setOpen(false)}
                  >
                    <div className="flex items-center gap-3">
                      <span className={cn(
                        "transition-colors",
                        item.highlight
                          ? "text-ago-green-deep"
                          : "text-ago-muted dark:text-gray-400 group-hover:text-ago-green-deep"
                      )}>
                        {item.icon}
                      </span>
                      <div className="flex flex-col">
                        <span className={cn(
                          "font-medium text-sm",
                          item.highlight
                            ? "text-ago-green-deep"
                            : "text-ago-ink dark:text-gray-200 group-hover:text-ago-green-deep"
                        )}>
                          {item.label}
                        </span>
                        {item.description && (
                          <span className="text-xs text-ago-muted dark:text-gray-400">
                            {item.description}
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-ago-muted group-hover:text-ago-green-deep group-hover:translate-x-1 transition-all" />
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="my-2 bg-ago-line dark:bg-gray-700" />
          </>
        )}

        {/* Shop Management - Show for customers and delivery who can create shops */}
        {(userRole === "customer" || userRole === "delivery") && (
          <>
            <DropdownMenuItem asChild>
              <Link 
                to="/manage-shop" 
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-ago-sand dark:hover:bg-gray-800 transition-all duration-200 cursor-pointer group"
                onClick={() => setOpen(false)}
              >
                <Store className="w-4 h-4 text-ago-muted dark:text-gray-400 group-hover:text-ago-green-deep transition-colors" />
                <span className="font-medium text-sm text-ago-ink dark:text-gray-200 group-hover:text-ago-green-deep">
                  Create/Manage Shop
                </span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="my-2 bg-ago-line dark:bg-gray-700" />
          </>
        )}

        {/* Common Menu Items */}
        <div className="px-2 py-1">
          <p className="text-xs font-semibold text-ago-muted dark:text-gray-400 uppercase tracking-wider">
            Account
          </p>
        </div>
        <DropdownMenuGroup>
          {commonMenuItems.map((item, index) => (
            <DropdownMenuItem key={index} asChild>
              <Link 
                to={item.path} 
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-ago-sand dark:hover:bg-gray-800 transition-all duration-200 cursor-pointer group"
                onClick={() => setOpen(false)}
              >
                <span className="text-ago-muted dark:text-gray-400 group-hover:text-ago-green-deep transition-colors">
                  {item.icon}
                </span>
                <span className="font-medium text-sm text-ago-ink dark:text-gray-200 group-hover:text-ago-green-deep">
                  {item.label}
                </span>
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-2 bg-ago-line dark:bg-gray-700" />

        {/* Additional Actions */}
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link 
              to="/notifications" 
              className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg hover:bg-ago-sand dark:hover:bg-gray-800 transition-all duration-200 cursor-pointer group"
              onClick={() => setOpen(false)}
            >
              <div className="flex items-center gap-3">
                <Bell className="w-4 h-4 text-ago-muted dark:text-gray-400 group-hover:text-ago-green-deep transition-colors" />
                <span className="font-medium text-sm text-ago-ink dark:text-gray-200 group-hover:text-ago-green-deep">
                  Notifications
                </span>
              </div>
              {unread > 0 && (
                <Badge className="bg-ago-green text-xs tabular-nums text-white hover:bg-ago-green">
                  {unread}
                </Badge>
              )}
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-2 bg-ago-line dark:bg-gray-700" />

        {/* Sign Out Button */}
        <DropdownMenuItem asChild>
          <m.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-ago-ink px-3 py-3 font-bold text-white hover:bg-ago-green-deep"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </m.button>
        </DropdownMenuItem>

        {/* Footer */}
        <div className="mt-3 pt-3 border-t border-ago-line dark:border-gray-700">
          <p className="text-xs text-center text-ago-muted dark:text-gray-400">
            AGO Deliver v1.0
          </p>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UsernameMenu;