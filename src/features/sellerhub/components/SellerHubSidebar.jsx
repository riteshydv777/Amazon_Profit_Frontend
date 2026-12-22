import { Link, useLocation } from "react-router-dom";

function HubNavIcon({ name, active }) {
  const cls = `h-4 w-4 shrink-0 transition-colors ${
    active ? "text-white" : "text-slate-500 group-hover:text-orange-600"
  }`;
  switch (name) {
    case "dashboard":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5Z" />
        </svg>
      );
    case "calculator":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <rect x="4" y="2.5" width="16" height="19" rx="2" />
          <path d="M8 7h8M8 12h2M12 12h2M16 12h.01M8 16h2M12 16h2M16 16h.01" />
        </svg>
      );
    case "analysis":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <path d="M3 17l6-6 4 4 8-8" />
          <path d="M17 7h4v4" />
        </svg>
      );
    case "productiq":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      );
    case "ritron":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <path d="M12 3l2.2 5.4L20 10l-5.8 1.6L12 17l-2.2-5.4L4 10l5.8-1.6L12 3Z" />
          <circle cx="18.5" cy="18.5" r="2" />
        </svg>
      );
    case "sellerhub":
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
  }
}

export default function SellerHubSidebar({ mobileOpen, onCloseMobile }) {
  const location = useLocation();

  const items = [
    { label: "Dashboard", to: "/dashboard", icon: "dashboard", active: location.pathname === "/dashboard" && !location.search.includes("tool=") },
    { label: "Profit Calculator", to: "/profit-calculator", icon: "calculator", active: location.pathname === "/profit-calculator" },
    { label: "Profit Analysis", to: "/dashboard?tool=profit-analysis", icon: "analysis", active: location.search.includes("tool=profit-analysis") },
    { label: "ProductIQ", to: "/productiq", icon: "productiq", active: location.pathname.startsWith("/productiq") },
    { label: "RITRON AI", to: "/ritron", icon: "ritron", badge: "AI", active: location.pathname.startsWith("/ritron") },
    { label: "Seller Hub", to: "/seller-hub", icon: "sellerhub", active: location.pathname.startsWith("/seller-hub") },
  ];

  const body = (
    <div className="glass-panel p-3.5 space-y-3">
      <div className="px-2 pt-1 pb-2 border-b border-orange-200/60">
        <p className="text-[10px] font-bold uppercase tracking-widest text-orange-600">
          Ecom Analytics Suite
        </p>
        <p className="text-xs font-semibold text-slate-800 mt-0.5">
          Seller Modules
        </p>
      </div>

      <nav className="space-y-1" aria-label="Seller Hub Sidebar Navigation">
        {items.map((item) => (
          <Link
            key={item.label}
            to={item.to}
            onClick={() => onCloseMobile?.()}
            className={`group flex items-center justify-between rounded-2xl px-3 py-2.5 text-xs transition ${
              item.active
                ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold shadow-md shadow-orange-500/25"
                : "text-slate-700 font-medium hover:bg-orange-50/80 hover:text-orange-700"
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <HubNavIcon name={item.icon} active={item.active} />
              <span className="truncate">{item.label}</span>
            </span>
            {item.badge && (
              <span
                className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                  item.active
                    ? "bg-white/25 text-white"
                    : "bg-orange-100/80 text-orange-700"
                }`}
              >
                {item.badge}
              </span>
            )}
            {item.active && (
              <span className="inline-flex h-2 w-2 rounded-full bg-white animate-pulse" />
            )}
          </Link>
        ))}
      </nav>

      <div className="rounded-2xl border border-orange-200/70 bg-gradient-to-br from-orange-50/90 to-amber-50/70 p-3 text-[11px] text-slate-600 space-y-2">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-orange-500/15 text-orange-600 text-xs font-bold">
            ★
          </span>
          <span className="font-bold text-slate-800">Upgrade Suite</span>
        </div>
        <p className="leading-relaxed text-[11px] text-slate-600">
          Unlock full Profit Analysis, ProductIQ &amp; RITRON AI intelligence across your store.
        </p>
        <Link
          to="/pricing"
          onClick={() => onCloseMobile?.()}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:brightness-105 transition"
        >
          <span>View Plans</span>
          <span>→</span>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[225px] shrink-0">
        <div className="sticky top-20">{body}</div>
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/35 backdrop-blur-xs" onClick={onCloseMobile} />
          <div className="relative z-10 w-[260px] max-w-[85vw] p-3 overflow-y-auto">{body}</div>
        </div>
      )}
    </>
  );
}
