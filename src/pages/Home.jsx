import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import FeatureCard from "../components/FeatureCard";
import SectionHeading from "../components/SectionHeading";
import ComingSoonModal from "../components/ComingSoonModal";
import CompanyTrustSection from "../components/CompanyTrustSection";
import Footer from "../components/Footer";
import {
  BrandChartIcon,
  ChartBarIcon,
  CubeSkuIcon,
  CheckCircleIcon,
  TrendUpIcon,
  CalculatorIcon,
  SparklesIcon,
  ArrowRightIcon,
  BoltIcon,
  BuildingOfficeIcon,
} from "../components/Icons";

const features = [
  {
    icon: <ChartBarIcon className="w-6 h-6" />,
    title: "Profit Analysis Engine",
    description:
      "Upload Amazon Order & Settlement reports to generate an executive P&L report with net payout and return loss visibility.",
    accent: "orange",
    featured: true,
    comingSoon: false,
    href: "/dashboard?tool=profit-analysis",
    badge: "Core Suite",
    ctaLabel: "Launch Profit Analysis",
  },
  {
    icon: <CalculatorIcon className="w-6 h-6" />,
    title: "Amazon Profit Calculator",
    description:
      "Simulate referral commissions, closing fees, shipping weight slabs, GST, ROI, and break-even selling price per unit.",
    accent: "orange",
    featured: true,
    comingSoon: false,
    href: "/profit-calculator",
    badge: "Unit Simulator",
    ctaLabel: "Open Fee Calculator",
  },
  {
    icon: <SparklesIcon className="w-6 h-6" />,
    title: "ProductIQ Research",
    description:
      "Discover winning Amazon products, run competitor & keyword research, validate via the 8-Point Acid Test, and compare suppliers.",
    accent: "orange",
    featured: true,
    comingSoon: false,
    href: "/productiq",
    badge: "Product Research",
    ctaLabel: "Open ProductIQ",
  },
  {
    icon: <BoltIcon className="w-6 h-6" />,
    title: "RITRON AI",
    description:
      "Your voice & text e-commerce business partner — get instant P&L insights, ProductIQ comparisons, charts, and recommendations.",
    accent: "orange",
    featured: true,
    comingSoon: false,
    href: "/ritron",
    badge: "AI Intelligence",
    ctaLabel: "Launch RITRON AI",
  },
  {
    icon: <CubeSkuIcon className="w-6 h-6" />,
    title: "SKU Performance Audit",
    description:
      "Understand which SKUs drive real net margin and where courier or customer returns are eroding profitability.",
    accent: "slate",
    comingSoon: true,
    badge: "SKU Level",
    ctaLabel: "Coming Soon",
    highlights: [
      "Automated winner vs. loss-making SKU ranking table",
      "Historical return rate & courier damage trend tracking per ASIN/SKU",
      "One-click restock & price optimization recommendations",
    ],
  },
  {
    icon: <CheckCircleIcon className="w-6 h-6" />,
    title: "Settlement Verification",
    description:
      "Cross-check Amazon settlement disbursements against order reports and bank transfers for instant reconciliation.",
    accent: "orange",
    comingSoon: true,
    badge: "Reconciliation",
    ctaLabel: "Coming Soon",
    highlights: [
      "Automated order-to-payout UTR bank transfer matching",
      "Unsettled & pending reserve balance aging tracker",
      "Instant discrepancy claim sheet generator for Seller Support",
    ],
  },
  {
    icon: <TrendUpIcon className="w-6 h-6" />,
    title: "Revenue & Fee Radar",
    description:
      "Expose PPC Cost of Advertising, FBA Inbound Pickup charges, and Removal Order return fees in a single view.",
    accent: "slate",
    comingSoon: true,
    badge: "Fee Radar",
    ctaLabel: "Coming Soon",
    highlights: [
      "Real-time TACoS & ACOS advertising impact on net margin",
      "Overcharged weight-slab & FBA storage fee detector",
      "Automated monthly marketplace fee leak audit alerts",
    ],
  },
];

