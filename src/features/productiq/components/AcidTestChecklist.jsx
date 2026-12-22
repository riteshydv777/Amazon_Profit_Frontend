import { useState } from "react";
import ResearchStatusBadge from "./ResearchStatusBadge";
import { formatDateTime } from "../utils/productIqHelpers";

export default function AcidTestChecklist({
  latestRun,
  history = [],
  onRun,
  loading,
}) {
  const [expandedId, setExpandedId] = useState(null);

  const totalCriteria = (latestRun?.results || []).length || 8;
  const passedOrEst = (latestRun?.passedCount || 0) + (latestRun?.estimatedCount || 0);
  const passPct = latestRun ? Math.min(100, Math.round((passedOrEst / totalCriteria) * 100)) : 0;

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.04)] flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-orange-400">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                <path d="M12 3 4 6.5v5.5c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V6.5L12 3Z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </span>
            <h3 className="text-base font-extrabold tracking-tight text-slate-900">
              8-Point Acid Test Validation Engine
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            Validates sales velocity, low competition, revenue, leaders, price band, profit margin, keyword demand, and research completeness. Missing data never auto-passes.
          </p>
        </div>
        {onRun && (
          <button
            type="button"
            disabled={loading}
            onClick={onRun}
            className="rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-orange-500/20 hover:from-orange-700 hover:to-amber-600 transition"
          >
            {loading ? "Running Validation…" : "Run 8-Point Acid Test"}
          </button>
        )}
      </div>

      {!latestRun ? (
        <div className="rounded-3xl border border-dashed border-orange-200 bg-white p-10 text-center text-sm text-slate-500">
          Acid Test has not been executed for this product yet. Click <strong>Run 8-Point Acid Test</strong> above.
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-5">
            <SummaryPill label="Overall Verdict" badge={<ResearchStatusBadge status={latestRun.overallStatus} />} accent="bg-slate-900" />
            <SummaryPill label="Passed Rules" value={latestRun.passedCount} color="text-emerald-700" accent="bg-emerald-500" />
            <SummaryPill label="Estimated Pass" value={latestRun.estimatedCount} color="text-sky-700" accent="bg-sky-500" />
            <SummaryPill label="Failed Rules" value={latestRun.failedCount} color="text-rose-700" accent="bg-rose-500" />
            <SummaryPill
              label="Pending / Unavail."
              value={(latestRun.pendingCount || 0) + (latestRun.unavailableCount || 0)}
              color="text-amber-700"
              accent="bg-amber-500"
            />
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-slate-700">
              Validation Clearance: <span className="text-slate-900 font-bold tabular-nums">{passedOrEst} / {totalCriteria}</span> checks cleared (verified or estimated)
            </span>
            <div className="w-full sm:w-64 h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                style={{ width: `${passPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-3">
            {(latestRun.results || []).map((res) => {
              const isOpen = expandedId === res.criterionNumber;
              let evidence = [];
              try {
                evidence = JSON.parse(res.supportingEvidenceJson || "[]");
              } catch {
                evidence = [];
              }
              const st = (res.status || "").toUpperCase();
              const numCls =
                st === "PASS"
                  ? "bg-emerald-100 text-emerald-800 ring-emerald-300"
                  : st === "FAIL"
                  ? "bg-rose-100 text-rose-800 ring-rose-300"
                  : st === "ESTIMATED"
                  ? "bg-sky-100 text-sky-800 ring-sky-300"
                  : "bg-amber-100 text-amber-800 ring-amber-300";

              return (
                <div
                  key={res.criterionNumber}
                  className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs hover:border-orange-200 transition"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1.5 max-w-3xl">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold ring-1 ring-inset ${numCls}`}>
                          {res.criterionNumber}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900">
                          {res.criterionTitle}
                        </h4>
                        <ResearchStatusBadge status={res.status} />
                      </div>
                      <p className="text-xs text-slate-600">{res.reason}</p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
                        <span>
                          <strong className="text-slate-700">Target:</strong> {res.targetRule}
                        </span>
                        <span>
                          <strong className="text-slate-700">Observed:</strong> {res.actualValue}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : res.criterionNumber)}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-orange-50 hover:border-orange-200 hover:text-orange-800 transition"
                    >
                      {isOpen
                        ? "Hide Evidence"
                        : `View Evidence (${res.supportingRecordCount || 0})`}
                    </button>
                  </div>

                  {isOpen && (
                    <div className="mt-3 rounded-xl border border-slate-200/80 bg-slate-950 p-4 text-xs overflow-x-auto">
                      {evidence.length === 0 ? (
                        <p className="text-slate-400">No supporting records matched.</p>
                      ) : (
                        <pre className="whitespace-pre-wrap text-[11px] text-emerald-300 font-mono">
                          {JSON.stringify(evidence, null, 2)}
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {history.length > 0 && (
        <div className="rounded-3xl border border-slate-200/90 bg-white p-5 space-y-3 shadow-xs">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Acid Test Execution History ({history.length})
          </h4>
          <div className="divide-y divide-slate-100 text-xs">
            {history.slice(0, 8).map((h) => (
              <div key={h.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <ResearchStatusBadge status={h.overallStatus} />
                  <span className="text-slate-700 font-medium">{h.summaryReason}</span>
                </div>
                <span className="text-slate-400 tabular-nums">{formatDateTime(h.executedAt)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryPill({ label, value, badge, color = "text-slate-900", accent = "bg-orange-500" }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
      <span className={`absolute inset-x-0 top-0 h-1 ${accent}`} />
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <div className={`mt-1.5 text-2xl font-black tabular-nums ${color}`}>
        {badge || value}
      </div>
    </div>
  );
}
