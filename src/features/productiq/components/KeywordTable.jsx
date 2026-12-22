import DataSourceLabel from "./DataSourceLabel";

export default function KeywordTable({
  keywords = [],
  onToggleVault,
  onUnlink,
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-orange-200/80 bg-white">
      <table className="w-full text-left text-xs">
        <thead className="bg-orange-50/70 text-slate-600">
          <tr>
            <th className="px-4 py-3">Keyword</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Search Volume</th>
            <th className="px-4 py-3">Comp / CPC / CPR</th>
            <th className="px-4 py-3">Source &amp; Date</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {keywords.map((k) => (
            <tr key={k.id} className="hover:bg-orange-50/30">
              <td className="px-4 py-3">
                <div className="font-semibold text-slate-900">{k.keywordText}</div>
                <div className="text-[11px] text-slate-500">
                  {k.marketplace} {k.trend ? `• Trend: ${k.trend}` : ""}
                </div>
              </td>
              <td className="px-4 py-3">
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                  {k.keywordType}
                </span>
              </td>
              <td className="px-4 py-3">
                {k.searchVolume != null ? (
                  <div>
                    <span className="font-bold text-slate-900">{k.searchVolume}</span>
                    {!k.marketplaceSpecificVolume && (
                      <div className="text-[10px] font-semibold text-amber-700">
                        Not Amazon Volume
                      </div>
                    )}
                  </div>
                ) : (
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
                    UNAVAILABLE
                  </span>
                )}
              </td>
              <td className="px-4 py-3 text-slate-600">
                {k.competition || "UNKNOWN"} •{" "}
                {k.cpc != null ? `CPC ₹${k.cpc}` : "CPC —"} •{" "}
                {k.cpr != null ? `CPR ${k.cpr}` : "CPR —"}
              </td>
              <td className="px-4 py-3">
                <DataSourceLabel
                  source={k.dataSource}
                  date={k.collectionDate}
                  warning={k.sourceWarning}
                />
              </td>
              <td className="px-4 py-3 text-right">
                <div className="inline-flex gap-1.5">
                  {onToggleVault && (
                    <button
                      type="button"
                      onClick={() => onToggleVault(k.id, !k.inVault)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                        k.inVault
                          ? "bg-emerald-100 text-emerald-800"
                          : "border border-slate-200 text-slate-700"
                      }`}
                    >
                      {k.inVault ? "In Vault" : "Save to Vault"}
                    </button>
                  )}
                  {onUnlink && (
                    <button
                      type="button"
                      onClick={() => onUnlink(k.id)}
                      className="rounded-lg border border-rose-200 px-2 py-1 text-[11px] text-rose-700"
                    >
                      Unlink
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
          {keywords.length === 0 && (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                No keywords found yet. Add keywords manually or import a CSV/Excel sheet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