const steps = [
  {
    num: "01",
    title: "Upload Order Report",
    desc: "Drop your Amazon Seller Central Order CSV or TXT file.",
  },
  {
    num: "02",
    title: "Upload Settlement CSV",
    desc: "Match order IDs against Amazon payout & fee deductions.",
  },
  {
    num: "03",
    title: "Enter SKU Unit Costs",
    desc: "Input or auto-load your COGS for each unique SKU.",
  },
  {
    num: "04",
    title: "Unlock P&L Insights",
    desc: "View net profit, return losses, bank transfers & export CSV.",
  },
];

const benefits = [
  {
    title: "Instant CSV & TXT Parsing",
    desc: "Processes thousands of Amazon order & settlement rows in seconds.",
  },
  {
    title: "Exact Return Loss Tracking",
    desc: "Separates Courier Returns from Customer Return fee losses.",
  },
  {
    title: "Persistent SKU Cost Catalog",
    desc: "Saves your SKU purchase prices so you never re-type them.",
  },
  {
    title: "Hidden Fee Breakdown",
    desc: "Highlights PPC Advertising, FBA Pickup & Removal Order charges.",
  },
  {
    title: "1-Click Executive Export",
    desc: "Download clean SKU-wise CSV reports or print formatted P&L sheets.",
  },
  {
    title: "Built for Indian GST & INR",
    desc: "Tailored for Amazon.in referral slabs, closing fees, and 18% GST.",
  },
];

const testimonials = [
  {
    name: "Nadia K.",
    role: "Amazon FBA Brand Owner",
    quote:
      "The clarity is incredible. Within two minutes of uploading my settlement report, I spotted 3 SKUs that were losing money due to return fees.",
  },
  {
    name: "Marco D.",
    role: "E-commerce Operations Director",
    quote:
      "We cut monthly reconciliation time in half. Having gross sales, Amazon fees, COGS, and bank transfers in one warm dashboard is a game-changer.",
  },
];

