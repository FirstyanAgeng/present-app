import axios from "axios";
import { AUTH_STORAGE_KEY } from "./auth";

const baseURL =
  (import.meta.env && (import.meta.env.VITE_API_BASE_URL as string)) || "";

const api = axios.create({ baseURL, withCredentials: true });

api.interceptors.request.use((config) => {
  if (typeof window === "undefined") return config;

  const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return config;

  try {
    const parsed = JSON.parse(raw) as { token?: string };
    if (parsed.token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${parsed.token}`;
    }
  } catch {
    // ignore malformed auth storage
  }

  return config;
});

export default api;
