export default function CategorySelect({ value, onChange, categories, isLoading }) {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-700">
        Product Category
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={isLoading}
          className="w-full rounded-2xl border border-slate-200/90 bg-slate-50/60 px-4 py-3 text-sm font-semibold text-slate-900 shadow-2xs outline-none transition focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15"
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
