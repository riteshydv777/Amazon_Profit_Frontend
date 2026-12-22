import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ProductIqLayout from "../components/ProductIqLayout";
import {
  createManualProduct,
  getDiscoverySources,
  importDiscoveryProducts,
  pasteDiscoveryProducts,
} from "../services/productIqApi";
import {
  PRODUCT_CATEGORIES,
  downloadCsvTemplate,
  extractAmazonUrlInfo,
} from "../utils/productIqHelpers";

export default function ProductDiscoveryPage() {
  const navigate = useNavigate();
  const [sources, setSources] = useState([]);
  const [form, setForm] = useState({
    marketplace: "AMAZON_IN",
    productName: "",
    asin: "",
    amazonUrl: "",
    imageUrl: "",
    category: PRODUCT_CATEGORIES[0],
    brand: "",
    sellingPrice: "",
    weightGrams: "",
    dimensionsLabel: "",
    description: "",
    discoverySource: "MANUAL_ENTRY",
    notes: "",
  });
  const [importFile, setImportFile] = useState(null);
  const [importResult, setImportResult] = useState(null);
  const [pasteText, setPasteText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleUrlOrAsinAutoFill = (rawInput, sourceField) => {
    const info = extractAmazonUrlInfo(rawInput);
    setForm((prev) => ({
      ...prev,
      [sourceField]: rawInput,
      asin: info?.asin && !prev.asin ? info.asin : (sourceField === "asin" && info?.asin ? info.asin : prev.asin),
      amazonUrl: sourceField === "asin" && info?.cleanUrl && !prev.amazonUrl ? info.cleanUrl : (sourceField === "amazonUrl" ? rawInput : prev.amazonUrl),
      marketplace: info?.marketplace || prev.marketplace,
      productName: !prev.productName && info?.suggestedName ? info.suggestedName : prev.productName,
    }));
  };

  useEffect(() => {
    getDiscoverySources().then(setSources).catch(() => {});
  }, []);

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const payload = {
        ...form,
        sellingPrice: form.sellingPrice ? Number(form.sellingPrice) : null,
        weightGrams: form.weightGrams ? Number(form.weightGrams) : null,
      };
      const created = await createManualProduct(payload);
      navigate(`/productiq/products/${created.id}`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to save product");
    } finally {
      setBusy(false);
    }
  };

  const handleImport = async (e) => {
    e.preventDefault();
    if (!importFile) return;
    setError("");
    setBusy(true);
    try {
      const res = await importDiscoveryProducts(importFile, form.marketplace);
      setImportResult(res);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Import failed");
    } finally {
      setBusy(false);
    }
  };

  const handlePasteImport = async (e) => {
    e.preventDefault();
    if (!pasteText.trim()) return;
    setError("");
    setBusy(true);
    try {
      const res = await pasteDiscoveryProducts(pasteText, form.marketplace);
      setImportResult(res);
      setPasteText("");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Paste import failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ProductIqLayout
      title="Product Discovery"
      subtitle="Add potential Amazon India / international products via URL, ASIN, manual entry, or CSV/Excel bulk imports."
    >
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Discovery Sources Grid */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.04)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold tracking-tight text-slate-900">
            Zero-Cost Discovery Sources (Public &amp; User-Accessed)
          </h2>
          <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 ring-1 ring-amber-200 rounded-full px-3 py-0.5">
            Discovery sources do not provide verified sales figures
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sources.map((src) => (
            <div
              key={src.code}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 flex flex-col justify-between gap-3 text-xs hover:bg-white hover:border-orange-200 transition"
            >
              <div>
                <p className="font-bold text-slate-900">{src.name}</p>
                <p className="mt-1 text-slate-600">{src.disclaimer}</p>
              </div>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, discoverySource: src.code }))}
                  className="rounded-lg bg-orange-100 px-2.5 py-1 font-semibold text-orange-800 hover:bg-orange-200"
                >
                  Select Source
                </button>
                {src.url && (
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-slate-700 hover:text-orange-600 underline"
                  >
                    Open Source ↗
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        {/* Manual / URL / ASIN Form */}
        <form
          onSubmit={handleManualSubmit}
          className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.04)] space-y-4 text-xs"
        >
          <h3 className="text-base font-bold text-slate-900">
            Add Product Idea (URL / ASIN / Manual)
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Product Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Stainless Steel Spice Organizer"
                value={form.productName}
                onChange={(e) => setForm({ ...form, productName: e.target.value })}
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Marketplace</label>
              <select
                value={form.marketplace}
                onChange={(e) => setForm({ ...form, marketplace: e.target.value })}
              >
                <option value="AMAZON_IN">Amazon India (₹)</option>
                <option value="AMAZON_US">Amazon USA ($) — Future Ready</option>
                <option value="AMAZON_UK">Amazon UK</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                ASIN (or auto-extracted from URL)
              </label>
              <input
                type="text"
                placeholder="B0XXXXXXXX"
                value={form.asin}
                onChange={(e) => handleUrlOrAsinAutoFill(e.target.value, "asin")}
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Amazon Product URL (auto-fills ASIN &amp; name)
              </label>
              <input
                type="url"
                placeholder="https://www.amazon.in/.../dp/B0..."
                value={form.amazonUrl}
                onChange={(e) => handleUrlOrAsinAutoFill(e.target.value, "amazonUrl")}
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Discovery Source</label>
              <select
                value={form.discoverySource}
                onChange={(e) => setForm({ ...form, discoverySource: e.target.value })}
              >
                <option value="MANUAL_ENTRY">Manual Entry</option>
                <option value="AMAZON_BEST_SELLERS">Amazon Best Sellers</option>
                <option value="AMAZON_MOVERS_SHAKERS">Amazon Movers &amp; Shakers</option>
                <option value="AMAZON_NEW_RELEASES">Amazon New Releases</option>
                <option value="PRODUCT_OPPORTUNITY_EXPLORER">Product Opportunity Explorer</option>
                <option value="SAVED_IDEA">Saved Product Idea</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Target Selling Price</label>
              <input
                type="number"
                step="0.01"
                placeholder="999"
                value={form.sellingPrice}
                onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Weight (grams)</label>
              <input
                type="number"
                placeholder="450"
                value={form.weightGrams}
                onChange={(e) => setForm({ ...form, weightGrams: e.target.value })}
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Dimensions</label>
              <input
                type="text"
                placeholder="22 x 15 x 10 cm"
                value={form.dimensionsLabel}
                onChange={(e) => setForm({ ...form, dimensionsLabel: e.target.value })}
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Brand</label>
              <input
                type="text"
                placeholder="Generic / Brand"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Product Description &amp; Notes</label>
            <textarea
              rows={3}
              placeholder="Differentiation ideas, packaging notes, customer pain points…"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-6 py-3 text-xs font-semibold text-white shadow-sm hover:from-orange-700 hover:to-amber-600"
          >
            {busy ? "Saving…" : "Save Product & Start Research →"}
          </button>
        </form>

        {/* CSV / Excel Bulk Import */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.04)] space-y-4 text-xs h-fit">
          <h3 className="text-base font-bold text-slate-900">
            CSV / Excel Bulk Import
          </h3>
          <p className="text-slate-600">
            Import multiple product ideas from Seller Central exports or your research spreadsheets (`.csv`, `.xlsx`, `.xls`, max 5 MB).
          </p>
          <button
            type="button"
            onClick={() =>
              downloadCsvTemplate(
                "productiq-products-template.csv",
                ["product_name", "asin", "category", "selling_price", "weight_grams", "dimensions", "brand", "amazon_url", "notes"],
                ["Silicone Baking Mat", "B0SAMPLE01", "Home & Kitchen", "599", "280", "30x20x1 cm", "KitchenPro", "https://www.amazon.in/dp/B0SAMPLE01", "Low return risk"]
              )
            }
            className="rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2 font-semibold text-orange-800 hover:bg-orange-100"
          >
            Download CSV Template
          </button>

          <form onSubmit={handleImport} className="space-y-3 pt-2 border-t border-slate-100">
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={(e) => setImportFile(e.target.files?.[0] || null)}
              className="block w-full text-xs text-slate-600"
            />
            <button
              type="submit"
              disabled={!importFile || busy}
              className="w-full rounded-xl bg-slate-900 px-4 py-2.5 font-semibold text-white hover:bg-orange-600"
            >
              {busy ? "Importing…" : "Import Products File"}
            </button>
          </form>

          {importResult && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-900">
              Imported <strong>{importResult.importedRows}</strong> of{" "}
              <strong>{importResult.totalRows}</strong> rows (Skipped: {importResult.skippedRows}).
            </div>
          )}

          {/* Smart Paste from Excel / Sheets / URLs */}
          <form onSubmit={handlePasteImport} className="space-y-2.5 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-slate-800">
                Smart Paste (URLs or Excel / Sheets Rows)
              </span>
              <button
                type="button"
                onClick={() =>
                  setPasteText(
                    "product_name\tasin\tcategory\tselling_price\tweight_grams\n" +
                      "Silicone Baking Mat\tB0SAMPLE01\tHome & Kitchen\t599\t280\n" +
                      "https://www.amazon.in/Stainless-Steel-Spice-Rack/dp/B0SAMPLE02"
                  )
                }
                className="text-[11px] font-semibold text-orange-600 hover:underline"
              >
                Fill Example
              </button>
            </div>
            <textarea
              rows={4}
              placeholder="Paste Amazon URLs (one per line) OR copy-paste rows directly from Excel, Google Sheets, Helium10, Keepa, or Opportunity Explorer..."
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
            />
            <button
              type="submit"
              disabled={!pasteText.trim() || busy}
              className="w-full rounded-xl border border-orange-300 bg-orange-50 px-4 py-2 font-semibold text-orange-800 hover:bg-orange-100"
            >
              {busy ? "Parsing…" : "Import Pasted Data"}
            </button>
          </form>
        </div>
      </div>
    </ProductIqLayout>
  );
}
