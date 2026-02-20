import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const PublicRoute = () => {
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const userRole = localStorage.getItem("userRole");

  if (isLoggedIn) {
    // If logged in, redirect them away from the Login page
    // Admin goes to dashboard, others go to home
    return userRole === "Admin" ? (
      <Navigate to="/admin-dashboard" replace />
    ) : (
      <Navigate to="/home" replace />
    );
  }

  // If not logged in, allow access to the Login page
  return <Outlet />;
};

export default PublicRoute;
