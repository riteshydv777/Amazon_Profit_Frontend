import { useState } from "react";
import Navbar from "../components/Navbar";
import SectionHeading from "../components/SectionHeading";
import Footer from "../components/Footer";
import {
  MailIcon,
  PhoneIcon,
  MapPinIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  BuildingOfficeIcon,
} from "../components/Icons";

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-14">
        <SectionHeading
          eyebrow="Contact Support"
          title="Reach out to start your Amazon profit journey"
          description="Contact our seller onboarding team for live demos, custom settlement rules, or enterprise workspace support."
        />

        <div className="grid gap-8 lg:grid-cols-[0.92fr_1.08fr]">
          {/* Left Info Cards */}
          <div className="space-y-4">
            <div className="saas-inner-card saas-inner-card-featured p-6">
              <div className="relative z-10 flex items-start gap-4">
                <div className="icon-badge flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-md">
                  <MailIcon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-medium tracking-wide text-orange-800">
                    Email Support
                  </p>
                  <p className="mt-1 text-base font-semibold text-slate-900">
                    hello@ecomanalytics.com
                  </p>
                  <p className="mt-1 text-xs font-normal text-slate-600">
                    Typical response time: under 2 business hours
                  </p>
                </div>
              </div>
            </div>

            <div className="saas-inner-card p-6">
              <div className="relative z-10 flex items-start gap-4">
                <div className="icon-badge flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 via-orange-600 to-amber-500 text-white shadow-md shadow-orange-500/20">
                  <PhoneIcon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-medium tracking-wide text-slate-500">
                    Seller Onboarding Desk
                  </p>
                  <p className="font-mono-num mt-1 text-base font-semibold text-slate-900">
                    +91 99999 88888
                  </p>
                  <p className="mt-1 text-xs font-normal text-slate-600">
                    Mon – Sat, 10:00 AM to 7:00 PM IST
                  </p>
                </div>
              </div>
            </div>

            <div className="saas-inner-card p-6">
              <div className="relative z-10 flex items-start gap-4">
                <div className="icon-badge flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-md">
                  <MapPinIcon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-medium tracking-wide text-slate-500">
                    Headquarters
                  </p>
                  <p className="mt-1 text-base font-semibold text-slate-900">
                    Bengaluru, Karnataka, India
                  </p>
                  <p className="mt-1 text-xs font-normal text-slate-600">
                    Ecom Analytics Ecommerce Intelligence Lab
                  </p>
                </div>
              </div>
            </div>

            <div className="saas-inner-card p-6">
              <div className="relative z-10 flex items-start gap-4">
                <div className="icon-badge flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-md">
                  <BuildingOfficeIcon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-medium tracking-wide text-slate-500">
                    Corporate &amp; Engineering Backing
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    OMNIQOR Private Limited &amp; Ritman Digital
                  </p>
                  <p className="mt-1 text-xs font-normal leading-relaxed text-slate-600">
                    Backed by registered company{" "}
                    <a
                      href="https://www.omniqorpltd.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-orange-700 hover:underline"
                    >
                      OMNIQOR Pvt. Ltd.
                    </a>{" "}
                    and engineered by{" "}
                    <a
                      href="https://www.ritman.tech/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-orange-700 hover:underline"
                    >
                      Ritman Digital
                    </a>
                    .
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="saas-warm-panel p-7 sm:p-9">
            <div className="relative z-10">
              <h2 className="text-2xl font-semibold text-slate-900">
                Send us a message
              </h2>
              <p className="mt-1 text-sm font-normal text-slate-600">
                Tell us about your Amazon store and we’ll help you get set up.
              </p>

              {submitted && (
                <div className="mt-5 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                  <CheckCircleIcon className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Thank you! Our seller support team will reach out shortly.</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Your Name
                  </label>
                  <input
                    required
                    placeholder="Rahul Sharma"
                    className="w-full rounded-2xl border border-orange-200/90 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Work Email
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="rahul@yourbrand.com"
                    className="w-full rounded-2xl border border-orange-200/90 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    How can we help?
                  </label>
                  <textarea
                    required
                    rows="5"
                    placeholder="Tell us about your monthly order volume or settlement questions..."
                    className="w-full rounded-2xl border border-orange-200/90 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none focus:border-orange-500"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-shimmer inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 hover:from-orange-600 hover:to-amber-600"
                >
                  <span>Send Message</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
