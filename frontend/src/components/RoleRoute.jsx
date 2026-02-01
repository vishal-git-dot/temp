import React from "react";
import { Navigate } from "react-router-dom";

function getUserRole() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    return user?.role || null;
  } catch {
    return null;
  }
}

export default function RoleRoute({ allow = [], children }) {
  const role = getUserRole();
  if (!role) return <Navigate to="/login" replace />;
  if (!allow.includes(role)) return <Navigate to="/dashboard" replace />;
  return children;
}
