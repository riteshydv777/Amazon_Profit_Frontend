import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ProductIqLayout from "../components/ProductIqLayout";
import ResearchStatusBadge from "../components/ResearchStatusBadge";
import { listProducts } from "../services/productIqApi";
import { formatMoney } from "../utils/productIqHelpers";

export default function ModuleQuickJumpPage({ title, subtitle, targetTab }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    listProducts({ size: 30 })
      .then((res) => setProducts(res?.content || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ProductIqLayout title={title} subtitle={subtitle}>
      {loading ? (
        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
          Loading products…
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center text-sm text-slate-500 space-y-3">
          <p>No products researched yet. Add a product first to run {title}.</p>
          <Link
            to="/productiq/discovery"
            className="inline-block rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-5 py-2.5 text-xs font-semibold text-white"
          >
            + Add Product in Discovery
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {products.map((p) => (
            <div
              key={p.id}
              onClick={() => navigate(`/productiq/products/${p.id}?tab=${targetTab}`)}
              className="cursor-pointer rounded-2xl border border-orange-200/80 bg-white p-5 hover:border-orange-400 transition space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <ResearchStatusBadge status={p.status} />
                <span className="text-xs font-semibold text-orange-700">
                  {formatMoney(p.sellingPrice, p.marketplace)}
                </span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">{p.productName}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  ASIN: {p.asin || "—"} • {p.category || "Uncategorized"}
                </p>
              </div>
              <div className="text-xs font-semibold text-orange-600">
                Open {title} →
              </div>
            </div>
          ))}
        </div>
      )}
    </ProductIqLayout>
  );
}
