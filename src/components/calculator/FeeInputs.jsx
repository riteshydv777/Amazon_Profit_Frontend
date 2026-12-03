export default function FeeInputs({ values, onChange, isLoading }) {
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
          <label className="block text-xs font-medium text-slate-600">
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
            className="font-mono-num w-full rounded-xl border border-orange-200/80 bg-orange-50/40 px-3.5 py-2.5 text-sm font-medium text-slate-900 shadow-sm outline-none transition focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
          />
        </div>
      ))}
    </div>
  );
}
