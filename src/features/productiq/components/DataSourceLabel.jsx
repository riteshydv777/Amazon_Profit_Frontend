import { formatDate } from "../utils/productIqHelpers";

export default function DataSourceLabel({ source, date, estimated = false, warning }) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1.5 text-[11px]">
      <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-700">
        Source: {source || "Unspecified"}
      </span>
      {date && (
        <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-slate-500">
          {formatDate(date)}
        </span>
      )}
      {estimated && (
        <span className="rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 font-semibold text-sky-700">
          ESTIMATED
        </span>
      )}
      {warning && (
        <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 font-medium text-amber-800">
          {warning}
        </span>
      )}
    </div>
  );
}
