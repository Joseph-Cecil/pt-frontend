import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./layouts/layout";
import Homepage from "./pages/Homepage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import UserProfilePage from "./pages/UserProfilePage";
import ProtectedRoute from "./auth/ProtectedRoute";
import ManageRestaurantPage from "./pages/ManageRestuarantPage";
import StaticDelivery from "./pages/StaticDelivery";
import SearchPage from "./pages/SearchPage";
import DetailPage from "./pages/DetailPage";
import OrderStatusPage from "./pages/OrderStatusPage";
import SearchAreaPage from "./pages/SearchAreaPage";
import DeliveryDashboard from "./pages/DeliveryDashboard";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import HandlerDashboard from "./pages/HandlerDashboard";
import MobileMoneyRequestPage from "./pages/mobile-money/MobileMoneyRequestPage";
import MobileMoneyStatusPage from "./pages/mobile-money/MobileMoneyStatusPage";

const AppRoutes = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Layout showHero>
            <Homepage />
          </Layout>
        }
      />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/search/areaName"
        element={<Layout showHero={false}><SearchAreaPage/></Layout>}
        />
      <Route
        path="/search/:areaName"
        element={
          <Layout showHero={false}>
            <SearchPage />
          </Layout>
        }
      />

      <Route
        path="/detail/:restaurantId"
        element={
          <Layout showHero={false}>
            <DetailPage />
          </Layout>
        }
      />
        <Route
          path="/mobile-money/request"
          element={
            <Layout>
              <MobileMoneyRequestPage />
            </Layout>
          }
        />
        <Route
          path="/mobile-money/status"
          element={
            <Layout>
              <MobileMoneyStatusPage />
            </Layout>
          }
        />

      <Route element={<ProtectedRoute />}>
        <Route
          path="/user-profile"
          element={
            <Layout>
              <UserProfilePage />
            </Layout>
          }
        />

        <Route
          path="/order-status"
          element={
            <Layout>
              <OrderStatusPage />
            </Layout>
          }
        />

        <Route
          path="/manage-shop"
          element={
            <Layout>
              <ManageRestaurantPage />
            </Layout>
          }
        />

        <Route
          path="/delivery-dashboard"
          element={
            <Layout>
              <DeliveryDashboard />
            </Layout>
          }
        />

        <Route
          path="/super-admin"
          element={
            <Layout>
              <SuperAdminDashboard />
            </Layout>
          }
        />

        <Route
          path="/handler-dashboard"
          element={
            <Layout>
              <HandlerDashboard />
            </Layout>
          }
        />
      </Route>

      <Route path="/make-request" element={<StaticDelivery />} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default AppRoutes;
