import api from "./api";

export type LoginPayload = { email: string; password: string };

export const authService = {
  login: async (payload: LoginPayload) => {
    const r = await api.post("/auth/login", payload);
    return r.data; // expect { token, user }
  },
  register: async (payload: any) => {
    const r = await api.post("/auth/register", payload);
    return r.data;
  },
  me: async () => {
    const r = await api.get("/me");
    return r.data;
  },
};
