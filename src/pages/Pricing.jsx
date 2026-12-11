import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import SectionHeading from "../components/SectionHeading";
import Footer from "../components/Footer";
import { fetchPublicPricing } from "../api/auth";
import { CheckCircleIcon, BoltIcon, ArrowRightIcon } from "../components/Icons";

const fallbackPlans = [
  {
    name: "Free Trial",
    badge: "7 Days Free",
    price: "₹0",
    period: "for 7 days",
    description: "Test the complete Amazon profit & settlement engine risk-free.",
    details: [
      "Unit Profit & Fee Calculator",
      "Order & Settlement CSV Uploads",
      "SKU Cost Management",
      "Basic Profit Summary",
    ],
  },
  {
    name: "Starter Seller",
    badge: "Growing Brands",
    price: "₹999",
    period: "per month",
    description: "Ideal for individual Amazon.in sellers managing up to 50 SKUs.",
    details: [
      "Unlimited Settlement Audits",
      "Persistent SKU Cost Catalog",
      "Courier vs Customer Return Split",
      "1-Click CSV Report Exports",
    ],
  },
  {
    name: "Professional",
    badge: "Most Popular",
    price: "₹2,499",
    period: "per month",
    featured: true,
    description: "Full P&L visibility for high-volume FBA & Easy Ship sellers.",
    details: [
      "Everything in Starter Seller",
      "PPC & FBA Hidden Fee Radar",
      "Bank Transfer Reconciliation",
      "Priority Seller Support",
    ],
  },
  {
    name: "Agency / Enterprise",
    badge: "Multi-Brand",
    price: "₹4,999",
    period: "per month",
    description: "Built for aggregators and ecommerce agencies managing multiple stores.",
    details: [
      "Multiple Seller Workspaces",
      "Dedicated Account Onboarding",
      "Custom Fee Slab Rules",
      "Team Access & Audit Logs",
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
    <div className="min-h-screen bg-[#FAF7F2]">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-14">
        <SectionHeading
          eyebrow="Transparent Pricing"
          title="Choose the plan that fits your Amazon business"
          description="Simple, predictable plans designed to pay for themselves by uncovering hidden fee leaks."
        />

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => (
            <div
              key={plan.planKey || plan.name}
              className={`saas-inner-card ${
                plan.featured ? "saas-inner-card-featured" : ""
              } p-7 flex flex-col justify-between`}
            >
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-300/80 bg-white/90 px-3 py-1 text-xs font-medium text-orange-800 shadow-sm">
                    <BoltIcon className="w-3.5 h-3.5 text-orange-500" />
                    {plan.badge}
                  </span>
                </div>

                <h2 className="mt-5 text-xl font-semibold text-slate-900">
                  {plan.name}
                </h2>
                <p className="mt-1.5 text-xs font-normal text-slate-600 leading-relaxed">
                  {plan.description}
                </p>

                <div className="mt-5 flex items-baseline gap-1.5 border-y border-orange-200/60 py-4">
                  <span className="font-mono-num text-4xl font-semibold tracking-tight text-slate-900">
                    {plan.price}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    / {plan.period || plan.periodLabel}
                  </span>
                </div>

                <ul className="mt-5 space-y-3 text-xs sm:text-sm font-normal text-slate-700">
                  {(plan.details || []).map((detail) => (
                    <li key={detail} className="flex items-center gap-2.5">
                      <CheckCircleIcon className="w-4 h-4 text-orange-600 shrink-0" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative z-10 mt-8">
                <Link
                  to="/register"
                  className={`btn-shimmer flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-xs font-semibold transition ${
                    plan.featured
                      ? "bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow-lg shadow-orange-500/25 hover:from-orange-700 hover:to-amber-600"
                      : "bg-slate-900 text-white hover:bg-orange-600"
                  }`}
                >
                  <span>Get Started</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
