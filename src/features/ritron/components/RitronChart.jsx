const SERIES_COLORS = [
  { fill: "#f97316", bg: "bg-orange-500", text: "text-orange-600" },
  { fill: "#0f172a", bg: "bg-slate-900", text: "text-slate-900" },
  { fill: "#10b981", bg: "bg-emerald-500", text: "text-emerald-600" },
  { fill: "#f59e0b", bg: "bg-amber-500", text: "text-amber-600" },
];

function formatVal(val, unit) {
  const n = Number(val) || 0;
  if (unit === "INR") {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(n);
  }
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(n);
}

export default function RitronChart({ block }) {
  const { title, subtitle, data } = block || {};
  const chartType = data?.chartType || "BAR";
  const unit = data?.unit || "Value";
  const categories = Array.isArray(data?.categories) ? data.categories : [];
  const series = Array.isArray(data?.series) ? data.series : [];

  let maxAbs = 1;
  series.forEach((s) => {
    (s.values || []).forEach((v) => {
      if (v !== null && v !== undefined) {
        maxAbs = Math.max(maxAbs, Math.abs(Number(v) || 0));
      }
    });
  });

  if (categories.length === 0 || series.length === 0) return null;

  return (
    <div className="glass-panel p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {series.map((s, idx) => (
            <span key={s.name || idx} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
              <span className={`h-2.5 w-2.5 rounded-full ${SERIES_COLORS[idx % SERIES_COLORS.length].bg}`} />
              {s.name}
            </span>
          ))}
        </div>
      </div>

      {chartType === "LINE_FORECAST" ? (
        <LineForecastSvg categories={categories} series={series} maxAbs={maxAbs} unit={unit} />
      ) : chartType === "GROUPED_BAR" ? (
        <div className="space-y-3.5">
          {categories.map((cat, cIdx) => (
            <div key={cat + cIdx} className="rounded-2xl border border-orange-100 bg-orange-50/35 p-3 space-y-2">
              <p className="text-xs font-bold text-slate-800 truncate">{cat}</p>
              <div className="space-y-1.5">
                {series.map((s, sIdx) => {
                  const val = Number(s.values?.[cIdx] || 0);
                  const pct = Math.min(100, Math.max(2, (Math.abs(val) / maxAbs) * 100));
                  const isNeg = val < 0;
                  const color = isNeg ? "bg-rose-500" : SERIES_COLORS[sIdx % SERIES_COLORS.length].bg;
                  return (
                    <div key={s.name + sIdx} className="grid grid-cols-[115px_1fr_92px] items-center gap-2 text-[11px]">
                      <span className="truncate font-medium text-slate-600">{s.name}</span>
                      <div className="h-2.5 rounded-full bg-orange-100/80 overflow-hidden">
                        <div className={`h-full rounded-full ${color} report-bar`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className={`text-right font-mono-num font-semibold ${isNeg ? "text-rose-600" : "text-slate-800"}`}>
                        {formatVal(val, unit)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          {categories.map((cat, idx) => {
            const val = Number(series[0]?.values?.[idx] || 0);
            const pct = Math.min(100, Math.max(3, (Math.abs(val) / maxAbs) * 100));
            const isNeg = val < 0;
            return (
              <div key={cat + idx} className="grid grid-cols-[minmax(90px,150px)_1fr_96px] items-center gap-3 text-xs">
                <span className="truncate font-semibold text-slate-700" title={cat}>
                  {cat}
                </span>
                <div className="h-3 rounded-full bg-orange-100/75 overflow-hidden">
                  <div
                    className={`h-full rounded-full report-bar ${
                      isNeg ? "bg-rose-500" : "bg-gradient-to-r from-orange-500 to-amber-500"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className={`text-right font-mono-num font-bold ${isNeg ? "text-rose-600" : "text-slate-900"}`}>
                  {formatVal(val, unit)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function LineForecastSvg({ categories, series, maxAbs, unit }) {
  const width = 640;
  const height = 210;
  const padX = 28;
  const padY = 22;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;
  const stepX = categories.length > 1 ? plotW / (categories.length - 1) : plotW;

  const toCoords = (values) =>
    (values || [])
      .map((v, i) => {
        if (v === null || v === undefined) return null;
        const x = padX + i * stepX;
        const y = padY + plotH - (Math.max(0, Number(v)) / maxAbs) * plotH;
        return { x, y, v: Number(v), label: categories[i] };
      })
      .filter(Boolean);

  const actualPts = toCoords(series[0]?.values);
  const trendPts = toCoords(series[1]?.values);

  const pathD = (pts) =>
    pts.map((p, idx) => `${idx === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  return (
    <div className="space-y-2">
      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[460px] h-52 overflow-visible">
          {[0.25, 0.5, 0.75, 1].map((frac) => {
            const y = padY + plotH * (1 - frac);
            return (
              <line
                key={frac}
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="rgba(251,146,60,0.22)"
                strokeDasharray="4 4"
              />
            );
          })}

          {trendPts.length > 1 && (
            <path
              d={pathD(trendPts)}
              fill="none"
              stroke="#0f172a"
              strokeWidth="2.2"
              strokeDasharray="6 5"
            />
          )}

          {actualPts.length > 1 && (
            <path
              d={pathD(actualPts)}
              fill="none"
              stroke="#f97316"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {actualPts.map((p, idx) => (
            <g key={"a" + idx}>
              <circle cx={p.x} cy={p.y} r="4.2" fill="#f97316" stroke="#ffffff" strokeWidth="1.5">
                <title>{`${p.label}: ${formatVal(p.v, unit)}`}</title>
              </circle>
            </g>
          ))}

          {trendPts
            .filter((p) => p.label?.includes("(Est)"))
            .map((p, idx) => (
              <g key={"t" + idx}>
                <circle cx={p.x} cy={p.y} r="4.5" fill="#0f172a" stroke="#fbbf24" strokeWidth="2">
                  <title>{`${p.label}: ${formatVal(p.v, unit)}`}</title>
                </circle>
              </g>
            ))}
        </svg>
      </div>
      <div className="flex flex-wrap justify-between gap-2 text-[10px] text-slate-500 px-1">
        <span>Start: {categories[0]}</span>
        <span>Peak Ref: {formatVal(maxAbs, unit)}</span>
        <span>End: {categories[categories.length - 1]}</span>
      </div>
    </div>
  );
}
