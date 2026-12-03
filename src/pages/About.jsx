import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import SectionHeading from "../components/SectionHeading";
import CompanyTrustSection from "../components/CompanyTrustSection";
import Footer from "../components/Footer";
import {
  BrandChartIcon,
  ShieldCheckIcon,
  SparklesIcon,
  ArrowRightIcon,
} from "../components/Icons";

const aboutItems = [
  {
    icon: <BrandChartIcon className="w-6 h-6" />,
    badge: "Our Origin",
    featured: true,
    title: "Company Story",
    description:
      "Ecom Analytics was founded to eliminate the spreadsheet chaos Amazon sellers face when reconciling order reports with bi-weekly settlement payouts.",
  },
  {
    icon: <ShieldCheckIcon className="w-6 h-6" />,
    badge: "Core Purpose",
    featured: false,
    title: "Our Mission",
    description:
      "Give every ecommerce brand 100% transparency into referral commissions, FBA pickup charges, return losses, and net SKU profitability.",
  },
  {
    icon: <SparklesIcon className="w-6 h-6" />,
    badge: "Future Roadmap",
    featured: false,
    title: "Our Vision",
    description:
      "Empower Indian and global marketplace sellers to scale profitably with automated financial intelligence and real-time unit economics.",
  },
];

export default function About() {
  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-14">
        <SectionHeading
          eyebrow="About Ecom Analytics"
          title="Built for sellers who want to see the real profit behind every SKU"
          description="We combine clean SaaS product design, secure authentication, and high-speed report reconciliation to give Amazon sellers an executive-grade analytics workspace."
        />

        <div className="grid gap-6 md:grid-cols-3">
          {aboutItems.map((item) => (
            <div
              key={item.title}
              className={`saas-inner-card ${
                item.featured ? "saas-inner-card-featured" : ""
              } p-7`}
            >
              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <div className="icon-badge flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-md">
                    {item.icon}
                  </div>
                  <span className="rounded-full border border-orange-300/80 bg-white/90 px-3 py-1 text-xs font-medium text-orange-800">
                    {item.badge}
                  </span>
                </div>
                <h2 className="mt-5 text-xl font-semibold text-slate-900">
                  {item.title}
                </h2>
                <p className="mt-3 text-sm font-normal leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <CompanyTrustSection className="pt-4" />

        <div className="saas-warm-panel p-8 sm:p-10 text-center">
          <div className="relative z-10 max-w-2xl mx-auto">
            <h3 className="text-2xl font-semibold text-slate-900">
              Ready to audit your Amazon store?
            </h3>
            <p className="mt-2 text-sm sm:text-base font-normal text-slate-600">
              Jump into the seller workspace or test unit margins with our live calculator.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-4">
              <Link
                to="/dashboard"
                className="btn-shimmer inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3.5 text-xs sm:text-sm font-semibold text-white shadow-md shadow-orange-500/20"
              >
                <span>Open Seller Workspace</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="rounded-2xl border border-orange-200 bg-white px-6 py-3.5 text-xs sm:text-sm font-medium text-slate-700 hover:border-orange-400"
              >
                Contact Our Team
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
