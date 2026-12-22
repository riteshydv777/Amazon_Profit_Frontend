import ResearchStatusBadge from "./ResearchStatusBadge";
import ConfidenceIndicator from "./ConfidenceIndicator";

export default function ProductScoreCard({ score, onRecalculate, loading }) {
  let breakdown = [];
  if (score?.breakdownJson) {
    try {
      breakdown = JSON.parse(score.breakdownJson);
    } catch {
      breakdown = [];
    }
  }

  const total = Math.min(100, Math.max(0, Number(score?.totalScore || 0)));
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (total / 100) * circumference;
  const ringColor = total >= 70 ? "#10b981" : total >= 45 ? "#f59e0b" : "#f43f5e";

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.04)] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold tracking-tight text-slate-900">
            Product Opportunity Score
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Weighted score out of 100 • Missing data scores 0
          </p>
        </div>
        {onRecalculate && (
          <button
            type="button"
            disabled={loading}
            onClick={onRecalculate}
            className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-orange-500/20 hover:from-orange-600 hover:to-amber-600 transition"
          >
            {loading ? "Calculating…" : "Recalculate Score"}
          </button>
        )}
      </div>

      {!score ? (
        <div className="rounded-2xl border border-dashed border-orange-200 bg-orange-50/50 p-6 text-center text-xs text-slate-600">
          No opportunity score calculated yet. Click <strong>Recalculate Score</strong> to evaluate all categories.
        </div>
      ) : (
        <>
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-5 text-white ring-1 ring-white/10">
            <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-orange-500/15 blur-2xl" />
            <div className="relative grid gap-5 sm:grid-cols-[auto_1fr_1fr] items-center">
              {/* SVG Radial Gauge */}
              <div className="relative flex h-24 w-24 items-center justify-center mx-auto sm:mx-0">
                <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="8"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke={ringColor}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-black tabular-nums leading-none text-white">
                    {Math.round(total)}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400 mt-0.5">/ 100</span>
                </div>
              </div>

              {/* System Recommendation */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Decision Signal
                </p>
                <ResearchStatusBadge status={score.recommendation} />
                <p className="text-[11px] leading-relaxed text-slate-300">
                  {score.recommendationReason}
                </p>
              </div>

              {/* Completeness & Confidence */}
              <div className="rounded-xl bg-white/[0.06] p-3.5 ring-1 ring-white/10">
                <ConfidenceIndicator
                  level={score.confidenceLevel}
                  completenessPct={score.researchCompletenessPct}
                  dark
                />
              </div>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {breakdown.map((item) => {
              const pct = item.maxWeight > 0 ? Math.min(100, (item.score / item.maxWeight) * 100) : 0;
              return (
                <div
                  key={item.category}
                  className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-3.5 hover:bg-white hover:border-orange-200 transition"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span>{item.category}</span>
                    <span className="tabular-nums text-orange-700">
                      {item.score} / {item.maxWeight}
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-slate-200/80 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-500 leading-snug">{item.reason}</p>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
