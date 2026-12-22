import { useCallback, useEffect, useState } from "react";
import ProductIqLayout from "../components/ProductIqLayout";
import KeywordTable from "../components/KeywordTable";
import { getKeywordVault, importKeywords, toggleKeywordVault } from "../services/productIqApi";
import { downloadCsvTemplate } from "../utils/productIqHelpers";

export default function KeywordVaultPage() {
  const [keywords, setKeywords] = useState([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [vaultOnly, setVaultOnly] = useState(true);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const params = { vaultOnly };
    if (search) params.search = search;
    if (type) params.type = type;
    const data = await getKeywordVault(params);
    setKeywords(data || []);
  }, [search, type, vaultOnly]);

  useEffect(() => {
    let active = true;
    const params = { vaultOnly };
    if (search) params.search = search;
    if (type) params.type = type;
    getKeywordVault(params).then((data) => {
      if (active) setKeywords(data || []);
    });
    return () => {
      active = false;
    };
  }, [search, type, vaultOnly]);

  return (
    <ProductIqLayout
      title="Keyword Vault"
      subtitle="Centralized keyword research bank across products with source transparency and Google vs. Amazon differentiation."
    >
      {msg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
          {msg}
        </div>
      )}

      <div className="rounded-2xl border border-orange-200/80 bg-white p-4 grid gap-3 sm:grid-cols-4 items-center text-xs">
        <input
          type="text"
          placeholder="Search keywords…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="!py-2 !text-xs"
        />
        <select value={type} onChange={(e) => setType(e.target.value)} className="!py-2 !text-xs">
          <option value="">All Categories</option>
          <option value="PRIMARY">Primary</option>
          <option value="SECONDARY">Secondary</option>
          <option value="LONG_TAIL">Long-tail</option>
          <option value="COMPETITOR">Competitor</option>
          <option value="SEASONAL">Seasonal</option>
        </select>
        <label className="flex items-center gap-2 text-slate-700">
          <input type="checkbox" checked={vaultOnly} onChange={(e) => setVaultOnly(e.target.checked)} />
          Vault Only
        </label>
        <div className="flex gap-2 justify-end">
          <button
            type="button"
            onClick={() =>
              downloadCsvTemplate(
                "keyword-vault-template.csv",
                ["keyword", "keyword_type", "search_volume", "marketplace_specific", "competition", "cpc", "data_source"],
                ["insulated lunch box", "PRIMARY", "3200", "true", "MEDIUM", "12.0", "Amazon Opportunity Explorer"]
              )
            }
            className="rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1.5 font-semibold text-orange-800"
          >
            CSV Template
          </button>
          <label className="cursor-pointer rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white hover:bg-orange-600">
            Import CSV
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const res = await importKeywords(null, file);
                setMsg(`Imported ${res.importedRows} keywords into Keyword Vault.`);
                load();
              }}
            />
          </label>
        </div>
      </div>

      <KeywordTable
        keywords={keywords}
        onToggleVault={async (id, val) => {
          await toggleKeywordVault(id, val);
          load();
        }}
      />
    </ProductIqLayout>
  );
}
