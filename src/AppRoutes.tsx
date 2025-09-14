import { Navigate, Route, Routes } from "react-router-dom";
import { Suspense, lazy } from "react";
import Layout from "./layouts/layout";
import ProtectedRoute from "./auth/ProtectedRoute";
import { RouteSkeleton, ErrorBoundary } from "./components/loading";

// Lazy load all pages for better performance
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

// Wrapper component for lazy loading with error boundary
const LazyRoute = ({ 
  children, 
  routeType = 'dashboard' 
}: { 
  children: React.ReactNode; 
  routeType?: 'dashboard' | 'search' | 'detail' | 'form' | 'list';
}) => (
  <ErrorBoundary>
    <Suspense fallback={<RouteSkeleton routeType={routeType} />}>
      {children}
    </Suspense>
  </ErrorBoundary>
);

const AppRoutes = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <LazyRoute routeType="dashboard">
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
      
      <Route 
        path="/search/areaName"
        element={
          <LazyRoute routeType="search">
            <Layout showHero={false}>
              <SearchAreaPage />
            </Layout>
          </LazyRoute>
        }
      />
      
      <Route
        path="/search/:areaName"
        element={
          <LazyRoute routeType="search">
            <Layout showHero={false}>
              <SearchPage />
            </Layout>
          </LazyRoute>
        }
      />

      <Route
        path="/detail/:restaurantId"
        element={
          <LazyRoute routeType="detail">
            <Layout showHero={false}>
              <DetailPage />
            </Layout>
          </LazyRoute>
        }
      />
      
      <Route
        path="/mobile-money/request"
        element={
          <LazyRoute routeType="form">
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
            <LazyRoute routeType="list">
              <Layout>
                <OrderStatusPage />
              </Layout>
            </LazyRoute>
          }
        />

        <Route
          path="/manage-shop"
          element={
            <LazyRoute routeType="form">
              <Layout>
                <ManageRestaurantPage />
              </Layout>
            </LazyRoute>
          }
        />

        <Route
          path="/delivery-dashboard"
          element={
            <LazyRoute routeType="dashboard">
              <Layout>
                <DeliveryDashboard />
              </Layout>
            </LazyRoute>
          }
        />

        <Route
          path="/super-admin"
          element={
            <LazyRoute routeType="dashboard">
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

      <Route 
        path="/make-request" 
        element={
          <LazyRoute routeType="form">
            <StaticDelivery />
          </LazyRoute>
        } 
      />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default AppRoutes;
