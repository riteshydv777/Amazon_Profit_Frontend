import { useState } from "react";
import RitronChart from "./RitronChart";
import { submitRitronFeedback } from "../services/ritronApi";

function downloadCsvExport(exportPayload) {
  if (!exportPayload || !Array.isArray(exportPayload.headers) || !Array.isArray(exportPayload.rows)) {
    return;
  }
  const escapeCell = (val) => {
    const s = String(val ?? "");
    return s.includes(",") || s.includes('"') || s.includes("\n")
      ? `"${s.replace(/"/g, '""')}"`
      : s;
  };
  const lines = [
    exportPayload.headers.map(escapeCell).join(","),
    ...exportPayload.rows.map((r) => r.map(escapeCell).join(",")),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", exportPayload.filename || "ritron_analysis_export.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const TONE_MAP = {
  emerald: "border-emerald-200 bg-emerald-50/55 text-emerald-700",
  rose: "border-rose-200 bg-rose-50/60 text-rose-700",
  orange: "border-orange-200 bg-orange-50/60 text-orange-700",
  slate: "border-slate-200 bg-slate-50/75 text-slate-800",
};

const SEVERITY_MAP = {
  POSITIVE: "border-emerald-200 bg-emerald-50/65 text-emerald-900",
  WARNING: "border-amber-200 bg-amber-50/70 text-amber-950",
  CRITICAL: "border-rose-200 bg-rose-50/70 text-rose-950",
  INFO: "border-orange-200 bg-orange-50/60 text-slate-900",
};

export default function RitronDynamicPanel({
  activeResponse,
  lastUserQuery,
  onPromptClick,
  onFeedbackSubmitted,
  onReopenSpotlight,
}) {
  const [feedbackSent, setFeedbackSent] = useState({});
  const [showCorrection, setShowCorrection] = useState(false);
  const [correctionText, setCorrectionText] = useState("");
  const [tableFilter, setTableFilter] = useState("");
  const [showReasoning, setShowReasoning] = useState(false);

  if (!activeResponse) {
    return null;
  }

  const refs = activeResponse.dataReferences || {};
  const blocks = Array.isArray(activeResponse.blocks) ? activeResponse.blocks : [];
  const msgKey = activeResponse.messageId || activeResponse.title;
  const currentFb = feedbackSent[msgKey];

  const handleFeedback = async (feedbackType, correctionNote = "", issueCategory = undefined) => {
    try {
      const res = await submitRitronFeedback({
        conversationId: activeResponse.conversationId,
        messageId: activeResponse.messageId,
        feedbackType,
        issueCategory: issueCategory || undefined,
        correctionNote: correctionNote || undefined,
        intent: activeResponse.intent,
        userQuery: lastUserQuery,
      });
      setFeedbackSent((prev) => ({ ...prev, [msgKey]: issueCategory || feedbackType }));
      setShowCorrection(false);
      setCorrectionText("");
      onFeedbackSubmitted?.(res);
    } catch {
      // ignore non-blocking feedback error
    }
  };

  return (
    <div className="space-y-4">
      {/* Clean Frosted Glass Executive Summary Header */}
      <div className="glass-panel p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="rounded-full bg-orange-100 px-2.5 py-0.5 font-bold text-orange-700">
                {activeResponse.activeAgent || "RITRON Intelligence"}
              </span>
              {refs.dateRange && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
                  {refs.dateRange}
                </span>
              )}
              {refs.profitSource && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600">
                  {refs.profitSource}
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              {activeResponse.title}
            </h2>
          </div>

          {activeResponse.exportPayload?.rows?.length > 0 && (
            <button
              type="button"
              onClick={() => downloadCsvExport(activeResponse.exportPayload)}
              className="rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-1.5 text-xs font-semibold text-orange-700 hover:bg-orange-100 transition"
            >
              Export CSV
            </button>
          )}
        </div>

        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
          {activeResponse.narrative}
        </p>

        {/* Toggleable Expert Reasoning, Facts vs Assumptions, Root Causes & Tradeoffs */}
        {activeResponse.reasoning && (
          <div className="pt-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowReasoning((v) => !v)}
                className="glass-pill rounded-full px-3 py-1 text-[11px] font-semibold text-orange-700 hover:bg-orange-50 transition"
              >
                {showReasoning ? "Hide Reasoning & Root Cause ▲" : "View Reasoning, Facts & Trade-offs ▼"}
              </button>
              {Array.isArray(activeResponse.collaboratingAgents) && activeResponse.collaboratingAgents.length > 1 && (
                <span className="glass-pill rounded-full px-2.5 py-1 text-[10px] font-semibold text-slate-600">
                  {activeResponse.collaboratingAgents.length} Agents Collaborated
                </span>
              )}
            </div>

            {showReasoning && (
              <div className="rounded-2xl border border-orange-200/70 bg-white/65 p-4 space-y-3 text-xs">
                {activeResponse.reasoning.businessObjective && (
                  <p className="text-slate-800">
                    <span className="font-bold text-orange-700">Objective: </span>
                    {activeResponse.reasoning.businessObjective}
                  </p>
                )}

                <div className="grid gap-3 md:grid-cols-2">
                  {activeResponse.reasoning.verifiedFacts?.length > 0 && (
                    <div className="space-y-1">
                      <p className="font-bold text-emerald-700 uppercase text-[10px]">Verified Facts</p>
                      <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                        {activeResponse.reasoning.verifiedFacts.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {(activeResponse.reasoning.explicitAssumptions?.length > 0 || activeResponse.reasoning.missingInformation?.length > 0) && (
                    <div className="space-y-1">
                      <p className="font-bold text-amber-700 uppercase text-[10px]">Assumptions & Missing Data</p>
                      <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                        {(activeResponse.reasoning.explicitAssumptions || []).map((a, i) => (
                          <li key={`a-${i}`}>Assumption: {a}</li>
                        ))}
                        {(activeResponse.reasoning.missingInformation || []).map((m, i) => (
                          <li key={`m-${i}`}>Unavailable: {m}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {activeResponse.reasoning.rootCauses?.length > 0 && (
                  <div className="space-y-1.5 border-t border-orange-100 pt-2">
                    <p className="font-bold text-slate-900 uppercase text-[10px]">Root Causes & Alternative Explanations</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {activeResponse.reasoning.rootCauses.map((rc, i) => (
                        <div key={i} className="rounded-xl border border-orange-100 bg-white/80 p-2.5 space-y-0.5">
                          <div className="flex items-center justify-between gap-1">
                            <p className="font-bold text-slate-900">{rc.cause}</p>
                            <span className="rounded bg-orange-100 px-1.5 py-0.5 text-[9px] font-bold text-orange-700">
                              {rc.confidence}
                            </span>
                          </div>
                          <p className="text-slate-600">{rc.evidence}</p>
                          {rc.alternativeExplanation && (
                            <p className="text-[11px] text-slate-500 italic">Alt check: {rc.alternativeExplanation}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeResponse.reasoning.risksAndTradeoffs?.length > 0 && (
                  <div className="border-t border-orange-100 pt-2 space-y-1">
                    <p className="font-bold text-slate-800 uppercase text-[10px]">Trade-offs & Risks</p>
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                      {activeResponse.reasoning.risksAndTradeoffs.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeResponse.reasoning.knowledgeCitations?.length > 0 && (
                  <div className="border-t border-orange-100 pt-2 flex flex-wrap gap-1.5">
                    {activeResponse.reasoning.knowledgeCitations.map((c, i) => (
                      <span key={i} className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-medium text-slate-600">
                        {c}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Feedback & Self-Learning Opt-in Action Strip */}
        <div className="space-y-2 pt-2 border-t border-orange-100 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-slate-500">Was this helpful?</span>
              <button
                type="button"
                onClick={() => handleFeedback("HELPFUL")}
                className={`rounded-lg px-2.5 py-1 font-medium border transition ${
                  currentFb === "HELPFUL"
                    ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-white text-slate-600 hover:border-orange-300"
                }`}
              >
                Helpful
              </button>
              <button
                type="button"
                onClick={() => handleFeedback("NOT_HELPFUL")}
                className={`rounded-lg px-2.5 py-1 font-medium border transition ${
                  currentFb === "NOT_HELPFUL"
                    ? "border-rose-300 bg-rose-50 text-rose-700"
                    : "border-slate-200 bg-white text-slate-600 hover:border-rose-200"
                }`}
              >
                Needs Work
              </button>
              <button
                type="button"
                onClick={() => setShowCorrection((v) => !v)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-600 hover:border-orange-300"
              >
                Suggest Correction
              </button>
            </div>
            {currentFb && (
              <span className="text-[11px] font-medium text-emerald-700">
                Feedback saved ({currentFb.replace(/_/g, " ").toLowerCase()})
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-slate-400">Flag specific issue:</span>
            {[
              { code: "INCORRECT", label: "Incorrect Fact" },
              { code: "IRRELEVANT", label: "Off-Topic" },
              { code: "REPETITIVE", label: "Repetitive" },
              { code: "POOR_RECOMMENDATION", label: "Weak Advice" },
            ].map((tag) => (
              <button
                key={tag.code}
                type="button"
                onClick={() => handleFeedback(tag.code, "", tag.code)}
                className={`rounded-md px-2 py-0.5 border transition ${
                  currentFb === tag.code
                    ? "border-amber-400 bg-amber-50 text-amber-800 font-semibold"
                    : "border-slate-200/80 bg-white/70 text-slate-500 hover:border-amber-300 hover:text-amber-700"
                }`}
              >
                {tag.label}
              </button>
            ))}
          </div>
        </div>

        {showCorrection && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (correctionText.trim()) handleFeedback("CORRECTION", correctionText.trim());
            }}
            className="flex flex-col sm:flex-row gap-2 pt-2"
          >
            <input
              type="text"
              value={correctionText}
              onChange={(e) => setCorrectionText(e.target.value)}
              placeholder="Tell RITRON what should be improved or corrected..."
              className="!rounded-xl !py-2 !px-3 text-xs flex-1"
            />
            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-600"
            >
              Submit Correction
            </button>
          </form>
        )}
      </div>

      {/* Render Structured Predefined Visual Blocks */}
      {blocks.map((block, idx) => (
        <BlockRenderer
          key={`${block.type}-${idx}`}
          block={block}
          tableFilter={tableFilter}
          onTableFilterChange={setTableFilter}
          onRecommendationFeedback={(type) => handleFeedback(type)}
          onReopenSpotlight={onReopenSpotlight}
        />
      ))}

      {/* Follow-up Prompts */}
      {activeResponse.followUpQuestions?.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-semibold text-slate-500">Ask next:</span>
          {activeResponse.followUpQuestions.map((fq) => (
            <button
              key={fq}
              type="button"
              onClick={() => onPromptClick?.(fq)}
              className="rounded-full border border-orange-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-orange-400 hover:text-orange-700 transition"
            >
              {fq}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function BlockRenderer({
  block,
  tableFilter,
  onTableFilterChange,
  onRecommendationFeedback,
  onReopenSpotlight,
}) {
  switch (block?.type) {
    case "PRODUCT_SPOTLIGHT":
      return (
        <div className="glass-panel p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-orange-700 uppercase tracking-wider">
              {block.title || "Product Intelligence Ready"}
            </p>
            <p className="text-xs text-slate-600">
              {Array.isArray(block?.data?.products) ? block.data.products.length : 0} product card(s) synchronized from verified seller data.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onReopenSpotlight?.(block)}
            className="glass-pill rounded-xl px-3.5 py-2 text-xs font-bold text-orange-700 hover:bg-orange-50 transition"
          >
            Show Floating Product Card
          </button>
        </div>
      );
    case "KPI_GRID":
      return <KpiGridBlock block={block} />;
    case "COMPARISON_CARDS":
      return <ComparisonCardsBlock block={block} />;
    case "CHART":
      return <RitronChart block={block} />;
    case "TABLE":
      return <TableBlock block={block} filter={tableFilter} onFilterChange={onTableFilterChange} />;
    case "INSIGHT_CARDS":
      return <InsightCardsBlock block={block} />;
    case "RECOMMENDATIONS":
      return <RecommendationsBlock block={block} onAction={onRecommendationFeedback} />;
    case "MISSING_DATA_NOTICE":
      return <MissingDataBlock block={block} />;
    default:
      return null;
  }
}

function KpiGridBlock({ block }) {
  const items = Array.isArray(block?.data?.items) ? block.data.items : [];
  return (
    <div className="glass-panel p-5 space-y-3">
      {block.title && <h3 className="text-sm font-bold text-slate-900">{block.title}</h3>}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((item, idx) => (
          <div key={idx} className={`rounded-2xl border p-3.5 ${TONE_MAP[item.tone] || TONE_MAP.slate}`}>
            <p className="text-[11px] font-semibold uppercase tracking-wider opacity-80">{item.label}</p>
            <p className="mt-1 text-lg sm:text-xl font-extrabold font-mono-num">{item.value}</p>
            {item.sub && <p className="mt-1 text-[11px] opacity-85 truncate">{item.sub}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

function ComparisonCardsBlock({ block }) {
  const { winnerName, winnerReason, items = [] } = block?.data || {};
  return (
    <div className="glass-panel p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm sm:text-base font-bold text-slate-900">{block.title}</h3>
        {winnerName && (
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-800">
            Outperformer: {winnerName}
          </span>
        )}
      </div>
      {winnerReason && <p className="text-xs text-slate-600">{winnerReason}</p>}

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((card, idx) => (
          <div
            key={idx}
            className={`rounded-2xl border p-4 space-y-3 ${
              card.winner
                ? "border-orange-300 bg-orange-50/45"
                : "border-slate-200 bg-slate-50/50"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-extrabold text-slate-900">{card.name}</p>
                {card.sku && <p className="text-[11px] font-mono text-slate-500">{card.sku}</p>}
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                  card.winner
                    ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                {card.badge}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {(card.metrics || []).map((m, mIdx) => (
                <div key={mIdx} className="rounded-xl bg-white border border-orange-100 px-3 py-2">
                  <p className="text-[10px] font-semibold uppercase text-slate-500">{m.label}</p>
                  <p className="text-xs sm:text-sm font-bold font-mono-num text-slate-900 mt-0.5">{m.value}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TableBlock({ block, filter, onFilterChange }) {
  const columns = Array.isArray(block?.data?.columns) ? block.data.columns : [];
  const rawRows = Array.isArray(block?.data?.rows) ? block.data.rows : [];
  const q = (filter || "").trim().toLowerCase();
  const rows = q
    ? rawRows.filter((row) => row.some((cell) => String(cell ?? "").toLowerCase().includes(q)))
    : rawRows;

  return (
    <div className="glass-panel p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900">{block.title}</h3>
          {block.subtitle && <p className="text-xs text-slate-500 mt-0.5">{block.subtitle}</p>}
        </div>
        {rawRows.length > 3 && (
          <input
            type="text"
            value={filter}
            onChange={(e) => onFilterChange?.(e.target.value)}
            placeholder="Filter rows..."
            className="!w-44 !py-1.5 !px-3 !rounded-xl text-xs"
          />
        )}
      </div>
      <div className="overflow-x-auto rounded-2xl border border-orange-100">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-orange-50/75 border-b border-orange-100 text-slate-700">
              {columns.map((col) => (
                <th key={col} className="px-3.5 py-2.5 font-bold whitespace-nowrap">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-orange-100/65">
            {rows.map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-orange-50/30 transition">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="px-3.5 py-2.5 text-slate-700 whitespace-nowrap font-medium">
                    {String(cell ?? "")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function InsightCardsBlock({ block }) {
  const items = Array.isArray(block?.data?.items) ? block.data.items : [];
  return (
    <div className="glass-panel p-5 space-y-3">
      <h3 className="text-sm sm:text-base font-bold text-slate-900">{block.title}</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((ins, idx) => (
          <div key={idx} className={`rounded-2xl border p-4 space-y-1.5 ${SEVERITY_MAP[ins.severity] || SEVERITY_MAP.INFO}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">{ins.category}</span>
              {ins.metric && <span className="text-xs font-extrabold font-mono-num">{ins.metric}</span>}
            </div>
            <h4 className="text-sm font-bold">{ins.title}</h4>
            <p className="text-xs opacity-90 leading-relaxed">{ins.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function RecommendationsBlock({ block, onAction }) {
  const items = Array.isArray(block?.data?.items) ? block.data.items : [];
  return (
    <div className="glass-panel p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm sm:text-base font-bold text-slate-900">{block.title}</h3>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">
          Read-Only Advisory
        </span>
      </div>
      <div className="space-y-2.5">
        {items.map((act, idx) => (
          <div key={idx} className="rounded-2xl border border-orange-200/70 bg-orange-50/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                    act.priority === "HIGH"
                      ? "bg-rose-100 text-rose-700"
                      : act.priority === "MEDIUM"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {act.priority}
                </span>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900">{act.title}</h4>
              </div>
              <p className="text-xs text-slate-600">{act.rationale}</p>
              {act.expectedImpact && (
                <p className="text-[11px] font-semibold text-orange-700">Impact: {act.expectedImpact}</p>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onAction?.("REC_ACCEPTED")}
                className="rounded-xl border border-emerald-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
              >
                Approve Idea
              </button>
              <button
                type="button"
                onClick={() => onAction?.("REC_REJECTED")}
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-50"
              >
                Dismiss
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MissingDataBlock({ block }) {
  const { requestedMetric, reason, availableAlternative } = block?.data || {};
  return (
    <div className="glass-panel border border-amber-300/60 bg-amber-50/55 p-5 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-amber-950">{block.title}</h3>
        <span className="rounded-full bg-amber-200/80 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-950">
          Dataset Boundary
        </span>
      </div>
      {requestedMetric && <p className="text-xs font-semibold text-amber-900">Requested: {requestedMetric}</p>}
      <p className="text-xs text-amber-900/90 leading-relaxed">{reason}</p>
      {availableAlternative && (
        <p className="text-xs font-medium text-slate-800 bg-white rounded-xl px-3 py-2 border border-amber-200">
          Available Data: {availableAlternative}
        </p>
      )}
    </div>
  );
}
