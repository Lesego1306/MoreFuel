import { Routes, Route } from "react-router-dom";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import Dashboard from "../pages/Dashboard";
import OrderPage from "../pages/OrderPage";
import AdminLayout from "../pages/AdminLayout";
import AdminDashboard from "../pages/AdminDashboard";
import DriversPage from "../pages/DriversPage";
import DriverDashboard from "../pages/DriverDashboard";
import PrivateRoute from "../routing/PrivateRoute";
import RoleRoute from "../routing/RoleRoute";
import Unauthorized from "../pages/Unauthorized";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/order"
        element={
          <PrivateRoute>
            <OrderPage />
          </PrivateRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <PrivateRoute>
            <RoleRoute allowed={["ADMIN"]}>
              <AdminLayout />
            </RoleRoute>
          </PrivateRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="drivers" element={<DriversPage />} />
      </Route>

      <Route
        path="/driver"
        element={
          <PrivateRoute>
            <RoleRoute allowed={["DRIVER"]}>
              <DriverDashboard />
            </RoleRoute>
          </PrivateRoute>
        }
      />

      <Route path="/unauthorized" element={<Unauthorized />} />
    </Routes>
  );
}

