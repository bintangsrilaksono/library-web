// src/pages/Login.tsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { saveAuth } from "../utils/auth";
import { LOGIN_TEXTS } from "../constants/login";
import Button from "../components/ui/Button";

/** Data shapes */
type DataShape = {
  token?: string;
  accessToken?: string;
  user?: unknown;
  message?: string;
};

type WrappedResponse = {
  success?: boolean;
  data?: DataShape;
  token?: string;
  accessToken?: string;
  user?: unknown;
};

/** Axios-like error */
type AxiosLike = {
  response?: { data?: unknown; statusText?: string };
  message?: string;
};

/** Type guards */
function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function isWrappedResponse(v: unknown): v is WrappedResponse {
  return (
    isObject(v) &&
    ("data" in v || "token" in v || "accessToken" in v || "user" in v)
  );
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
    return JSON.stringify(err ?? "Login failed — check credentials");
  } catch {
    return "Login failed — check credentials";
  }
}

/** normalize login response safely */
function normalizeLoginResponse(res: unknown): {
  token?: string;
  user?: unknown;
} {
  if (isWrappedResponse(res)) {
    if (isObject(res.data)) {
      const data = res.data as DataShape;
      let tokenFromData: string | undefined = undefined;
      if (typeof data.token === "string") tokenFromData = data.token;
      else if (typeof data.accessToken === "string")
        tokenFromData = data.accessToken;
      const userFromData: unknown | undefined =
        "user" in data ? data.user : undefined;
      return { token: tokenFromData, user: userFromData };
    }

    const r = res as Record<string, unknown>;
    let tokenFromRoot: string | undefined = undefined;
    if (typeof r.token === "string") tokenFromRoot = r.token;
    else if (typeof r.accessToken === "string")
      tokenFromRoot = r.accessToken as string | undefined;
    const userFromRoot: unknown | undefined = "user" in r ? r.user : undefined;
    return { token: tokenFromRoot, user: userFromRoot };
  }

  if (isObject(res)) {
    const r = res as Record<string, unknown>;
    let maybeToken: string | undefined = undefined;
    if (typeof r.token === "string") maybeToken = r.token;
    else if (typeof r.accessToken === "string") maybeToken = r.accessToken;
    const maybeUser: unknown | undefined = "user" in r ? r.user : undefined;
    return { token: maybeToken, user: maybeUser };
  }

  return { token: undefined, user: undefined };
}

/** Component */
export default function Login(): React.ReactElement {
  const navigate = useNavigate();

  const [email, setEmail] = useState<string>("bintang@email.com");
  const [password, setPassword] = useState<string>("123456");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await api.post<{ data?: DataShape }>("/auth/login", {
        email,
        password,
      });
      const normalized = normalizeLoginResponse(response.data ?? response);

      if (!normalized.token) {
        setError("Token missing in response");
        setLoading(false);
        return;
      }

      saveAuth(normalized.token, normalized.user ?? undefined);
      navigate("/", { replace: true });
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-outer">
      <div className="login-frame">
        <div className="login-card" role="region" aria-label="Login form">
          <div className="login-logo" style={{ alignItems: "center" }}>
            <img src="/images/logo.svg" alt="Booky logo" />
            <div style={{ fontWeight: 700 }}>Booky</div>
          </div>

          <div style={{ marginTop: 4 }}>
            <h1 className="login-title">{LOGIN_TEXTS.title}</h1>
            <p className="login-subtitle">{LOGIN_TEXTS.subtitle}</p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div style={{ marginBottom: 12 }}>
              <label className="login-label" htmlFor="login-email">
                Email
              </label>
              <input
                id="login-email"
                className="login-input"
                type="email"
                value={email}
                onChange={(ev) => setEmail(ev.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div style={{ marginBottom: 12 }} className="password-wrapper">
              <label className="login-label" htmlFor="login-password">
                Password
              </label>
              <input
                id="login-password"
                className="login-input"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(ev) => setPassword(ev.target.value)}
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

            {error && (
              <div
                className="login-error"
                role="alert"
                style={{ marginBottom: 8 }}
              >
                {error}
              </div>
            )}

            <div style={{ marginTop: 4 }}>
              <Button
                type="submit"
                variant="primary"
                loading={loading}
                className="login-button"
              >
                {loading ? "Signing in..." : LOGIN_TEXTS.button}
              </Button>
            </div>
          </form>

          <p className="login-footer" style={{ marginTop: 12 }}>
            Don't have an account?{" "}
            <Link
              to="/register"
              style={{ color: "var(--primary-500)", fontWeight: 600 }}
            >
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
