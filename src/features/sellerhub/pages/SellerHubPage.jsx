import { useCallback, useEffect, useState } from "react";
import Navbar from "../../../components/Navbar";
import SellerHubSidebar from "../components/SellerHubSidebar";
import PostComposer from "../components/PostComposer";
import CommunityPostCard from "../components/CommunityPostCard";
import PostDetailModal from "../components/PostDetailModal";
import MarketplaceUpdateCard from "../components/MarketplaceUpdateCard";
import SellerHubRightWidgets from "../components/SellerHubRightWidgets";
import EditProfileModal from "../components/EditProfileModal";
import {
  createSellerHubPost,
  deleteSellerHubPost,
  getCommunityStats,
  getMySellerProfile,
  getSellerHubPost,
  getSellerProfile,
  getTrendingDiscussions,
  listMarketplaceUpdates,
  listSellerHubPosts,
  listUpdateCategories,
  reportPostContent,
  resolveMediaUrl,
  togglePostBookmark,
  togglePostLike,
  updateSellerHubPost,
  votePostPoll,
} from "../services/sellerHubApi";

const FEED_CATEGORIES = [
  "All",
  "Amazon PPC",
  "FBA & Fees",
  "Returns & RTO",
  "Product Research",
  "Account Health",
  "Growth Strategy",
];

