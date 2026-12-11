import axios from "axios";
import {
  setToken as saveToken,
  getToken as readToken,
  isLoggedIn as checkIsLoggedIn,
  logout as clearSession,
  setUserRole,
  setUserAccess,
} from "../utils/auth";

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
).replace(/\/+$/, "");

const authClient = axios.create({
  baseURL: `${API_BASE_URL}/api/auth`,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 65000,
});

authClient.interceptors.request.use(
  (config) => {
    console.log("🚀 Auth Request:", config.method.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error("❌ Auth Request Error:", error);
    return Promise.reject(error);
  }
);

authClient.interceptors.response.use(
  (response) => {
    console.log("✅ Auth Response:", response.status);
    return response;
  },
  (error) => {
    const status = error.response?.status;
    console.error("❌ Auth Response Error:", {
      status,
      data: error.response?.data,
      message: error.message,
      url: error.config?.url,
    });
    reportClientIssue({
      severity: status && status < 500 ? "WARN" : "ERROR",
      category: status === 401 || status === 403 ? "AUTH" : "CLIENT",
      method: error.config?.method?.toUpperCase() || "POST",
      path: `/api/auth${error.config?.url || ""}`,
      statusCode: status || 0,
      message: error.response?.data?.message || error.message || "Auth request failed",
      detail: `Frontend route: ${typeof window !== "undefined" ? window.location.pathname : ""}`,
    });
    return Promise.reject(error);
  }
);

export const reportClientIssue = (payload) => {
  try {
    axios
      .post(`${API_BASE_URL}/api/diagnostics/report`, payload, { timeout: 5000 })
      .catch(() => {});
  } catch {
    // Non-blocking telemetry
  }
};

export const checkHealth = async (onStatusChange) => {
  const maxAttempts = 6;
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await axios.get(`${API_BASE_URL}/health`, { timeout: 12000 });
      console.log("✅ Health check passed:", res.data);
      if (onStatusChange) onStatusChange("connected", res.data, attempt);
      return res.data;
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts) {
        if (onStatusChange) onStatusChange("waking", null, attempt);
        await new Promise((r) => setTimeout(r, 4000));
      }
    }
  }

  console.error("❌ Health check failed after retries:", lastError?.message);
  reportClientIssue({
    severity: "ERROR",
    category: "COLD_START",
    method: "GET",
    path: "/health",
    statusCode: lastError?.response?.status || 0,
    message: `Health check failed after ${maxAttempts} attempts: ${lastError?.message || "Unknown"}`,
    detail: `Route: ${typeof window !== "undefined" ? window.location.pathname : ""}`,
  });
  throw lastError;
};

export const warmUpBackend = () => {
  axios.get(`${API_BASE_URL}/health`, { timeout: 60000 }).catch(() => {});
};

export const register = async (data) => {
  const res = await authClient.post("/register", data);
  return res.data;
};

const persistAuthPayload = (payload, emailFallback) => {
  if (payload?.token) {
    saveToken(payload.token);
  }
  if (payload?.email || emailFallback) {
    localStorage.setItem("userEmail", payload?.email || emailFallback);
  }
  if (payload?.role) {
    setUserRole(payload.role);
  }
  setUserAccess({
    planName: payload?.planName || "Free Trial",
    freeAccessUntil: payload?.freeAccessUntil || null,
    freeAccessActive: Boolean(payload?.freeAccessActive),
    remainingDays: payload?.remainingDays ?? 0,
    remainingHours: payload?.remainingHours ?? 0,
  });
};

export const login = async (data) => {
  const res = await authClient.post("/login", data);
  const payload = res.data?.data || res.data;
  persistAuthPayload(payload, data.email);
  return payload;
};

export const adminLogin = async (data) => {
  const res = await authClient.post("/admin/login", data);
  const payload = res.data?.data || res.data;
  persistAuthPayload(payload, data.email);
  return payload;
};

export const fetchCurrentUser = async () => {
  const token = readToken();
  if (!token) return null;
  const res = await axios.get(`${API_BASE_URL}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
    timeout: 65000,
  });
  const profile = res.data;
  if (profile?.role) setUserRole(profile.role);
  setUserAccess({
    planName: profile?.planName || "Free Trial",
    freeAccessUntil: profile?.freeAccessUntil || null,
    freeAccessActive: Boolean(profile?.freeAccessActive),
    remainingDays: profile?.remainingDays ?? 0,
    remainingHours: profile?.remainingHours ?? 0,
  });
  return profile;
};

export const fetchPublicPricing = async () => {
  const res = await axios.get(`${API_BASE_URL}/api/pricing`, { timeout: 65000 });
  return res.data;
};

export const setToken = saveToken;
export const getToken = readToken;
export const isLoggedIn = checkIsLoggedIn;
export const logout = clearSession;
