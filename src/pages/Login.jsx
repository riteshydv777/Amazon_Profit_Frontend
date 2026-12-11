import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { login, checkHealth } from "../api/auth";
import Navbar from "../components/Navbar";
import {
  ShieldCheckIcon,
  CheckCircleIcon,
  ArrowRightIcon,
  LockIcon,
} from "../components/Icons";

const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState(
    location.search?.includes("expired=true")
      ? "Your session has expired or is invalid. Please sign in again."
      : ""
  );
  const [loading, setLoading] = useState(false);
  const [healthStatus, setHealthStatus] = useState({ status: "checking", attempt: 0 });

  useEffect(() => {
    let cancelled = false;
    const testConnection = async () => {
      try {
        const health = await checkHealth((state, data, attempt) => {
          if (!cancelled) {
            setHealthStatus({ status: state, data, attempt });
          }
        });
        if (!cancelled) {
          setHealthStatus({ status: "connected", data: health });
        }
      } catch (err) {
        if (!cancelled) {
          setHealthStatus({ status: "error", message: err?.message || "Connection failed" });
        }
      }
    };
    testConnection();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await login(formData);
      const token =
        response?.token ||
        response?.accessToken ||
        response?.data?.token ||
        response?.data?.accessToken;
      if (!token) {
        throw new Error(
          "Login succeeded but token was not found in the response."
        );
      }
      const role = (response?.role || "USER").toUpperCase();
      const from = location.state?.from;
      const redirectTo = from
        ? `${from.pathname}${from.search || ""}`
        : role === "ADMIN"
        ? "/admin"
        : "/dashboard";
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (err.code === "ECONNABORTED"
            ? "Server is still waking up from sleep. Please wait 15 seconds and try again."
            : err.message) ||
          "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-[2rem] border border-orange-200/90 bg-white shadow-2xl shadow-orange-950/10 lg:grid-cols-[0.95fr_1.05fr]">
          {/* Left Warm Amber SaaS Showcase Panel */}
          <div className="relative overflow-hidden border-b border-orange-200/80 bg-gradient-to-br from-[#FFF7ED] via-[#FFEDD5]/85 to-[#FED7AA]/60 p-8 sm:p-12 lg:border-b-0 lg:border-r flex flex-col justify-between">
            <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-orange-400/20 blur-2xl"></div>
            <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-amber-400/20 blur-2xl"></div>

            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-orange-300/90 bg-white/95 px-3.5 py-1 text-xs font-medium tracking-wide text-orange-900 shadow-xs">
                <ShieldCheckIcon className="w-4 h-4 text-orange-600" />
                Secure Seller Access
              </span>
              <h1 className="mt-5 text-3xl sm:text-4xl font-semibold tracking-tight leading-tight text-slate-900">
                Welcome back to{" "}
                <span className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-600 bg-clip-text text-transparent">
                  Ecom Analytics
                </span>.
              </h1>
              <p className="mt-4 text-sm sm:text-base font-normal leading-relaxed text-slate-600">
                Sign in to unlock your Amazon settlement audits, SKU unit cost catalog, and real-time profit calculator.
              </p>

              <div className="mt-8 space-y-3">
                <div className="flex items-center gap-3 rounded-2xl border border-orange-200/70 bg-white/80 px-4 py-3 shadow-xs">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                    <CheckCircleIcon className="w-4 h-4" />
                  </div>
                  <span className="text-xs sm:text-sm font-medium text-slate-800">
                    Automated Order &amp; Settlement CSV Reconciliation
                  </span>
                </div>
                <div className="flex items-center gap-3 rounded-2xl border border-orange-200/70 bg-white/80 px-4 py-3 shadow-xs">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                    <CheckCircleIcon className="w-4 h-4" />
                  </div>
                  <span className="text-xs sm:text-sm font-medium text-slate-800">
                    SKU-wise Net Margin &amp; Return Loss Tracking
                  </span>
                </div>
              </div>
            </div>

            {/* Live Backend Status Pill */}
            <div className="relative z-10 mt-10 rounded-2xl border border-orange-200/90 bg-white/90 p-4 text-xs font-medium shadow-xs">
              {healthStatus?.status === "checking" && (
                <div className="flex items-center gap-2 text-slate-600">
                  <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping"></span>
                  <span>Connecting to cloud backend…</span>
                </div>
              )}
              {healthStatus?.status === "waking" && (
                <div className="flex items-center justify-between gap-2 text-amber-800">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500 animate-pulse"></span>
                    Waking up cloud backend (cold start ~45s)…
                  </span>
                  <span className="font-mono-num text-[11px] bg-amber-100 px-2 py-0.5 rounded-full">
                    Retry {healthStatus.attempt}/6
                  </span>
                </div>
              )}
              {healthStatus?.status === "connected" && (
                <div className="flex items-center justify-between text-emerald-800">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                    Cloud Backend Online
                  </span>
                  <span className="font-mono-num text-[11px] font-medium text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                    TiDB + JWT Ready
                  </span>
                </div>
              )}
              {healthStatus?.status === "error" && (
                <div className="flex items-center gap-2 text-red-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500"></span>
                  <span>Backend unreachable — please retry in a few seconds</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Warm Form Container */}
          <div className="bg-gradient-to-br from-white via-[#FFF9F3] to-[#FFEDD5]/40 p-8 sm:p-12">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900">
                  Seller Sign In
                </h2>
                <p className="mt-1.5 text-sm font-normal text-slate-600">
                  Enter your account credentials to continue to your workspace.
                </p>
              </div>
              <div className="hidden sm:flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                <LockIcon className="w-5 h-5" />
              </div>
            </div>

            {error && (
              <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="seller@ecomanalytics.com"
                  className="w-full rounded-2xl border border-orange-200/90 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-orange-200/90 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none focus:border-orange-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-shimmer w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 hover:from-orange-600 hover:to-amber-600 disabled:opacity-60"
              >
                <span>{loading ? "Signing in…" : "Sign In to Workspace"}</span>
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </form>

            {/* Quick Demo Fill Helper */}
            <div className="mt-6 rounded-2xl border border-orange-200/80 bg-white/90 p-3.5 flex items-center justify-between gap-2 text-xs shadow-xs">
              <div>
                <span className="font-medium text-slate-800">Demo Account: </span>
                <span className="font-mono-num text-slate-600">
                  demo@ritman.com / password123
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setFormData({
                    email: "demo@ritman.com",
                    password: "password123",
                  })
                }
                className="rounded-lg bg-orange-100 px-2.5 py-1 font-medium text-orange-800 hover:bg-orange-200"
              >
                Auto-Fill
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
              <p className="font-normal text-slate-600">
                New to Ecom Analytics?{" "}
                <Link
                  to="/register"
                  className="font-semibold text-orange-600 hover:text-orange-700"
                >
                  Create free account →
                </Link>
              </p>
              <Link
                to="/admin/login"
                className="font-semibold text-slate-700 hover:text-orange-600 underline underline-offset-4"
              >
                Admin Console Login →
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Login;
