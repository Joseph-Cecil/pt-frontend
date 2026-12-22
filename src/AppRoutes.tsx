// src/AppRoutes.tsx

import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Suspense, lazy, useEffect } from "react";
import { AnimatePresence, m } from "framer-motion";
import Layout from "./layouts/layout";
import ScrollToTop from "./components/ScrollToTop";
import ProtectedRoute from "./auth/ProtectedRoute";
import { RouteSkeleton, ErrorBoundary } from "./components/loading";

// ============================================
// Lazy Load Pages
// ============================================

const Homepage = lazy(() => import("./pages/Homepage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const StaffLoginPage = lazy(() => import("./pages/StaffLoginPage"));
const ForgotPasswordPage = lazy(() => import("./pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const UserProfilePage = lazy(() => import("./pages/UserProfilePage"));
const ManageRestaurantPage = lazy(() => import("./pages/ManageRestaurantPage"));
const StaticDelivery = lazy(() => import("./pages/StaticDelivery"));
const SearchPage = lazy(() => import("./pages/SearchPage"));
const DetailPage = lazy(() => import("./pages/DetailPage"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));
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
const BinRequestPage = lazy(() => import("./pages/BinRequestPage"));
const NotificationsPage = lazy(() => import("./pages/NotificationsPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const PlacesPage = lazy(() => import("./pages/PlacesPage"));
const HelpPage = lazy(() => import("./pages/HelpPage"));
const TermsPage = lazy(() => import("./pages/TermsPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const RideWithUsPage = lazy(() => import("./pages/RideWithUsPage"));
const RiderOnboardingPage = lazy(() => import("./pages/RiderOnboardingPage"));
const OrderPlacedPage = lazy(() => import("./pages/OrderPlacedPage"));
const CancelOrderPage = lazy(() => import("./pages/CancelOrderPage"));
const RateOrderPage = lazy(() => import("./pages/RateOrderPage"));
const ReferralPage = lazy(() => import("./pages/ReferralPage"));
const ScheduledOrdersPage = lazy(() => import("./pages/ScheduledOrdersPage"));
const GroupOrderPage = lazy(() => import("./pages/GroupOrderPage"));
const VendorPayoutsPage = lazy(() => import("./pages/VendorPayoutsPage"));
const OnWhatsAppPage = lazy(() => import("./pages/OnWhatsAppPage"));


// ============================================
// Route Metadata
// ============================================

interface RouteMetadata {
  title: string;
  description?: string;
  requiresAuth?: boolean;
}

const ROUTE_METADATA: Record<string, RouteMetadata> = {
  '/': {
    title: 'Home - AGO Deliver',
    description: 'Your neighborhood delivery service',
  },
  '/login': {
    title: 'Sign In - AGO Deliver',
    description: 'Sign in with WhatsApp',
  },
  '/staff/login': {
    title: 'Staff Sign In - AGO Deliver',
    description: 'Vendors, riders and staff sign in with email',
  },
  '/forgot-password': {
    title: 'Reset Password - AGO Deliver',
    description: 'Get a link to set a new password',
  },
  '/reset-password': {
    title: 'Choose a New Password - AGO Deliver',
  },
  '/search/areaName': {
    title: 'Find Shops - AGO Deliver',
    description: 'Browse shops in your area',
  },
  '/user-profile': {
    title: 'My Profile - AGO Deliver',
    requiresAuth: true,
  },
  '/order-status': {
    title: 'My Orders - AGO Deliver',
    requiresAuth: true,
  },
  '/manage-shop': {
    title: 'Manage Shop - AGO Deliver',
    requiresAuth: true,
  },
  '/delivery-dashboard': {
    title: 'Delivery Dashboard - AGO Deliver',
    requiresAuth: true,
  },
  '/super-admin': {
    title: 'Admin Dashboard - AGO Deliver',
    requiresAuth: true,
  },
  '/notifications': {
    title: 'Notifications - AGO Deliver',
    description: 'View and manage your notifications',
    requiresAuth: true,
  },
  '/settings': {
    title: 'Settings - AGO Deliver',
    description: 'Manage your account settings and preferences',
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
    const metadata = ROUTE_METADATA[path] || { title: 'AGO Deliver' };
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
}

const LazyRoute = ({
  children,
  routeType = 'dashboard',
}: LazyRouteProps) => {
  const location = useLocation();

  return (
    <ErrorBoundary>
      <Suspense fallback={<RouteSkeleton routeType={routeType} />}>
        <AnimatePresence mode="wait">
          <m.div
            key={location.pathname}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="flex flex-1 flex-col"
          >
            {children}
          </m.div>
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
  withLayout?: boolean;
  noPadding?: boolean;
  contained?: boolean;
}

const PageWrapper = ({
  children,
  showHero = false,
  routeType = 'dashboard',
  withLayout = true,
  noPadding = false,
  contained = true,
}: PageWrapperProps) => {
  if (!withLayout) {
    // For login/register pages without layout
    return (
      <LazyRoute routeType={routeType}>
        {children}
      </LazyRoute>
    );
  }

  // ✅ Layout stays visible, only content loads
  return (
    <Layout showHero={showHero} noPadding={noPadding} contained={contained}>
      <LazyRoute routeType={routeType}>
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
    <>
    <ScrollToTop />
    <Routes>
      {/* ============================================ */}
      {/* PUBLIC ROUTES */}
      {/* ============================================ */}

      <Route
        path="/"
        element={
          <PageWrapper showHero noPadding contained={false}>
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
        path="/staff/login"
        element={
          <PageWrapper withLayout={false} routeType="form">
            <StaffLoginPage />
          </PageWrapper>
        }
      />

      <Route path="/register" element={<Navigate to="/login" replace />} />

      {/* Password reset. The login page has always linked to /forgot-password;
          until now that route did not exist and fell through to the 404. */}
      <Route
        path="/forgot-password"
        element={
          <PageWrapper withLayout={false} routeType="form">
            <ForgotPasswordPage />
          </PageWrapper>
        }
      />

      <Route
        path="/reset-password"
        element={
          <PageWrapper withLayout={false} routeType="form">
            <ResetPasswordPage />
          </PageWrapper>
        }
      />

      {/* Search & Browse Routes */}
      <Route
        path="/search/areaName"
        element={
          <PageWrapper routeType="search" noPadding contained={false}>
            <SearchAreaPage />
          </PageWrapper>
        }
      />

      <Route
        path="/search/:areaName"
        element={
          <PageWrapper routeType="search" noPadding contained={false}>
            <SearchPage />
          </PageWrapper>
        }
      />

      <Route
        path="/detail/:restaurantId"
        element={
          <PageWrapper routeType="detail" noPadding contained={false}>
            <DetailPage />
          </PageWrapper>
        }
      />

      {/* Mobile Money Routes */}
      <Route
        path="/mobile-money/request"
        element={
          <PageWrapper routeType="form" noPadding contained={false}>
            <MobileMoneyRequestPage />
          </PageWrapper>
        }
      />

      <Route
        path="/mobile-money/status"
        element={
          <PageWrapper routeType="list" noPadding contained={false}>
            <MobileMoneyStatusPage />
          </PageWrapper>
        }
      />

      {/* Gas Fill Route */}
      <Route
        path="/gas-fill"
        element={
          <PageWrapper routeType="form" noPadding contained={false}>
            <GasFillPage />
          </PageWrapper>
        }
      />

      {/* Wellness Route */}
      <Route
        path="/wellness"
        element={
          <PageWrapper routeType="list" noPadding contained={false}>
            <WellnessPage />
          </PageWrapper>
        }
      />

      {/* Bin / garbage (Phase 13) */}
      <Route
        path="/bin"
        element={
          <PageWrapper routeType="form" noPadding contained={false}>
            <BinRequestPage />
          </PageWrapper>
        }
      />

      {/* Special Request */}
      <Route
        path="/make-request"
        element={
          <PageWrapper routeType="form" noPadding contained={false}>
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
            <PageWrapper routeType="form" noPadding contained={false}>
              <UserProfilePage />
            </PageWrapper>
          }
        />

        <Route
          path="/checkout/:restaurantId"
          element={
            <PageWrapper routeType="form" noPadding contained={false}>
              <CheckoutPage />
            </PageWrapper>
          }
        />

        <Route
          path="/order-status"
          element={
            <PageWrapper routeType="list" noPadding contained={false}>
              <OrderStatusPage />
            </PageWrapper>
          }
        />

        <Route
          path="/order-status/:id"
          element={
            <PageWrapper routeType="list" noPadding contained={false}>
              <OrderStatusPage />
            </PageWrapper>
          }
        />

        <Route
          path="/manage-shop"
          element={
            <PageWrapper routeType="form" noPadding contained={false}>
              <ManageRestaurantPage />
            </PageWrapper>
          }
        />

        <Route
          path="/vendor/payouts"
          element={
            <PageWrapper routeType="list" noPadding contained={false}>
              <VendorPayoutsPage />
            </PageWrapper>
          }
        />

        <Route
          path="/delivery-dashboard"
          element={
            <PageWrapper routeType="dashboard" noPadding contained={false}>
              <DeliveryDashboard />
            </PageWrapper>
          }
        />

        <Route
          path="/rider-onboarding"
          element={
            <PageWrapper routeType="form" noPadding contained={false}>
              <RiderOnboardingPage />
            </PageWrapper>
          }
        />

        <Route
          path="/super-admin"
          element={
            <PageWrapper routeType="dashboard" noPadding contained={false}>
              <SuperAdminDashboard />
            </PageWrapper>
          }
        />

        <Route
          path="/handler-dashboard"
          element={
            <PageWrapper routeType="dashboard" noPadding contained={false}>
              <HandlerDashboard />
            </PageWrapper>
          }
        />

        <Route
          path="/notifications"
          element={
            <PageWrapper routeType="list" noPadding contained={false}>
              <NotificationsPage />
            </PageWrapper>
          }
        />

        <Route
          path="/settings"
          element={
            <PageWrapper routeType="form" noPadding contained={false}>
              <SettingsPage />
            </PageWrapper>
          }
        />

        <Route
          path="/places"
          element={
            <PageWrapper routeType="form" noPadding contained={false}>
              <PlacesPage />
            </PageWrapper>
          }
        />

        <Route
          path="/order-placed/:orderId?"
          element={
            <PageWrapper routeType="form" noPadding contained={false}>
              <OrderPlacedPage />
            </PageWrapper>
          }
        />

        <Route
          path="/order-status/:orderId/cancel"
          element={
            <PageWrapper routeType="form" noPadding contained={false}>
              <CancelOrderPage />
            </PageWrapper>
          }
        />

        <Route
          path="/order-status/:orderId/rate"
          element={
            <PageWrapper routeType="form" noPadding contained={false}>
              <RateOrderPage />
            </PageWrapper>
          }
        />

        <Route
          path="/referral"
          element={
            <PageWrapper routeType="form" noPadding contained={false}>
              <ReferralPage />
            </PageWrapper>
          }
        />

        <Route
          path="/scheduled"
          element={
            <PageWrapper routeType="list" noPadding contained={false}>
              <ScheduledOrdersPage />
            </PageWrapper>
          }
        />

        <Route
          path="/group"
          element={
            <PageWrapper routeType="form" noPadding contained={false}>
              <GroupOrderPage />
            </PageWrapper>
          }
        />

        <Route
          path="/group/:code"
          element={
            <PageWrapper routeType="form" noPadding contained={false}>
              <GroupOrderPage />
            </PageWrapper>
          }
        />
      </Route>

      {/* ============================================ */}
      {/* TRUST / HELP (public) */}
      {/* ============================================ */}

      <Route
        path="/on-whatsapp"
        element={
          <PageWrapper routeType="dashboard" noPadding contained={false}>
            <OnWhatsAppPage />
          </PageWrapper>
        }
      />
      <Route
        path="/help"
        element={
          <PageWrapper routeType="dashboard" noPadding contained={false}>
            <HelpPage />
          </PageWrapper>
        }
      />
      <Route
        path="/terms"
        element={
          <PageWrapper routeType="dashboard" noPadding contained={false}>
            <TermsPage />
          </PageWrapper>
        }
      />
      <Route
        path="/privacy"
        element={
          <PageWrapper routeType="dashboard" noPadding contained={false}>
            <PrivacyPage />
          </PageWrapper>
        }
      />
      <Route
        path="/ride-with-us"
        element={
          <PageWrapper routeType="dashboard" noPadding contained={false}>
            <RideWithUsPage />
          </PageWrapper>
        }
      />

      {/* ============================================ */}
      {/* 404 NOT FOUND */}
      {/* ============================================ */}

      <Route
        path="/404"
        element={
          <PageWrapper routeType="dashboard" noPadding contained={false}>
            <NotFoundPage />
          </PageWrapper>
        }
      />

      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
    </>
  );
};

export default AppRoutes;
