export default function RitronAvatar({ size = "md", state = "ready" }) {
  const dims =
    size === "lg"
      ? "h-14 w-14"
      : size === "sm"
      ? "h-8 w-8"
      : "h-11 w-11";

  const ringClass =
    state === "thinking"
      ? "animate-spin"
      : state === "listening"
      ? "animate-pulse"
      : "ritron-orbit-slow";

  return (
    <div className={`relative inline-flex shrink-0 items-center justify-center ${dims}`}>
      {/* Warm Glowing Halo */}
      <span
        className={`pointer-events-none absolute -inset-1 rounded-2xl blur-md transition-opacity duration-500 ${
          state === "listening"
            ? "bg-orange-500/45 opacity-100"
            : state === "thinking"
            ? "bg-amber-500/40 opacity-90"
            : "bg-orange-400/25 opacity-75"
        }`}
      />

      {/* Core Executive Emblem */}
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl border border-orange-300/70 bg-gradient-to-br from-orange-500 via-amber-500 to-orange-600 text-white shadow-md shadow-orange-500/25">
        <svg
          viewBox="0 0 40 40"
          fill="none"
          className="h-[78%] w-[78%]"
          aria-hidden="true"
        >
          {/* Outer orbital arc */}
          <circle
            cx="20"
            cy="20"
            r="15.5"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.4"
            strokeDasharray="18 8 6 8"
            className={`origin-center ${ringClass}`}
          />
          {/* Inner precision neural diamond */}
          <path
            d="M20 7.5 30.5 14v12L20 32.5 9.5 26V14L20 7.5Z"
            stroke="rgba(255,255,255,0.88)"
            strokeWidth="1.5"
            fill="rgba(255,255,255,0.10)"
          />
          {/* Core R-spark node */}
          <path
            d="M20 12.5v15M13.5 16.5l13 7M26.5 16.5l-13 7"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <circle cx="20" cy="20" r="3.4" fill="#FFFFFF" />
        </svg>
      </div>

      {/* Live Status Indicator */}
      <span
        className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${
          state === "listening"
            ? "bg-rose-500 animate-ping"
            : state === "thinking"
            ? "bg-amber-400 animate-pulse"
            : "bg-emerald-500"
        }`}
      />
    </div>
  );
}
