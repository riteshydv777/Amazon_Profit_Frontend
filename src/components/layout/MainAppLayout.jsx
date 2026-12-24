import { useState } from "react";
import { Outlet } from "react-router-dom";
import GlobalHeader from "./GlobalHeader";
import GlobalSidebar, { useUnifiedSidebarState } from "./GlobalSidebar";
import MainContentLayout from "./MainContentLayout";

export default function MainAppLayout({ children }) {
  const { collapsed, toggleCollapsed } = useUnifiedSidebarState();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="ritron-ambient-canvas relative min-h-screen flex flex-col text-slate-900 overflow-x-hidden">
      {/* Shared RITRON Warm Ivory & Amber Silk Light Waves Behind Frosted Glass Surfaces */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-24 left-[8%] h-[520px] w-[620px] rounded-full bg-gradient-to-br from-orange-400/30 via-amber-300/25 to-transparent blur-3xl" />
        <div className="absolute -top-16 right-[4%] h-[480px] w-[560px] rounded-full bg-gradient-to-bl from-sky-300/35 via-amber-200/20 to-transparent blur-3xl" />
        <div className="absolute top-[36%] left-[32%] h-[440px] w-[560px] rounded-full bg-gradient-to-tr from-amber-300/30 via-orange-300/20 to-transparent blur-3xl" />
        <div className="absolute -bottom-28 right-[8%] h-[500px] w-[640px] rounded-full bg-gradient-to-tl from-orange-400/35 via-amber-200/25 to-transparent blur-3xl" />
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full opacity-50"
        >
          <defs>
            <linearGradient id="ecomSilkGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FB923C" stopOpacity="0.22" />
              <stop offset="50%" stopColor="#FBBF24" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.20" />
            </linearGradient>
            <linearGradient id="ecomSilkRibbon" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F97316" stopOpacity="0.18" />
              <stop offset="60%" stopColor="#FDE68A" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.12" />
            </linearGradient>
          </defs>
          <path
            d="M-60,640 C260,480 560,760 920,560 C1180,415 1330,490 1520,380 L1520,940 L-60,940 Z"
            fill="url(#ecomSilkGold)"
          />
          <path
            d="M-40,220 C320,380 680,80 1060,260 C1280,365 1380,290 1500,210"
            fill="none"
            stroke="url(#ecomSilkRibbon)"
            strokeWidth="56"
            strokeLinecap="round"
          />
          <path
            d="M120,860 C460,660 820,810 1480,580"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="22"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Persistent Unified Global Header */}
      <GlobalHeader onOpenMobileSidebar={() => setMobileSidebarOpen(true)} />

      {/* Shared Shell: Persistent Light Glass Sidebar + Consistent Content Frame */}
      <div className="relative mx-auto w-full max-w-[1560px] flex-1 px-3 sm:px-5 lg:px-6 py-4 sm:py-5 flex gap-5 items-start">
        <GlobalSidebar
          collapsed={collapsed}
          onToggleCollapse={toggleCollapsed}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <MainContentLayout>
          {children || <Outlet />}
        </MainContentLayout>
      </div>
    </div>
  );
}
