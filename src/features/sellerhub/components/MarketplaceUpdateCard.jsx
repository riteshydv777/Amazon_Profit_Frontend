import { useState } from "react";
import { fetchUpdateAiSummary } from "../services/sellerHubApi";

export default function MarketplaceUpdateCard({ update, onNotify }) {
  const [summary, setSummary] = useState(update.aiSummary || null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleLoadSummary = async () => {
    if (summary) {
      setExpanded((v) => !v);
      return;
    }
    setLoadingSummary(true);
    try {
      const data = await fetchUpdateAiSummary(update.id);
      setSummary(data);
      setExpanded(true);
    } catch (err) {
      onNotify?.("error", err?.response?.data?.message || "Could not generate AI summary.");
    } finally {
      setLoadingSummary(false);
    }
  };

  const badgeCls =
    update.badgeLabel === "Important"
      ? "bg-rose-50 text-rose-700 border-rose-200"
      : update.sampleDemo || update.badgeLabel === "Sample"
      ? "bg-slate-100 text-slate-700 border-slate-300"
      : "bg-orange-50 text-orange-700 border-orange-200";

  return (
    <article className="glass-panel p-5 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
          <span className="rounded-full bg-white/85 border border-slate-200 px-2.5 py-0.5 text-slate-800">
            {update.marketplace}
          </span>
          <span className="rounded-full bg-orange-100/90 px-2.5 py-0.5 text-orange-800">
            {update.categoryName}
          </span>
          <span className="text-slate-700">Published: {update.publicationDate}</span>
        </div>

        {(update.badgeLabel || update.sampleDemo) && (
          <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeCls}`}>
            {update.sampleDemo ? "Sample (Dev)" : update.badgeLabel}
          </span>
        )}
      </div>

      <div>
        <h3 className="text-base font-bold text-slate-950 leading-snug">{update.headline}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-800">{update.shortDescription}</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/75 text-xs">
        <div className="text-slate-700">
          Source: <strong className="text-slate-950">{update.sourceName}</strong>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSummary}
            disabled={loadingSummary}
            className="rounded-xl border border-orange-300 bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-700 hover:bg-orange-100 transition"
          >
            {loadingSummary
              ? "Summarizing..."
              : expanded
              ? "Hide AI Summary"
              : "✨ AI Summary"}
          </button>

          {update.sourceUrl && (
            <a
              href={update.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-[#101B2D] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#FF9900] transition"
            >
              Read More ↗
            </a>
          )}
        </div>
      </div>

      {expanded && summary && (
        <div className="rounded-xl border border-white/85 bg-white/55 p-4 space-y-2.5 text-xs">
          <div className="rounded-lg border border-white/85 bg-white/75 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Verified Source Record ({summary.sourceAttribution})
            </p>
            <p className="mt-1 text-slate-700 leading-relaxed">{summary.verifiedSourceFacts}</p>
          </div>

          <div className="space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-orange-700">
              AI Interpretation &amp; Seller Action Guide
            </p>
            <p className="text-slate-800 leading-relaxed">
              <strong>Simple Meaning:</strong> {summary.simpleExplanation}
            </p>
            <p className="text-slate-800 leading-relaxed">
              <strong>How It Affects Sellers:</strong> {summary.sellerImpact}
            </p>
            {Array.isArray(summary.actionPoints) && summary.actionPoints.length > 0 && (
              <ul className="list-disc pl-5 space-y-1 text-slate-700 pt-1">
                {summary.actionPoints.map((pt, idx) => (
                  <li key={idx}>{pt}</li>
                ))}
              </ul>
            )}
            <p className="text-[10px] text-[#64748B] pt-1">{summary.disclaimer}</p>
          </div>
        </div>
      )}
    </article>
  );
}
