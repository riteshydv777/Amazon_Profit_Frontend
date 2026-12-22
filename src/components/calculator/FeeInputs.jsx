export default function FeeInputs({ values, onChange, isLoading, dark = false }) {
  const fields = [
    { key: "productGst", label: "Product GST (%)", placeholder: "18" },
    { key: "gstOnFees", label: "GST on Fees (%)", placeholder: "18" },
    { key: "commissionPercentage", label: "Referral Fee (%)", placeholder: "14.5" },
    { key: "closingFee", label: "Closing Fee (₹)", placeholder: "10" },
    { key: "shippingFee", label: "Shipping Fee (₹)", placeholder: "65" },
  ];

  return (
    <div className="grid gap-3.5 sm:grid-cols-2">
      {fields.map((field) => (
        <div key={field.key} className="space-y-1.5">
          <label className={`block text-xs font-medium ${dark ? "text-slate-300" : "text-slate-600"}`}>
            {field.label}
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={values[field.key]}
            onChange={(event) => onChange(field.key, event.target.value)}
            placeholder={field.placeholder}
            disabled={isLoading}
            className={`font-mono-num w-full rounded-xl px-3.5 py-2.5 text-sm font-semibold outline-none transition ${
              dark
                ? "border border-white/15 bg-white/[0.08] text-white placeholder:text-slate-500 focus:bg-white/[0.12] focus:border-orange-400 focus:ring-2 focus:ring-orange-400/25"
                : "border border-orange-200/80 bg-orange-50/40 text-slate-900 shadow-sm focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            }`}
          />
        </div>
      ))}
    </div>
  );
}
