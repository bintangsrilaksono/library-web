// src/components/AuthLayout.tsx
import React from "react";
import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <main className="w-full max-w-[960px] px-6 py-12">
        <Outlet />
      </main>
    </div>
  );
}
