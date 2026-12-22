import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Navbar from "../../../components/Navbar";

const NAV_GROUPS = [
  {
    heading: "Core Workspace",
    items: [
      { to: "/productiq", label: "Dashboard", exact: true, icon: "dashboard" },
      { to: "/productiq/discovery", label: "Product Discovery", icon: "compass" },
      { to: "/productiq/products", label: "Product Database", icon: "layers" },
    ],
  },
  {
    heading: "Research Intelligence",
    items: [
      { to: "/productiq/market-research", label: "Market Research", icon: "trend" },
      { to: "/productiq/competitors", label: "Competitor Analysis", icon: "users" },
      { to: "/productiq/keywords", label: "Keyword Research", icon: "search" },
      { to: "/productiq/keyword-vault", label: "Keyword Vault", icon: "vault" },
    ],
  },
  {
    heading: "Validation & Launch",
    items: [
      { to: "/productiq/acid-test", label: "8-Point Acid Test", icon: "shield" },
      { to: "/productiq/suppliers", label: "Supplier Management", icon: "truck" },
      { to: "/productiq/compare", label: "Product Comparison", icon: "scale" },
      { to: "/productiq/reports", label: "Research Reports", icon: "file" },
      { to: "/productiq/settings", label: "Engine Settings", icon: "sliders" },
    ],
  },
];

function NavIcon({ name, active }) {
  const cls = `h-4 w-4 shrink-0 ${active ? "text-white" : "text-slate-400 group-hover:text-orange-400"}`;
  switch (name) {
    case "dashboard":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
      );
    case "compass":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <circle cx="12" cy="12" r="9" />
          <polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5" />
        </svg>
      );
    case "layers":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <path d="M12 3 3 8l9 5 9-5-9-5Z" />
          <path d="m3 12 9 5 9-5" />
          <path d="m3 16 9 5 9-5" />
        </svg>
      );
    case "trend":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <path d="M3 17l6-6 4 4 8-8" />
          <path d="M17 7h4v4" />
        </svg>
      );
    case "users":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "search":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      );
    case "vault":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="12" cy="12" r="3" />
          <path d="M12 9v6M9 12h6" />
        </svg>
      );
    case "shield":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <path d="M12 3 4 6.5v5.5c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V6.5L12 3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "truck":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <path d="M14 18V6H3v12h2" />
          <path d="M14 9h4l3 4v5h-2" />
          <circle cx="7" cy="18" r="2" />
          <circle cx="17" cy="18" r="2" />
        </svg>
      );
    case "scale":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <path d="M12 3v18M5 7h14" />
          <path d="M5 7 2 14h6L5 7Z" />
          <path d="m19 7-3 7h6l-3-7Z" />
        </svg>
      );
    case "file":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z" />
          <path d="M14 3v6h6M8 13h8M8 17h5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3" />
          <path d="M1 14h6M9 8h6M17 16h6" />
        </svg>
      );
  }
}

export default function ProductIqLayout({ title, subtitle, actions, breadcrumb = "ProductIQ Intelligence", children }) {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.to;
    return location.pathname.startsWith(item.to);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_rgba(251,146,60,0.10),_transparent_45%),linear-gradient(to_bottom_right,_#FAF8F5,_#F6F3ED)] text-slate-900 flex flex-col">
      <Navbar />

      <div className="mx-auto w-full max-w-[1520px] flex-1 px-3 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row gap-6">
        {/* Mobile Sidebar Toggle */}
        <div className="lg:hidden flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-950 px-4 py-3 text-white shadow-md">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 text-xs font-black">
              IQ
            </span>
            <span className="text-sm font-bold tracking-tight">ProductIQ Suite</span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-orange-300 hover:bg-white/15"
          >
            {sidebarOpen ? "Close Menu" : "Menu (12 Modules)"}
          </button>
        </div>

        {/* Left Dark-Slate Executive Sidebar */}
        <aside className={`${sidebarOpen ? "block" : "hidden"} lg:block w-full lg:w-[270px] shrink-0`}>
          <div className="sticky top-20 rounded-3xl bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 p-4 text-white shadow-[0_20px_50px_rgba(15,23,42,0.18)] ring-1 ring-white/10 space-y-5">
            {/* Brand Header */}
            <div className="relative overflow-hidden rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/10">
              <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-orange-500/20 blur-xl" />
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-sm font-black text-white shadow-md shadow-orange-500/30">
                  IQ
                </div>
                <div>
                  <h2 className="text-base font-extrabold tracking-tight text-white">ProductIQ</h2>
                  <p className="text-[11px] font-medium text-orange-300/90">Amazon Research Suite</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-[10px] text-slate-400 border-t border-white/10 pt-2.5">
                <span>Discover → Validate → Launch</span>
                <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  ₹0 Mode
                </span>
              </div>
            </div>

            {/* Grouped Navigation */}
            <nav className="space-y-4">
              {NAV_GROUPS.map((group) => (
                <div key={group.heading} className="space-y-1">
                  <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    {group.heading}
                  </p>
                  {group.items.map((item) => {
                    const active = isActive(item);
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setSidebarOpen(false)}
                        className={`group flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                          active
                            ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold shadow-md shadow-orange-500/25"
                            : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                        }`}
                      >
                        <NavIcon name={item.icon} active={active} />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </nav>

            <div className="border-t border-white/10 pt-3 space-y-2">
              <Link
                to="/ritron"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-3 py-2 text-xs font-semibold text-white shadow-sm shadow-orange-500/25 hover:from-orange-600 hover:to-amber-600 transition"
              >
                <span>✨ Ask RITRON AI</span>
              </Link>
              <Link
                to="/dashboard"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.06] px-3 py-2 text-xs font-semibold text-slate-200 ring-1 ring-white/10 hover:bg-white/10 transition"
              >
                <span>← Back to Seller Suite</span>
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 space-y-6">
          {(title || actions) && (
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 backdrop-blur-sm p-5 sm:p-6 shadow-[0_8px_30px_rgba(15,23,42,0.04)] flex flex-wrap items-center justify-between gap-4">
              <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-orange-100/60 blur-2xl" />
              <div className="relative space-y-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-700 ring-1 ring-orange-200/80">
                  <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                  {breadcrumb}
                </span>
                {title && (
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="text-xs sm:text-sm text-slate-500 max-w-3xl">{subtitle}</p>
                )}
              </div>
              {actions && <div className="relative flex flex-wrap items-center gap-2.5">{actions}</div>}
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}
