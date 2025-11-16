// AppRoutes.tsx

import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Suspense, lazy, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Layout from "./layouts/layout";
import ProtectedRoute from "./auth/ProtectedRoute";
import { RouteSkeleton, ErrorBoundary } from "./components/loading";
import { useTutorial } from "./contexts/TutorialContext";

// ============================================
// Lazy Load Pages
// ============================================

const Homepage = lazy(() => import("./pages/Homepage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const UserProfilePage = lazy(() => import("./pages/UserProfilePage"));
const ManageRestaurantPage = lazy(() => import("./pages/ManageRestuarantPage"));
const StaticDelivery = lazy(() => import("./pages/StaticDelivery"));
const SearchPage = lazy(() => import("./pages/SearchPage"));
const DetailPage = lazy(() => import("./pages/DetailPage"));
const OrderStatusPage = lazy(() => import("./pages/OrderStatusPage"));
const SearchAreaPage = lazy(() => import("./pages/SearchAreaPage"));
const DeliveryDashboard = lazy(() => import("./pages/DeliveryDashboard"));
const SuperAdminDashboard = lazy(() => import("./pages/SuperAdminDashboard"));
const HandlerDashboard = lazy(() => import("./pages/HandlerDashboard"));
const MobileMoneyRequestPage = lazy(() => import("./pages/mobile-money/MobileMoneyRequestPage"));
const MobileMoneyStatusPage = lazy(() => import("./pages/mobile-money/MobileMoneyStatusPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

// ============================================
// Route Metadata
// ============================================

interface RouteMetadata {
  title: string;
  description?: string;
  tutorial?: string;
  requiresAuth?: boolean;
}

const ROUTE_METADATA: Record<string, RouteMetadata> = {
  '/': {
    title: 'Home - Sprall-Buy',
    description: 'Your neighborhood delivery service',
    tutorial: 'homepage',
  },
  '/login': {
    title: 'Sign In - Sprall-Buy',
    description: 'Sign in to your account',
  },
  '/register': {
    title: 'Create Account - Sprall-Buy',
    description: 'Join Sprall-Buy today',
  },
  '/search/areaName': {
    title: 'Find Shops - Sprall-Buy',
    description: 'Browse shops in your area',
    tutorial: 'search_area',
  },
  '/user-profile': {
    title: 'My Profile - Sprall-Buy',
    requiresAuth: true,
  },
  '/order-status': {
    title: 'My Orders - Sprall-Buy',
    tutorial: 'order_status',
    requiresAuth: true,
  },
  '/manage-shop': {
    title: 'Manage Shop - Sprall-Buy',
    tutorial: 'manage_restaurant',
    requiresAuth: true,
  },
  '/delivery-dashboard': {
    title: 'Delivery Dashboard - Sprall-Buy',
    tutorial: 'delivery_dashboard',
    requiresAuth: true,
  },
  '/super-admin': {
    title: 'Admin Dashboard - Sprall-Buy',
    tutorial: 'super_admin',
    requiresAuth: true,
  },
  '/handler-dashboard': {
    title: 'Handler Dashboard - Sprall-Buy',
    requiresAuth: true,
  },
  '/mobile-money/request': {
    title: 'Request Mobile Money - Sprall-Buy',
    tutorial: 'mobile_money',
  },
  '/mobile-money/status': {
    title: 'Mobile Money Status - Sprall-Buy',
  },
  '/make-request': {
    title: 'Special Request - Sprall-Buy',
    tutorial: 'special_delivery',
  },
};

// ============================================
// Analytics & Page Tracking
// ============================================

const usePageTracking = () => {
  const location = useLocation();

  useEffect(() => {
    // Set page title
    const path = location.pathname;
    const metadata = ROUTE_METADATA[path] || { title: 'Sprall-Buy' };
    document.title = metadata.title;

    // Set meta description
    if (metadata.description) {
      let metaDescription = document.querySelector('meta[name="description"]');
      if (!metaDescription) {
        metaDescription = document.createElement('meta');
        metaDescription.setAttribute('name', 'description');
        document.head.appendChild(metaDescription);
      }
      metaDescription.setAttribute('content', metadata.description);
    }

    // Track page view with Google Analytics
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('config', 'GA_MEASUREMENT_ID', {
        page_path: location.pathname + location.search,
        page_title: metadata.title,
      });
    }

    // Custom analytics
    if (typeof window !== 'undefined') {
      fetch('/api/analytics/pageview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: location.pathname,
          search: location.search,
          title: metadata.title,
          timestamp: Date.now(),
          referrer: document.referrer,
        }),
      }).catch(() => {
        // Silent fail
      });
    }

    console.log('[Page View]', metadata.title, location.pathname);
  }, [location]);
};

