// auth/ProtectedRoute.tsx

import { useAuth } from "./AuthProvider";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ShieldAlert, Lock } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { m } from "framer-motion";
import LoadingScreen from "@/components/loading/LoadingScreen";

// ============================================
// Types
// ============================================

interface RouteConfig {
  path: string;
  allowedRoles: string[];
  redirectTo?: string;
}

// ============================================
// Route Configuration
// ============================================

const ALL_ROLES = ['customer', 'shop_owner', 'delivery', 'handler', 'superadmin'];

const ROUTE_PERMISSIONS: RouteConfig[] = [
  {
    path: '/super-admin',
    allowedRoles: ['superadmin'],
    redirectTo: '/',
  },
  {
    path: '/manage-shop',
    allowedRoles: ['customer', 'shop_owner', 'superadmin'],
    redirectTo: '/',
  },
  {
    path: '/vendor/payouts',
    allowedRoles: ['shop_owner', 'superadmin'],
    redirectTo: '/manage-shop',
  },
  {
    path: '/places',
    allowedRoles: ALL_ROLES,
  },
  {
    path: '/referral',
    allowedRoles: ALL_ROLES,
  },
  {
    path: '/scheduled',
    allowedRoles: ALL_ROLES,
  },
  {
    path: '/group',
    allowedRoles: ALL_ROLES,
  },
  {
    path: '/order-placed',
    allowedRoles: ALL_ROLES,
  },
  {
    path: '/delivery-dashboard',
    allowedRoles: ['delivery', 'superadmin'],
    redirectTo: '/',
  },
  {
    path: '/rider-onboarding',
    allowedRoles: ['delivery', 'superadmin'],
    redirectTo: '/',
  },
  {
    path: '/handler-dashboard',
    allowedRoles: ['handler', 'superadmin'],
    redirectTo: '/',
  },
  {
    path: '/user-profile',
    allowedRoles: ALL_ROLES,
  },
  {
    path: '/order-status',
    allowedRoles: ALL_ROLES,
  },
  {
    path: '/checkout',
    allowedRoles: ALL_ROLES,
  },
  {
    path: '/make-request',
    allowedRoles: ALL_ROLES,
  },
  {
    path: '/notifications',
    allowedRoles: ALL_ROLES,
  },
  {
    path: '/settings',
    allowedRoles: ALL_ROLES,
  },
];

// ============================================
// Unauthorized Component
// ============================================

const UnauthorizedScreen = ({ userRole, requiredRoles }: { 
  userRole: string; 
  requiredRoles: string[] 
}) => (
  <div className="min-h-screen-safe flex items-center justify-center bg-gradient-to-br from-ago-sun-tint to-white p-4">
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-md w-full"
    >
      <div className="bg-white rounded-2xl shadow-2xl p-8 text-center border-t-4 border-ago-red">
        <div className="w-20 h-20 bg-ago-red-tint rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldAlert className="w-10 h-10 text-ago-red" />
        </div>
        
        <h1 className="text-2xl font-bold text-ago-ink mb-3">
          Access Denied
        </h1>
        
        <p className="text-ago-muted mb-6">
          You don't have permission to access this page.
        </p>
        
        <div className="bg-ago-sand rounded-lg p-4 mb-6 text-left">
          <div className="flex items-start gap-3 mb-3">
            <Lock className="w-5 h-5 text-ago-muted flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-ago-ink mb-1">
                Your Role
              </p>
              <p className="text-xs text-ago-muted capitalize">
                {userRole.replace('_', ' ')}
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-ago-muted flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-ago-ink mb-1">
                Required Roles
              </p>
              <p className="text-xs text-ago-muted">
                {requiredRoles.map(r => r.replace('_', ' ')).join(', ')}
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => window.history.back()}
            className="flex-1 px-4 py-2 bg-ago-sand hover:bg-ago-line text-ago-ink rounded-lg font-medium transition-colors"
          >
            Go Back
          </button>
          <button
            onClick={() => window.location.href = '/'}
            className="flex-1 px-4 py-2 bg-ago-sun hover:bg-ago-sun-soft text-ago-ink rounded-lg font-bold transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    </m.div>
  </div>
);

// ============================================
// Helper Functions
// ============================================

const checkRoutePermission = (
  path: string,
  userRole: string | undefined
): { allowed: boolean; requiredRoles?: string[]; redirectTo?: string } => {
  // Find matching route config
  const routeConfig = ROUTE_PERMISSIONS.find(route => 
    path.startsWith(route.path)
  );

  // Default deny. Everything reaching this component is already behind
  // ProtectedRoute, so an unlisted path means a missing entry in the table —
  // treating that as public is how /manage-shop ended up open to customers.
  if (!routeConfig) {
    console.warn(`[ProtectedRoute] No permission entry for "${path}" — denying by default.`);
    return { allowed: false, requiredRoles: [] };
  }

  // Check if user role is in allowed roles
  const allowed = userRole ? routeConfig.allowedRoles.includes(userRole) : false;

  return {
    allowed,
    requiredRoles: routeConfig.allowedRoles,
    redirectTo: routeConfig.redirectTo,
  };
};

// ============================================
// Main Component
// ============================================

const ProtectedRoute = () => {
  const { isAuthenticated, user, isLoading } = useAuth();
  const location = useLocation();

  const path = location.pathname;
  const userRole = user?.role;

  // Resolve the decision before any early return. Every hook below must run on
  // every render — hooks placed after a conditional return change the hook count
  // between renders, which React rejects with "rendered fewer hooks than
  // expected" the moment the branch flips (a session expiring, a role loading).
  const permission = checkRoutePermission(path, userRole);
  const deniedReason = isLoading
    ? null
    : !isAuthenticated
      ? "unauthenticated"
      : !permission.allowed
        ? "unauthorized"
        : null;

  // Toasts are side effects: firing them during render also triggered a
  // setState-in-render warning and duplicated the message.
  useEffect(() => {
    if (deniedReason === "unauthenticated") {
      toast.error("Please sign in to access this page");
    } else if (deniedReason === "unauthorized") {
      const roles = permission.requiredRoles?.join(" or ");
      toast.error(
        roles
          ? `Access denied. This page requires ${roles} role.`
          : "Access denied."
      );
    }
    // Keyed on the path so navigating to another blocked page notifies again,
    // while re-renders of the same page stay quiet.
  }, [deniedReason, location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (deniedReason === "unauthenticated") {
    // Send them to the login page, keeping the intended destination
    const from = location.pathname + location.search;
    const staffDest = ["/super-admin", "/delivery-dashboard", "/handler-dashboard"].some(
      (p) => location.pathname === p || location.pathname.startsWith(`${p}/`)
    );
    return (
      <Navigate
        to={staffDest ? "/staff/login" : "/login"}
        state={{ from }}
        replace
      />
    );
  }

  if (deniedReason === "unauthorized") {
    if (permission.redirectTo) {
      return <Navigate to={permission.redirectTo} replace />;
    }
    return (
      <UnauthorizedScreen
        userRole={userRole || 'unknown'}
        requiredRoles={permission.requiredRoles || []}
      />
    );
  }

  // Access granted
  return <Outlet />;
};

export default ProtectedRoute;