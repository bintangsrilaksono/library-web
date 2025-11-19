// src/routes/ProtectedRoute.tsx
import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getToken, getUserRole } from "../utils/auth";

type Props = {
  requireRole?: "ADMIN" | "USER" | null;
};

export default function ProtectedRoute({ requireRole }: Props) {
  const token = getToken();
  const role = getUserRole();
  const location = useLocation();

  // jika tidak ada token -> redirect ke login, simpan lokasi asal di state
  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // jika role dibutuhkan dan tidak sesuai -> redirect (disini ke home, bisa ganti ke /unauthorized)
  if (requireRole && role !== requireRole) {
    // Anda bisa mengganti menjadi halaman khusus Unauthorized jika ada
    return <Navigate to="/" replace />;
  }

  // jika lolos semua pemeriksaan -> render nested routes
  return <Outlet />;
}