export default function Home() {
  const [selectedComingSoon, setSelectedComingSoon] = useState(null);

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_rgba(251,146,60,0.12),_transparent_50%),linear-gradient(to_bottom_right,_#FAF8F5,_#F6F3ED)]">
      <Navbar />
      <ComingSoonModal
        module={selectedComingSoon}
        onClose={() => setSelectedComingSoon(null)}
      />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.06fr_0.94fr]">
          <div>
            <span className="hero-rise-1 inline-flex items-center gap-2 rounded-full border border-orange-300/80 bg-orange-100/80 px-4 py-1.5 text-xs font-medium tracking-wide text-orange-800 shadow-sm">
              <BrandChartIcon className="w-3.5 h-3.5 text-orange-600" />
              Amazon Seller Profit Intelligence
            </span>

            <h1 className="hero-rise-2 mt-6 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.12]">
              Know your{" "}
              <span className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 bg-clip-text text-transparent">
                real Amazon profit
              </span>{" "}
              down to every SKU.
            </h1>

            <p className="hero-rise-3 mt-6 max-w-2xl text-base sm:text-lg font-normal leading-relaxed text-slate-600">
              Ecom Analytics reconciles your Amazon Order and Settlement reports automatically — exposing hidden marketplace fees, return losses, and true net margins.
            </p>

            <div className="hero-rise-4 mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/register"
                className="btn-shimmer inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 hover:from-orange-600 hover:to-amber-600"
              >
                <span>Start 3-Day Free Trial</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
              <Link
                to="/ritron"
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-orange-600 transition"
              >
                <BoltIcon className="w-4 h-4 text-orange-400" />
                <span>Ask RITRON AI</span>
              </Link>
              <Link
                to="/productiq"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-800 shadow-xs transition hover:border-orange-400 hover:text-orange-600"
              >
                <span>Explore ProductIQ</span>
              </Link>
              <Link
                to="/profit-calculator"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-800 shadow-xs transition hover:border-orange-400 hover:text-orange-600"
              >
                <span>Fee Calculator</span>
              </Link>
            </div>

            <div className="hero-rise-4 mt-8 flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircleIcon className="w-4 h-4 text-orange-500" />
                Supports FBA, Easy Ship &amp; Self Ship
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircleIcon className="w-4 h-4 text-orange-500" />
                Instant Settlement Reconciliation
              </span>
            </div>

            <a
              href="#company-backing"
              className="hero-rise-4 mt-5 inline-flex flex-wrap items-center gap-2 rounded-2xl border border-orange-200/80 bg-white/85 px-4 py-2 text-xs text-slate-600 shadow-xs transition hover:border-orange-300 hover:bg-white"
            >
              <BuildingOfficeIcon className="w-4 h-4 text-orange-600 shrink-0" />
              <span>
                Built by{" "}
                <strong className="font-semibold text-slate-900">Ritman Digital</strong>{" "}
                • Backed by registered company{" "}
                <strong className="font-semibold text-slate-900">
                  OMNIQOR Private Limited
                </strong>
              </span>
            </a>
          </div>

          {/* RIGHT: EXECUTIVE DARK-SLATE FLOATING COMMAND PREVIEW CARD */}
          <div className="relative hero-rise-3">
            {/* Ambient Pulsing Warm Halo Glow */}
            <div className="splash-halo-pulse pointer-events-none absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-orange-500/25 via-amber-400/20 to-slate-900/10 blur-2xl"></div>

            {/* Floating Live Badge */}
            <div className="hero-float-slow hidden sm:inline-flex items-center gap-2 absolute -top-4 -left-4 z-20 rounded-2xl border border-orange-200/90 bg-white/95 px-3.5 py-2 text-xs font-bold text-slate-900 shadow-xl backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>ProductIQ Score: 86/100</span>
            </div>

            <div className="hero-float relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 sm:p-7 text-white shadow-[0_28px_60px_rgba(15,23,42,0.28)] ring-1 ring-white/10">
              {/* Soft inner ambient lights */}
              <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-orange-500/20 blur-3xl"></div>
              <div className="pointer-events-none absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-amber-500/10 blur-3xl"></div>

              {/* Window Top Bar */}
              <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400"></span>
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400"></span>
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400"></span>
                  <span className="ml-2 text-xs font-semibold text-slate-200">
                    Ecom Analytics Command Preview
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  +22.4% Net Margin
                </span>
              </div>

              {/* 3 Metric Cards */}
              <div className="relative z-10 mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10 hover:bg-white/[0.1] transition">
                  <p className="text-[11px] font-medium text-slate-400">Gross Sales</p>
                  <p className="font-mono-num mt-1.5 text-xl font-extrabold tabular-nums text-white">
                    ₹4,28,900
                  </p>
                  <span className="mt-1.5 inline-block rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                    1,340 Orders
                  </span>
                </div>

                <div className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10 hover:bg-white/[0.1] transition">
                  <p className="text-[11px] font-medium text-slate-400">Amazon Fees</p>
                  <p className="font-mono-num mt-1.5 text-xl font-extrabold tabular-nums text-orange-400">
                    -₹94,120
                  </p>
                  <span className="mt-1.5 inline-block text-[11px] font-normal text-slate-400">
                    21.9% of revenue
                  </span>
                </div>

                <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 p-4 text-white shadow-lg shadow-orange-500/20">
                  <p className="text-[11px] font-semibold text-orange-100">Net Profit</p>
                  <p className="font-mono-num mt-1.5 text-xl font-black tabular-nums text-white">
                    ₹96,240
                  </p>
                  <span className="mt-1.5 inline-block text-[11px] font-medium text-orange-100">
                    After COGS &amp; Returns
                  </span>
                </div>
              </div>

              {/* SKU Margin Leaderboard Panel */}
              <div className="relative z-10 mt-4 rounded-2xl bg-white/[0.05] p-4 ring-1 ring-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">SKU Margin &amp; ProductIQ Score</span>
                  <span className="font-semibold text-orange-300">Verified Payouts</span>
                </div>
                {[
                  { sku: "SKU-AIRPOD-PRO-CASE", profit: "+₹38,420", pct: "84%", delay: "0.2s" },
                  { sku: "SKU-TYPEC-7IN1-HUB", profit: "+₹29,150", pct: "68%", delay: "0.4s" },
                  { sku: "SKU-MECH-KEYPAD-RGB", profit: "+₹19,840", pct: "54%", delay: "0.6s" },
                ].map((row) => (
                  <div key={row.sku} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono-num font-medium text-slate-200">
                        {row.sku}
                      </span>
                      <span className="font-mono-num font-bold text-emerald-400">
                        {row.profit}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="report-bar h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400"
                        style={{ width: row.pct, animationDelay: row.delay }}
                      />
                    </div>
                  </div>
                ))}

                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                  <span className="flex items-center gap-1.5">
                    <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400" />
                    Reconciled with Settlement Disbursement
                  </span>
                  <span className="font-mono-num text-orange-300">Batch #8492</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SUITE SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Core Capabilities"
          title="A complete financial stack for modern Amazon sellers"
          description="Every module is crafted to expose margin leaks, verify settlement payouts, and help you scale profitable SKUs."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {features
            .filter((f) => !f.comingSoon)
            .map((feature) => (
              <FeatureCard
                key={feature.title}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                accent={feature.accent}
                featured={feature.featured}
                href={feature.href}
                badge={feature.badge}
                ctaLabel={feature.ctaLabel}
                comingSoon={feature.comingSoon}
                onComingSoonClick={() => setSelectedComingSoon(feature)}
              />
            ))}
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {features
            .filter((f) => f.comingSoon)
            .map((feature) => (
              <FeatureCard
                key={feature.title}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                accent={feature.accent}
                featured={feature.featured}
                href={feature.href}
                badge={feature.badge}
                ctaLabel={feature.ctaLabel}
                comingSoon={feature.comingSoon}
                onComingSoonClick={() => setSelectedComingSoon(feature)}
              />
            ))}
        </div>
      </section>

      {/* 4-STEP HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="4-Step Workflow"
          title="From raw Amazon CSVs to executive P&L in minutes"
          description="No complex spreadsheets or manual VLOOKUPs required."
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <div
              key={step.num}
              className={`saas-inner-card ${
                index === 0 ? "saas-inner-card-featured" : ""
              } p-6`}
            >
              <div className="relative z-10">
                <div className="font-mono-num inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-base font-semibold text-white shadow-md shadow-orange-500/25">
                  {step.num}
                </div>
                <h3 className="mt-5 text-lg font-semibold text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm font-normal text-slate-600 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Why Sellers Switch to Ecom Analytics"
          title="Built for fast-moving ecommerce teams"
          description="Precision accounting designed specifically around Amazon Seller Central reports."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {benefits.map((item) => (
            <div key={item.title} className="saas-inner-card p-6">
              <div className="relative z-10 flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-sm">
                  <BoltIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm font-normal text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Seller Stories"
          title="Trusted by growing Amazon brands"
        />
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {testimonials.map((t) => (
            <div key={t.name} className="saas-inner-card p-8">
              <div className="relative z-10">
                <div className="flex items-center gap-1 text-orange-500 text-sm font-medium">
                  <span>★</span>
                  <span>★</span>
                  <span>★</span>
                  <span>★</span>
                  <span>★</span>
                </div>
                <p className="mt-4 text-base sm:text-lg font-normal leading-relaxed text-slate-800">
                  “{t.quote}”
                </p>
                <div className="mt-6 flex items-center gap-3 pt-4 border-t border-orange-200/60">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-sm font-semibold text-white">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {t.name}
                    </p>
                    <p className="text-xs font-medium text-orange-700">
                      {t.role}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CORPORATE & ENGINEERING BACKING */}
      <CompanyTrustSection />

      {/* BOTTOM CTA BANNER — EXECUTIVE DARK SLATE */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8 sm:p-12 text-white shadow-[0_24px_60px_rgba(15,23,42,0.25)] ring-1 ring-white/10">
          {/* Soft ambient background circles */}
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-orange-500/20 blur-3xl"></div>
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl"></div>

          <div className="relative z-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-orange-500/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-orange-300 ring-1 ring-orange-400/30">
                Ready in 60 Seconds
              </span>
              <h2 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Ready to uncover your real Amazon profit?
              </h2>
              <p className="mt-3 max-w-2xl text-sm sm:text-base font-normal text-slate-300 leading-relaxed">
                Start your 3-day free trial today — then continue for just ₹199/month or ₹499 for 3 months.
              </p>
            </div>
            <div className="flex flex-wrap lg:justify-end gap-4">
              <Link
                to="/register"
                className="btn-shimmer inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-orange-500/25 transition hover:from-orange-600 hover:to-amber-600"
              >
                <span>Start 3-Day Free Trial</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
              <Link
                to="/pricing"
                className="inline-flex items-center gap-2 rounded-2xl bg-white/[0.08] px-6 py-3.5 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15"
              >
                <span>View Pricing</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <Footer />
    </div>
  );
}
