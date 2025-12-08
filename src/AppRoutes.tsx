// src/AppRoutes.tsx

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
const GasFillPage = lazy(() => import("./pages/GasFillPage"));
const WellnessPage = lazy(() => import("./pages/WellnessPage"));
const NotificationsPage = lazy(() => import("./pages/NotificationsPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));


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
  '/notifications': {
    title: 'Notifications - Sprall-Buy',
    description: 'View and manage your notifications',
    tutorial: 'notifications',
    requiresAuth: true,
  },
  '/settings': {
    title: 'Settings - Sprall-Buy',
    description: 'Manage your account settings and preferences',
    tutorial: 'settings',
    requiresAuth: true,
  },
};

// ============================================
// Page Tracking Hook
// ============================================

const usePageTracking = () => {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;
    const metadata = ROUTE_METADATA[path] || { title: 'Sprall-Buy' };
    document.title = metadata.title;

    if (metadata.description) {
      let metaDescription = document.querySelector('meta[name="description"]');
      if (!metaDescription) {
        metaDescription = document.createElement('meta');
        metaDescription.setAttribute('name', 'description');
        document.head.appendChild(metaDescription);
      }
      metaDescription.setAttribute('content', metadata.description);
    }

    console.log('[Page View]', metadata.title, location.pathname);
  }, [location]);
};

// ============================================
// Lazy Route Wrapper (Content Only)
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
// Page Wrapper with Layout
// ============================================

interface PageWrapperProps {
  children: React.ReactNode;
  showHero?: boolean;
  routeType?: 'dashboard' | 'search' | 'detail' | 'form' | 'list';
  tutorialPage?: string;
  withLayout?: boolean;
}

const PageWrapper = ({
  children,
  showHero = false,
  routeType = 'dashboard',
  tutorialPage,
  withLayout = true,
}: PageWrapperProps) => {
  if (!withLayout) {
    // For login/register pages without layout
    return (
      <LazyRoute routeType={routeType} tutorialPage={tutorialPage}>
        {children}
      </LazyRoute>
    );
  }

  // ✅ Layout stays visible, only content loads
  return (
    <Layout showHero={showHero}>
      <LazyRoute routeType={routeType} tutorialPage={tutorialPage}>
        {children}
      </LazyRoute>
    </Layout>
  );
};

// ============================================
// Main AppRoutes Component
// ============================================

const AppRoutes = () => {
  usePageTracking();

  return (
    <Routes>
      {/* ============================================ */}
      {/* PUBLIC ROUTES */}
      {/* ============================================ */}

      <Route
        path="/"
        element={
          <PageWrapper showHero tutorialPage="homepage">
            <Homepage />
          </PageWrapper>
        }
      />

      {/* Login/Register (No Layout) */}
      <Route
        path="/login"
        element={
          <PageWrapper withLayout={false} routeType="form">
            <LoginPage />
          </PageWrapper>
        }
      />

      <Route
        path="/register"
        element={
          <PageWrapper withLayout={false} routeType="form">
            <RegisterPage />
          </PageWrapper>
        }
      />

      {/* Search & Browse Routes */}
      <Route
        path="/search/areaName"
        element={
          <PageWrapper routeType="search" tutorialPage="search_area">
            <SearchAreaPage />
          </PageWrapper>
        }
      />

      <Route
        path="/search/:areaName"
        element={
          <PageWrapper routeType="search" tutorialPage="search">
            <SearchPage />
          </PageWrapper>
        }
      />

      <Route
        path="/detail/:restaurantId"
        element={
          <PageWrapper routeType="detail" tutorialPage="restaurant_detail">
            <DetailPage />
          </PageWrapper>
        }
      />

      {/* Mobile Money Routes */}
      <Route
        path="/mobile-money/request"
        element={
          <PageWrapper routeType="form" tutorialPage="mobile_money">
            <MobileMoneyRequestPage />
          </PageWrapper>
        }
      />

      <Route
        path="/mobile-money/status"
        element={
          <PageWrapper routeType="list">
            <MobileMoneyStatusPage />
          </PageWrapper>
        }
      />

      {/* Gas Fill Route */}
      <Route
        path="/gas-fill"
        element={
          <PageWrapper routeType="form" tutorialPage="gas_fill">
            <GasFillPage />
          </PageWrapper>
        }
      />

      {/* Wellness Route */}
      <Route
        path="/wellness"
        element={
          <PageWrapper routeType="list">
            <WellnessPage />
          </PageWrapper>
        }
      />

      {/* Special Request */}
      <Route
        path="/make-request"
        element={
          <PageWrapper withLayout={false} routeType="form" tutorialPage="special_delivery">
            <StaticDelivery />
          </PageWrapper>
        }
      />

      {/* ============================================ */}
      {/* PROTECTED ROUTES */}
      {/* ============================================ */}

      <Route element={<ProtectedRoute />}>
        <Route
          path="/user-profile"
          element={
            <PageWrapper routeType="form">
              <UserProfilePage />
            </PageWrapper>
          }
        />

        <Route
          path="/order-status"
          element={
            <PageWrapper routeType="list" tutorialPage="order_status">
              <OrderStatusPage />
            </PageWrapper>
          }
        />

        <Route
          path="/manage-shop"
          element={
            <PageWrapper routeType="form" tutorialPage="manage_restaurant">
              <ManageRestaurantPage />
            </PageWrapper>
          }
        />

        <Route
          path="/delivery-dashboard"
          element={
            <PageWrapper routeType="dashboard" tutorialPage="delivery_dashboard">
              <DeliveryDashboard />
            </PageWrapper>
          }
        />

        <Route
          path="/super-admin"
          element={
            <PageWrapper routeType="dashboard" tutorialPage="super_admin">
              <SuperAdminDashboard />
            </PageWrapper>
          }
        />

        <Route
          path="/handler-dashboard"
          element={
            <PageWrapper routeType="dashboard">
              <HandlerDashboard />
            </PageWrapper>
          }
        />

        <Route
          path="/notifications"
          element={
            <PageWrapper routeType="list">
              <NotificationsPage />
            </PageWrapper>
          }
        />

        <Route
          path="/settings"
          element={
            <PageWrapper routeType="form">
              <SettingsPage />
            </PageWrapper>
          }
        />
      </Route>

      {/* ============================================ */}
      {/* 404 NOT FOUND */}
      {/* ============================================ */}

      <Route
        path="/404"
        element={
          <PageWrapper routeType="dashboard">
            <NotFoundPage />
          </PageWrapper>
        }
      />

      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
};

export default AppRoutes;