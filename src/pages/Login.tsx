/* src/pages/Login.tsx - diperbarui */
import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAppDispatch } from "../hooks";
import { loginStart, loginSuccess, loginFailure } from "../features/auth/authSlice";
import { authService } from "../services/authService";

type LoginPayload = { email: string; password: string };
type LoginResponse = {
  token?: string;
  accessToken?: string;
  access_token?: string;
  user?: Record<string, unknown>;
  data?: { token?: string; user?: Record<string, unknown> };
};

function getErrorMessage(err: unknown): string {
  if (err == null) return "Login failed";
  if (typeof err === "string") return err;
  if (typeof err === "object") {
    if ("message" in err && typeof (err as any).message === "string") {
      return (err as any).message;
    }
    const maybe = err as { response?: { data?: { message?: unknown } } };
    if (
      maybe.response &&
      typeof maybe.response === "object" &&
      maybe.response.data &&
      typeof maybe.response.data === "object" &&
      typeof maybe.response.data.message === "string"
    ) {
      return maybe.response.data.message;
    }
  }
  return "Login failed";
}

export default function LoginPage(): JSX.Element {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  // destructuring hasil useMutation -> editor lebih mudah mengerti properti seperti isLoading
  const { mutate, isLoading, isError, error } = useMutation<LoginResponse, unknown, LoginPayload>({
    mutationFn: (payload) => authService.login(payload),
    onMutate: () => dispatch(loginStart()),
    onSuccess: (data) => {
      const token =
        data?.token ?? data?.accessToken ?? data?.access_token ?? data?.data?.token;
      const user = data?.user ?? data?.data?.user ?? null;
      if (token) {
        localStorage.setItem("token", token as string);
        dispatch(loginSuccess({ token: token as string, user }));
        navigate("/books");
      } else {
        dispatch(loginFailure("No token returned"));
      }
    },
    onError: (err: unknown) => {
      dispatch(loginFailure(getErrorMessage(err)));
    },
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate({ email, password });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50">
      <div className="w-full max-w-md bg-white p-8 rounded-md shadow-card">
        <h1 className="text-display-sm font-semibold mb-4 text-neutral-900">Sign in</h1>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-neutral-700 mb-1">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
              className="w-full border border-neutral-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm text-neutral-700 mb-1">Password</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
              className="w-full border border-neutral-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {isError && (
            <div className="text-sm text-red-600">{getErrorMessage(error)}</div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary-500 text-white py-2 rounded-md disabled:opacity-60"
          >
            {isLoading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
