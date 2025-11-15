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
  HelpCircle,
  Bell,
  Heart,
  CreditCard,
  ChevronRight,
  Sparkles,
  MapPin,
  Star,
  Users,
  ShoppingBag,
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
import { useTutorial } from "@/contexts/TutorialContext";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import { useState } from "react";
import { motion } from "framer-motion";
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
  const { logout, user } = useAuth();
  const { startTutorial, getNextSuggestedTutorial } = useTutorial();
  const navigate = useNavigate();
  const userRole = user?.role || "customer";
  const [open, setOpen] = useState(false);

  const getUserInitials = () => {
    if (!user?.name) return 'U';
    return user.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleStartTutorial = () => {
    const nextTutorial = getNextSuggestedTutorial();
    if (nextTutorial) {
      startTutorial(nextTutorial);
      setOpen(false);
    }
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
      icon: <Heart className="w-4 h-4" />, 
      label: "Favorites", 
      path: "/favorites" 
    },
    { 
      icon: <CreditCard className="w-4 h-4" />, 
      label: "Wallet", 
      path: "/wallet" 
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
        <Button 
          variant="ghost" 
          className="flex items-center gap-2 px-2 sm:px-3 py-2 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all duration-200 rounded-lg group"
        >
          <Avatar className="h-8 w-8 border-2 border-orange-200 group-hover:border-orange-400 transition-colors">
            <AvatarImage src={user?.avatar} alt={user?.name} />
            <AvatarFallback className="bg-gradient-to-br from-orange-400 to-orange-600 text-white font-bold text-xs">
              {getUserInitials()}
            </AvatarFallback>
          </Avatar>
          <div className="hidden lg:flex flex-col items-start">
            <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 max-w-[120px] truncate">
              {user?.name || "Account"}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">
              {userRole.replace('_', ' ')}
            </span>
          </div>
          <Menu className="w-4 h-4 text-gray-500 dark:text-gray-400 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors lg:hidden" />
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent 
        align="end" 
        className="w-[320px] sm:w-[360px] p-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-2xl rounded-xl"
      >
        {/* User Info Header */}
        <DropdownMenuLabel className="p-0 mb-3">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border border-orange-200 dark:border-orange-700">
            <Avatar className="h-12 w-12 border-2 border-white dark:border-gray-800 shadow-md">
              <AvatarImage src={user?.avatar} alt={user?.name} />
              <AvatarFallback className="bg-gradient-to-br from-orange-400 to-orange-600 text-white font-bold">
                {getUserInitials()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-gray-900 dark:text-gray-100 truncate">
                {user?.name || "Guest User"}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                {user?.email}
              </p>
              <Badge 
                variant="secondary" 
                className="mt-1.5 text-xs bg-orange-200 dark:bg-orange-800 text-orange-800 dark:text-orange-200 border-none"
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
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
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
                        ? "bg-orange-50 dark:bg-orange-900/30 hover:bg-orange-100 dark:hover:bg-orange-900/50"
                        : "hover:bg-gray-50 dark:hover:bg-gray-800"
                    )}
                    onClick={() => setOpen(false)}
                  >
                    <div className="flex items-center gap-3">
                      <span className={cn(
                        "transition-colors",
                        item.highlight
                          ? "text-orange-600 dark:text-orange-400"
                          : "text-gray-600 dark:text-gray-400 group-hover:text-orange-600 dark:group-hover:text-orange-400"
                      )}>
                        {item.icon}
                      </span>
                      <div className="flex flex-col">
                        <span className={cn(
                          "font-medium text-sm",
                          item.highlight
                            ? "text-orange-700 dark:text-orange-300"
                            : "text-gray-700 dark:text-gray-200 group-hover:text-orange-600 dark:group-hover:text-orange-400"
                        )}>
                          {item.label}
                        </span>
                        {item.description && (
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {item.description}
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-orange-600 dark:group-hover:text-orange-400 group-hover:translate-x-1 transition-all" />
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="my-2 bg-gray-200 dark:bg-gray-700" />
          </>
        )}

        {/* Shop Management - Show for customers and delivery who can create shops */}
        {(userRole === "customer" || userRole === "delivery") && (
          <>
            <DropdownMenuItem asChild>
              <Link 
                to="/manage-shop" 
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200 cursor-pointer group"
                onClick={() => setOpen(false)}
              >
                <Store className="w-4 h-4 text-gray-600 dark:text-gray-400 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors" />
                <span className="font-medium text-sm text-gray-700 dark:text-gray-200 group-hover:text-orange-600 dark:group-hover:text-orange-400">
                  Create/Manage Shop
                </span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="my-2 bg-gray-200 dark:bg-gray-700" />
          </>
        )}

        {/* Common Menu Items */}
        <div className="px-2 py-1">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Account
          </p>
        </div>
        <DropdownMenuGroup>
          {commonMenuItems.map((item, index) => (
            <DropdownMenuItem key={index} asChild>
              <Link 
                to={item.path} 
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200 cursor-pointer group"
                onClick={() => setOpen(false)}
              >
                <span className="text-gray-600 dark:text-gray-400 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                  {item.icon}
                </span>
                <span className="font-medium text-sm text-gray-700 dark:text-gray-200 group-hover:text-orange-600 dark:group-hover:text-orange-400">
                  {item.label}
                </span>
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-2 bg-gray-200 dark:bg-gray-700" />

        {/* Additional Actions */}
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <button 
              onClick={handleStartTutorial}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-all duration-200 cursor-pointer group"
            >
              <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400 group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors" />
              <span className="font-medium text-sm text-purple-700 dark:text-purple-300 group-hover:text-purple-800 dark:group-hover:text-purple-200">
                Start Tutorial
              </span>
            </button>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <Link 
              to="/help" 
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200 cursor-pointer group"
              onClick={() => setOpen(false)}
            >
              <HelpCircle className="w-4 h-4 text-gray-600 dark:text-gray-400 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors" />
              <span className="font-medium text-sm text-gray-700 dark:text-gray-200 group-hover:text-orange-600 dark:group-hover:text-orange-400">
                Help & Support
              </span>
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <Link 
              to="/notifications" 
              className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200 cursor-pointer group"
              onClick={() => setOpen(false)}
            >
              <div className="flex items-center gap-3">
                <Bell className="w-4 h-4 text-gray-600 dark:text-gray-400 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors" />
                <span className="font-medium text-sm text-gray-700 dark:text-gray-200 group-hover:text-orange-600 dark:group-hover:text-orange-400">
                  Notifications
                </span>
              </div>
              <Badge variant="secondary" className="bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300 text-xs">
                3
              </Badge>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-2 bg-gray-200 dark:bg-gray-700" />

        {/* Sign Out Button */}
        <DropdownMenuItem asChild>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full px-3 py-3 rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white transition-all duration-200 cursor-pointer shadow-md hover:shadow-lg font-semibold"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </motion.button>
        </DropdownMenuItem>

        {/* Footer */}
        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
          <p className="text-xs text-center text-gray-500 dark:text-gray-400">
            Sprall-Buy v1.0
          </p>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UsernameMenu;