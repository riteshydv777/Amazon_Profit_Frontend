import { useState } from "react";
import { register as registerAPI } from "../api/auth";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import {
  SparklesIcon,
  CheckCircleIcon,
  ArrowRightIcon,
} from "../components/Icons";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      await registerAPI({ email, password });
      navigate("/login");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Registration failed. Please try again.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-[2rem] border border-orange-200/90 bg-white shadow-2xl shadow-orange-950/10 lg:grid-cols-[0.95fr_1.05fr]">
          {/* Left Warm Amber SaaS Showcase Panel (No Harsh Black) */}
          <div className="relative overflow-hidden border-b border-orange-200/80 bg-gradient-to-br from-[#FFF7ED] via-[#FFEDD5]/85 to-[#FED7AA]/60 p-8 sm:p-12 lg:border-b-0 lg:border-r flex flex-col justify-between">
            {/* Soft inner ambient lights */}
            <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-orange-400/20 blur-2xl"></div>
            <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-amber-400/20 blur-2xl"></div>

            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-orange-300/90 bg-white/95 px-3.5 py-1 text-xs font-medium tracking-wide text-orange-900 shadow-xs">
                <SparklesIcon className="w-3.5 h-3.5 text-orange-600" />
                3-Day Free Seller Trial
              </span>
              <h1 className="mt-5 text-3xl sm:text-4xl font-semibold tracking-tight leading-tight text-slate-900">
                Create your{" "}
                <span className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-600 bg-clip-text text-transparent">
                  Ecom Analytics Account
                </span>{" "}
                in seconds.
              </h1>
              <p className="mt-4 text-sm sm:text-base font-normal leading-relaxed text-slate-600">
                Join sellers using automated settlement reconciliation to protect margins and eliminate hidden marketplace fee leaks.
              </p>

              <div className="mt-8 space-y-3">
                <div className="flex items-center gap-3 rounded-2xl border border-orange-200/70 bg-white/80 px-4 py-3 shadow-xs">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                    <CheckCircleIcon className="w-4 h-4" />
                  </div>
                  <span className="text-xs sm:text-sm font-medium text-slate-800">
                    Instant Amazon FBA &amp; Easy Ship Fee Calculator
                  </span>
                </div>
                <div className="flex items-center gap-3 rounded-2xl border border-orange-200/70 bg-white/80 px-4 py-3 shadow-xs">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                    <CheckCircleIcon className="w-4 h-4" />
                  </div>
                  <span className="text-xs sm:text-sm font-medium text-slate-800">
                    Full Order &amp; Settlement CSV Profit Audit
                  </span>
                </div>
                <div className="flex items-center gap-3 rounded-2xl border border-orange-200/70 bg-white/80 px-4 py-3 shadow-xs">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                    <CheckCircleIcon className="w-4 h-4" />
                  </div>
                  <span className="text-xs sm:text-sm font-medium text-slate-800">
                    1-Click SKU Profitability CSV Export
                  </span>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-10 rounded-2xl border border-orange-200/90 bg-white/90 p-4 text-xs font-normal text-slate-600 shadow-xs flex items-center gap-2.5">
              <span className="text-base">🔒</span>
              <span>Encrypted BCrypt credentials &amp; stateless JWT protection.</span>
            </div>
          </div>

          {/* Right Warm Form Container */}
          <div className="bg-gradient-to-br from-white via-[#FFF9F3] to-[#FFEDD5]/40 p-8 sm:p-12">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900">
                Create Seller Account
              </h2>
              <p className="mt-1.5 text-sm font-normal text-slate-600">
                Start your 3-day free trial — no credit card required.
              </p>
            </div>

            {error && (
              <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleRegister} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Work Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@yourbrand.com"
                  className="w-full rounded-2xl border border-orange-200/90 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="At least 6 characters"
                  className="w-full rounded-2xl border border-orange-200/90 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="Re-enter password"
                  className="w-full rounded-2xl border border-orange-200/90 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none focus:border-orange-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-shimmer w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 hover:from-orange-600 hover:to-amber-600 disabled:opacity-60"
              >
                <span>
                  {loading ? "Creating Account…" : "Create Free Seller Account"}
                </span>
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </form>

            <p className="mt-6 text-xs sm:text-sm font-normal text-slate-600">
              Already have a seller account?{" "}
              <Link
                to="/login"
                className="font-semibold text-orange-600 hover:text-orange-700"
              >
                Sign in here →
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
