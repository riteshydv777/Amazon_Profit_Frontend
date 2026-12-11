import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-orange-200/70 bg-white/85 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-6 text-sm text-slate-600 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-semibold text-slate-900">Ecom Analytics</p>
            <p className="mt-1 text-xs font-normal text-slate-600">
              Engineered by{" "}
              <a
                href="https://www.ritman.tech/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-orange-700 hover:text-orange-600 underline decoration-orange-300 underline-offset-2"
              >
                Ritman Digital
              </a>{" "}
              • Backed by registered company{" "}
              <a
                href="https://www.omniqorpltd.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-orange-700 hover:text-orange-600 underline decoration-orange-300 underline-offset-2"
              >
                OMNIQOR Private Limited
              </a>
            </p>
            <p className="text-xs font-normal text-slate-500 mt-1.5">
              © 2026 Ecom Analytics • OMNIQOR Private Limited. Built for Amazon Sellers.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-slate-700">
            <Link to="/services" className="hover:text-orange-600">
              Services
            </Link>
            <Link to="/pricing" className="hover:text-orange-600">
              Pricing
            </Link>
            <Link to="/profit-calculator" className="hover:text-orange-600">
              Profit Calculator
            </Link>
            <Link to="/about" className="hover:text-orange-600">
              About
            </Link>
            <Link to="/contact" className="hover:text-orange-600">
              Contact
            </Link>
            <Link to="/admin/login" className="hover:text-orange-600">
              Admin Portal
            </Link>
            <a
              href="https://www.omniqorpltd.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-orange-600"
            >
              OMNIQOR Pvt. Ltd.
            </a>
            <a
              href="https://www.ritman.tech/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-orange-600"
            >
              Ritman Digital
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
