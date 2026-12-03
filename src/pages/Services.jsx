import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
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
  ShieldCheckIcon,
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
  {
    icon: <ShieldCheckIcon className="w-6 h-6" />,
    badge: "Enterprise Security",
    featured: false,
    comingSoon: true,
    accent: "slate",
    title: "Multi-Account Cloud Vault",
    description:
      "Manage multiple Amazon seller accounts, historical settlement archives, and automated GST ledger exports.",
    cta: "Coming Soon",
    highlights: [
      "Multi-storefront Amazon Seller Central switching",
      "12-month historical P&L archive & CA-ready GST reports",
      "Role-based team access for finance & operations managers",
    ],
  },
];

export default function Services() {
  const [selectedComingSoon, setSelectedComingSoon] = useState(null);

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      <Navbar />
      <ComingSoonModal
        module={selectedComingSoon}
        onClose={() => setSelectedComingSoon(null)}
      />

      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-14">
        <SectionHeading
          eyebrow="Platform Services"
          title="Precision financial tools built for modern Amazon sellers"
          description="Explore our 2 live active tools or preview the upcoming modules in our seller intelligence roadmap."
        />

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => (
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

        {/* Bottom CTA */}
        <div className="saas-warm-panel p-8 sm:p-10 text-center">
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
              Start reconciling your Amazon reports today
            </h2>
            <p className="mt-3 text-sm sm:text-base font-normal text-slate-600">
              Jump straight into the live Profit Analysis Engine or simulate per-unit fees with our Amazon Profit Calculator.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/dashboard?tool=profit-analysis"
                state={{ openProfitAnalysis: true }}
                className="btn-shimmer inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-orange-500/20 hover:from-orange-600 hover:to-amber-600"
              >
                <span>Launch Profit Analysis</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
              <Link
                to="/profit-calculator"
                className="inline-flex items-center gap-2 rounded-2xl border border-orange-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:border-orange-500 hover:text-orange-600 transition"
              >
                <span>Open Profit Calculator</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
