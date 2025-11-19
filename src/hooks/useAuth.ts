// src/hooks/useAuth.ts
import { useState, useEffect } from "react";
import { getToken, getUserRole, clearAuth } from "../utils/auth";

export function useAuth() {
  const [token, setToken] = useState<string | null>(getToken());
  const [role, setRole] = useState<string | null>(getUserRole());

  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === "authToken") {
        setToken(getToken());
        setRole(getUserRole());
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function logout() {
    clearAuth();
    setToken(null);
    setRole(null);
  }

  return { token, role, logout };
}
