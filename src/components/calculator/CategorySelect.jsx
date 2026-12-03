export default function CategorySelect({ value, onChange, categories, isLoading }) {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-slate-700">
        Product Category
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={isLoading}
          className="w-full rounded-2xl border border-orange-200/90 bg-white px-4 py-3 text-sm font-medium text-slate-900 shadow-sm outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15"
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
