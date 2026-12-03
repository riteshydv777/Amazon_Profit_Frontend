export default function SummaryCard({ title, value, accent }) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
      <div className={`mb-3 h-2 w-16 rounded-full bg-gradient-to-r ${accent}`} />
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="mt-2 text-lg font-semibold text-slate-900">{value}</p>
    </div>
  );
}
