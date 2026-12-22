import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductIqLayout from "../components/ProductIqLayout";
import ProductTable from "../components/ProductTable";
import ProductCard from "../components/ProductCard";
import {
  deleteProduct,
  duplicateProduct,
  listProducts,
  loadDemoWorkspace,
  updateProductStatus,
} from "../services/productIqApi";
import { PRODUCT_CATEGORIES, PRODUCT_STATUSES } from "../utils/productIqHelpers";

export default function ProductDatabasePage() {
  const [data, setData] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 });
  const [viewMode, setViewMode] = useState("table");
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    category: "",
    marketplace: "",
    includeArchived: false,
    sortBy: "updatedAt",
    sortDir: "desc",
    page: 0,
    size: 15,
  });
  const [loading, setLoading] = useState(true);
  const [demoBusy, setDemoBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        includeArchived: filters.includeArchived,
        page: filters.page,
        size: filters.size,
        sortBy: filters.sortBy,
        sortDir: filters.sortDir,
      };
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      if (filters.category) params.category = filters.category;
      if (filters.marketplace) params.marketplace = filters.marketplace;
      const res = await listProducts(params);
      setData(res);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDuplicate = async (id) => {
    await duplicateProduct(id);
    load();
  };

  const handleArchive = async (id) => {
    await updateProductStatus(id, "ARCHIVED");
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product and all its research records?")) return;
    await deleteProduct(id);
    load();
  };

  return (
    <ProductIqLayout
      title="Product Database"
      subtitle="Centralized repository of all discovered and researched Amazon products."
      actions={
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={demoBusy}
            onClick={async () => {
              setDemoBusy(true);
              try {
                await loadDemoWorkspace();
                await load();
              } finally {
                setDemoBusy(false);
              }
            }}
            className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
          >
            {demoBusy ? "Loading Sample…" : "Load Sample Data"}
          </button>
          <Link
            to="/productiq/discovery"
            className="rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-4 py-2 text-xs font-semibold text-white"
          >
            + New Product
          </Link>
        </div>
      }
    >
      {/* Filters */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-4 shadow-[0_8px_30px_rgba(15,23,42,0.04)] grid gap-3 sm:grid-cols-2 lg:grid-cols-6 text-xs items-center">
        <input
          type="text"
          placeholder="Search name, ASIN, brand…"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 0 })}
          className="lg:col-span-2 !py-2 !text-xs"
        />
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 0 })}
          className="!py-2 !text-xs"
        >
          <option value="">All Statuses</option>
          {PRODUCT_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value, page: 0 })}
          className="!py-2 !text-xs"
        >
          <option value="">All Categories</option>
          {PRODUCT_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={`${filters.sortBy}:${filters.sortDir}`}
          onChange={(e) => {
            const [sortBy, sortDir] = e.target.value.split(":");
            setFilters({ ...filters, sortBy, sortDir, page: 0 });
          }}
          className="!py-2 !text-xs"
        >
          <option value="updatedAt:desc">Recently Updated</option>
          <option value="createdAt:desc">Newest Added</option>
          <option value="sellingPrice:desc">Highest Price</option>
          <option value="sellingPrice:asc">Lowest Price</option>
          <option value="productName:asc">Name A–Z</option>
        </select>
        <div className="flex items-center justify-between gap-2">
          <label className="flex items-center gap-1.5 text-slate-600">
            <input
              type="checkbox"
              checked={filters.includeArchived}
              onChange={(e) => setFilters({ ...filters, includeArchived: e.target.checked, page: 0 })}
            />
            Archived
          </label>
          <button
            type="button"
            onClick={() => setViewMode((v) => (v === "table" ? "cards" : "table"))}
            className="rounded-lg border border-orange-200 px-2.5 py-1 font-semibold text-orange-800"
          >
            {viewMode === "table" ? "Cards" : "Table"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
          Loading products…
        </div>
      ) : viewMode === "table" ? (
        <ProductTable
          products={data.content || []}
          onDuplicate={handleDuplicate}
          onArchive={handleArchive}
          onDelete={handleDelete}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {(data.content || []).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {data.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>
            Showing page {data.page + 1} of {data.totalPages} ({data.totalElements} products)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={data.page <= 0}
              onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5"
            >
              ← Prev
            </button>
            <button
              type="button"
              disabled={data.page + 1 >= data.totalPages}
              onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </ProductIqLayout>
  );
}
