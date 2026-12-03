import { useEffect, useState } from "react";

export default function SplashScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    // Smooth live counter from 0% to 100% over ~2.45 seconds
    const startTime = performance.now();
    const duration = 2450;

    let rafId;
    const tick = (now) => {
      const elapsed = now - startTime;
      const ratio = Math.min(elapsed / duration, 1);
      // Ease-out cubic curve for natural progress feel
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    // Start smooth dissolve exit at 2.55s
    const exitTimer = setTimeout(() => {
      setExiting(true);
    }, 2550);

    // Unmount completely at 3.0s
    const doneTimer = setTimeout(() => {
      if (onComplete) onComplete();
    }, 3000);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  const statusText =
    progress < 40
      ? "Initializing Profit Intelligence Engine..."
      : progress < 82
      ? "Calibrating Amazon Settlement & Fee Models..."
      : "Seller Workspace Ready";

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden select-none transition-all duration-500 ease-out ${
        exiting
          ? "opacity-0 scale-[1.06] pointer-events-none backdrop-blur-xl"
          : "opacity-100 scale-100"
      }`}
      style={{
        background:
          "radial-gradient(circle at 50% 38%, #FFFFFF 0%, #FFF9F2 48%, #FFEDD5 100%)",
      }}
    >
      {/* Subtle Architectural Dot Matrix Grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(rgba(234, 88, 12, 0.16) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Ambient Warm Studio Spotlights */}
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[420px] w-[620px] rounded-full bg-gradient-to-b from-orange-400/20 via-amber-300/15 to-transparent blur-3xl" />
      <div className="pointer-events-none absolute -bottom-36 left-1/2 -translate-x-1/2 h-[360px] w-[560px] rounded-full bg-gradient-to-t from-orange-500/15 via-amber-400/10 to-transparent blur-3xl" />

      {/* Center Stage Container */}
      <div className="relative z-10 flex flex-col items-center px-6 max-w-xl w-full">
        {/* 1. 3D Growth Emblem with Orbital Telemetry Rings */}
        <div className="relative flex items-center justify-center w-48 h-48 sm:w-56 sm:h-56">
          {/* Pulsing Warm Aura */}
          <div className="splash-halo-pulse pointer-events-none absolute inset-3 rounded-full bg-gradient-to-tr from-orange-500/20 via-amber-400/20 to-orange-300/10 blur-xl" />

          {/* Outer Precision Rotating Ring */}
          <svg
            className="splash-orbit-cw pointer-events-none absolute inset-0 w-full h-full"
            viewBox="0 0 220 220"
            fill="none"
          >
            <defs>
              <linearGradient id="splashOrbitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F97316" stopOpacity="0.65" />
                <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#EA580C" stopOpacity="0.55" />
              </linearGradient>
            </defs>
            <circle
              cx="110"
              cy="110"
              r="102"
              stroke="url(#splashOrbitGrad)"
              strokeWidth="1.5"
              strokeDasharray="10 8"
            />
            {/* Glowing Telemetry Nodes */}
            <circle cx="110" cy="8" r="4" fill="#EA580C" />
            <circle cx="212" cy="110" r="3" fill="#F59E0B" />
          </svg>

          {/* Inner Counter-Rotating Ring */}
          <svg
            className="splash-orbit-ccw pointer-events-none absolute inset-4 w-[calc(100%-2rem)] h-[calc(100%-2rem)]"
            viewBox="0 0 180 180"
            fill="none"
          >
            <circle
              cx="90"
              cy="90"
              r="84"
              stroke="rgba(249, 115, 22, 0.22)"
              strokeWidth="1.2"
              strokeDasharray="36 18"
            />
            <circle cx="90" cy="174" r="3" fill="#F97316" fillOpacity="0.7" />
          </svg>

          {/* Elevated Glass Pedestal Circle */}
          <div className="relative flex items-center justify-center w-36 h-36 sm:w-40 sm:h-40 rounded-full border border-orange-200/80 bg-white/85 shadow-2xl shadow-orange-600/15 backdrop-blur-md overflow-hidden">
            {/* Golden Shimmer Sweep Across Emblem */}
            <div className="splash-shine-bar pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-white/80 to-transparent z-20" />

            {/* User's Official 3D Growth Emblem */}
            <img
              src="/ecom-analytics-icon.png"
              alt="Ecom Analytics Growth Emblem"
              className="splash-emblem-anim relative z-10 w-28 h-28 sm:w-32 sm:h-32 object-contain"
              draggable={false}
            />
          </div>
        </div>

        {/* 2. Official Brand Name & Subtitle Lockup */}
        <div className="splash-text-anim relative mt-5 flex flex-col items-center text-center overflow-hidden px-3 py-1">
          <img
            src="/ecom-analytics-text.png"
            alt="Ecom Analytics — Amazon Seller Profit Analytics"
            className="w-72 sm:w-88 md:w-96 h-auto object-contain drop-shadow-xs"
            draggable={false}
          />
        </div>

        {/* 3. Telemetry Progress Bar & Live Status */}
        <div className="splash-meta-anim mt-8 w-64 sm:w-76 flex flex-col items-center gap-2.5">
          {/* Progress Track */}
          <div className="relative w-full h-1.5 rounded-full bg-orange-200/70 overflow-hidden p-[1px] shadow-inner">
            <div className="splash-progress-bar h-full rounded-full bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 shadow-xs" />
          </div>

          {/* Live Status & Percentage Row */}
          <div className="w-full flex items-center justify-between text-[11px] sm:text-xs font-medium text-slate-600 px-0.5">
            <span className="inline-flex items-center gap-1.5 truncate">
              <span className="h-2 w-2 rounded-full bg-orange-500 animate-ping" />
              <span className="truncate">{statusText}</span>
            </span>
            <span className="font-mono-num font-semibold text-orange-700 ml-2 shrink-0">
              {progress}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
