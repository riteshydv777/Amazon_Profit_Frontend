import { Link, useLocation } from "react-router-dom";

function SidebarIcon({ name, active }) {
  const cls = `h-4 w-4 shrink-0 transition-colors ${
    active ? "text-white" : "text-slate-500 group-hover:text-orange-600"
  }`;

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
    case "sales":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <path d="M3 17l6-6 4 4 8-8" />
          <path d="M17 7h4v4" />
        </svg>
      );
    case "product":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <path d="M12 3 3 8l9 5 9-5-9-5Z" />
          <path d="m3 12 9 5 9-5" />
          <path d="m3 16 9 5 9-5" />
        </svg>
      );
    case "ads":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4.5" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </svg>
      );
    case "inventory":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
        </svg>
      );
    case "reports":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z" />
          <path d="M14 3v6h6M8 13h8M8 17h5" />
        </svg>
      );
    case "files":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
        </svg>
      );
    case "sellerhub":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls}>
          <path d="M12 3l2.2 5.4L20 10l-5.8 1.6L12 17l-2.2-5.4L4 10l5.8-1.6L12 3Z" />
          <circle cx="18.5" cy="18.5" r="2" />
        </svg>
      );
  }
}

export default function RitronSidebar({ onQuickQuery, mobileOpen, onCloseMobile }) {
  const location = useLocation();

  const items = [
    { label: "Dashboard", to: "/dashboard", icon: "dashboard", type: "link" },
    { label: "Sales Analytics", to: "/dashboard?tool=profit-analysis", icon: "sales", type: "link" },
    { label: "Product Analytics", to: "/productiq", icon: "product", type: "link" },
    {
      label: "Advertising Analytics",
      icon: "ads",
      type: "prompt",
      prompt: "Analyse my advertising performance and TACoS",
    },
    {
      label: "Inventory & Returns",
      icon: "inventory",
      type: "prompt",
      prompt: "Analyse my inventory risk, fulfillment split, and high-return SKUs",
    },
    { label: "Reports", to: "/productiq/reports", icon: "reports", type: "link" },
    { label: "File Manager", to: "/dashboard?tool=profit-analysis", icon: "files", type: "link" },
    { label: "RITRON AI", to: "/ritron", icon: "ritron", type: "link", active: location.pathname.startsWith("/ritron") },
    { label: "Seller Hub", to: "/seller-hub", icon: "sellerhub", type: "link", active: location.pathname.startsWith("/seller-hub") },
  ];

  const navBody = (
    <div className="glass-panel p-3.5 space-y-3">
      <div className="px-2 pt-1 pb-2 border-b border-orange-100">
        <p className="text-[10px] font-bold uppercase tracking-widest text-orange-600">
          Ecom Analytics Suite
        </p>
        <p className="text-xs font-semibold text-slate-800 mt-0.5">
          Seller Modules
        </p>
      </div>

      <nav className="space-y-1">
        {items.map((item) => {
          const isRitron = item.label === "RITRON AI";
          const isActive = item.active;

          if (item.type === "prompt") {
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  onQuickQuery?.(item.prompt);
                  onCloseMobile?.();
                }}
                className="group flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left text-xs font-medium text-slate-700 hover:bg-orange-50/90 hover:text-orange-700 transition"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <SidebarIcon name={item.icon} active={false} />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="rounded-md bg-orange-100/70 px-1.5 py-0.5 text-[9px] font-bold uppercase text-orange-700">
                  AI
                </span>
              </button>
            );
          }

          return (
            <Link
              key={item.label}
              to={item.to}
              onClick={() => onCloseMobile?.()}
              className={`group flex items-center justify-between rounded-2xl px-3 py-2.5 text-xs transition ${
                isActive
                  ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold shadow-md shadow-orange-500/25"
                  : "text-slate-700 font-medium hover:bg-orange-50/90 hover:text-orange-700"
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <SidebarIcon name={item.icon} active={isActive} />
                <span className="truncate">{item.label}</span>
              </span>
              {isRitron && (
                <span className="inline-flex h-2 w-2 rounded-full bg-white animate-pulse" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="rounded-2xl border border-orange-200/70 bg-gradient-to-br from-orange-50/90 to-amber-50/70 p-3 text-[11px] text-slate-600 space-y-1">
        <div className="flex items-center justify-between">
          <span className="font-bold text-slate-800">Agent Mode</span>
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
            Read-Only
          </span>
        </div>
        <p className="leading-relaxed text-[11px] text-slate-600">
          Verified against trusted Ecom Analytics profit &amp; ProductIQ engines.
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden xl:block w-[225px] shrink-0">
        <div className="sticky top-20">{navBody}</div>
      </aside>

      {mobileOpen && (
        <div className="xl:hidden mb-4">
          {navBody}
        </div>
      )}
    </>
  );
}
