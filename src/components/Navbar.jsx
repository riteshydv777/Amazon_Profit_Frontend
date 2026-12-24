import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { isLoggedIn, isAdmin, logout } from "../utils/auth";
import {
  LogoutIcon,
  MenuIcon,
  CloseIcon,
  ArrowRightIcon,
} from "./Icons";

import { PanelLeftOpen } from "lucide-react";

export default function Navbar({ sidebarMode = false, onOpenMobileSidebar }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const authenticated = isLoggedIn();
  const userEmail =
    typeof window !== "undefined" ? localStorage.getItem("userEmail") : null;

  const navItems = authenticated
    ? sidebarMode
      ? [
          { to: "/", label: "Home", match: (loc) => loc.pathname === "/" },
          { to: "/pricing", label: "Pricing", match: (loc) => loc.pathname === "/pricing" },
          { to: "/contact", label: "Contact", match: (loc) => loc.pathname === "/contact" },
        ]
      : [
        { to: "/", label: "Home", match: (loc) => loc.pathname === "/" },
        {
          to: "/dashboard",
          label: "Workspace",
          state: { resetWorkspace: true },
          match: (loc) =>
            loc.pathname === "/dashboard" && !loc.search.includes("tool="),
        },
        {
          to: "/dashboard?tool=profit-analysis",
          label: "Profit Analysis",
          state: { openProfitAnalysis: true },
          match: (loc) =>
            loc.pathname === "/dashboard" &&
            loc.search.includes("tool=profit-analysis"),
        },
        {
          to: "/profit-calculator",
          label: "Calculator",
          match: (loc) => loc.pathname === "/profit-calculator",
        },
        {
          to: "/productiq",
          label: "ProductIQ",
          match: (loc) => loc.pathname.startsWith("/productiq"),
        },
        {
          to: "/ritron",
          label: "RITRON AI",
          match: (loc) => loc.pathname.startsWith("/ritron"),
        },
        {
          to: "/seller-hub",
          label: "Seller Hub",
          match: (loc) => loc.pathname.startsWith("/seller-hub"),
        },
        {
          to: "/services",
          label: "Services",
          match: (loc) => loc.pathname === "/services",
        },
        {
          to: "/pricing",
          label: "Pricing",
          match: (loc) => loc.pathname === "/pricing",
        },
        {
          to: "/contact",
          label: "Contact",
          match: (loc) => loc.pathname === "/contact",
        },
      ]
    : [
        { to: "/", label: "Home", match: (loc) => loc.pathname === "/" },
        {
          to: "/services",
          label: "Services",
          match: (loc) => loc.pathname === "/services",
        },
        {
          to: "/pricing",
          label: "Pricing",
          match: (loc) => loc.pathname === "/pricing",
        },
        {
          to: "/about",
          label: "About",
          match: (loc) => loc.pathname === "/about",
        },
        {
          to: "/contact",
          label: "Contact",
          match: (loc) => loc.pathname === "/contact",
        },
        {
          to: "/profit-calculator",
          label: "Calculator",
          match: (loc) => loc.pathname === "/profit-calculator",
        },
      ];

  const handleLogout = () => {
    logout();
    localStorage.removeItem("userEmail");
    setMobileMenuOpen(false);
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/75 bg-white/60 backdrop-blur-2xl shadow-sm shadow-orange-950/[0.03]">
      <div className={`mx-auto px-3 sm:px-5 lg:px-6 ${sidebarMode ? "max-w-[1560px]" : "max-w-[1400px]"}`}>
        <div className="flex h-16 items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            {sidebarMode && onOpenMobileSidebar && (
              <button
                type="button"
                onClick={onOpenMobileSidebar}
                aria-label="Open Navigation Sidebar"
                className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm hover:bg-orange-600 transition"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}
            {/* Brand Logo */}
            <Link
              to={authenticated ? "/dashboard" : "/"}
              state={{ resetWorkspace: true }}
              className="flex items-center group shrink-0 py-1"
              title="Ecom Analytics — Amazon Seller Profit Analytics"
            >
              <img
                src="/ecom-analytics-logo-horizontal.png"
                alt="Ecom Analytics — Amazon Seller Profit Analytics"
                className="h-9 sm:h-10 w-auto max-w-[180px] sm:max-w-[210px] object-contain transition-transform duration-200 group-hover:scale-[1.02]"
              />
            </Link>
          </div>

          {/* Center Pill Navigation */}
          <nav className="hidden lg:flex items-center gap-0.5 rounded-full border border-orange-200/70 bg-orange-50/60 p-1 min-w-0">
            {navItems.map((item) => {
              const isActive = item.match(location);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  state={item.state}
                  className={`whitespace-nowrap shrink-0 rounded-full px-2 xl:px-2.5 py-1.5 text-[11px] xl:text-xs font-medium transition ${
                    isActive
                      ? item.to === "/ritron"
                        ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/35 ring-2 ring-orange-300/60 font-semibold"
                        : "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm"
                      : "text-slate-600 hover:text-orange-600 hover:bg-white/60"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Area */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            {authenticated ? (
              <>
                {isAdmin() && (
                  <Link
                    to="/admin"
                    className="rounded-full border border-cyan-500/40 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-cyan-300 hover:bg-slate-800 transition"
                  >
                    Admin Console
                  </Link>
                )}
                {userEmail && (
                  <Link
                    to="/dashboard"
                    state={{ resetWorkspace: true }}
                    title={userEmail}
                    className={`items-center gap-2 rounded-full border border-orange-200/80 bg-orange-50/50 pl-2 pr-3 py-1 hover:border-orange-300 transition ${
                      sidebarMode ? "hidden lg:flex" : "hidden 2xl:flex"
                    }`}
                  >
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-tr from-orange-500 to-amber-500 text-xs font-semibold text-white uppercase">
                      {userEmail[0]}
                    </div>
                    <span className="text-xs font-medium text-slate-700 max-w-[140px] truncate">
                      {userEmail}
                    </span>
                  </Link>
                )}
                <Link
                  to="/dashboard"
                  state={{ resetWorkspace: true }}
                  className="btn-shimmer inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-3 xl:px-3.5 py-2 text-xs font-medium text-white shadow-sm shadow-orange-500/20 hover:from-orange-600 hover:to-amber-600 whitespace-nowrap"
                >
                  <span>All Tools</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </Link>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm hover:bg-slate-800 whitespace-nowrap"
                >
                  <LogoutIcon className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full border border-orange-200/80 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition hover:border-orange-400 hover:text-orange-600"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="btn-shimmer inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-xs font-medium text-white shadow-sm shadow-orange-500/20 hover:from-orange-600 hover:to-amber-600"
                >
                  <span>Start Free Trial</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="rounded-xl border border-orange-200 bg-orange-50/60 p-2 text-slate-700 lg:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="space-y-1.5 border-t border-orange-100 py-4 lg:hidden">
            {navItems.map((item) => {
              const isActive = item.match(location);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  state={item.state}
                  className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white"
                      : "text-slate-700 hover:bg-orange-50 hover:text-orange-600"
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-2 space-y-2 border-t border-orange-100 mt-2">
              {authenticated ? (
                <>
                  <Link
                    to="/dashboard"
                    state={{ resetWorkspace: true }}
                    className="block rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-3.5 py-2.5 text-center text-sm font-medium text-white"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Seller Workspace (All Tools)
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2.5 text-sm font-medium text-white"
                  >
                    <LogoutIcon className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="block rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-center text-sm font-medium text-slate-700"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="block rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-3.5 py-2.5 text-center text-sm font-medium text-white"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Start Free Trial
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
