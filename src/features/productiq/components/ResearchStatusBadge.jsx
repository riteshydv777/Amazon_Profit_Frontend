const STATUS_CONFIG = {
  IDEA: { cls: "bg-slate-100 text-slate-700 ring-slate-300/80", dot: "bg-slate-400" },
  RESEARCHING: { cls: "bg-amber-50 text-amber-800 ring-amber-300/80", dot: "bg-amber-500" },
  ACID_TEST: { cls: "bg-indigo-50 text-indigo-800 ring-indigo-300/80", dot: "bg-indigo-500" },
  SHORTLISTED: { cls: "bg-cyan-50 text-cyan-800 ring-cyan-300/80", dot: "bg-cyan-500" },
  APPROVED: { cls: "bg-emerald-50 text-emerald-800 ring-emerald-300/80", dot: "bg-emerald-500" },
  REJECTED: { cls: "bg-rose-50 text-rose-800 ring-rose-300/80", dot: "bg-rose-500" },
  ARCHIVED: { cls: "bg-slate-50 text-slate-500 ring-slate-200", dot: "bg-slate-300" },
  PASS: { cls: "bg-emerald-50 text-emerald-800 ring-emerald-300/80", dot: "bg-emerald-500" },
  FAIL: { cls: "bg-rose-50 text-rose-800 ring-rose-300/80", dot: "bg-rose-500" },
  PENDING: { cls: "bg-amber-50 text-amber-800 ring-amber-300/80", dot: "bg-amber-500" },
  ESTIMATED: { cls: "bg-sky-50 text-sky-800 ring-sky-300/80", dot: "bg-sky-500" },
  UNAVAILABLE: { cls: "bg-slate-100 text-slate-700 ring-slate-300/80", dot: "bg-slate-400" },
  GO: { cls: "bg-emerald-100 text-emerald-900 ring-emerald-400/80 font-bold", dot: "bg-emerald-600" },
  REVIEW: { cls: "bg-amber-100 text-amber-900 ring-amber-400/80 font-bold", dot: "bg-amber-600" },
  NO_GO: { cls: "bg-rose-100 text-rose-900 ring-rose-400/80 font-bold", dot: "bg-rose-600" },
};

export default function ResearchStatusBadge({ status, label }) {
  const key = (status || "PENDING").toUpperCase();
  const cfg = STATUS_CONFIG[key] || { cls: "bg-slate-100 text-slate-700 ring-slate-200", dot: "bg-slate-400" };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ring-1 ring-inset ${cfg.cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {label || key.replaceAll("_", " ")}
    </span>
  );
}
