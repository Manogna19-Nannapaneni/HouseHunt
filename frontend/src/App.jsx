import React from "react";
import NotFoundPage from "./components/NotFoundPage";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "bootstrap/dist/css/bootstrap.min.css";

import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute, AdminRoute } from "./components/ProtectedRoute";

import LoginPage from "./modules/common/LoginPage";
import RegisterPage from "./modules/common/RegisterPage";
import HomePage from "./modules/common/HomePage";
import PropertyListPage from "./modules/common/PropertyListPage";
import PropertyDetailPage from "./modules/common/PropertyDetailPage";

import UserDashboard from "./modules/user/UserDashboard";
import UserProfile from "./modules/user/UserProfile";
import MyBookings from "./modules/user/MyBookings";
import AddProperty from "./modules/user/AddProperty";
import EditProperty from "./modules/user/EditProperty";
import MyProperties from "./modules/user/MyProperties";
import PropertyBookings from "./modules/user/PropertyBookings";
import Wishlist from "./modules/user/Wishlist";

import AdminDashboard from "./modules/admin/AdminDashboard";
import AdminUsers from "./modules/admin/AdminUsers";
import AdminProperties from "./modules/admin/AdminProperties";
import AdminBookings from "./modules/admin/AdminBookings";
import { useAuth } from "./context/AuthContext";
import { Navigate } from "react-router-dom";

const DashboardRouter = () => {
  const { userInfo } = useAuth();
  if (userInfo?.role === "admin") return <Navigate to="/admin" replace />;
  return <UserDashboard />;
};
function App() {
  return (
    <AuthProvider>
      <Router>
        <ToastContainer position="top-right" autoClose={3000} />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/properties" element={<PropertyListPage />} />
          <Route path="/properties/:id" element={<PropertyDetailPage />} />

          {/* User Protected Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardRouter />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
          <Route path="/my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
          <Route path="/my-properties" element={<ProtectedRoute><MyProperties /></ProtectedRoute>} />
          <Route path="/add-property" element={<ProtectedRoute><AddProperty /></ProtectedRoute>} />
          <Route path="/edit-property/:id" element={<ProtectedRoute><EditProperty /></ProtectedRoute>} />
          <Route path="/property-bookings" element={<ProtectedRoute><PropertyBookings /></ProtectedRoute>} />
          <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />

          {/* Admin Protected Routes */}
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
          <Route path="/admin/properties" element={<AdminRoute><AdminProperties /></AdminRoute>} />
          <Route path="/admin/bookings" element={<AdminRoute><AdminBookings /></AdminRoute>} />
          {/* 404 - Must be last */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;