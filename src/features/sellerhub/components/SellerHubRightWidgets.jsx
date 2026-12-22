export default function SellerHubRightWidgets({
  updates,
  trending,
  stats,
  loading,
  onViewAllUpdates,
  onViewAllTrending,
  onSelectPostId,
  onSelectUpdate,
}) {
  return (
    <aside className="space-y-4">
      {/* Widget 1: Latest Marketplace Updates */}
      <div className="glass-panel p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#172033] flex items-center gap-1.5">
            <span className="text-[#FF9900]">📣</span>
            <span>Marketplace Updates</span>
          </h3>
          <button
            type="button"
            onClick={onViewAllUpdates}
            className="text-xs font-bold text-[#FF9900] hover:text-orange-700"
          >
            View All →
          </button>
        </div>

        {loading ? (
          <div className="space-y-2">
            <div className="h-12 rounded-xl bg-slate-100 animate-pulse" />
            <div className="h-12 rounded-xl bg-slate-100 animate-pulse" />
          </div>
        ) : updates.length === 0 ? (
          <p className="text-xs text-[#64748B] py-2">
            No marketplace updates published yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {updates.slice(0, 3).map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => onSelectUpdate?.(u)}
                className="block w-full rounded-xl border border-white/85 bg-white/55 p-2.5 text-left hover:border-orange-300/80 hover:bg-white/80 transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold text-slate-900 line-clamp-2">{u.headline}</p>
                  {(u.badgeLabel || u.sampleDemo) && (
                    <span
                      className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                        u.sampleDemo
                          ? "bg-slate-200 text-slate-800"
                          : "bg-[#FF9900] text-white"
                      }`}
                    >
                      {u.sampleDemo ? "Sample" : u.badgeLabel}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[11px] font-medium text-slate-700">
                  {u.marketplace} • {u.publicationDate}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Widget 2: Trending Discussions (Live DB Engagement) */}
      <div className="glass-panel p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#172033] flex items-center gap-1.5">
            <span className="text-[#FF9900]">🔥</span>
            <span>Trending Discussions</span>
          </h3>
          <button
            type="button"
            onClick={onViewAllTrending}
            className="text-xs font-bold text-[#FF9900] hover:text-orange-700"
          >
            View All →
          </button>
        </div>

        {loading ? (
          <div className="space-y-2">
            <div className="h-10 rounded-xl bg-slate-100 animate-pulse" />
            <div className="h-10 rounded-xl bg-slate-100 animate-pulse" />
          </div>
        ) : trending.length === 0 ? (
          <p className="text-xs text-[#64748B] py-2">
            No active discussions yet. Start the first thread!
          </p>
        ) : (
          <div className="space-y-2">
            {trending.slice(0, 4).map((t, idx) => (
              <button
                key={t.postId}
                type="button"
                onClick={() => onSelectPostId?.(t.postId)}
                className="flex w-full items-center justify-between gap-2.5 rounded-xl border border-white/85 bg-white/55 px-3 py-2 text-left hover:border-orange-300/80 hover:bg-white/80 transition"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-orange-100 text-[11px] font-bold text-orange-700">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">{t.title}</p>
                    <p className="text-[10px] font-medium text-slate-700 truncate">{t.category}</p>
                  </div>
                </div>
                <span className="shrink-0 text-[11px] font-bold text-slate-700 tabular-nums">
                  💬 {t.commentCount}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Widget 3: Real DB-Backed Community Statistics */}
      <div className="glass-panel p-4 space-y-3">
        <h3 className="text-sm font-bold text-[#172033] flex items-center gap-1.5">
          <span className="text-[#FF9900]">👥</span>
          <span>Community Stats</span>
        </h3>
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-white/90 bg-white/75 p-2.5 text-center">
            <p className="text-base font-extrabold text-slate-950 tabular-nums">
              {stats?.registeredSellers ?? 0}
            </p>
            <p className="text-[10px] font-semibold text-slate-700">Sellers</p>
          </div>
          <div className="rounded-xl border border-white/90 bg-white/75 p-2.5 text-center">
            <p className="text-base font-extrabold text-slate-950 tabular-nums">
              {stats?.totalDiscussions ?? 0}
            </p>
            <p className="text-[10px] font-semibold text-slate-700">Discussions</p>
          </div>
          <div className="rounded-xl border border-white/90 bg-white/75 p-2.5 text-center">
            <p className="text-base font-extrabold text-slate-950 tabular-nums">
              {stats?.publishedUpdates ?? 0}
            </p>
            <p className="text-[10px] font-semibold text-slate-700">Updates</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
