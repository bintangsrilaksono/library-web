// src/utils/auth.ts
export type Role = "ADMIN" | "USER" | null;

/**
 * Normalizes token value stored in localStorage.
 * Returns null for falsy / invalid string values like "", "null", "undefined".
 */
function normalizeRawToken(raw: string | null): string | null {
  if (raw === null) return null;
  const s = raw.trim();
  if (
    s === "" ||
    s.toLowerCase() === "null" ||
    s.toLowerCase() === "undefined"
  ) {
    return null;
  }
  return s;
}

export function getToken(): string | null {
  const raw = localStorage.getItem("token");
  return normalizeRawToken(raw);
}

export function getUserRole(): Role {
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return (parsed?.role as Role) ?? null;
  } catch (err) {
    console.warn("Failed to parse user:", err);
    return null;
  }
}

/**
 * Saves token and user data
 */
export function saveAuth(token: string, user: unknown) {
  try {
    localStorage.setItem("token", token);
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    }
  } catch (err) {
    console.warn("Failed to save auth:", err);
  }
}

export function clearAuth() {
  try {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  } catch (err) {
    console.warn("Failed to clear auth:", err);
  }
}
