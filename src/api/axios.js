import axios from "axios";
import { API_BASE_URL, getToken, logout, reportClientIssue } from "./auth";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 65000,
});

api.interceptors.request.use(
  (config) => {
    if (!config.url?.includes("/api/auth/login") && !config.url?.includes("/api/auth/register")) {
      const token = getToken();
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";

    if (!url.includes("/api/diagnostics")) {
      reportClientIssue({
        severity: !status || status >= 500 ? "ERROR" : "WARN",
        category: status === 401 || status === 403 ? "AUTH" : "API",
        method: error.config?.method?.toUpperCase() || "GET",
        path: url,
        statusCode: status || 0,
        message: error.response?.data?.message || error.message || "API request failed",
        detail: `Page: ${typeof window !== "undefined" ? window.location.pathname : ""}`,
        userEmail: typeof window !== "undefined" ? localStorage.getItem("userEmail") : null,
      });
    }

    if (status === 401) {
      console.warn("Session invalid or expired (HTTP 401). Redirecting to login...");
      const wasAdminPath =
        typeof window !== "undefined" && window.location.pathname.startsWith("/admin");
      logout();
      if (
        typeof window !== "undefined" &&
        !window.location.pathname.includes("/login") &&
        !window.location.pathname.includes("/register")
      ) {
        window.location.href = wasAdminPath ? "/admin/login?expired=true" : "/login?expired=true";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
