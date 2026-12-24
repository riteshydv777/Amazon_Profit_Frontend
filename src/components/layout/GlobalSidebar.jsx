import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
  Crown,
  ArrowRight,
  X,
} from "lucide-react";
import SidebarNavigation from "./SidebarNavigation";
import { SIDEBAR_STORAGE_KEY } from "./SharedDesignTokens";

export function useUnifiedSidebarState() {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const syncFromEvent = () => {
      try {
        setCollapsed(localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true");
      } catch {
        // Ignore storage errors
      }
    };
    window.addEventListener("ecom-sidebar-changed", syncFromEvent);
    window.addEventListener("storage", syncFromEvent);
    return () => {
      window.removeEventListener("ecom-sidebar-changed", syncFromEvent);
      window.removeEventListener("storage", syncFromEvent);
    };
  }, []);

  const setSidebarCollapsed = (nextVal) => {
    setCollapsed(Boolean(nextVal));
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(Boolean(nextVal)));
      window.dispatchEvent(new CustomEvent("ecom-sidebar-changed"));
    } catch {
      // Ignore storage errors
    }
  };

  const toggleCollapsed = () => {
    setSidebarCollapsed(!collapsed);
  };

  return { collapsed, toggleCollapsed, setSidebarCollapsed };
}

export default function GlobalSidebar({
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
}) {
  const [tooltip, setTooltip] = useState(null);

  const handleMouseEnter = (e, label) => {
    if (!collapsed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltip({
      label,
      top: rect.top + rect.height / 2,
      left: rect.right + 12,
    });
  };

  const handleMouseLeave = () => {
    if (tooltip) setTooltip(null);
  };

  const renderSidebarCard = (isMobile = false) => {
    const isCompact = !isMobile && collapsed;

    return (
      <div
        className={`glass-panel-elevated flex flex-col text-slate-800 transition-all duration-300 ease-in-out ${
          isMobile
            ? "h-full max-h-[calc(100vh-1.5rem)] p-4"
            : "max-h-[calc(100vh-6rem)] p-3"
        }`}
      >
        {/* Top Branding & Collapse Control */}
        <div
          className={`flex items-center pb-3 mb-2 border-b border-orange-200/60 ${
            isCompact ? "justify-center" : "justify-between px-1.5"
          }`}
        >
          {!isCompact && (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/25">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-widest text-orange-600 truncate">
                  Ecom Analytics
                </p>
                <p className="text-xs font-bold text-slate-900 truncate">
                  Seller Intelligence
                </p>
              </div>
            </div>
          )}

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-orange-200/80 bg-white/80 text-slate-600 hover:bg-orange-50 hover:text-orange-600 transition"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setTooltip(null);
                onToggleCollapse?.();
              }}
              onMouseEnter={(e) =>
                handleMouseEnter(e, isCompact ? "Expand sidebar" : "Collapse sidebar")
              }
              onMouseLeave={handleMouseLeave}
              aria-label={isCompact ? "Expand sidebar" : "Collapse sidebar"}
              title={isCompact ? "Expand sidebar" : "Collapse sidebar"}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-orange-200/80 bg-white/80 text-slate-600 hover:bg-orange-50 hover:text-orange-600 shadow-xs transition"
            >
              {isCompact ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Unified Grouped Navigation */}
        <SidebarNavigation
          isCompact={isCompact}
          onNavigate={() => {
            setTooltip(null);
            onCloseMobile?.();
          }}
          onTooltipEnter={handleMouseEnter}
          onTooltipLeave={handleMouseLeave}
        />

        {/* Light Glass Upgrade Suite CTA */}
        <div className="pt-3 mt-2 border-t border-orange-200/60">
          {isCompact ? (
            <Link
              to="/pricing"
              onClick={() => {
                setTooltip(null);
                onCloseMobile?.();
              }}
              onMouseEnter={(e) => handleMouseEnter(e, "Upgrade Suite & Plans")}
              onMouseLeave={handleMouseLeave}
              aria-label="Upgrade Suite"
              className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/25 hover:brightness-105 transition"
            >
              <Crown className="h-4 w-4" />
            </Link>
          ) : (
            <div className="rounded-2xl border border-orange-200/75 bg-gradient-to-br from-white/85 via-orange-50/75 to-amber-50/70 p-3 text-[11px] text-slate-600 space-y-2 shadow-xs">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-orange-500/15 text-orange-600">
                  <Crown className="h-3.5 w-3.5" />
                </span>
                <span className="font-bold text-slate-900">Upgrade Suite</span>
              </div>
              <p className="leading-relaxed text-[11px] text-slate-600">
                Unlock unlimited Profit Analysis, ProductIQ &amp; RITRON AI across your store.
              </p>
              <Link
                to="/pricing"
                onClick={() => onCloseMobile?.()}
                className="btn-shimmer inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-3 py-1.5 text-xs font-bold text-white shadow-xs shadow-orange-500/20 hover:brightness-105 transition"
              >
                <span>View Plans</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sticky Light Glass Sidebar (250px expanded <-> 72px collapsed) */}
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-300 ease-in-out ${
          collapsed ? "w-[72px]" : "w-[250px]"
        }`}
      >
        <div className="sticky top-20">{renderSidebarCard(false)}</div>
      </aside>

      {/* Fixed Tooltip in Collapsed Desktop Mode */}
      {collapsed && tooltip && (
        <div
          role="tooltip"
          style={{ top: tooltip.top, left: tooltip.left }}
          className="pointer-events-none fixed z-[70] -translate-y-1/2 whitespace-nowrap rounded-xl border border-orange-200/80 bg-white/95 backdrop-blur-md px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-lg"
        >
          {tooltip.label}
        </div>
      )}

      {/* Responsive Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/35 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-[265px] max-w-[85vw] p-3 h-full overflow-hidden">
            {renderSidebarCard(true)}
          </div>
        </div>
      )}
    </>
  );
}
