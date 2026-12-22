export default function ConfidenceIndicator({ level = "LOW", completenessPct = 0, dark = false }) {
  const key = (level || "LOW").toUpperCase();
  const badgeCls = dark
    ? key === "HIGH"
      ? "bg-emerald-500/20 text-emerald-300 ring-emerald-400/30"
      : key === "MEDIUM"
      ? "bg-amber-500/20 text-amber-300 ring-amber-400/30"
      : "bg-white/10 text-slate-300 ring-white/15"
    : key === "HIGH"
    ? "bg-emerald-50 text-emerald-800 ring-emerald-300/80"
    : key === "MEDIUM"
    ? "bg-amber-50 text-amber-800 ring-amber-300/80"
    : "bg-slate-100 text-slate-700 ring-slate-300/80";

  const pct = Math.min(100, Math.max(0, Number(completenessPct || 0)));

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1 ring-inset ${badgeCls}`}>
          Confidence: {key}
        </span>
        <span className={`font-semibold tabular-nums text-[11px] ${dark ? "text-slate-200" : "text-slate-600"}`}>
          {pct.toFixed(0)}% complete
        </span>
      </div>
      <div className={`h-1.5 w-full rounded-full overflow-hidden ${dark ? "bg-white/10" : "bg-slate-100"}`}>
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            pct >= 80
              ? "bg-gradient-to-r from-emerald-500 to-teal-400"
              : pct >= 50
              ? "bg-gradient-to-r from-amber-500 to-orange-400"
              : "bg-slate-400"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
