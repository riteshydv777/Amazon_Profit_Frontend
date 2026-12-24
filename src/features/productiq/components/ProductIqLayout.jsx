import { Link, useLocation } from "react-router-dom";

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
  const cls = `h-4 w-4 shrink-0 ${active ? "text-white" : "text-orange-500/80 group-hover:text-orange-600"}`;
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

export default function ProductIqLayout({
  title,
  subtitle,
  actions,
  breadcrumb = "ProductIQ Intelligence",
  showSubNav = true,
  children,
}) {
  const location = useLocation();
  const isProductIqRoute = location.pathname.startsWith("/productiq");

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.to;
    return location.pathname.startsWith(item.to);
  };

  const allSubModules = NAV_GROUPS.flatMap((g) => g.items);

  return (
    <div className="space-y-5">
      {/* ProductIQ Internal Sub-Navigation — strictly scoped to /productiq* routes */}
      {showSubNav && isProductIqRoute && (
        <div className="glass-panel flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
          <div className="flex flex-wrap items-center gap-1">
            {allSubModules.map((item) => {
              const active = isActive(item);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition ${
                    active
                      ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-xs shadow-orange-500/20"
                      : "text-slate-700 hover:bg-white/80 hover:text-orange-700"
                  }`}
                >
                  <NavIcon name={item.icon} active={active} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
          <Link
            to="/ritron"
            className="btn-shimmer inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-3 py-1.5 text-[11px] font-bold text-white shadow-xs hover:brightness-105 transition shrink-0"
          >
            <span>✨ Ask RITRON AI</span>
          </Link>
        </div>
      )}

      {/* Main Workspace */}
      <main className="flex-1 min-w-0 space-y-6">
        {(title || actions) && (
          <div className="glass-panel-elevated relative overflow-hidden p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-orange-200/40 blur-2xl" />
            <div className="relative space-y-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-700 ring-1 ring-orange-200/80">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                {breadcrumb}
              </span>
              {title && (
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="text-xs sm:text-sm text-slate-600 max-w-3xl">{subtitle}</p>
              )}
            </div>
            {actions && <div className="relative flex flex-wrap items-center gap-2.5">{actions}</div>}
          </div>
        )}

        {children}
      </main>
    </div>
  );
}
