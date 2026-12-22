import { useEffect, useState } from "react";
import ProductIqLayout from "../components/ProductIqLayout";
import ProductComparisonTable from "../components/ProductComparisonTable";
import {
  compareProducts,
  downloadReportFile,
  generateComparisonReport,
  listProducts,
} from "../services/productIqApi";

export default function ProductComparisonPage() {
  const [products, setProducts] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [comparison, setComparison] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    listProducts({ size: 50 }).then((res) => {
      const list = res?.content || [];
      setProducts(list);
      if (list.length >= 2) {
        const initIds = list.slice(0, 3).map((p) => p.id);
        setSelectedIds(initIds);
        compareProducts(initIds).then((c) => setComparison(c?.items || []));
      }
    });
  }, []);

  const toggle = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev.slice(-5), id]
    );
  };

  const runCompare = async () => {
    if (!selectedIds.length) return;
    setBusy(true);
    try {
      const res = await compareProducts(selectedIds);
      setComparison(res?.items || []);
    } finally {
      setBusy(false);
    }
  };

  const exportComparison = async (format) => {
    if (!selectedIds.length) return;
    setBusy(true);
    try {
      const rep = await generateComparisonReport(selectedIds, format);
      await downloadReportFile(rep.id, format);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ProductIqLayout
      title="Product Comparison"
      subtitle="Side-by-side comparison of demand, competition, costs, margins, Acid Test, and Opportunity Score."
      actions={
        selectedIds.length > 0 && (
          <div className="flex gap-2">
            {["PDF", "EXCEL", "CSV"].map((fmt) => (
              <button
                key={fmt}
                type="button"
                disabled={busy}
                onClick={() => exportComparison(fmt)}
                className="rounded-xl border border-orange-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:border-orange-400"
              >
                Export {fmt}
              </button>
            ))}
          </div>
        )
      }
    >
      <div className="rounded-2xl border border-orange-200/80 bg-white p-5 space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-slate-800">
            Select up to 6 products to compare ({selectedIds.length} selected)
          </span>
          <button
            type="button"
            disabled={busy || !selectedIds.length}
            onClick={runCompare}
            className="rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-4 py-2 font-semibold text-white"
          >
            {busy ? "Comparing…" : "Compare Selected"}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {products.map((p) => {
            const active = selectedIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggle(p.id)}
                className={`rounded-xl border px-3 py-1.5 font-medium transition ${
                  active
                    ? "border-orange-500 bg-orange-50 text-orange-900"
                    : "border-slate-200 bg-white text-slate-600"
                }`}
              >
                {active ? "✓ " : ""}{p.productName}
              </button>
            );
          })}
        </div>
      </div>

      <ProductComparisonTable items={comparison} />
    </ProductIqLayout>
  );
}
