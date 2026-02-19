import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

const ProtectedRoute = ({ allowedRoles }) => {
  const location = useLocation();

  // Retrieve auth data
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const userRole = localStorage.getItem("userRole"); // Expecting "Admin", "Supervisor", etc.

  if (!isLoggedIn) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // 2. If logged in but role doesn't match, send them to /home
  // This prevents an Employee from typing /admin-dashboard
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return <Navigate to="/home" replace />;
  }

  // 3. Authorized access
  return <Outlet />;
};

export default ProtectedRoute;
