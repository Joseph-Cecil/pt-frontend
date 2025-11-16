// auth/ProtectedRoute.tsx

import { useAuth } from "./AuthProvider";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Loader2, ShieldAlert, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";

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

const ROUTE_PERMISSIONS: RouteConfig[] = [
  {
    path: '/super-admin',
    allowedRoles: ['superadmin'],
    redirectTo: '/',
  },
  {
    path: '/delivery-dashboard',
    allowedRoles: ['delivery'],
    redirectTo: '/',
  },
  {
    path: '/manage-shop',
    allowedRoles: ['shop_owner'],
    redirectTo: '/',
  },
  {
    path: '/handler-dashboard',
    allowedRoles: ['handler'],
    redirectTo: '/',
  },
  {
    path: '/user-profile',
    allowedRoles: ['customer', 'shop_owner', 'delivery', 'handler', 'superadmin'],
  },
  {
    path: '/order-status',
    allowedRoles: ['customer', 'shop_owner', 'delivery', 'handler', 'superadmin'],
  },
  {
    path: '/make-request',
    allowedRoles: ['customer', 'shop_owner', 'delivery', 'handler', 'superadmin'],
  },
];

// ============================================
// Loading Component
// ============================================

const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-white">
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center"
    >
      <Loader2 className="h-12 w-12 animate-spin text-orange-500 mx-auto mb-4" />
      <p className="text-gray-600 font-medium">Loading...</p>
    </motion.div>
  </div>
);

// ============================================
// Unauthorized Component
// ============================================

const UnauthorizedScreen = ({ userRole, requiredRoles }: { 
  userRole: string; 
  requiredRoles: string[] 
}) => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-white p-4">
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-md w-full"
    >
      <div className="bg-white rounded-2xl shadow-2xl p-8 text-center border-t-4 border-red-500">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldAlert className="w-10 h-10 text-red-600" />
        </div>
        
        <h1 className="text-2xl font-bold text-gray-900 mb-3">
          Access Denied
        </h1>
        
        <p className="text-gray-600 mb-6">
          You don't have permission to access this page.
        </p>
        
        <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
          <div className="flex items-start gap-3 mb-3">
            <Lock className="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-1">
                Your Role
              </p>
              <p className="text-xs text-gray-600 capitalize">
                {userRole.replace('_', ' ')}
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-1">
                Required Roles
              </p>
              <p className="text-xs text-gray-600">
                {requiredRoles.map(r => r.replace('_', ' ')).join(', ')}
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => window.history.back()}
            className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
          >
            Go Back
          </button>
          <button
            onClick={() => window.location.href = '/'}
            className="flex-1 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    </motion.div>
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

  // If no specific route config, allow access (public route)
  if (!routeConfig) {
    return { allowed: true };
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
  const [hasShownToast, setHasShownToast] = useState(false);

  // Show loading screen while checking authentication
  if (isLoading) {
    return <LoadingScreen />;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    // Save the intended destination
    const from = location.pathname + location.search;
    
    if (!hasShownToast) {
      toast.error("Please sign in to access this page");
      setHasShownToast(true);
    }
    
    return <Navigate to="/" state={{ from }} replace />;
  }

  // Check role-based permissions
  const path = location.pathname;
  const userRole = user?.role;

  const permission = checkRoutePermission(path, userRole);

  // If access denied, show unauthorized screen or redirect
  if (!permission.allowed) {
    if (!hasShownToast) {
      toast.error(`Access denied. This page requires ${permission.requiredRoles?.join(' or ')} role.`);
      setHasShownToast(true);
    }

    // If a specific redirect is configured, use it
    if (permission.redirectTo) {
      return <Navigate to={permission.redirectTo} replace />;
    }

    // Otherwise, show unauthorized screen
    return (
      <UnauthorizedScreen 
        userRole={userRole || 'unknown'} 
        requiredRoles={permission.requiredRoles || []} 
      />
    );
  }

  // Reset toast flag when route changes
  useEffect(() => {
    setHasShownToast(false);
  }, [location.pathname]);

  // Access granted
  return <Outlet />;
};

export default ProtectedRoute;