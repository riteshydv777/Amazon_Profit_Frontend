import {
  LayoutDashboard,
  Briefcase,
  TrendingUp,
  Calculator,
  PackageSearch,
  Sparkles,
  Users,
  Layers,
  FileBarChart2,
  Settings,
} from "lucide-react";

export const DESIGN_TOKENS = {
  canvas: "ritron-ambient-canvas",
  glassCard: "glass-panel",
  glassElevated: "glass-panel-elevated",
  glassSpotlight: "glass-spotlight-card",
  glassPill: "glass-pill",
  activeNavGradient:
    "bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold shadow-md shadow-orange-500/25",
  inactiveNavItem:
    "text-slate-700 font-medium hover:bg-white/80 hover:text-orange-700 hover:shadow-xs",
  primaryButton:
    "btn-shimmer rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold shadow-sm shadow-orange-500/20 hover:from-orange-600 hover:to-amber-600 transition",
  secondaryButton:
    "rounded-xl border border-orange-200/80 bg-white/80 text-slate-700 font-semibold hover:bg-white hover:border-orange-300 hover:text-orange-700 transition",
  sidebarExpandedWidth: 250,
  sidebarCollapsedWidth: 72,
};

export const SIDEBAR_STORAGE_KEY = "ecom_sidebar_collapsed";
export const PREFERENCES_STORAGE_KEY = "ecom_global_preferences";

export function readGlobalPreferences() {
  try {
    const raw = localStorage.getItem(PREFERENCES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      defaultRoute: parsed.defaultRoute || "/dashboard",
      showAlertBanners: parsed.showAlertBanners !== false,
      showActionToasts: parsed.showActionToasts !== false,
      compactTables: Boolean(parsed.compactTables),
    };
  } catch {
    return {
      defaultRoute: "/dashboard",
      showAlertBanners: true,
      showActionToasts: true,
      compactTables: false,
    };
  }
}

export function writeGlobalPreferences(nextPrefs) {
  try {
    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(nextPrefs));
    window.dispatchEvent(new CustomEvent("ecom-preferences-changed", { detail: nextPrefs }));
  } catch {
    // Ignore storage errors
  }
}

export function buildSidebarSections(location) {
  const { pathname, search } = location;
  const isProfitAnalysis = pathname === "/dashboard" && search.includes("tool=profit-analysis");

  return [
    {
      heading: "CORE WORKSPACE",
      items: [
        {
          label: "Dashboard",
          to: "/dashboard",
          state: { resetWorkspace: true },
          icon: LayoutDashboard,
          active: pathname === "/dashboard" && !search.includes("tool="),
        },
        {
          label: "Workspace",
          to: "/workspace",
          state: { resetWorkspace: true },
          icon: Briefcase,
          active: pathname === "/workspace",
        },
      ],
    },
    {
      heading: "ANALYTICS",
      items: [
        {
          label: "Profit Analysis",
          to: "/dashboard?tool=profit-analysis",
          state: { openProfitAnalysis: true },
          icon: TrendingUp,
          active: isProfitAnalysis,
        },
        {
          label: "Calculator",
          to: "/profit-calculator",
          icon: Calculator,
          active: pathname === "/profit-calculator",
        },
      ],
    },
    {
      heading: "AI INTELLIGENCE",
      items: [
        {
          label: "ProductIQ",
          to: "/productiq",
          icon: PackageSearch,
          active: pathname.startsWith("/productiq"),
        },
        {
          label: "RITRON AI",
          to: "/ritron",
          icon: Sparkles,
          badge: "AI",
          active: pathname.startsWith("/ritron"),
        },
      ],
    },
    {
      heading: "SELLER ECOSYSTEM",
      items: [
        {
          label: "Seller Hub",
          to: "/seller-hub",
          icon: Users,
          active: pathname.startsWith("/seller-hub"),
        },
      ],
    },
    {
      heading: "TOOLS & MANAGEMENT",
      items: [
        {
          label: "Services",
          to: "/services",
          icon: Layers,
          active: pathname === "/services",
        },
        {
          label: "Reports",
          to: "/reports",
          icon: FileBarChart2,
          active: pathname === "/reports",
        },
        {
          label: "Settings",
          to: "/settings",
          icon: Settings,
          active: pathname === "/settings",
        },
      ],
    },
  ];
}
