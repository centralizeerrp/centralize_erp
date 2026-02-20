import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const PublicRoute = () => {
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const userRole = localStorage.getItem("userRole");

  if (isLoggedIn) {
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
