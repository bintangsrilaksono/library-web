// src/services/api.ts
import axios from "axios";

const API_BASE = "https://be-library-api-xh3x6c5iiq-et.a.run.app/api";

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
  withCredentials: false,
});

// attach token
api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem("token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (err) {
    console.warn("Failed to read token:", err);
  }
  return config;
});

// logging error
api.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error(
      "axios error:",
      err?.response?.status,
      err?.response?.data || err.message
    );
    return Promise.reject(err);
  }
);

export default api;
