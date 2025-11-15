// components/MainNav.tsx

import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import { usePWA } from "@/contexts/PWAContext";
import { buttonVariants } from "@/components/ui/button";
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
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import TutorialTrigger from "./TutorialTrigger";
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
    if (href === '/') return location.pathname === '/';
    return location.pathname.startsWith(href);
  };

  return (
    <nav className="flex items-center gap-1" data-tutorial="main-navigation">
      {/* Navigation Links */}
      {filteredNavLinks.map((link) => {
        const active = isActive(link.href);
        
        return (
          <Link
            key={link.href}
            to={link.href}
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "flex items-center gap-2 relative group",
              active && "bg-orange-50 text-orange-700 hover:bg-orange-100 hover:text-orange-800"
            )}
            aria-current={active ? "page" : undefined}
          >
            <span className={cn(
              "transition-transform group-hover:scale-110",
              active && "text-orange-600"
            )}>
              {link.icon}
            </span>
            <span className="hidden lg:inline">{link.label}</span>
            
            {/* Badge */}
            {link.badge && (
              <Badge 
                variant="secondary" 
                className="ml-1 px-1.5 py-0 text-xs bg-orange-100 text-orange-700"
              >
                {link.badge}
              </Badge>
            )}
            
            {/* Active Indicator */}
            {active && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4/5 h-0.5 bg-orange-600 rounded-full" />
            )}
          </Link>
        );
      })}

      {/* Divider */}
      {filteredNavLinks.length > 0 && (
        <div className="w-px h-6 bg-gray-200 mx-2" />
      )}

      {/* Install App Button */}
      {!isInstalled && isInstallable && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleInstallClick}
          className="hidden xl:flex items-center gap-2 border-orange-300 text-orange-600 hover:bg-orange-50"
        >
          <Download className="h-4 w-4" />
          <span>Install</span>
        </Button>
      )}

      {/* Tutorial Trigger */}
      <div className="hidden xl:block">
        <TutorialTrigger
          page={location.pathname.split('/')[1] || 'homepage'}
          variant="badge"
          autoStart={false}
        />
      </div>

      {/* User Menu / Sign In */}
      <div className="ml-2">
        {isAuthenticated ? (
          <UsernameMenu />
        ) : (
          <Link
            to="/login"
            className={buttonVariants({
              size: "sm",
              className: "bg-orange-500 hover:bg-orange-600 text-white",
            })}
          >
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
};

export default MainNav;