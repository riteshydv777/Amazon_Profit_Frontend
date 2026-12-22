import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 px-4 py-12 text-slate-300 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col gap-8 text-sm md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-xs font-black text-white shadow-md shadow-orange-500/20">
                EA
              </span>
              <p className="text-base font-extrabold tracking-tight text-white">
                Ecom Analytics
              </p>
            </div>
            <p className="text-xs font-normal text-slate-400">
              Engineered by{" "}
              <a
                href="https://www.ritman.tech/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-orange-400 hover:text-orange-300 underline decoration-orange-500/40 underline-offset-2"
              >
                Ritman Digital
              </a>{" "}
              • Backed by registered company{" "}
              <a
                href="https://www.omniqorpltd.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-orange-400 hover:text-orange-300 underline decoration-orange-500/40 underline-offset-2"
              >
                OMNIQOR Private Limited
              </a>
            </p>
            <p className="text-xs font-normal text-slate-500">
              © 2026 Ecom Analytics • OMNIQOR Private Limited. Built for Amazon Sellers.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2.5 text-xs font-semibold text-slate-300">
            <Link to="/services" className="hover:text-orange-400 transition">
              Services
            </Link>
            <Link to="/productiq" className="hover:text-orange-400 transition">
              ProductIQ
            </Link>
            <Link to="/pricing" className="hover:text-orange-400 transition">
              Pricing
            </Link>
            <Link to="/profit-calculator" className="hover:text-orange-400 transition">
              Profit Calculator
            </Link>
            <Link to="/about" className="hover:text-orange-400 transition">
              About
            </Link>
            <Link to="/contact" className="hover:text-orange-400 transition">
              Contact
            </Link>
            <Link to="/admin/login" className="hover:text-orange-400 transition">
              Admin Portal
            </Link>
            <a
              href="https://www.omniqorpltd.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-orange-400 transition"
            >
              OMNIQOR Pvt. Ltd.
            </a>
            <a
              href="https://www.ritman.tech/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-orange-400 transition"
            >
              Ritman Digital
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
