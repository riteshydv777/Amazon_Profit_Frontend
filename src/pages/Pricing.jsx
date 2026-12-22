import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import SectionHeading from "../components/SectionHeading";
import Footer from "../components/Footer";
import { fetchPublicPricing } from "../api/auth";
import { CheckCircleIcon, BoltIcon, ArrowRightIcon } from "../components/Icons";

const fallbackPlans = [
  {
    planKey: "FREE_TRIAL",
    name: "Free Trial",
    badge: "3 Days Free",
    price: "₹0",
    period: "for 3 days",
    description: "Test the complete Profit Analysis, Calculator & ProductIQ suite risk-free.",
    details: [
      "Full 3-Day Access to All 3 Active Tools",
      "Amazon Profit & Fee Calculator",
      "Order & Settlement CSV Audits",
      "ProductIQ Research & Acid Test Preview",
    ],
  },
  {
    planKey: "MONTHLY_PRO",
    name: "Monthly Pro",
    badge: "Most Popular",
    price: "₹199",
    period: "for 1 month",
    featured: true,
    description: "Everything you need for daily Amazon profit tracking and product launches.",
    details: [
      "Unlimited Profit Analysis Audits",
      "Amazon Profit & Fee Calculator",
      "Full ProductIQ Research & 8-Point Acid Test",
      "PDF, Excel & CSV Report Exports",
    ],
  },
  {
    planKey: "QUARTERLY_PRO",
    name: "3 Months Pro",
    badge: "Best Value • Save ₹98",
    price: "₹499",
    period: "for 3 months",
    description: "90 days of uninterrupted seller analytics, research, and P&L tracking.",
    details: [
      "Everything in Monthly Pro for 90 Days",
      "Persistent SKU Cost & Keyword Vault",
      "Multi-Product Comparison & Scoring",
      "Priority Seller Support & Updates",
    ],
  },
];

export default function Pricing() {
  const [plans, setPlans] = useState(fallbackPlans);

  useEffect(() => {
    let active = true;
    fetchPublicPricing()
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setPlans(data);
        }
      })
      .catch(() => {
        // Keep fallback plans silently if backend is waking up
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_rgba(251,146,60,0.10),_transparent_45%),linear-gradient(to_bottom_right,_#FAF8F5,_#F6F3ED)]">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 space-y-14">
        <SectionHeading
          eyebrow="Simple, Seller-First Pricing"
          title="Start free for 3 days, upgrade from just ₹199"
          description="Unlock Profit Analysis, Amazon Profit Calculator, and ProductIQ Research with transparent plans built for Indian Amazon sellers."
        />

        <div className="flex flex-wrap justify-center gap-7 items-stretch">
          {plans.map((plan) => {
            const isFeatured = Boolean(plan.featured);
            return (
              <div
                key={plan.planKey || plan.name}
                className={`w-full md:w-[calc(50%-14px)] lg:w-[345px] relative overflow-hidden rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 ${
                  isFeatured
                    ? "bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white shadow-[0_25px_60px_rgba(15,23,42,0.28)] ring-2 ring-orange-500/80 md:-translate-y-2"
                    : "border border-slate-200/90 bg-white text-slate-900 shadow-[0_10px_34px_rgba(15,23,42,0.05)] hover:-translate-y-1 hover:border-orange-300"
                }`}
              >
                {isFeatured && (
                  <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-orange-500/20 blur-2xl" />
                )}

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        isFeatured
                          ? "bg-orange-500/20 text-orange-300 ring-1 ring-orange-400/40"
                          : "bg-orange-50 text-orange-800 ring-1 ring-orange-200"
                      }`}
                    >
                      <BoltIcon className={`w-3.5 h-3.5 ${isFeatured ? "text-orange-400" : "text-orange-500"}`} />
                      {plan.badge}
                    </span>
                  </div>

                  <h2 className={`mt-5 text-xl font-extrabold tracking-tight ${isFeatured ? "text-white" : "text-slate-900"}`}>
                    {plan.name}
                  </h2>
                  <p className={`mt-1.5 text-xs leading-relaxed ${isFeatured ? "text-slate-300" : "text-slate-600"}`}>
                    {plan.description}
                  </p>

                  <div className={`mt-6 flex items-baseline gap-2 border-y py-4 ${isFeatured ? "border-white/10" : "border-slate-100"}`}>
                    <span className={`font-mono-num text-4xl font-black tracking-tight tabular-nums ${isFeatured ? "text-orange-400" : "text-slate-900"}`}>
                      {plan.price}
                    </span>
                    <span className={`text-xs font-medium ${isFeatured ? "text-slate-400" : "text-slate-500"}`}>
                      / {plan.period || plan.periodLabel}
                    </span>
                  </div>

                  <ul className={`mt-6 space-y-3 text-xs sm:text-sm ${isFeatured ? "text-slate-200" : "text-slate-700"}`}>
                    {(plan.details || []).map((detail) => (
                      <li key={detail} className="flex items-start gap-2.5">
                        <CheckCircleIcon className={`w-4 h-4 shrink-0 mt-0.5 ${isFeatured ? "text-emerald-400" : "text-orange-600"}`} />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative z-10 mt-8">
                  <Link
                    to="/register"
                    className={`btn-shimmer flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-xs font-bold transition ${
                      isFeatured
                        ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/30 hover:from-orange-600 hover:to-amber-600"
                        : "bg-slate-900 text-white hover:bg-orange-600"
                    }`}
                  >
                    <span>Get Started</span>
                    <ArrowRightIcon className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
