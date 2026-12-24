import ResearchStatusBadge from "./ResearchStatusBadge";
import ConfidenceIndicator from "./ConfidenceIndicator";

const ORIGIN_STYLES = {
  VERIFIED: "bg-emerald-50 text-emerald-800 border-emerald-200",
  VERIFIED_CALCULATION: "bg-emerald-50 text-emerald-800 border-emerald-200",
  VERIFIED_INPUT: "bg-emerald-50 text-emerald-800 border-emerald-200",
  VERIFIED_QUOTE: "bg-emerald-50 text-emerald-800 border-emerald-200",
  COMPUTED: "bg-sky-50 text-sky-800 border-sky-200",
  MANUAL_VERIFIED: "bg-slate-100 text-slate-800 border-slate-300",
  MANUAL_TARGET: "bg-slate-100 text-slate-800 border-slate-300",
  MANUAL_QUOTE: "bg-amber-50 text-amber-800 border-amber-200",
  ESTIMATED: "bg-amber-50 text-amber-900 border-amber-300",
  SAMPLE_ESTIMATE: "bg-orange-50 text-orange-900 border-orange-300",
  UNAVAILABLE: "bg-rose-50 text-rose-800 border-rose-200",
};

function OriginTag({ origin }) {
  const key = origin || "UNAVAILABLE";
  const cls = ORIGIN_STYLES[key] || ORIGIN_STYLES.ESTIMATED;
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${cls}`}>
      {key.replaceAll("_", " ")}
    </span>
  );
}

export default function ProductIntelligenceOverview({
  intelligence,
  score,
  acidLatest,
  busy,
  onRecalculateScore,
  onRunAcidTest,
  onJumpTab,
}) {
  const ov = intelligence?.decisionOverview;
  const recs = intelligence?.prioritizedRecommendations || [];
  const risks = intelligence?.riskAssessment;
  const breakdowns = ov?.scoreBreakdown || [];
  const checks = ov?.completenessChecks || [];

  const totalScore = ov?.opportunityScore ?? (score?.totalScore != null ? Number(score.totalScore) : null);
  const completenessPct = ov?.researchCompletenessPct ?? Number(score?.researchCompletenessPct || 0);
  const confLevel = ov?.confidenceLevel || score?.confidenceLevel || "LOW";
  const confReason = ov?.confidenceReason || "";
  const decision = ov?.decisionLabel || score?.recommendation || "REVIEW";
  const decisionReason = ov?.decisionReason || score?.recommendationReason || "Run Opportunity Score & ACID Test to evaluate launch readiness.";

  const totalForRing = Math.min(100, Math.max(0, Number(totalScore || 0)));
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (totalForRing / 100) * circumference;
  const ringColor = totalForRing >= 70 ? "#10b981" : totalForRing >= 45 ? "#f59e0b" : "#f43f5e";

  return (
    <div className="space-y-6">
      {/* Executive Decision & Opportunity Score Hero (RITRON Light Glassmorphism) */}
      <div className="glass-panel-elevated relative overflow-hidden p-6 text-slate-900">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-orange-300/25 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-orange-200/60">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-orange-100/90 border border-orange-200 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-800">
                ProductIQ V2 Intelligence Overview
              </span>
              {ov?.scoreStale && (
                <span className="rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                  Records updated — recalculate score
                </span>
              )}
            </div>
            <h3 className="mt-2 text-lg font-black tracking-tight text-slate-900">
              Decision Verdict: {decision}
            </h3>
            <p className="mt-1 text-xs text-slate-600 max-w-2xl leading-relaxed">{decisionReason}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {onRunAcidTest && (
              <button
                type="button"
                disabled={busy}
                onClick={onRunAcidTest}
                className="rounded-xl border border-orange-200 bg-white/85 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-orange-50 hover:text-orange-700 shadow-2xs transition"
              >
                Re-run ACID Test
              </button>
            )}
            {onRecalculateScore && (
              <button
                type="button"
                disabled={busy}
                onClick={onRecalculateScore}
                className="btn-shimmer rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-xs font-bold text-white shadow-sm hover:from-orange-600 hover:to-amber-600 transition"
              >
                {busy ? "Calculating…" : "Recalculate Score"}
              </button>
            )}
          </div>
        </div>

        <div className="relative mt-5 grid gap-5 lg:grid-cols-[auto_1fr_1fr] items-center">
          {/* Opportunity Score Ring */}
          <div className="flex items-center gap-4">
            <div className="relative flex h-24 w-24 items-center justify-center">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
                <circle cx="48" cy="48" r={radius} fill="none" stroke="rgba(251,146,60,0.20)" strokeWidth="8" />
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke={totalScore != null ? ringColor : "#94a3b8"}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={totalScore != null ? strokeDashoffset : circumference}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-black tabular-nums leading-none text-slate-900">
                  {totalScore != null ? Math.round(totalScore) : "—"}
                </span>
                <span className="text-[10px] font-medium text-slate-500 mt-0.5">/ 100</span>
              </div>
            </div>
            <div className="space-y-1.5 text-xs">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">ACID Test Status</p>
              <ResearchStatusBadge status={ov?.acidTestStatus || acidLatest?.overallStatus || "PENDING"} />
              <p className="text-[11px] text-slate-600">
                {ov?.acidPassedCount != null ? `${ov.acidPassedCount}/8 passed • ${ov.acidFailedCount || 0} failed` : "Run 8-point Acid Test"}
              </p>
            </div>
          </div>

          {/* Synchronized Dataset Counts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <SyncStat label="Competitors" val={ov?.competitorCount ?? 0} onClick={() => onJumpTab?.("competitors")} />
            <SyncStat label="Keywords" val={ov?.keywordCount ?? 0} onClick={() => onJumpTab?.("keywords")} />
            <SyncStat label="Suppliers" val={ov?.supplierCount ?? 0} onClick={() => onJumpTab?.("suppliers")} />
            <SyncStat label="Reviews Analyzed" val={ov?.reviewSampleCount ?? 0} onClick={() => onJumpTab?.("reviews")} />
          </div>

          {/* Data Confidence & Completeness */}
          <div className="glass-pill rounded-2xl p-4 space-y-2">
            <ConfidenceIndicator level={confLevel} completenessPct={completenessPct} />
            {confReason && (
              <p className="text-[11px] leading-snug text-slate-600">{confReason}</p>
            )}
          </div>
        </div>
      </div>

      {/* All 6 Weighted Pillar Scores + Explanations + Data Origin Badges */}
      <div className="glass-panel p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Opportunity Sub-Scores &amp; Data Provenance
            </h3>
            <p className="text-xs text-slate-500">
              Weighted metrics out of 100 — missing data contributes 0 points and is never fabricated.
            </p>
          </div>
          <span className="text-[11px] font-semibold text-slate-600">
            Profit Calculations: Verified via ProfitCalculatorService
          </span>
        </div>

        {breakdowns.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-orange-200 bg-orange-50/50 p-5 text-xs text-slate-600">
            Click <strong>Recalculate Score</strong> above to score Market Demand, Competition, Profitability, Keywords, Suppliers, and Risk.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {breakdowns.map((item) => {
              const pct = item.maxWeight > 0 ? Math.min(100, (item.score / item.maxWeight) * 100) : 0;
              return (
                <div
                  key={item.category}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 space-y-2 hover:bg-white hover:border-orange-300 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-900">{item.category}</span>
                    <span className="text-xs font-black tabular-nums text-orange-700">
                      {item.score} / {item.maxWeight}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <OriginTag origin={item.dataOrigin} />
                    <span className="text-[10px] font-semibold text-slate-400">{Math.round(pct)}%</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">{item.reason}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* AI Product Recommendations (Priority 1..N) + Completeness Audit */}
      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="rounded-3xl border border-orange-200/80 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Prioritized AI Product Recommendations
              </h3>
              <p className="text-xs text-slate-500">
                PRODUCT DECISION: <strong className="text-slate-900">{decision}</strong> — ranked by financial &amp; operational impact
              </p>
            </div>
            <ResearchStatusBadge status={decision} />
          </div>

          <div className="space-y-3">
            {recs.map((r) => (
              <div
                key={r.priorityRank}
                className="rounded-2xl border border-slate-200/80 bg-gradient-to-r from-orange-50/40 via-white to-white p-4 text-xs space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-slate-900 px-2 py-0.5 text-[11px] font-extrabold text-amber-300">
                      Priority {r.priorityRank}
                    </span>
                    <span className="font-bold text-slate-900 text-sm">{r.title}</span>
                  </div>
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                    Confidence: {r.confidenceLevel}
                  </span>
                </div>
                <div className="grid gap-1.5 sm:grid-cols-2 text-[11px] text-slate-700">
                  <p><strong className="text-slate-900">Problem:</strong> {r.problem}</p>
                  <p><strong className="text-slate-900">Evidence:</strong> {r.evidence}</p>
                  <p><strong className="text-slate-900">Impact:</strong> {r.businessImpact}</p>
                  <p className="text-orange-900"><strong className="text-orange-950">Action:</strong> {r.suggestedAction}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Completeness Checklist + Risk Summary */}
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-slate-900">Research Completeness ({completenessPct}%)</h4>
              <span className="text-[11px] text-slate-500">
                {checks.filter((c) => c.completed).length}/{checks.length || 10} verified/entered
              </span>
            </div>
            <div className="space-y-1.5">
              {checks.map((c) => (
                <div key={c.key} className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`h-2 w-2 rounded-full shrink-0 ${c.completed ? "bg-emerald-500" : "bg-rose-400"}`} />
                    <span className="font-semibold text-slate-800 truncate">{c.label}</span>
                  </div>
                  <OriginTag origin={c.dataOrigin} />
                </div>
              ))}
            </div>
          </div>

          {risks && (
            <div className="rounded-3xl border border-rose-200/80 bg-rose-50/40 p-5 space-y-2.5 text-xs">
              <h4 className="font-extrabold text-rose-950">Risk &amp; Missing-Data Radar</h4>
              <RiskLine title="Financial" items={risks.financialRisks} />
              <RiskLine title="Demand" items={risks.demandRisks} />
              <RiskLine title="Competition" items={risks.competitionRisks} />
              <RiskLine title="Supplier" items={risks.supplierRisks} />
              <RiskLine title="Missing Data" items={risks.missingDataRisks} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SyncStat({ label, val, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="glass-pill rounded-2xl hover:border-orange-300 px-3 py-2.5 text-left transition"
    >
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-black tabular-nums text-slate-900">{val}</p>
    </button>
  );
}

function RiskLine({ title, items = [] }) {
  if (!items || items.length === 0) return null;
  return (
    <div>
      <span className="font-bold text-slate-900">{title}: </span>
      <span className="text-slate-700">{items.join(" • ")}</span>
    </div>
  );
}
