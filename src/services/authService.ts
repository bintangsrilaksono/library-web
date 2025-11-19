// src/services/authService.ts
import api from "./api";

export type LoginPayload = { email: string; password: string };
export type RegisterPayload = {
  name?: string;
  email: string;
  password: string;
};

// Sesuaikan return type jika mau pakai GenericResponse dari src/types/api.ts
export const authService = {
  login: async (payload: LoginPayload) => {
    const r = await api.post("/auth/login", payload);
    return r.data; // biasanya { token, user, ... }
  },

  register: async (payload: RegisterPayload) => {
    const r = await api.post("/auth/register", payload);
    return r.data;
  },

  me: async () => {
    const r = await api.get("/me");
    return r.data;
  },
};

export default authService;
