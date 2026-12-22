import { useEffect, useState } from "react";
import ProductIqLayout from "../components/ProductIqLayout";
import { getProductIqSettings, updateProductIqSettings } from "../services/productIqApi";

export default function ProductIqSettingsPage() {
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getProductIqSettings().then(setForm);
  }, []);

  if (!form) {
    return (
      <ProductIqLayout title="ProductIQ Settings">
        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
          Loading settings…
        </div>
      </ProductIqLayout>
    );
  }

  const weightSum =
    Number(form.weightMarketDemand || 0) +
    Number(form.weightCompetition || 0) +
    Number(form.weightProfitability || 0) +
    Number(form.weightKeyword || 0) +
    Number(form.weightSupplier || 0) +
    Number(form.weightRisk || 0);

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg(null);
    if (weightSum !== 100) {
      setMsg({ type: "error", text: `Opportunity score weights must sum to 100 (currently ${weightSum}).` });
      return;
    }
    setBusy(true);
    try {
      const updated = await updateProductIqSettings(form);
      setForm(updated);
      setMsg({ type: "success", text: "ProductIQ thresholds and scoring weights saved." });
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Save failed" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <ProductIqLayout
      title="ProductIQ Settings"
      subtitle="Configure default marketplace, 8-Point Acid Test thresholds, and Opportunity Score weights."
    >
      {msg && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-medium ${
            msg.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {msg.text}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        <div className="rounded-3xl border border-orange-200/80 bg-white p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-900">Marketplace &amp; Acid Test Thresholds</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Default Marketplace">
              <select
                value={form.defaultMarketplace}
                onChange={(e) => setForm({ ...form, defaultMarketplace: e.target.value })}
              >
                <option value="AMAZON_IN">Amazon India (INR ₹)</option>
                <option value="AMAZON_US">Amazon USA (USD $)</option>
              </select>
            </Field>
            <Field label="Target Profit Margin (%)">
              <input type="number" step="0.5" value={form.acidMinProfitMarginPct} onChange={(e) => setForm({ ...form, acidMinProfitMarginPct: Number(e.target.value) })} />
            </Field>
            <Field label="Min Competitor Monthly Sales">
              <input type="number" value={form.acidMinMonthlySales} onChange={(e) => setForm({ ...form, acidMinMonthlySales: Number(e.target.value) })} />
            </Field>
            <Field label="Low-Review Threshold (<)">
              <input type="number" value={form.acidMaxReviewThreshold} onChange={(e) => setForm({ ...form, acidMaxReviewThreshold: Number(e.target.value) })} />
            </Field>
            <Field label="Min Competitor Revenue (₹)">
              <input type="number" value={form.acidMinRevenueInr} onChange={(e) => setForm({ ...form, acidMinRevenueInr: Number(e.target.value) })} />
            </Field>
            <Field label="Established Leader Reviews (>)">
              <input type="number" value={form.acidEstablishedReviewThreshold} onChange={(e) => setForm({ ...form, acidEstablishedReviewThreshold: Number(e.target.value) })} />
            </Field>
            <Field label="Min Keyword Volume (> / mo)">
              <input type="number" value={form.acidMinKeywordVolume} onChange={(e) => setForm({ ...form, acidMinKeywordVolume: Number(e.target.value) })} />
            </Field>
            <Field label="Min Qualifying Keywords">
              <input type="number" value={form.acidMinKeywordCount} onChange={(e) => setForm({ ...form, acidMinKeywordCount: Number(e.target.value) })} />
            </Field>
          </div>
        </div>

        <div className="rounded-3xl border border-orange-200/80 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Opportunity Score Weights</h3>
            <span className={`font-bold ${weightSum === 100 ? "text-emerald-700" : "text-rose-700"}`}>
              Total: {weightSum} / 100
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Market Demand Weight">
              <input type="number" value={form.weightMarketDemand} onChange={(e) => setForm({ ...form, weightMarketDemand: Number(e.target.value) })} />
            </Field>
            <Field label="Competition Weight">
              <input type="number" value={form.weightCompetition} onChange={(e) => setForm({ ...form, weightCompetition: Number(e.target.value) })} />
            </Field>
            <Field label="Profitability Weight">
              <input type="number" value={form.weightProfitability} onChange={(e) => setForm({ ...form, weightProfitability: Number(e.target.value) })} />
            </Field>
            <Field label="Keyword Opportunity Weight">
              <input type="number" value={form.weightKeyword} onChange={(e) => setForm({ ...form, weightKeyword: Number(e.target.value) })} />
            </Field>
            <Field label="Supplier Opportunity Weight">
              <input type="number" value={form.weightSupplier} onChange={(e) => setForm({ ...form, weightSupplier: Number(e.target.value) })} />
            </Field>
            <Field label="Risk Analysis Weight">
              <input type="number" value={form.weightRisk} onChange={(e) => setForm({ ...form, weightRisk: Number(e.target.value) })} />
            </Field>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-6 py-3 font-semibold text-white"
          >
            {busy ? "Saving…" : "Save ProductIQ Settings"}
          </button>
        </div>
      </form>
    </ProductIqLayout>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block font-medium text-slate-700 mb-1">{label}</label>
      {children}
    </div>
  );
}
