// components/MainNav.tsx

import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import { usePWA } from "@/contexts/PWAContext";
import { Badge } from "@/components/ui/badge";
import {
  Store,
  ShoppingCart,
  MapPin,
  Star,
  Truck,
  Users,
  Shield,
  Download,
  Wallet,
  MessageCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import UsernameMenu from "./Username";
import { Button } from "./ui/button";

const MainNav = () => {
  const { isAuthenticated, user } = useAuth();
  const { isInstallable, isInstalled, install } = usePWA();
  const location = useLocation();

  // Navigation links configuration
  const navLinks = [
    {
      href: "/search/areaName",
      icon: <MapPin className="w-4 h-4" />,
      label: "Find Shop",
      auth: false,
      badge: null,
    },
    {
      href: "/order-status",
      icon: <ShoppingCart className="w-4 h-4" />,
      label: "My Orders",
      auth: true,
      badge: null, // Could be order count
    },
    {
      href: "/make-request",
      icon: <Star className="w-4 h-4" />,
      label: "Special Request",
      auth: true,
      badge: null,
    },
    {
      href: "/manage-shop",
      icon: <Store className="w-4 h-4" />,
      label: "Manage Shop",
      auth: true,
      roles: ["shop_owner"],
      badge: null,
    },
    {
      href: "/delivery-dashboard",
      icon: <Truck className="w-4 h-4" />,
      label: "Delivery",
      auth: true,
      roles: ["delivery"],
      badge: null,
    },
    {
      href: "/handler-dashboard",
      icon: <Users className="w-4 h-4" />,
      label: "Handler",
      auth: true,
      roles: ["handler"],
      badge: null,
    },
    {
      href: "/super-admin",
      icon: <Shield className="w-4 h-4" />,
      label: "Admin",
      auth: true,
      roles: ["superadmin"],
      badge: "Admin",
    },
    {
      href: "/super-admin?tab=finance",
      icon: <Wallet className="w-4 h-4" />,
      label: "Finance",
      auth: true,
      roles: ["superadmin"],
      badge: null,
    },
    {
      href: "/super-admin?tab=whatsapp",
      icon: <MessageCircle className="w-4 h-4" />,
      label: "WhatsApp",
      auth: true,
      roles: ["superadmin"],
      badge: null,
    },
  ];

  // Filter links based on authentication and role
  const filteredNavLinks = navLinks.filter((link) => {
    // Show public links to everyone
    if (!link.auth) return true;
    
    // Hide authenticated links if not logged in
    if (!isAuthenticated) return false;
    
    // If link has specific roles, check if user role matches
    if (link.roles && user?.role) {
      return link.roles.includes(user.role);
    }
    
    // Show to all authenticated users
    return true;
  });

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    }
  };

  const isActive = (href: string) => {
    const [path, query] = href.split("?");
    if (path === "/") return location.pathname === "/";
    if (!location.pathname.startsWith(path)) return false;
    if (!query) {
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

  return (
    <nav className="flex items-center gap-1">
      {/* Navigation Links */}
      {filteredNavLinks.map((link) => {
        const active = isActive(link.href);
        
        return (
          <Link
            key={link.href}
            to={link.href}
            className={cn(
              "group relative flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 font-friendly text-[15px] font-medium text-ago-ink no-underline transition-colors hover:bg-ago-sand hover:text-ago-ink",
              active && "bg-ago-green-tint font-bold text-ago-green-deep hover:bg-ago-green-tint hover:text-ago-green-deep"
            )}
            aria-current={active ? "page" : undefined}
          >
            <span className={cn(
              "shrink-0 transition-transform group-hover:scale-110",
              active && "text-ago-green"
            )}>
              {link.icon}
            </span>
            <span className="hidden whitespace-nowrap lg:inline">{link.label}</span>
            
            {/* Badge */}
            {link.badge && (
              <Badge 
                variant="secondary" 
                className="ml-1 shrink-0 whitespace-nowrap bg-ago-sun px-1.5 py-0 text-xs text-ago-ink hover:bg-ago-sun"
              >
                {link.badge}
              </Badge>
            )}
            
          </Link>
        );
      })}

      {/* Divider */}
      {filteredNavLinks.length > 0 && (
        <div className="mx-2 h-6 w-px bg-ago-line" />
      )}

      {/* Install App Button */}
      {!isInstalled && isInstallable && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleInstallClick}
          className="hidden h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border-ago-ink px-4 font-friendly font-bold text-ago-ink hover:bg-ago-sun hover:text-ago-ink xl:flex"
        >
          <Download className="h-4 w-4 shrink-0" />
          <span>Install</span>
        </Button>
      )}

      {/* User Menu / Sign In */}
      <div className="ml-2 shrink-0">
        {isAuthenticated ? (
          <UsernameMenu />
        ) : (
          <Link
            to="/login"
            className="inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-full bg-ago-red px-5 font-friendly text-[15px] font-bold text-white no-underline transition-colors hover:bg-ago-red-deep hover:text-white"
          >
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
};

export default MainNav;