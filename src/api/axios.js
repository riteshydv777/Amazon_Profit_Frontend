import axios from "axios";
import { getToken, logout } from "./auth";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
});

api.interceptors.request.use(
    (config) => {
        // Skip token for auth endpoints
        if (!config.url?.includes("/api/auth")) {
            const token = getToken();
            if (token) {
                config.headers = config.headers || {};
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response?.status === 401) {
            console.warn("Session invalid or expired (HTTP 401). Redirecting to login...");
            logout();
            localStorage.removeItem("userEmail");
            if (
                typeof window !== "undefined" &&
                !window.location.pathname.includes("/login") &&
                !window.location.pathname.includes("/register")
            ) {
                window.location.href = "/login?expired=true";
            }
        }
        return Promise.reject(error);
    }
);

export default api;
