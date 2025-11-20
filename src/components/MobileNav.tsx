// components/MobileNav.tsx

import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import { usePWA } from "@/contexts/PWAContext";
import { useTutorial } from "@/contexts/TutorialContext";
import { Button } from "@/components/ui/button";
import { 
  Sheet, 
  SheetContent, 
  SheetTrigger, 
  SheetHeader, 
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  ShoppingBag,
  Package,
  User,
  Store,
  Truck,
  Shield,
  Menu,
  Download,
  Sparkles,
  LogOut,
  X,
  ChevronRight,
  Heart,
  Settings,
  HelpCircle,
  MapPin,
  Star,
  Users,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const MobileNav = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { isInstallable, isInstalled, install } = usePWA();
  const { getNextSuggestedTutorial, startTutorial } = useTutorial();
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  // Determine user roles
  const isDelivery = user?.role === "delivery";
  const isSuperAdmin = user?.role === "superadmin";
  const isShopOwner = user?.role === "shop_owner";
  const isHandler = user?.role === "handler";

  // Build navigation links based on authentication and roles
  const getNavigationLinks = () => {
    // Links for non-authenticated users
    if (!isAuthenticated) {
      return [
        {
          to: "/search/areaName",
          icon: MapPin,
          label: "Find Shop",
          description: "Browse shops in your area",
          color: "text-blue-600 bg-blue-50",
        },
        {
          to: "/make-request",
          icon: ShoppingBag,
          label: "Browse Food",
          description: "Explore available items",
          color: "text-orange-600 bg-orange-50",
        },
      ];
    }

    const links = [];

    // Role-specific dashboards
    if (isDelivery) {
      links.push({
        to: "/delivery-dashboard",
        icon: Truck,
        label: "Delivery Dashboard",
        description: "Manage deliveries & earnings",
        color: "text-emerald-600 bg-emerald-50",
        badge: "Delivery",
      });
    }

    if (isSuperAdmin) {
      links.push({
        to: "/super-admin",
        icon: Shield,
        label: "Admin Dashboard",
        description: "System management",
        color: "text-indigo-600 bg-indigo-50",
        badge: "Admin",
      });
    }

    if (isHandler) {
      links.push({
        to: "/handler-dashboard",
        icon: Users,
        label: "Handler Dashboard",
        description: "Manage operations",
        color: "text-cyan-600 bg-cyan-50",
        badge: "Handler",
      });
    }

    // Common authenticated user links
    links.push(
      {
        to: "/search/areaName",
        icon: MapPin,
        label: "Find Shop",
        description: "Browse shops near you",
        color: "text-blue-600 bg-blue-50",
      },
      {
        to: "/order-status",
        icon: Package,
        label: "Order Status",
        description: "Track your orders",
        color: "text-blue-600 bg-blue-50",
      },
      {
        to: "/make-request",
        icon: ShoppingBag,
        label: "Instant Order",
        description: "Browse and order food",
        color: "text-orange-600 bg-orange-50",
      },
      {
        to: "/mobile-money/request",
        icon: Wallet,
        label: "Request Mobile Money",
        description: "Get an Agent bring service to you",
        color: "text-yellow-600 bg-yellow-50",
      },
      {
        to: "/user-profile",
        icon: User,
        label: "My Profile",
        description: "Manage your account",
        color: "text-green-600 bg-green-50",
      },
      {
        to: "/manage-shop",
        icon: Store,
        label: isShopOwner ? "My Shop" : "Create Shop",
        description: isShopOwner ? "Manage your shop & orders" : "Start your own shop",
        color: "text-purple-600 bg-purple-50",
      }
    );

    return links;
  };

  const navigationLinks = getNavigationLinks();

  const handleLinkClick = (to: string) => {
    navigate(to);
    setIsOpen(false);
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
      setIsOpen(false);
    }
  };

  const handleStartTutorial = () => {
    const nextTutorial = getNextSuggestedTutorial();
    if (nextTutorial) {
      startTutorial(nextTutorial);
      setIsOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/');
  };

  const isActive = (to: string) => {
    if (to === '/') return location.pathname === '/';
    return location.pathname.startsWith(to);
  };

  const getUserInitials = () => {
    if (!user?.name) return 'U';
    return user.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Menu className="h-5 w-5" />
          {isAuthenticated && (
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full border-2 border-white" />
          )}
          <span className="sr-only">Open navigation menu</span>
        </Button>
      </SheetTrigger>
      
      <SheetContent side="right" className="w-full sm:w-[400px] flex flex-col p-0">
        {/* Header */}
        <SheetHeader className="px-6 py-4 border-b bg-gradient-to-r from-orange-50 to-orange-100">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-orange-600 text-xl font-bold">
              Menu
            </SheetTitle>
            <div className="flex items-center gap-2">
              {isAuthenticated && (
                <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                  Signed In
                </Badge>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="h-8 w-8 rounded-full hover:bg-orange-200"
              >
                <X className="h-5 w-5" />
                <span className="sr-only">Close menu</span>
              </Button>
            </div>
          </div>
          <SheetDescription className="sr-only">
            Navigate through the app
          </SheetDescription>
        </SheetHeader>

        {/* User Profile Section (Authenticated Only) */}
        {isAuthenticated && user && (
          <div className="px-6 py-4 bg-white border-b">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200">
              <Avatar className="h-14 w-14 border-2 border-white shadow-md">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="bg-orange-200 text-orange-700 font-bold text-lg">
                  {getUserInitials()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900 truncate">{user.name}</p>
                <p className="text-sm text-gray-600 truncate">{user.email}</p>
                <Badge variant="outline" className="mt-1.5 text-xs bg-white">
                  {user.role?.replace('_', ' ').toUpperCase()}
                </Badge>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-6 py-4">
          <div className="space-y-2">
            {navigationLinks.map((link) => {
              const active = isActive(link.to);
              
              return (
                <button
                  key={link.to}
                  onClick={() => handleLinkClick(link.to)}
                  className={cn(
                    "w-full group p-4 rounded-xl border transition-all duration-200",
                    active
                      ? "bg-orange-50 border-orange-200 shadow-sm"
                      : "bg-white border-gray-100 hover:bg-gray-50 hover:border-gray-200"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110",
                        active ? "bg-orange-200" : link.color
                      )}>
                        <link.icon className={cn(
                          "w-5 h-5",
                          active && "text-orange-700"
                        )} />
                      </div>
                      <div className="text-left">
                        <p className={cn(
                          "font-semibold transition-colors",
                          active 
                            ? "text-orange-700" 
                            : "text-gray-900 group-hover:text-orange-600"
                        )}>
                          {link.label}
                        </p>
                        <p className="text-sm text-gray-500">
                          {link.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {link.badge && (
                        <Badge variant="secondary" className="text-xs">
                          {link.badge}
                        </Badge>
                      )}
                      <ChevronRight className={cn(
                        "w-5 h-5 transition-all",
                        active 
                          ? "text-orange-600 translate-x-1" 
                          : "text-gray-400 group-hover:text-gray-600 group-hover:translate-x-1"
                      )} />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Additional Actions Section */}
          <div className="mt-6 pt-6 border-t border-gray-200 space-y-2">
            {/* Install App */}
            {!isInstalled && isInstallable && (
              <button
                onClick={handleInstallClick}
                className="w-full flex items-center gap-3 p-4 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-xl border border-blue-200 transition-all group"
              >
                <div className="w-10 h-10 bg-blue-500 text-white rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Download className="h-5 w-5" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-semibold text-blue-900">Install App</p>
                  <p className="text-sm text-blue-700">Get the full experience</p>
                </div>
                <Badge className="bg-blue-600 text-white">New</Badge>
              </button>
            )}

            {/* Start Tutorial
            {isAuthenticated && (
              <button
                onClick={handleStartTutorial}
                className="w-full flex items-center gap-3 p-4 bg-gradient-to-r from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 rounded-xl border border-purple-200 transition-all group"
              >
                <div className="w-10 h-10 bg-purple-500 text-white rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-semibold text-purple-900">Start Tutorial</p>
                  <p className="text-sm text-purple-700">Learn how to use the app</p>
                </div>
              </button>
            )} */}

            {/* Help & Settings (if authenticated) */}
            {/* {isAuthenticated && (
              <>
                <button
                  onClick={() => handleLinkClick('/settings')}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors group"
                >
                  <Settings className="h-5 w-5 text-gray-600 group-hover:text-gray-900" />
                  <span className="text-gray-700 group-hover:text-gray-900 font-medium">Settings</span>
                </button>
                <button
                  onClick={() => handleLinkClick('/help')}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors group"
                >
                  <HelpCircle className="h-5 w-5 text-gray-600 group-hover:text-gray-900" />
                  <span className="text-gray-700 group-hover:text-gray-900 font-medium">Help & Support</span>
                </button>
              </>
            )} */}
          </div>
        </nav>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t bg-gray-50 space-y-3">
          {isAuthenticated ? (
            <Button
              onClick={handleLogout}
              variant="outline"
              className="w-full bg-white hover:bg-red-50 text-gray-700 hover:text-red-600 border-gray-200 hover:border-red-200 font-semibold group"
            >
              <LogOut className="h-5 w-5 mr-2 group-hover:text-red-600 transition-colors" />
              <span className="group-hover:text-red-600 transition-colors">Sign Out</span>
            </Button>
          ) : (
            <div className="space-y-2">
              <Button
                onClick={() => {
                  setIsOpen(false);
                  navigate('/login');
                }}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold"
              >
                Sign In
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsOpen(false);
                  navigate('/register');
                }}
                className="w-full font-semibold"
              >
                Create Account
              </Button>
            </div>
          )}

          {/* App Status Indicator */}
          {isInstalled && (
            <div className="p-3 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-center justify-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-xs font-medium text-green-700">
                  PWA Installed
                </span>
              </div>
            </div>
          )}

          {/* Footer Note */}
          <p className="text-xs text-center text-gray-500 pt-2">
            Made with ❤️ by Sprall-Inc
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MobileNav;