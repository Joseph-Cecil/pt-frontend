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
          color: "text-ago-green bg-ago-green-tint",
        },
        {
          to: "/make-request",
          icon: ShoppingBag,
          label: "Browse Food",
          description: "Explore available items",
          color: "text-ago-sun-deep bg-ago-sun-tint",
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
        color: "text-ago-green bg-ago-green-tint",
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
          color: "text-ago-green bg-ago-green-tint",
          badge: "Admin",
        },
        {
          to: "/super-admin?tab=finance",
          icon: Wallet,
          label: "Finance",
          description: "Platform earnings & rider pay",
          color: "text-ago-sun-deep bg-ago-sun-tint",
          badge: "Money",
        },
        {
          to: "/super-admin?tab=whatsapp",
          icon: MessageCircle,
          label: "WhatsApp",
          description: "Outbound queue & retries",
          color: "text-ago-green-deep bg-ago-green-tint",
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
        color: "text-ago-green bg-ago-green-tint",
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
        color: "text-ago-green bg-ago-green-tint",
      },
      {
        to: "/order-status",
        icon: Package,
        label: "Order Status",
        description: "Track your orders",
        color: "text-ago-green bg-ago-green-tint",
      },
      {
        to: "/make-request",
        icon: ShoppingBag,
        label: "Instant Order",
        description: "Browse and order food",
        color: "text-ago-sun-deep bg-ago-sun-tint",
      },
      {
        to: "/mobile-money/request",
        icon: Wallet,
        label: "Request Mobile Money",
        description: "Get an Agent bring service to you",
        color: "text-ago-sun-deep bg-ago-sun-tint",
      },
      {
        to: "/user-profile",
        icon: User,
        label: "My Profile",
        description: "Manage your account",
        color: "text-ago-green bg-ago-green-tint",
      },
      {
        to: "/manage-shop",
        icon: Store,
        label: isShopOwner ? "My Shop" : "Create Shop",
        description: isShopOwner ? "Manage your shop & orders" : "Start your own shop",
        color: "text-ago-green bg-ago-green-tint",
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
        <Button variant="ghost" size="icon" className="relative size-11 rounded-full bg-ago-sand text-ago-ink hover:bg-ago-green-tint hover:text-ago-ink">
          <Menu className="h-5 w-5" />
          {isAuthenticated && (
            <span className="absolute right-0.5 top-0.5 size-3 rounded-full border-2 border-white bg-ago-green" />
          )}
          <span className="sr-only">Open navigation menu</span>
        </Button>
      </SheetTrigger>
      
      <SheetContent side="right" className="flex w-full flex-col bg-white p-0 font-friendly text-ago-ink sm:w-[400px]">
        {/* Header */}
        <SheetHeader className="border-b border-ago-line bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="font-display text-2xl font-extrabold tracking-[-0.02em] text-ago-ink">
              Menu
            </SheetTitle>
            <div className="flex items-center gap-2">
              {isAuthenticated && (
                <Badge variant="secondary" className="bg-ago-green-tint text-ago-green-deep hover:bg-ago-green-tint">
                  Signed In
                </Badge>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="size-11 rounded-full bg-ago-sand hover:bg-ago-green-tint"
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
          <div className="border-b border-ago-line bg-white px-6 py-4">
            <div className="flex items-center gap-3 rounded-2xl bg-ago-green p-3 text-white">
              <Avatar className="size-14 border-2 border-ago-sun">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="bg-ago-sun font-display text-lg font-extrabold text-ago-ink">
                  {getUserInitials()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="truncate font-bold">{user.name}</p>
                <p className="truncate text-sm text-white/85">
                  {user.email || user.whatsappNumber || user.phoneNumber}
                </p>
                <Badge variant="outline" className="mt-1.5 border-0 bg-ago-sun text-xs text-ago-ink">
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
                    "group w-full rounded-2xl border p-3.5 transition-colors duration-200 active:scale-[0.98]",
                    active
                      ? "border-ago-green bg-ago-green-tint"
                      : "border-ago-line bg-white hover:bg-ago-sand"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "flex size-11 items-center justify-center rounded-xl",
                        active ? "bg-ago-green text-white" : "bg-ago-sun text-ago-ink"
                      )}>
                        <link.icon className={cn(
                          "w-5 h-5",
                          active && "text-white"
                        )} />
                      </div>
                      <div className="text-left">
                        <p className={cn(
                          "font-semibold transition-colors",
                          active
                            ? "text-ago-green-deep"
                            : "text-ago-ink group-hover:text-ago-green-deep"
                        )}>
                          {link.label}
                        </p>
                        <p className="text-sm text-ago-muted">
                          {link.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {link.badge && (
                        <Badge variant="secondary" className="bg-ago-ink text-xs text-white hover:bg-ago-ink">
                          {link.badge}
                        </Badge>
                      )}
                      <ChevronRight className={cn(
                        "w-5 h-5 transition-all",
                        active
                          ? "translate-x-1 text-ago-green"
                          : "text-ago-muted group-hover:translate-x-1 group-hover:text-ago-ink"
                      )} />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Additional Actions Section */}
          <div className="mt-6 space-y-2 border-t border-ago-line pt-6">
            {/* Install App */}
            {!isInstalled && isInstallable && (
              <button
                onClick={handleInstallClick}
                className="group flex w-full items-center gap-3 rounded-2xl bg-ago-sun p-4 transition-transform active:scale-[0.98]"
              >
                <div className="flex size-11 items-center justify-center rounded-xl bg-ago-ink text-ago-sun transition-transform group-hover:scale-110">
                  <Download className="h-5 w-5" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-bold text-ago-ink">Install App</p>
                  <p className="text-sm text-ago-sun-deep">Get the full experience</p>
                </div>
                <Badge className="bg-ago-ink text-white hover:bg-ago-ink">New</Badge>
              </button>
            )}

            {/* Help & Settings (if authenticated) */}
            {/* {isAuthenticated && (
              <>
                <button
                  onClick={() => handleLinkClick('/settings')}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-ago-sand transition-colors group"
                >
                  <Settings className="h-5 w-5 text-ago-muted group-hover:text-ago-ink" />
                  <span className="text-ago-ink group-hover:text-ago-ink font-medium">Settings</span>
                </button>
                <button
                  onClick={() => handleLinkClick('/help')}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-ago-sand transition-colors group"
                >
                  <HelpCircle className="h-5 w-5 text-ago-muted group-hover:text-ago-ink" />
                  <span className="text-ago-ink group-hover:text-ago-ink font-medium">Help & Support</span>
                </button>
              </>
            )} */}
          </div>
        </nav>

        {/* Footer Actions */}
        <div className="space-y-3 border-t border-ago-line bg-ago-sand px-6 py-4">
          {isAuthenticated ? (
            <Button
              onClick={handleLogout}
              variant="outline"
              className="group h-12 w-full rounded-xl border-ago-ink bg-white font-bold text-ago-ink hover:bg-ago-ink hover:text-white"
            >
              <LogOut className="mr-2 h-5 w-5" />
              <span>Sign Out</span>
            </Button>
          ) : (
            <div className="space-y-2">
              <Button
                onClick={() => {
                  setIsOpen(false);
                  navigate('/login');
                }}
                className="h-12 w-full rounded-xl bg-ago-red font-bold text-white hover:bg-ago-red-deep"
              >
                Sign In
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsOpen(false);
                  navigate('/login');
                }}
                className="h-12 w-full rounded-xl border-ago-ink bg-white font-bold text-ago-ink hover:bg-ago-sun hover:text-ago-ink"
              >
                Create Account
              </Button>
            </div>
          )}

          {/* App Status Indicator */}
          {isInstalled && (
            <div className="rounded-xl bg-ago-green-tint p-3">
              <div className="flex items-center justify-center gap-2">
                <div className="size-2 rounded-full bg-ago-green motion-safe:animate-pulse" />
                <span className="text-xs font-bold text-ago-green-deep">
                  PWA Installed
                </span>
              </div>
            </div>
          )}

          {/* Footer Note */}
          <p className="pt-2 text-center text-xs font-medium text-ago-muted">
            Ugo Deliver, Yeah, AgoDeliver.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MobileNav;