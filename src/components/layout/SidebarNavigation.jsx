import { Link, useLocation } from "react-router-dom";
import { DESIGN_TOKENS, buildSidebarSections } from "./SharedDesignTokens";

export default function SidebarNavigation({
  isCompact = false,
  onNavigate,
  onTooltipEnter,
  onTooltipLeave,
}) {
  const location = useLocation();
  const sections = buildSidebarSections(location);

  return (
    <nav
      className="flex-1 overflow-y-auto overflow-x-hidden space-y-3.5 pr-0.5 ritron-scrollbar"
      aria-label="Ecom Analytics Unified Sidebar"
    >
      {sections.map((section) => (
        <div key={section.heading} className="space-y-1">
          {!isCompact ? (
            <p className="px-2.5 text-[10px] font-bold uppercase tracking-widest text-orange-700/75">
              {section.heading}
            </p>
          ) : (
            <div className="mx-auto my-1 h-px w-6 bg-orange-200/70" aria-hidden="true" />
          )}

          {section.items.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                state={item.state}
                onClick={() => onNavigate?.()}
                onMouseEnter={(e) => onTooltipEnter?.(e, item.label)}
                onMouseLeave={() => onTooltipLeave?.()}
                aria-label={item.label}
                className={`group flex items-center rounded-2xl transition-all duration-200 ${
                  isCompact
                    ? "justify-center px-0 py-2.5 mx-auto w-11 h-11"
                    : "justify-between px-3 py-2.5 text-xs"
                } ${
                  item.active
                    ? DESIGN_TOKENS.activeNavGradient
                    : DESIGN_TOKENS.inactiveNavItem
                }`}
              >
                <span
                  className={`flex items-center min-w-0 ${
                    isCompact ? "justify-center" : "gap-2.5"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      item.active
                        ? "text-white"
                        : "text-orange-500/80 group-hover:text-orange-600"
                    }`}
                  />
                  {!isCompact && <span className="truncate">{item.label}</span>}
                </span>

                {!isCompact && (
                  <span className="flex items-center gap-1.5 shrink-0">
                    {item.badge && (
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                          item.active
                            ? "bg-white/25 text-white"
                            : "bg-orange-100/90 text-orange-700 ring-1 ring-orange-200/70"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {item.active && (
                      <span className="inline-flex h-2 w-2 rounded-full bg-white animate-pulse" />
                    )}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