// ============================================
// Lazy Route Wrapper
// ============================================

interface LazyRouteProps {
  children: React.ReactNode;
  routeType?: 'dashboard' | 'search' | 'detail' | 'form' | 'list';
  tutorialPage?: string;
}

const LazyRoute = ({ 
  children, 
  routeType = 'dashboard',
  tutorialPage,
}: LazyRouteProps) => {
  const location = useLocation();
  const { startTutorial, hasSeenTutorial } = useTutorial();

  // Auto-start tutorial if applicable
  useEffect(() => {
    if (tutorialPage && !hasSeenTutorial(tutorialPage)) {
      const timer = setTimeout(() => {
        startTutorial(tutorialPage);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [tutorialPage, hasSeenTutorial, startTutorial]);

  return (
    <ErrorBoundary>
      <Suspense fallback={<RouteSkeleton routeType={routeType} />}>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </Suspense>
    </ErrorBoundary>
  );
};

// ============================================
// Main AppRoutes Component
// ============================================

const AppRoutes = () => {
  usePageTracking();

  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/"
        element={
          <LazyRoute routeType="dashboard" tutorialPage="homepage">
            <Layout showHero>
              <Homepage />
            </Layout>
          </LazyRoute>
        }
      />
      
      <Route 
        path="/login" 
        element={
          <LazyRoute routeType="form">
            <LoginPage />
          </LazyRoute>
        } 
      />
      
      <Route 
        path="/register" 
        element={
          <LazyRoute routeType="form">
            <RegisterPage />
          </LazyRoute>
        } 
      />
      
      {/* Search & Browse Routes */}
      <Route 
        path="/search/areaName"
        element={
          <LazyRoute routeType="search" tutorialPage="search_area">
            <Layout showHero={false}>
              <SearchAreaPage />
            </Layout>
          </LazyRoute>
        }
      />
      
      <Route
        path="/search/:areaName"
        element={
          <LazyRoute routeType="search" tutorialPage="search">
            <Layout showHero={false}>
              <SearchPage />
            </Layout>
          </LazyRoute>
        }
      />

      <Route
        path="/detail/:restaurantId"
        element={
          <LazyRoute routeType="detail" tutorialPage="restaurant_detail">
            <Layout showHero={false}>
              <DetailPage />
            </Layout>
          </LazyRoute>
        }
      />
      
      {/* Mobile Money Routes */}
      <Route
        path="/mobile-money/request"
        element={
          <LazyRoute routeType="form" tutorialPage="mobile_money">
            <Layout>
              <MobileMoneyRequestPage />
            </Layout>
          </LazyRoute>
        }
      />
      
      <Route
        path="/mobile-money/status"
        element={
          <LazyRoute routeType="list">
            <Layout>
              <MobileMoneyStatusPage />
            </Layout>
          </LazyRoute>
        }
      />

      {/* Special Request */}
      <Route 
        path="/make-request" 
        element={
          <LazyRoute routeType="form" tutorialPage="special_delivery">
            <StaticDelivery />
          </LazyRoute>
        } 
      />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route
          path="/user-profile"
          element={
            <LazyRoute routeType="form">
              <Layout>
                <UserProfilePage />
              </Layout>
            </LazyRoute>
          }
        />

        <Route
          path="/order-status"
          element={
            <LazyRoute routeType="list" tutorialPage="order_status">
              <Layout>
                <OrderStatusPage />
              </Layout>
            </LazyRoute>
          }
        />

        <Route
          path="/manage-shop"
          element={
            <LazyRoute routeType="form" tutorialPage="manage_restaurant">
              <Layout>
                <ManageRestaurantPage />
              </Layout>
            </LazyRoute>
          }
        />

        <Route
          path="/delivery-dashboard"
          element={
            <LazyRoute routeType="dashboard" tutorialPage="delivery_dashboard">
              <Layout>
                <DeliveryDashboard />
              </Layout>
            </LazyRoute>
          }
        />

        <Route
          path="/super-admin"
          element={
            <LazyRoute routeType="dashboard" tutorialPage="super_admin">
              <Layout>
                <SuperAdminDashboard />
              </Layout>
            </LazyRoute>
          }
        />

        <Route
          path="/handler-dashboard"
          element={
            <LazyRoute routeType="dashboard">
              <Layout>
                <HandlerDashboard />
              </Layout>
            </LazyRoute>
          }
        />
      </Route>

      {/* 404 Not Found */}
      <Route 
        path="/404" 
        element={
          <LazyRoute routeType="dashboard">
            <NotFoundPage />
          </LazyRoute>
        } 
      />
      
      {/* Redirect all unknown routes to 404 */}
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
};

export default AppRoutes;