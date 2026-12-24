import { useState } from "react";

export default function ReviewAndDiffPanel({
  intelligence,
  busy,
  onAnalyzeReviews,
}) {
  const [reviewPasteText, setReviewPasteText] = useState("");
  const [weightGrams, setWeightGrams] = useState("");

  const sent = intelligence?.reviewSentimentSummary;
  const auth = intelligence?.reviewAuthenticityAudit;
  const pains = intelligence?.painPoints || [];
  const gains = intelligence?.sellingPoints || [];
  const diffPanel = intelligence?.differentiationPanel;
  const diffRecs = intelligence?.differentiationRecommendations || [];
  const improvements = intelligence?.productImprovementSuggestions || [];

  const handleAnalyze = async () => {
    const lines = reviewPasteText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const reviews = lines.map((line) => {
      const parts = line.split("|").map((p) => p.trim());
      if (parts.length >= 2 && /^[1-5]$/.test(parts[0])) {
        return {
          rating: Number(parts[0]),
          content: parts[1],
          date: parts[2] || null,
          verifiedPurchase: parts[3] ? parts[3].toLowerCase() === "true" : null,
        };
      }
      return { content: line };
    });
    await onAnalyzeReviews({
      reviews,
      shippingWeightGrams: weightGrams !== "" ? Number(weightGrams) : null,
    });
  };

  return (
    <div className="space-y-6 text-xs">
      {/* Review Input & Persistence Box */}
      <div className="glass-panel p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Review Intelligence &amp; Voice-of-Customer Analyzer
            </h3>
            <p className="text-[11px] text-slate-500">
              Paste buyer or competitor reviews (`rating|review text|YYYY-MM-DD|verified_true_false` or plain lines). Saved reviews automatically populate Overview and PDF reports.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setReviewPasteText(
                "1|Cheap plastic lid broke within two weeks and started rusting|2026-11-10|true\n" +
                  "2|Smaller than expected for 200ml spice jars and packaging arrived dented|2026-11-14|true\n" +
                  "2|Stopped working after a week, looks flimsy and overpriced|2026-11-18|true\n" +
                  "5|Solid stainless steel build, works great and saves kitchen space|2026-11-20|true\n" +
                  "5|Well packaged, sturdy finish and great value for money|2026-11-22|true"
              )
            }
            className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-1.5 font-semibold text-orange-800 hover:bg-orange-100"
          >
            Fill Sample Reviews
          </button>
        </div>

        <textarea
          rows={4}
          placeholder="Paste reviews here (one per line). Example: 2|Lid arrived cracked and smaller than expected|2026-11-14|true"
          value={reviewPasteText}
          onChange={(e) => setReviewPasteText(e.target.value)}
          className="w-full"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label className="font-semibold text-slate-700">Packaging Weight Check (grams, optional):</label>
            <input
              type="number"
              placeholder="e.g. 510"
              value={weightGrams}
              onChange={(e) => setWeightGrams(e.target.value)}
              className="w-28"
            />
          </div>
          <button
            type="button"
            disabled={busy || !reviewPasteText.trim()}
            onClick={handleAnalyze}
            className="rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-5 py-2.5 font-bold text-white shadow-sm disabled:opacity-50"
          >
            {busy ? "Analyzing Reviews…" : "Run Review & Differentiation Analysis"}
          </button>
        </div>
      </div>

      {/* Sentiment & Authenticity Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Reviews Analyzed</p>
          <p className="mt-1 text-2xl font-black text-slate-900 tabular-nums">{sent?.totalSamples ?? 0}</p>
          <p className="mt-1 text-[11px] text-slate-500">Coverage: {intelligence?.analysisCoverageLevel || "NONE"}</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Positive Share</p>
          <p className="mt-1 text-2xl font-black text-emerald-800 tabular-nums">
            {sent?.totalSamples > 0 ? `${sent.positiveSharePct}%` : "UNAVAILABLE"}
          </p>
          <p className="mt-1 text-[11px] text-emerald-700">{sent?.positiveCount ?? 0} positive • {sent?.mixedCount ?? 0} mixed</p>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-rose-700">Negative Complaint Share</p>
          <p className="mt-1 text-2xl font-black text-rose-800 tabular-nums">
            {sent?.totalSamples > 0 ? `${sent.negativeSharePct}%` : "UNAVAILABLE"}
          </p>
          <p className="mt-1 text-[11px] text-rose-700">
            {sent?.negativeCount ?? 0} negative {sent?.avgSampleRating != null ? `• Avg ${sent.avgSampleRating}★` : ""}
          </p>
        </div>
        <div className="glass-spotlight-card p-4 text-slate-900">
          <p className="text-[10px] font-bold uppercase tracking-wider text-orange-700">Authenticity Risk</p>
          <p className="mt-1 text-xl font-black text-slate-900">
            {auth?.riskLevel || "UNAVAILABLE"}
            {auth?.analyzedReviewCount > 0 ? ` (${auth.riskScore}/100)` : ""}
          </p>
          <p className="mt-1 text-[11px] text-slate-600 truncate" title={(auth?.flags || []).join(" ")}>
            {(auth?.flags || [])[0] || "No review sample yet"}
          </p>
        </div>
      </div>

      {/* Complaint Categorization Chart + Positive Attributes */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-rose-200/80 bg-white p-6 space-y-4">
          <div>
            <h4 className="text-sm font-extrabold text-slate-900">
              Customer Complaint Categorization (6 Dimensions)
            </h4>
            <p className="text-[11px] text-slate-500">
              Quality, Function, Design, Size, Shipping &amp; Value complaints (% of negative mentions)
            </p>
          </div>
          {pains.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5 text-slate-600">
              {sent?.totalSamples === 0
                ? "No reviews supplied yet — RITRON/ProductIQ never invents complaint statistics."
                : "No complaint keyword clusters detected in supplied review samples."}
            </div>
          ) : (
            <div className="space-y-3">
              {pains.map((pp) => (
                <div key={pp.category} className="rounded-2xl border border-rose-100 bg-rose-50/40 p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">{pp.label}</span>
                    <span className="font-extrabold text-rose-700 tabular-nums">
                      {pp.frequency} ({pp.sharePct}%) • {pp.severity}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-rose-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-rose-500 to-orange-500"
                      style={{ width: `${Math.min(100, pp.sharePct || 0)}%` }}
                    />
                  </div>
                  {pp.exampleSnippets?.length > 0 && (
                    <p className="text-[11px] italic text-slate-600">"{pp.exampleSnippets[0]}"</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-emerald-200/80 bg-white p-6 space-y-4">
          <div>
            <h4 className="text-sm font-extrabold text-slate-900">
              Positive Attributes &amp; Authenticity Audit
            </h4>
            <p className="text-[11px] text-slate-500">
              Verified strengths highlighted by buyers + sample manipulation risk indicators
            </p>
          </div>
          {gains.length > 0 ? (
            <div className="space-y-2.5">
              {gains.map((sp) => (
                <div key={sp.category} className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-950">{sp.label}</span>
                    <span className="font-bold text-emerald-700 tabular-nums">
                      {sp.frequency} ({sp.sharePct}%) • {sp.strength}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-emerald-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                      style={{ width: `${Math.min(100, sp.sharePct || 0)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-slate-600">
              Positive attributes populate once positive review samples are provided.
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
            <p className="font-bold text-slate-900">Authenticity Signals &amp; Boundary</p>
            <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-700">
              {(auth?.flags || []).map((f, i) => <li key={i}>{f}</li>)}
            </ul>
            <p className="text-[10px] text-slate-500 pt-1">{auth?.disclaimer}</p>
          </div>
        </div>
      </div>

      {/* Product Differentiation Engine Panel */}
      {diffPanel && (
        <div className="rounded-3xl border border-orange-200/80 bg-white p-6 space-y-5">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Product Differentiation Engine
            </h3>
            <p className="text-[11px] text-slate-500">
              Synthesizes competitor moats, buyer dislikes, missing features, and price-justifying upgrades
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <PillarBox title="What Competitors Do Better" items={diffPanel.whatCompetitorsDoBetter} tone="slate" />
            <PillarBox title="What Customers Dislike" items={diffPanel.whatCustomersDislike} tone="rose" />
            <PillarBox title="Missing Features & Specs" items={diffPanel.missingFeatures} tone="amber" />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <PillarBox title="Upgrades That Justify Higher Selling Price" items={diffPanel.priceJustifyingUpgrades} tone="emerald" />
            <PillarBox title="Concrete Product Improvement Checklist" items={improvements} tone="orange" />
          </div>

          {diffRecs.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <p className="font-extrabold text-slate-900 uppercase tracking-wider text-[11px]">
                Ranked Differentiation Opportunities (By Impact &amp; Evidence)
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                {diffRecs.map((dr) => (
                  <div key={dr.rank} className="rounded-2xl border border-amber-200 bg-amber-50/40 p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">#{dr.rank} [{dr.angle}]</span>
                      <span className="rounded-full bg-white border border-amber-300 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                        {dr.priority} PRIORITY
                      </span>
                    </div>
                    <p className="font-semibold text-slate-800">{dr.opportunity}</p>
                    {dr.evidence && <p className="text-[11px] text-slate-600">Evidence: {dr.evidence}</p>}
                    <p className="text-[11px] text-orange-900">Action: {dr.action}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function PillarBox({ title, items = [], tone = "slate" }) {
  const styles = {
    slate: "border-slate-200 bg-slate-50/80 text-slate-900",
    rose: "border-rose-200 bg-rose-50/50 text-rose-950",
    amber: "border-amber-200 bg-amber-50/60 text-amber-950",
    emerald: "border-emerald-200 bg-emerald-50/50 text-emerald-950",
    orange: "border-orange-200 bg-orange-50/50 text-orange-950",
  };
  return (
    <div className={`rounded-2xl border p-4 space-y-2 ${styles[tone] || styles.slate}`}>
      <h5 className="font-extrabold text-xs">{title}</h5>
      <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-700">
        {(items && items.length > 0 ? items : ["No signals recorded yet."]).map((it, idx) => (
          <li key={idx}>{it}</li>
        ))}
      </ul>
    </div>
  );
}
