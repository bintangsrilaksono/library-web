// src/pages/Register.tsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import Button from "../components/ui/Button";

/** Data shapes for possible backend responses */
type DataShape = {
  message?: string;
  token?: string;
  accessToken?: string;
  user?: unknown;
};

type WrappedResponse = {
  success?: boolean;
  data?: DataShape;
  message?: string;
};

/** Axios-like error shape */
type AxiosLike = {
  response?: {
    data?: unknown;
    statusText?: string;
  };
  message?: string;
};

/** Type guards */
function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}
function isAxiosLike(v: unknown): v is AxiosLike {
  return (
    isObject(v) &&
    "response" in v &&
    isObject((v as Record<string, unknown>).response)
  );
}

/** friendly error extractor */
function getErrorMessage(err: unknown): string {
  if (isAxiosLike(err)) {
    const resp = err.response!;
    const d = resp.data;
    if (isObject(d) && "message" in d && typeof d.message === "string")
      return d.message;
    if (typeof d === "string") return d;
    if (typeof resp.statusText === "string") return resp.statusText;
  }

  if (err instanceof Error) return err.message;

  if (
    isObject(err) &&
    "message" in err &&
    typeof (err as Record<string, unknown>).message === "string"
  ) {
    return String((err as Record<string, unknown>).message);
  }

  if (typeof err === "string") return err;

  try {
    return JSON.stringify(err ?? "Registration failed");
  } catch {
    return "Registration failed";
  }
}

/** Component Register (option C: keep phone in UI but don't send it to /auth/register) */
export default function Register(): React.ReactElement {
  const navigate = useNavigate();

  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");

  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirm, setShowConfirm] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    // basic front-end validation
    if (!name.trim() || !email.trim() || !password) {
      setError("Please fill all required fields (name, email, password).");
      return;
    }
    if (password !== confirmPassword) {
      setError("Password and confirm password do not match.");
      return;
    }

    setLoading(true);
    try {
      // Swagger: POST /api/auth/register expects { name, email, password }
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
      };

      const res = await api.post<WrappedResponse>("/auth/register", payload);

      // read message if available
      const msg =
        (res?.data &&
          typeof res.data.message === "string" &&
          res.data.message) ||
        "Registration successful. Please log in.";

      // Simpan phone lokal (pending) agar bisa ditambahkan ke profil nanti
      try {
        const key = `pending_phone_${email.trim()}`;
        if (phone.trim()) {
          localStorage.setItem(key, phone.trim());
        } else {
          // jika kosong, hapus key bila ada
          localStorage.removeItem(key);
        }
      } catch (err) {
        console.warn("Failed to save phone locally:", err);
      }

      setSuccessMessage(
        String(msg) +
          " Nomor handphone disimpan lokal dan dapat ditambahkan ke profil nanti."
      );
      // redirect to login after short delay
      setTimeout(() => navigate("/login", { replace: true }), 900);
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-outer">
      <div className="login-frame">
        <div className="login-card" role="region" aria-label="Register form">
          <div className="login-logo" style={{ alignItems: "center" }}>
            <img src="/images/logo.svg" alt="Booky logo" />
            <div style={{ fontWeight: 700 }}>Booky</div>
          </div>

          <div style={{ marginTop: 4 }}>
            <h1 className="login-title">Register</h1>
            <p className="login-subtitle">
              Create your account to start borrowing books.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {/* Name */}
            <div style={{ marginBottom: 12 }}>
              <label className="login-label" htmlFor="reg-name">
                Name
              </label>
              <input
                id="reg-name"
                className="login-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                required
              />
            </div>

            {/* Email */}
            <div style={{ marginBottom: 12 }}>
              <label className="login-label" htmlFor="reg-email">
                Email
              </label>
              <input
                id="reg-email"
                className="login-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            {/* Phone (UI only for now) */}
            <div style={{ marginBottom: 6 }}>
              <label className="login-label" htmlFor="reg-phone">
                Nomor Handphone
              </label>
              <input
                id="reg-phone"
                className="login-input"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxx"
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: 12 }} className="password-wrapper">
              <label className="login-label" htmlFor="reg-password">
                Password
              </label>
              <input
                id="reg-password"
                className="login-input"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden
                  >
                    <path
                      d="M3 3l18 18"
                      stroke="#6b7280"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M10.58 10.58a2 2 0 112.83 2.83"
                      stroke="#6b7280"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden
                  >
                    <path
                      d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"
                      stroke="#6b7280"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle
                      cx="12"
                      cy="12"
                      r="3"
                      stroke="#6b7280"
                      strokeWidth="1.6"
                    />
                  </svg>
                )}
              </button>
            </div>

            {/* Confirm Password */}
            <div style={{ marginBottom: 12 }} className="password-wrapper">
              <label className="login-label" htmlFor="reg-confirm">
                Confirm Password
              </label>
              <input
                id="reg-confirm"
                className="login-input"
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirm((s) => !s)}
                aria-label={showConfirm ? "Hide password" : "Show password"}
              >
                {showConfirm ? (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden
                  >
                    <path
                      d="M3 3l18 18"
                      stroke="#6b7280"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M10.58 10.58a2 2 0 112.83 2.83"
                      stroke="#6b7280"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden
                  >
                    <path
                      d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"
                      stroke="#6b7280"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle
                      cx="12"
                      cy="12"
                      r="3"
                      stroke="#6b7280"
                      strokeWidth="1.6"
                    />
                  </svg>
                )}
              </button>
            </div>

            {/* error / success */}
            {error && (
              <div
                className="login-error"
                role="alert"
                style={{ marginBottom: 8 }}
              >
                {error}
              </div>
            )}
            {successMessage && (
              <div style={{ color: "green", marginBottom: 8 }}>
                {successMessage}
              </div>
            )}

            {/* submit */}
            <div style={{ marginTop: 4 }}>
              <Button
                type="submit"
                variant="primary"
                loading={loading}
                className="login-button"
              >
                {loading ? "Submitting..." : "Submit"}
              </Button>
            </div>
          </form>

          <p className="login-footer" style={{ marginTop: 12 }}>
            Already have an account?{" "}
            <Link
              to="/login"
              style={{ color: "var(--primary-500)", fontWeight: 600 }}
            >
              Log In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
