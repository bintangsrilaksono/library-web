// src/routes/ProtectedRoute.tsx
import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { getToken, getUserRole, Role } from "../utils/auth";

interface Props {
  requireAuth?: boolean;
  requireRole?: Role;
  redirectTo?: string;
}

export default function ProtectedRoute({
  requireAuth = true,
  requireRole,
  redirectTo = "/login",
}: Props) {
  const token = getToken(); // returns string | null
  const role = getUserRole(); // returns "ADMIN" | "USER" | null

  if (requireAuth && !token) return <Navigate to={redirectTo} replace />;

  if (requireRole && role !== requireRole) return <Navigate to="/" replace />;

  return <Outlet />;
}
