import { useCallback, useEffect, useState } from "react";
import {
  deleteAdminMarketplaceUpdate,
  listAdminReports,
  listMarketplaceUpdates,
  publishAdminMarketplaceUpdate,
  resolveAdminReport,
} from "../services/sellerHubApi";

export default function AdminSellerHubTab({ notify }) {
  const [reports, setReports] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    headline: "",
    shortDescription: "",
    marketplace: "Amazon India",
    categoryName: "FBA & Fee Updates",
    publicationDate: new Date().toISOString().slice(0, 10),
    sourceName: "Amazon Seller Central",
    sourceUrl: "https://sellercentral.amazon.in",
    badgeLabel: "New",
  });

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [repRes, updRes] = await Promise.all([
        listAdminReports("ALL"),
        listMarketplaceUpdates({ page: 0, size: 20 }),
      ]);
      setReports(Array.isArray(repRes) ? repRes : []);
      setUpdates(Array.isArray(updRes?.items) ? updRes.items : []);
    } catch (err) {
      notify?.("error", err?.response?.data?.message || "Failed to load Seller Hub moderation queue.");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleResolve = async (id, action) => {
    try {
      await resolveAdminReport(id, action, `Moderated via Admin Dashboard (${action})`);
      notify?.("success", `Report #${id} resolved (${action}).`);
      refresh();
    } catch (err) {
      notify?.("error", err?.response?.data?.message || "Moderation failed.");
    }
  };

  const handlePublishUpdate = async (e) => {
    e.preventDefault();
    try {
      await publishAdminMarketplaceUpdate(form);
      notify?.("success", "Verified marketplace update published.");
      setForm({ ...form, headline: "", shortDescription: "" });
      refresh();
    } catch (err) {
      notify?.("error", err?.response?.data?.message || "Could not publish marketplace update.");
    }
  };

  const handleDeleteUpdate = async (id) => {
    try {
      await deleteAdminMarketplaceUpdate(id);
      notify?.("success", "Marketplace update deleted.");
      refresh();
    } catch (err) {
      notify?.("error", err?.response?.data?.message || "Delete failed.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Publish Verified Marketplace Update */}
      <form
        onSubmit={handlePublishUpdate}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
      >
        <h3 className="text-sm font-bold text-slate-900">
          Publish Verified Marketplace Update (Official Source Required)
        </h3>
        <div className="grid gap-3 md:grid-cols-3 text-xs">
          <input
            type="text"
            required
            placeholder="Official headline..."
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            className="md:col-span-2 !rounded-xl !px-3 !py-2 border-slate-200"
          />
          <input
            type="date"
            value={form.publicationDate}
            onChange={(e) => setForm({ ...form, publicationDate: e.target.value })}
            className="!rounded-xl !px-3 !py-2 border-slate-200"
          />
          <input
            type="text"
            required
            placeholder="Source Name (e.g. Amazon Seller Central)"
            value={form.sourceName}
            onChange={(e) => setForm({ ...form, sourceName: e.target.value })}
            className="!rounded-xl !px-3 !py-2 border-slate-200"
          />
          <input
            type="url"
            required
            placeholder="Verified Source URL (https://...)"
            value={form.sourceUrl}
            onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })}
            className="!rounded-xl !px-3 !py-2 border-slate-200"
          />
          <input
            type="text"
            placeholder="Marketplace (Amazon India)"
            value={form.marketplace}
            onChange={(e) => setForm({ ...form, marketplace: e.target.value })}
            className="!rounded-xl !px-3 !py-2 border-slate-200"
          />
        </div>
        <textarea
          rows={2}
          required
          placeholder="Verified factual summary of policy / fee change..."
          value={form.shortDescription}
          onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
          className="w-full !rounded-xl !px-3 !py-2 text-xs border-slate-200"
        />
        <button
          type="submit"
          className="rounded-xl bg-[#FF9900] px-4 py-2 text-xs font-bold text-white hover:bg-orange-600"
        >
          Publish Verified Update
        </button>
      </form>

      {/* Moderation Queue */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            Community Moderation Queue ({reports.length})
          </h3>
          <button
            type="button"
            onClick={refresh}
            className="text-xs font-semibold text-orange-600 hover:underline"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="text-xs text-slate-500">Loading moderation items...</p>
        ) : reports.length === 0 ? (
          <p className="text-xs text-slate-500">No reported posts or comments right now.</p>
        ) : (
          <div className="space-y-2">
            {reports.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900">
                    Post #{r.postId} {r.commentId ? `• Comment #${r.commentId}` : ""} • [{r.status}]
                  </p>
                  <p className="text-slate-600">Reason: {r.reason}</p>
                </div>
                {r.status === "OPEN" && (
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleResolve(r.id, "HIDE_POST")}
                      className="rounded-lg bg-rose-600 px-2.5 py-1 font-bold text-white"
                    >
                      Hide Post
                    </button>
                    {r.commentId && (
                      <button
                        type="button"
                        onClick={() => handleResolve(r.id, "HIDE_COMMENT")}
                        className="rounded-lg bg-amber-600 px-2.5 py-1 font-bold text-white"
                      >
                        Hide Comment
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleResolve(r.id, "DISMISS")}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-semibold text-slate-700"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Published Updates List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2">
        <h3 className="text-sm font-bold text-slate-900">Published Marketplace Updates</h3>
        {updates.map((u) => (
          <div
            key={u.id}
            className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
          >
            <div>
              <p className="font-bold text-slate-900">{u.headline}</p>
              <p className="text-slate-500">
                {u.marketplace} • {u.publicationDate} • {u.sourceName}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleDeleteUpdate(u.id)}
              className="rounded-lg border border-rose-200 px-2.5 py-1 font-semibold text-rose-600 hover:bg-rose-50"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
