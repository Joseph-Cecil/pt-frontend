// components/MobileNav.tsx

import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import { usePWA } from "@/contexts/PWAContext";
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
  LogOut,
  X,
  ChevronRight,
  MapPin,
  Users,
  Wallet,
  MessageCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const MobileNav = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { isInstallable, isInstalled, install } = usePWA();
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
          color: "text-gold-deep bg-paper",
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
      links.push(
        {
          to: "/super-admin",
          icon: Shield,
          label: "Admin Dashboard",
          description: "System management",
          color: "text-indigo-600 bg-indigo-50",
          badge: "Admin",
        },
        {
          to: "/super-admin?tab=finance",
          icon: Wallet,
          label: "Finance",
          description: "Platform earnings & rider pay",
          color: "text-amber-700 bg-amber-50",
          badge: "Money",
        },
        {
          to: "/super-admin?tab=whatsapp",
          icon: MessageCircle,
          label: "WhatsApp",
          description: "Outbound queue & retries",
          color: "text-emerald-700 bg-emerald-50",
          badge: "WA",
        }
      );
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
        color: "text-gold-deep bg-paper",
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

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/');
  };

  const isActive = (to: string) => {
    const [path, query] = to.split("?");
    if (path === "/") return location.pathname === "/";
    if (!location.pathname.startsWith(path)) return false;
    if (!query) {
      // Exact admin home — don't mark active when a tab query is set
      if (path === "/super-admin") {
        return !new URLSearchParams(location.search).get("tab");
      }
      return true;
    }
    const want = new URLSearchParams(query);
    const have = new URLSearchParams(location.search);
    for (const [k, v] of want.entries()) {
      if (have.get(k) !== v) return false;
    }
    return true;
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
            <span className="absolute -top-1 -right-1 size-3 rounded-full border-2 border-paper bg-gold" />
          )}
          <span className="sr-only">Open navigation menu</span>
        </Button>
      </SheetTrigger>
      
      <SheetContent side="right" className="w-full sm:w-[400px] flex flex-col p-0">
        {/* Header */}
        <SheetHeader className="border-b border-divider bg-paper px-6 py-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="font-heading text-xl font-semibold text-ink">
              Menu
            </SheetTitle>
            <div className="flex items-center gap-2">
              {isAuthenticated && (
                <Badge variant="secondary">
                  Signed In
                </Badge>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="size-8 hover:bg-gold/10"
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
            <div className="flex items-center gap-3 rounded-[4px] border border-divider p-3">
              <Avatar className="size-14 border border-divider">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="bg-gold-100 font-heading text-lg text-gold-deep">
                  {getUserInitials()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900 truncate">{user.name}</p>
                <p className="text-sm text-gray-600 truncate">
                  {user.email || user.whatsappNumber || user.phoneNumber}
                </p>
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
                    "w-full group rounded-[4px] border p-4 transition-colors duration-200",
                    active
                      ? "border-gold bg-gold/10"
                      : "border-divider bg-transparent hover:bg-ink/[0.04]"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "flex size-10 items-center justify-center rounded-[4px]",
                        active ? "bg-gold/20 text-gold-deep" : "bg-surface text-ink/70"
                      )}>
                        <link.icon className={cn(
                          "w-5 h-5",
                          active && "text-gold-deep"
                        )} />
                      </div>
                      <div className="text-left">
                        <p className={cn(
                          "font-semibold transition-colors",
                          active
                            ? "text-gold-deep"
                            : "text-ink group-hover:text-gold-deep"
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
                          ? "translate-x-1 text-gold"
                          : "text-ink/40 group-hover:translate-x-1 group-hover:text-ink/70"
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
                className="w-full font-semibold"
              >
                Sign In
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsOpen(false);
                  navigate('/login');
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
          <p className="pt-2 text-center text-xs text-ink/50">
            Say Ago. We bring am.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MobileNav;