export default function SellerHubPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("feed"); // feed | updates | trending
  const [feedSort, setFeedSort] = useState("latest"); // latest | saved
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedTag, setSelectedTag] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [composerExpanded, setComposerExpanded] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const [posts, setPosts] = useState([]);
  const [postsPage, setPostsPage] = useState(0);
  const [postsHasNext, setPostsHasNext] = useState(false);
  const [loadingFeed, setLoadingFeed] = useState(true);

  const [updates, setUpdates] = useState([]);
  const [updateCategories, setUpdateCategories] = useState([]);
  const [selectedUpdateCategory, setSelectedUpdateCategory] = useState("all");
  const [updatesPage, setUpdatesPage] = useState(0);
  const [updatesHasNext, setUpdatesHasNext] = useState(false);
  const [loadingUpdates, setLoadingUpdates] = useState(true);

  const [trending, setTrending] = useState([]);
  const [stats, setStats] = useState(null);
  const [myProfile, setMyProfile] = useState(null);
  const [loadingWidgets, setLoadingWidgets] = useState(true);

  const [detailPost, setDetailPost] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [profileModal, setProfileModal] = useState(null);
  const [reportTargetId, setReportTargetId] = useState(null);
  const [reportReason, setReportReason] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = useCallback((type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadWidgetsAndProfile = useCallback(async () => {
    setLoadingWidgets(true);
    try {
      const [trRes, stRes, profRes, catsRes, sideUpdRes] = await Promise.allSettled([
        getTrendingDiscussions(6),
        getCommunityStats(),
        getMySellerProfile(),
        listUpdateCategories(),
        listMarketplaceUpdates({ page: 0, size: 5 }),
      ]);
      if (trRes.status === "fulfilled" && Array.isArray(trRes.value)) setTrending(trRes.value);
      if (stRes.status === "fulfilled") setStats(stRes.value);
      if (profRes.status === "fulfilled") setMyProfile(profRes.value);
      if (catsRes.status === "fulfilled" && Array.isArray(catsRes.value)) setUpdateCategories(catsRes.value);
      if (sideUpdRes.status === "fulfilled" && Array.isArray(sideUpdRes.value?.items)) {
        setUpdates((prev) => (prev.length === 0 ? sideUpdRes.value.items : prev));
      }
    } finally {
      setLoadingWidgets(false);
    }
  }, []);

  const loadPostsFeed = useCallback(
    async (page = 0, append = false) => {
      setLoadingFeed(true);
      try {
        const sortParam = activeTab === "trending" ? "trending" : feedSort;
        const res = await listSellerHubPosts({
          sort: sortParam,
          category: selectedCategory !== "All" ? selectedCategory : undefined,
          tag: selectedTag || undefined,
          q: searchQuery || undefined,
          page,
          size: 8,
        });
        const items = Array.isArray(res?.items) ? res.items : [];
        setPosts((prev) => (append ? [...prev, ...items] : items));
        setPostsPage(res?.page ?? page);
        setPostsHasNext(Boolean(res?.hasNext));
      } catch (err) {
        notify("error", err?.response?.data?.message || "Failed to load discussions.");
      } finally {
        setLoadingFeed(false);
      }
    },
    [activeTab, feedSort, notify, searchQuery, selectedCategory, selectedTag]
  );

  const loadMarketplaceUpdates = useCallback(
    async (page = 0, append = false) => {
      setLoadingUpdates(true);
      try {
        const res = await listMarketplaceUpdates({
          category: selectedUpdateCategory !== "all" ? selectedUpdateCategory : undefined,
          q: searchQuery || undefined,
          page,
          size: 8,
        });
        const items = Array.isArray(res?.items) ? res.items : [];
        setUpdates((prev) => (append ? [...prev, ...items] : items));
        setUpdatesPage(res?.page ?? page);
        setUpdatesHasNext(Boolean(res?.hasNext));
      } catch (err) {
        notify("error", err?.response?.data?.message || "Failed to load marketplace updates.");
      } finally {
        setLoadingUpdates(false);
      }
    },
    [notify, searchQuery, selectedUpdateCategory]
  );

  useEffect(() => {
    loadWidgetsAndProfile();
  }, [loadWidgetsAndProfile]);

  useEffect(() => {
    if (activeTab === "feed" || activeTab === "trending") {
      loadPostsFeed(0, false);
    } else if (activeTab === "updates") {
      loadMarketplaceUpdates(0, false);
    }
  }, [activeTab, loadPostsFeed, loadMarketplaceUpdates]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchQuery(searchInput.trim());
  };

  const handleCreatePost = async (payload) => {
    setPublishing(true);
    try {
      const created = await createSellerHubPost(payload);
      setPosts((prev) => [created, ...prev]);
      setStats((s) => (s ? { ...s, totalDiscussions: (s.totalDiscussions || 0) + 1 } : s));
      notify("success", "Post published to Seller Hub!");
      getTrendingDiscussions(6).then((t) => Array.isArray(t) && setTrending(t)).catch(() => {});
      return true;
    } catch (err) {
      notify("error", err?.response?.data?.message || "Could not publish post.");
      return false;
    } finally {
      setPublishing(false);
    }
  };

  const handleSaveEdit = async (postId, patch) => {
    try {
      const updated = await updateSellerHubPost(postId, patch);
      setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
      if (detailPost?.id === postId) setDetailPost(updated);
      notify("success", "Post updated.");
    } catch (err) {
      notify("error", err?.response?.data?.message || "Update failed.");
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      await deleteSellerHubPost(postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      setStats((s) => (s ? { ...s, totalDiscussions: Math.max(0, (s.totalDiscussions || 1) - 1) } : s));
      notify("success", "Post removed.");
    } catch (err) {
      notify("error", err?.response?.data?.message || "Could not delete post.");
    }
  };

  const handleToggleLike = async (postId) => {
    try {
      const res = await togglePostLike(postId);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, likedByCurrentUser: res.liked, likeCount: res.likeCount } : p
        )
      );
    } catch {
      notify("error", "Could not update like.");
    }
  };

  const handleToggleBookmark = async (postId) => {
    try {
      const res = await togglePostBookmark(postId);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, bookmarkedByCurrentUser: res.bookmarked, bookmarkCount: res.bookmarkCount }
            : p
        )
      );
      notify("success", res.bookmarked ? "Saved to your bookmarks." : "Removed from saved posts.");
    } catch {
      notify("error", "Could not update bookmark.");
    }
  };

  const handleVotePoll = async (postId, optionId) => {
    try {
      const updatedPoll = await votePostPoll(postId, optionId);
      setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, poll: updatedPoll } : p)));
      notify("success", "Vote recorded!");
    } catch (err) {
      notify("error", err?.response?.data?.message || "Vote could not be recorded.");
    }
  };

  const handleOpenPostId = async (postId) => {
    const local = posts.find((p) => p.id === postId);
    if (local) {
      setDetailPost(local);
      return;
    }
    try {
      const fetched = await getSellerHubPost(postId);
      setDetailPost(fetched);
    } catch {
      notify("error", "Discussion could not be opened.");
    }
  };

  const handleOpenProfile = async (userId) => {
    try {
      const prof = userId ? await getSellerProfile(userId) : await getMySellerProfile();
      setProfileModal(prof);
    } catch {
      notify("error", "Could not load seller profile.");
    }
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!reportTargetId || !reportReason.trim()) return;
    try {
      await reportPostContent(reportTargetId, reportReason.trim());
      setReportTargetId(null);
      setReportReason("");
      notify("success", "Thank you. Report submitted for admin review.");
    } catch (err) {
      notify("error", err?.response?.data?.message || "Failed to submit report.");
    }
  };

  const handleShare = (post) => {
    const url = `${window.location.origin}/seller-hub?post=${post.id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    notify("success", "Discussion link copied to clipboard.");
  };

  return (
    <div className="ritron-ambient-canvas relative min-h-screen flex flex-col text-slate-900 overflow-x-hidden">
      {/* Flowing Golden Amber & Sky-Pearl Silk Light Waves Behind Frosted Glass Panels */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-24 left-[8%] h-[520px] w-[620px] rounded-full bg-gradient-to-br from-orange-400/35 via-amber-300/30 to-transparent blur-3xl" />
        <div className="absolute -top-16 right-[4%] h-[480px] w-[560px] rounded-full bg-gradient-to-bl from-sky-300/40 via-amber-200/20 to-transparent blur-3xl" />
        <div className="absolute top-[36%] left-[32%] h-[440px] w-[560px] rounded-full bg-gradient-to-tr from-amber-300/35 via-orange-300/25 to-transparent blur-3xl" />
        <div className="absolute -bottom-28 right-[8%] h-[500px] w-[640px] rounded-full bg-gradient-to-tl from-orange-400/40 via-amber-200/30 to-transparent blur-3xl" />
      </div>

      <Navbar sidebarMode />

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-xl px-4 py-2.5 text-xs font-bold shadow-lg text-white ${
            toast.type === "error" ? "bg-rose-600" : "bg-slate-900"
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="relative z-10 mx-auto w-full max-w-[1440px] flex-1 px-3 sm:px-5 lg:px-6 py-4 sm:py-5 flex gap-5">
        <SellerHubSidebar mobileOpen={sidebarOpen} onCloseMobile={() => setSidebarOpen(false)} />

        <div className="flex-1 min-w-0 space-y-4">
          {/* Mobile Navigation Bar */}
          <div className="flex lg:hidden items-center justify-between glass-panel px-4 py-2.5">
            <span className="text-xs font-bold text-orange-700">Seller Hub Navigation</span>
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="glass-pill rounded-lg px-3 py-1 text-xs font-semibold text-orange-700"
            >
              Menu ☰
            </button>
          </div>

          {/* Seller Hub Header Bar */}
          <header className="glass-panel-elevated p-4 sm:p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF9900] to-orange-600 text-white shadow-sm">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950">
                    Seller Hub
                  </h1>
                  <p className="text-xs sm:text-sm font-medium text-slate-700">
                    Connect, Learn, Discuss &amp; Stay Updated
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-56">
                  <input
                    type="search"
                    placeholder="Search discussions, updates..."
                    value={searchInput}
                    onChange={(e) => {
                      setSearchInput(e.target.value);
                      if (!e.target.value) setSearchQuery("");
                    }}
                    className="!rounded-xl !px-3.5 !py-2 text-xs border-white/85 bg-white/70"
                  />
                </form>

                {/* Notification Bell Popover */}
                <div className="relative">
                  <button
                    type="button"
                    aria-label="Recent marketplace notifications"
                    onClick={() => setNotifOpen((v) => !v)}
                    className="glass-pill relative rounded-xl p-2 text-slate-700 hover:text-orange-600"
                  >
                    🔔
                    {updates.length > 0 && (
                      <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-[#FF9900]" />
                    )}
                  </button>
                  {notifOpen && (
                    <div
                      onMouseLeave={() => setNotifOpen(false)}
                      className="absolute right-0 top-11 z-30 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl space-y-2"
                    >
                      <p className="text-xs font-bold text-[#172033]">Recent Marketplace Updates</p>
                      {updates.length === 0 ? (
                        <p className="text-[11px] text-[#64748B]">No recent notices.</p>
                      ) : (
                        updates.slice(0, 3).map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              setActiveTab("updates");
                            }}
                            className="block w-full rounded-xl bg-[#F7F8FA] p-2 text-left text-[11px] hover:bg-orange-50"
                          >
                            <p className="font-semibold text-[#172033] line-clamp-1">{u.headline}</p>
                            <p className="text-[#64748B]">{u.publicationDate}</p>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenProfile(null)}
                  title={myProfile?.email ? `Signed in as ${myProfile.email} — Click to set Name & Photo` : "Set Name & Profile Photo"}
                  className="glass-pill inline-flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-900 hover:text-orange-700"
                >
                  {myProfile?.avatarUrl ? (
                    <img
                      src={resolveMediaUrl(myProfile.avatarUrl)}
                      alt={myProfile?.displayName || "Profile"}
                      className="h-6 w-6 rounded-full object-cover border border-orange-300 shrink-0"
                    />
                  ) : (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-[11px] font-bold text-white shrink-0">
                      {(myProfile?.displayName || myProfile?.email || "S").charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="max-w-[140px] truncate">
                    {myProfile?.displayName || myProfile?.email || "Set Profile"}
                  </span>
                  <span className="text-[10px] font-semibold text-orange-700">✎</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("feed");
                    setComposerExpanded(true);
                  }}
                  className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-orange-500/25 hover:brightness-105 transition"
                >
                  + Create Post
                </button>
              </div>
            </div>

            {/* 3 Main Tabs + Quick Bookmarks Pill */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/75 pt-3">
              <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                {[
                  { id: "feed", label: "Community Feed", icon: "💬" },
                  { id: "updates", label: "Marketplace Updates", icon: "📰" },
                  { id: "trending", label: "Trending Discussions", icon: "📈" },
                ].map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 border-b-2 pb-2 text-xs sm:text-sm font-bold transition ${
                        active
                          ? "border-[#FF9900] text-orange-700"
                          : "border-transparent text-slate-700 hover:text-slate-950"
                      }`}
                    >
                      <span>{tab.icon}</span>
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {activeTab === "feed" && (
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setFeedSort(feedSort === "saved" ? "latest" : "saved")}
                    className={`rounded-full px-3 py-1 font-semibold border transition ${
                      feedSort === "saved"
                        ? "border-[#FF9900] bg-orange-50 text-orange-700"
                        : "border-slate-200 bg-white text-[#64748B] hover:text-[#172033]"
                    }`}
                  >
                    🔖 {feedSort === "saved" ? "Viewing Saved" : "Saved Posts"}
                  </button>
                </div>
              )}
            </div>
          </header>

          {/* Main 2-Column Content Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Primary Feed / Updates / Trending Column */}
            <main className="xl:col-span-8 space-y-4">
              {activeTab === "feed" && (
                <>
                  <PostComposer
                    sellerName={myProfile?.displayName || "Seller"}
                    avatarUrl={myProfile?.avatarUrl}
                    expanded={composerExpanded}
                    onExpandChange={setComposerExpanded}
                    onPublish={handleCreatePost}
                    submitting={publishing}
                    onNotify={notify}
                  />

                  {/* Category & Active Tag Filter Chips */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {FEED_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                          selectedCategory === cat
                            ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-xs"
                            : "glass-pill text-slate-700 hover:text-orange-700"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                    {selectedTag && (
                      <button
                        type="button"
                        onClick={() => setSelectedTag("")}
                        className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800"
                      >
                        Tag: #{selectedTag} ✕
                      </button>
                    )}
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          setSearchInput("");
                        }}
                        className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800"
                      >
                        Search: &ldquo;{searchQuery}&rdquo; ✕
                      </button>
                    )}
                  </div>
                </>
              )}

              {/* Community Feed / Trending Tab View */}
              {(activeTab === "feed" || activeTab === "trending") && (
                <>
                  {loadingFeed && posts.length === 0 ? (
                    <div className="space-y-3">
                      <div className="h-44 glass-panel animate-pulse" />
                      <div className="h-44 glass-panel animate-pulse" />
                    </div>
                  ) : posts.length === 0 ? (
                    <div className="glass-panel p-10 text-center space-y-2">
                      <p className="text-base font-bold text-[#172033]">No discussions found</p>
                      <p className="text-xs text-[#64748B]">
                        Try clearing filters or start a new seller discussion using Create Post.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {posts.map((p) => (
                        <CommunityPostCard
                          key={p.id}
                          post={p}
                          onOpenDetail={setDetailPost}
                          onToggleLike={handleToggleLike}
                          onToggleBookmark={handleToggleBookmark}
                          onVotePoll={handleVotePoll}
                          onTagClick={(tag) => {
                            setActiveTab("feed");
                            setSelectedTag(tag);
                          }}
                          onOpenProfile={handleOpenProfile}
                          onEditRequest={setEditingPost}
                          onDeleteRequest={handleDeletePost}
                          onReportRequest={setReportTargetId}
                          onShare={handleShare}
                        />
                      ))}

                      {postsHasNext && (
                        <div className="pt-2 text-center">
                          <button
                            type="button"
                            onClick={() => loadPostsFeed(postsPage + 1, true)}
                            disabled={loadingFeed}
                            className="rounded-xl border border-slate-200 bg-white px-5 py-2 text-xs font-bold text-[#172033] hover:border-[#FF9900]"
                          >
                            {loadingFeed ? "Loading..." : "Load More Discussions"}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

              {/* Marketplace Updates Tab View */}
              {activeTab === "updates" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedUpdateCategory("all")}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                        selectedUpdateCategory === "all"
                          ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-xs"
                          : "glass-pill text-slate-700"
                      }`}
                    >
                      All Categories
                    </button>
                    {updateCategories.map((c) => (
                      <button
                        key={c.slug}
                        type="button"
                        onClick={() => setSelectedUpdateCategory(c.slug)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                          selectedUpdateCategory === c.slug
                            ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-xs"
                            : "glass-pill text-slate-700"
                        }`}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>

                  {loadingUpdates && updates.length === 0 ? (
                    <div className="space-y-3">
                      <div className="h-36 glass-panel animate-pulse" />
                      <div className="h-36 glass-panel animate-pulse" />
                    </div>
                  ) : updates.length === 0 ? (
                    <div className="glass-panel p-10 text-center space-y-2">
                      <p className="text-base font-bold text-[#172033]">No marketplace updates yet</p>
                      <p className="text-xs text-[#64748B]">
                        Verified policy and fee announcements published by administrators will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {updates.map((u) => (
                        <MarketplaceUpdateCard key={u.id} update={u} onNotify={notify} />
                      ))}
                      {updatesHasNext && (
                        <div className="pt-2 text-center">
                          <button
                            type="button"
                            onClick={() => loadMarketplaceUpdates(updatesPage + 1, true)}
                            disabled={loadingUpdates}
                            className="rounded-xl border border-slate-200 bg-white px-5 py-2 text-xs font-bold text-[#172033]"
                          >
                            {loadingUpdates ? "Loading..." : "Load More Updates"}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </main>

            {/* Right Sidebar Widgets Column */}
            <div className="xl:col-span-4">
              <SellerHubRightWidgets
                updates={updates}
                trending={trending}
                stats={stats}
                loading={loadingWidgets}
                onViewAllUpdates={() => setActiveTab("updates")}
                onViewAllTrending={() => setActiveTab("trending")}
                onSelectPostId={handleOpenPostId}
                onSelectUpdate={() => setActiveTab("updates")}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <PostDetailModal
        post={detailPost}
        editingPost={editingPost}
        onClose={() => {
          setDetailPost(null);
          setEditingPost(null);
        }}
        onSaveEdit={handleSaveEdit}
        onCommentCountChange={(postId, count) => {
          setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, commentCount: count } : p)));
          getTrendingDiscussions(6).then((t) => Array.isArray(t) && setTrending(t)).catch(() => {});
        }}
        onNotify={notify}
      />

      <EditProfileModal
        profile={profileModal}
        onClose={() => setProfileModal(null)}
        onSaved={(updated) => {
          setMyProfile(updated);
          setPosts((prev) =>
            prev.map((p) =>
              p.authorId === updated.userId
                ? {
                    ...p,
                    authorName: updated.displayName,
                    authorAvatarUrl: updated.avatarUrl,
                  }
                : p
            )
          );
          setDetailPost((d) =>
            d && d.authorId === updated.userId
              ? { ...d, authorName: updated.displayName, authorAvatarUrl: updated.avatarUrl }
              : d
          );
        }}
        onNotify={notify}
      />

      {reportTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSubmitReport}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-3"
          >
            <h3 className="text-base font-bold text-[#172033]">Report Post</h3>
            <p className="text-xs text-[#64748B]">
              Let admins know why this content violates seller community guidelines.
            </p>
            <textarea
              rows={3}
              required
              placeholder="Spam, misleading claims, harassment..."
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="!rounded-xl !px-3.5 !py-2 text-xs border-slate-200"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setReportTargetId(null);
                  setReportReason("");
                }}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
