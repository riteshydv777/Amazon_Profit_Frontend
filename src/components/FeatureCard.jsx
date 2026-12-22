import { Link } from "react-router-dom";
import { ChartBarIcon, ClockIcon } from "./Icons";

export default function FeatureCard({
  icon,
  title,
  description,
  href,
  badge,
  ctaLabel = "Explore Module",
  featured = false,
  comingSoon = false,
  onComingSoonClick,
}) {
  const isActive = featured && !comingSoon;
  const card = (
    <div
      onClick={comingSoon && onComingSoonClick ? onComingSoonClick : undefined}
      className={`group relative overflow-hidden rounded-3xl p-7 flex flex-col justify-between h-full transition-all duration-300 ${
        isActive
          ? "border border-orange-200/90 bg-white shadow-[0_12px_36px_rgba(15,23,42,0.06)] hover:-translate-y-1 hover:border-orange-300 hover:shadow-[0_20px_44px_rgba(234,88,12,0.12)]"
          : "border border-slate-200/90 bg-white/95 shadow-[0_6px_24px_rgba(15,23,42,0.03)] hover:-translate-y-0.5 hover:border-orange-200 cursor-pointer"
      }`}
    >
      {isActive && (
        <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-orange-500 to-amber-400" />
      )}

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-3">
          <div
            className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl p-3 shadow-md transition-transform duration-300 group-hover:scale-105 ${
              comingSoon
                ? "bg-gradient-to-br from-slate-950 to-slate-800 text-orange-400 shadow-slate-900/15"
                : "bg-gradient-to-br from-orange-500 via-orange-600 to-amber-500 text-white shadow-orange-500/25"
            }`}
          >
            {icon || <ChartBarIcon className="w-6 h-6" />}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {comingSoon ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-300/80">
                <ClockIcon className="w-3.5 h-3.5 text-amber-600" />
                Coming Soon
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-300/80">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Active Tool
              </span>
            )}
            {badge && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                {badge}
              </span>
            )}
          </div>
        </div>

        <h3 className="mt-5 text-lg font-extrabold tracking-tight text-slate-900 group-hover:text-orange-600 transition-colors">
          {title}
        </h3>
        <p className="mt-2 text-sm font-normal leading-relaxed text-slate-600">
          {description}
        </p>
      </div>

      {comingSoon ? (
        <div className="relative z-10 mt-6 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-600 group-hover:border-orange-200 group-hover:bg-orange-50/50 transition">
          <span className="inline-flex items-center gap-1.5">
            <ClockIcon className="w-3.5 h-3.5 text-amber-600" />
            <span>Coming Soon • View Roadmap</span>
          </span>
          <span className="text-sm text-slate-400 group-hover:translate-x-0.5 transition-transform">→</span>
        </div>
      ) : (
        href && (
          <div className="relative z-10 mt-6 rounded-2xl bg-slate-950 px-4 py-3 flex items-center justify-between text-xs font-bold text-white shadow-sm group-hover:bg-gradient-to-r group-hover:from-orange-500 group-hover:to-amber-500 transition-all">
            <span>{ctaLabel}</span>
            <span className="text-sm group-hover:translate-x-0.5 transition-transform">→</span>
          </div>
        )
      )}
    </div>
  );

  if (comingSoon) {
    return <div className="block h-full">{card}</div>;
  }

  return href ? (
    <Link to={href} className="block h-full">
      {card}
    </Link>
  ) : (
    card
  );
}
