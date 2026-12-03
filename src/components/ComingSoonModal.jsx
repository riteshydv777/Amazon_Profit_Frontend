import { useNavigate } from "react-router-dom";
import {
  ClockIcon,
  CheckCircleIcon,
  ArrowRightIcon,
  CloseIcon,
  ChartBarIcon,
  CalculatorIcon,
} from "./Icons";

export default function ComingSoonModal({ module, onClose }) {
  const navigate = useNavigate();

  if (!module) return null;

  const highlights = module.highlights || [
    "Automated real-time Amazon Seller Central data synchronization",
    "Granular SKU-level breakdown with exportable audit sheets",
    "Instant anomaly alerts for margin erosion and fee spikes",
  ];

  return (
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-orange-200/90 bg-gradient-to-br from-white via-[#FFFDF9] to-[#FFEDD5]/90 p-6 sm:p-8 shadow-2xl shadow-slate-950/20"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top ambient glow */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-orange-400/20 blur-2xl" />

        {/* Header Row */}
        <div className="relative z-10 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-orange-400 shadow-md">
              {module.icon || <ChartBarIcon className="w-6 h-6" />}
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/90 bg-amber-50 px-3 py-0.5 text-[11px] font-semibold text-amber-800">
                <ClockIcon className="w-3.5 h-3.5 text-amber-600" />
                Coming Soon
              </span>
              <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900">
                {module.title || module.name}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-orange-200/80 bg-white/80 p-2 text-slate-500 hover:bg-orange-50 hover:text-slate-800 transition"
            aria-label="Close modal"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Description */}
        <p className="relative z-10 mt-4 text-sm leading-relaxed text-slate-600">
          {module.description || module.desc}
        </p>

        {/* Upcoming Capabilities Box */}
        <div className="relative z-10 mt-5 rounded-2xl border border-orange-200/70 bg-white/85 p-4 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            What&apos;s Included When This Module Launches
          </p>
          {highlights.map((item, idx) => (
            <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
              <CheckCircleIcon className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
              <span>{item}</span>
            </div>
          ))}
        </div>

        {/* Active Tools Switcher */}
        <div className="relative z-10 mt-6 pt-5 border-t border-orange-200/60">
          <p className="text-xs font-medium text-slate-500 mb-3">
            Meanwhile, use our <span className="font-semibold text-slate-800">2 Live Active Tools</span> right now:
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate("/dashboard?tool=profit-analysis", {
                  state: { openProfitAnalysis: true },
                });
              }}
              className="btn-shimmer inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-orange-500/20 hover:from-orange-600 hover:to-amber-600"
            >
              <ChartBarIcon className="w-4 h-4" />
              <span>Profit Analysis</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                navigate("/profit-calculator");
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-orange-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:border-orange-500 hover:text-orange-600 transition"
            >
              <CalculatorIcon className="w-4 h-4 text-orange-600" />
              <span>Profit Calculator</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
