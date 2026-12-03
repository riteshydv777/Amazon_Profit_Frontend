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
  const card = (
    <div
      onClick={comingSoon && onComingSoonClick ? onComingSoonClick : undefined}
      className={`saas-inner-card ${
        featured && !comingSoon ? "saas-inner-card-featured" : ""
      } h-full p-7 flex flex-col justify-between ${
        comingSoon ? "cursor-pointer opacity-95 hover:opacity-100" : ""
      }`}
    >
      <div className="relative z-10">
        <div className="flex items-start justify-between gap-3">
          <div
            className={`icon-badge inline-flex h-12 w-12 items-center justify-center rounded-2xl p-3 shadow-md ${
              comingSoon
                ? "bg-gradient-to-br from-slate-900 to-slate-800 text-orange-400 shadow-slate-900/15"
                : "bg-gradient-to-br from-orange-500 via-orange-600 to-amber-500 text-white shadow-orange-500/20"
            }`}
          >
            {icon || <ChartBarIcon className="w-6 h-6" />}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {comingSoon ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/90 bg-amber-50/95 px-3 py-1 text-xs font-semibold text-amber-800 shadow-xs">
                <ClockIcon className="w-3.5 h-3.5 text-amber-600" />
                Coming Soon
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/90 bg-emerald-50/95 px-3 py-1 text-xs font-semibold text-emerald-800 shadow-xs">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Active Tool
              </span>
            )}
            {badge && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200/80 bg-white/90 px-2.5 py-1 text-[11px] font-medium text-slate-600 shadow-xs">
                {badge}
              </span>
            )}
          </div>
        </div>

        <h3 className="mt-5 text-lg font-semibold tracking-tight text-slate-900">
          {title}
        </h3>
        <p className="mt-2 text-sm font-normal leading-relaxed text-slate-600">
          {description}
        </p>
      </div>

      {comingSoon ? (
        <div className="relative z-10 inner-action-box mt-6 rounded-2xl border border-slate-200/90 bg-slate-100/80 px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-600 group-hover:border-orange-300">
          <span className="inline-flex items-center gap-1.5">
            <ClockIcon className="w-3.5 h-3.5 text-amber-600" />
            <span>Coming Soon • View Roadmap</span>
          </span>
          <span className="card-arrow text-sm text-slate-500">→</span>
        </div>
      ) : (
        href && (
          <div className="relative z-10 inner-action-box-active mt-6 rounded-2xl border border-orange-400/80 bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-white shadow-sm shadow-orange-500/20">
            <span>{ctaLabel}</span>
            <span className="card-arrow text-sm">→</span>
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
