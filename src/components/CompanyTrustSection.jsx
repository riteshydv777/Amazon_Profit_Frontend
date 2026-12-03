import SectionHeading from "./SectionHeading";
import {
  BuildingOfficeIcon,
  SparklesIcon,
  CheckCircleIcon,
  ExternalLinkIcon,
} from "./Icons";

const companies = [
  {
    name: "OMNIQOR Private Limited",
    roleBadge: "Registered Company",
    tagline: "Engineer What's Next • Hardware Engineering, Software + AI & Cybersecurity",
    description:
      "OMNIQOR Private Limited is a registered technology company delivering complete, unified solutions across Hardware Engineering, Software + AI, and Cybersecurity. OMNIQOR provides the corporate registration, security governance, and institutional backing behind Ecom Analytics.",
    highlights: [
      "Officially registered corporate entity backing platform operations",
      "Unified Software + AI and Cybersecurity engineering standards",
      "Built for long-term reliability, data integrity, and seller trust",
    ],
    url: "https://www.omniqorpltd.com/",
    ctaLabel: "Visit omniqorpltd.com",
    featured: true,
    icon: <BuildingOfficeIcon className="w-6 h-6" />,
  },
  {
    name: "Ritman Digital",
    roleBadge: "Product & Engineering Studio",
    tagline: "Building intelligent digital products for modern enterprises",
    description:
      "Ritman Digital is an enterprise technology company engineering high-performance web platforms, scalable cloud systems, data analytics, and autonomous AI workflows. Ecom Analytics is engineered and maintained by Ritman Digital as a flagship SaaS platform for Amazon sellers.",
    highlights: [
      "Core engineering & product studio behind Ecom Analytics",
      "Specialized in Enterprise Web, Data Analytics & Autonomous AI",
      "Continuous reconciliation accuracy & SaaS feature updates",
    ],
    url: "https://www.ritman.tech/",
    ctaLabel: "Visit ritman.tech",
    featured: false,
    icon: <SparklesIcon className="w-6 h-6" />,
  },
];

export default function CompanyTrustSection({
  id = "company-backing",
  className = "mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8",
}) {
  return (
    <section id={id} className={className}>
      <SectionHeading
        eyebrow="Corporate & Engineering Backing"
        title="Engineered by Ritman Digital. Backed by OMNIQOR Private Limited."
        description="Ecom Analytics is built and operated by dedicated technology companies — giving sellers verified corporate accountability, enterprise engineering, and long-term reliability."
      />

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        {companies.map((company) => (
          <div
            key={company.name}
            className={`saas-inner-card ${
              company.featured ? "saas-inner-card-featured" : ""
            } p-7 sm:p-8 flex flex-col justify-between`}
          >
            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="icon-badge flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/20">
                  {company.icon}
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-300/80 bg-white/95 px-3.5 py-1 text-xs font-semibold text-orange-800 shadow-xs">
                  <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-600" />
                  {company.roleBadge}
                </span>
              </div>

              <h3 className="mt-5 text-2xl font-semibold tracking-tight text-slate-900">
                {company.name}
              </h3>
              <p className="mt-1 text-xs sm:text-sm font-medium text-orange-700">
                {company.tagline}
              </p>

              <p className="mt-4 text-sm sm:text-[15px] font-normal leading-relaxed text-slate-600">
                {company.description}
              </p>

              <ul className="mt-5 space-y-2.5 border-t border-orange-200/60 pt-5">
                {company.highlights.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-xs sm:text-sm font-medium text-slate-700"
                  >
                    <CheckCircleIcon className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative z-10 mt-7 pt-4 border-t border-orange-200/60 flex items-center justify-between">
              <a
                href={company.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-orange-200/90 bg-white/95 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 shadow-xs transition hover:border-orange-400 hover:text-orange-600"
              >
                <span>{company.ctaLabel}</span>
                <ExternalLinkIcon className="w-4 h-4 text-orange-600" />
              </a>
              <span className="text-[11px] font-medium text-slate-500">
                Official Website ↗
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
