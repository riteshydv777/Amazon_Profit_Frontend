import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import MainAppLayout from "../components/layout/MainAppLayout";
import { isLoggedIn } from "../utils/auth";
import FeatureCard from "../components/FeatureCard";
import SectionHeading from "../components/SectionHeading";
import ComingSoonModal from "../components/ComingSoonModal";
import Footer from "../components/Footer";
import {
  ChartBarIcon,
  CalculatorIcon,
  CubeSkuIcon,
  CheckCircleIcon,
  WalletFeeIcon,
  SparklesIcon,
  BoltIcon,
  ArrowRightIcon,
} from "../components/Icons";

const services = [
  {
    icon: <ChartBarIcon className="w-6 h-6" />,
    badge: "Core Suite",
    featured: true,
    comingSoon: false,
    accent: "orange",
    title: "Profit Analysis Engine",
    description:
      "Upload Amazon Order & Settlement reports to generate a complete executive P&L report with net payout and return loss visibility.",
    to: "/dashboard?tool=profit-analysis",
    cta: "Launch Profit Analysis",
  },
  {
    icon: <CalculatorIcon className="w-6 h-6" />,
    badge: "Unit Simulator",
    featured: true,
    comingSoon: false,
    accent: "orange",
    title: "Amazon Profit Calculator",
    description:
      "Instantly calculate real unit margins after referral commissions, closing fees, shipping weight slabs, and 18% GST.",
    to: "/profit-calculator",
    cta: "Open Fee Calculator",
  },
  {
    icon: <SparklesIcon className="w-6 h-6" />,
    badge: "Product Research",
    featured: true,
    comingSoon: false,
    accent: "orange",
    title: "ProductIQ Research",
    description:
      "Discover high-potential Amazon products, analyze competitors & keywords, run the 8-Point Acid Test, compare suppliers, and export reports.",
    to: "/productiq",
    cta: "Open ProductIQ",
  },
  {
    icon: <BoltIcon className="w-6 h-6" />,
    badge: "AI Intelligence",
    featured: true,
    comingSoon: false,
    accent: "orange",
    title: "RITRON AI",
    description:
      "Ask text or voice questions on your uploaded P&L reports and ProductIQ data for instant comparisons, charts, and recommendations.",
    to: "/ritron",
    cta: "Launch RITRON AI",
  },
  {
    icon: <CubeSkuIcon className="w-6 h-6" />,
    badge: "SKU Intelligence",
    featured: false,
    comingSoon: true,
    accent: "slate",
    title: "SKU Analytics & COGS Tracking",
    description:
      "Track product-level net profitability to identify top-performing SKUs and eliminate negative-margin listings.",
    cta: "Coming Soon",
    highlights: [
      "Automated winner vs. loss-making SKU ranking table",
      "Historical return rate & courier damage trend tracking per ASIN/SKU",
      "One-click restock & price optimization recommendations",
    ],
  },
  {
    icon: <CheckCircleIcon className="w-6 h-6" />,
    badge: "Reconciliation",
    featured: false,
    comingSoon: true,
    accent: "slate",
    title: "Settlement Verification",
    description:
      "Compare your Amazon settlement CSVs against order reports to surface courier returns and customer return losses.",
    cta: "Coming Soon",
    highlights: [
      "Automated order-to-payout UTR bank transfer matching",
      "Unsettled & pending reserve balance aging tracker",
      "Instant discrepancy claim sheet generator for Seller Support",
    ],
  },
  {
    icon: <WalletFeeIcon className="w-6 h-6" />,
    badge: "Fee Radar",
    featured: false,
    comingSoon: true,
    accent: "slate",
    title: "Hidden Fee Detection",
    description:
      "Expose Cost of Advertising (PPC), FBA Inbound Pickup charges, and FBA Removal Order return fees affecting your bottom line.",
    cta: "Coming Soon",
    highlights: [
      "Real-time TACoS & ACOS advertising impact on net margin",
      "Overcharged weight-slab & FBA storage fee detector",
      "Automated monthly marketplace fee leak audit alerts",
    ],
  },
];

export default function Services() {
  const [selectedComingSoon, setSelectedComingSoon] = useState(null);
  const authenticated = isLoggedIn();

  const innerContent = (
    <>
      <ComingSoonModal
        module={selectedComingSoon}
        onClose={() => setSelectedComingSoon(null)}
      />

      <main className={`${authenticated ? "w-full py-2 space-y-10" : "mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-14"}`}>
        <SectionHeading
          eyebrow="Platform Services"
          title="Precision tools built for modern Amazon sellers"
          description="Explore our 4 live active tools — Profit Analysis Engine, Amazon Profit Calculator, ProductIQ Research, and RITRON AI — plus upcoming seller modules."
        />

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {services
            .filter((s) => !s.comingSoon)
            .map((service) => (
              <FeatureCard
                key={service.title}
                icon={service.icon}
                title={service.title}
                description={service.description}
                badge={service.badge}
                featured={service.featured}
                href={service.to}
                ctaLabel={service.cta}
                comingSoon={service.comingSoon}
                onComingSoonClick={() => setSelectedComingSoon(service)}
              />
            ))}
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {services
            .filter((s) => s.comingSoon)
            .map((service) => (
              <FeatureCard
                key={service.title}
                icon={service.icon}
                title={service.title}
                description={service.description}
                badge={service.badge}
                featured={service.featured}
                href={service.to}
                ctaLabel={service.cta}
                comingSoon={service.comingSoon}
                onComingSoonClick={() => setSelectedComingSoon(service)}
              />
            ))}
        </div>

        {/* Bottom Executive Dark-Slate CTA */}
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8 sm:p-11 text-center text-white shadow-[0_24px_60px_rgba(15,23,42,0.22)] ring-1 ring-white/10">
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-orange-500/20 blur-3xl" />
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Start reconciling &amp; researching winning products today
            </h2>
            <p className="mt-3 text-sm sm:text-base font-normal text-slate-300">
              Launch the Profit Analysis Engine, simulate unit margins in the Profit Calculator, or validate new launches inside ProductIQ.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to="/dashboard?tool=profit-analysis"
                state={{ openProfitAnalysis: true }}
                className="btn-shimmer inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/25 hover:from-orange-600 hover:to-amber-600"
              >
                <span>Launch Profit Analysis</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
              <Link
                to="/ritron"
                className="inline-flex items-center gap-2 rounded-2xl bg-white/[0.08] px-6 py-3 text-sm font-semibold text-white ring-1 ring-white/15 hover:bg-white/15 transition"
              >
                <span>Launch RITRON AI</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
              <Link
                to="/productiq"
                className="inline-flex items-center gap-2 rounded-2xl bg-white/[0.08] px-6 py-3 text-sm font-semibold text-white ring-1 ring-white/15 hover:bg-white/15 transition"
              >
                <span>Open ProductIQ</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
              <Link
                to="/profit-calculator"
                className="inline-flex items-center gap-2 rounded-2xl bg-white/[0.08] px-6 py-3 text-sm font-semibold text-white ring-1 ring-white/15 hover:bg-white/15 transition"
              >
                <span>Profit Calculator</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );

  if (authenticated) {
    return <MainAppLayout>{innerContent}</MainAppLayout>;
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_rgba(251,146,60,0.10),_transparent_45%),linear-gradient(to_bottom_right,_#FAF8F5,_#F6F3ED)]">
      <Navbar />
      {innerContent}
      <Footer />
    </div>
  );
}
