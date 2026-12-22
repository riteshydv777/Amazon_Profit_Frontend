import { useState } from "react";
import { resolveMediaUrl } from "../services/sellerHubApi";

const TYPE_STYLE = {
  DISCUSSION: { label: "Discussion", cls: "bg-orange-50 text-orange-700 border-orange-200" },
  QUESTION: { label: "Question", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  EXPERIENCE: { label: "Experience", cls: "bg-slate-100 text-slate-700 border-slate-200" },
  SUCCESS_STORY: { label: "Success Story", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  POLL: { label: "Poll", cls: "bg-orange-50 text-orange-800 border-orange-200" },
};

export function formatRelativeTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
  if (diffSec < 60) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function CommunityPostCard({
  post,
  onOpenDetail,
  onToggleLike,
  onToggleBookmark,
  onVotePoll,
  onTagClick,
  onOpenProfile,
  onEditRequest,
  onDeleteRequest,
  onReportRequest,
  onShare,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [votingOptionId, setVotingOptionId] = useState(null);
  const typeMeta = TYPE_STYLE[post.postType] || TYPE_STYLE.DISCUSSION;
  const initial = (post.authorName || "S").charAt(0).toUpperCase();

  const handleVote = async (optId) => {
    if (post.poll?.selectedOptionId || votingOptionId) return;
    setVotingOptionId(optId);
    try {
      await onVotePoll(post.id, optId);
    } finally {
      setVotingOptionId(null);
    }
  };

  return (
    <article className="glass-panel p-5 hover:border-orange-300/80 transition">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onOpenProfile?.(post.authorId)}
            className="shrink-0"
            title="View seller profile"
          >
            {post.authorAvatarUrl ? (
              <img
                src={resolveMediaUrl(post.authorAvatarUrl)}
                alt={post.authorName}
                className="h-10 w-10 rounded-full object-cover border border-orange-200"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#FF9900] to-orange-600 text-sm font-bold text-white">
                {initial}
              </div>
            )}
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onOpenProfile?.(post.authorId)}
                className="text-sm font-bold text-[#172033] hover:text-orange-600 truncate"
              >
                {post.authorName}
              </button>
              {post.authorVerified && (
                <span
                  className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[9px] font-bold text-white"
                  title="Verified Member"
                >
                  ✓
                </span>
              )}
              {post.sampleDemo && (
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                  Sample
                </span>
              )}
            </div>
            <p className="text-[11px] font-medium text-slate-700 truncate">
              {post.authorSellerType} • {post.category} • {formatRelativeTime(post.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 relative">
          <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${typeMeta.cls}`}>
            {typeMeta.label}
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="More post options"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            •••
          </button>
          {menuOpen && (
            <div
              onMouseLeave={() => setMenuOpen(false)}
              className="absolute right-0 top-8 z-20 w-40 rounded-xl border border-slate-200 bg-white py-1 shadow-lg text-xs"
            >
              {post.ownedByCurrentUser && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onEditRequest?.(post);
                    }}
                    className="block w-full px-3 py-1.5 text-left font-medium text-slate-700 hover:bg-orange-50 hover:text-orange-700"
                  >
                    Edit Post
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onDeleteRequest?.(post.id);
                    }}
                    className="block w-full px-3 py-1.5 text-left font-medium text-rose-600 hover:bg-rose-50"
                  >
                    Delete Post
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onReportRequest?.(post.id);
                }}
                className="block w-full px-3 py-1.5 text-left font-medium text-slate-600 hover:bg-slate-50"
              >
                Report Content
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="mt-3 space-y-2">
        <button
          type="button"
          onClick={() => onOpenDetail?.(post)}
          className="text-left text-base font-bold text-slate-950 hover:text-orange-700 transition leading-snug"
        >
          {post.title}
        </button>
        <p className="text-sm font-normal leading-relaxed text-slate-800 whitespace-pre-line line-clamp-4">
          {post.content}
        </p>

        {post.imageUrl && (
          <img
            src={resolveMediaUrl(post.imageUrl)}
            alt={post.title}
            onClick={() => onOpenDetail?.(post)}
            className="mt-2 max-h-72 w-full rounded-xl border border-slate-200 object-cover cursor-pointer"
          />
        )}

        {/* Interactive Poll */}
        {post.poll && Array.isArray(post.poll.options) && (
          <div className="mt-3 rounded-xl border border-white/85 bg-white/55 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-[#172033]">
              <span>{post.poll.question}</span>
              <span className="text-[11px] font-medium text-[#64748B]">
                {post.poll.totalVotes} vote{post.poll.totalVotes === 1 ? "" : "s"}
              </span>
            </div>
            <div className="space-y-1.5">
              {post.poll.options.map((opt) => {
                const selected = post.poll.selectedOptionId === opt.id;
                const votedAny = Boolean(post.poll.selectedOptionId);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={votedAny || Boolean(votingOptionId)}
                    onClick={() => handleVote(opt.id)}
                    className={`relative w-full overflow-hidden rounded-xl border px-3 py-2 text-left text-xs transition ${
                      selected
                        ? "border-[#FF9900] bg-orange-50/90 font-bold text-orange-900"
                        : "border-slate-200 bg-white text-slate-700 hover:border-orange-300"
                    }`}
                  >
                    {votedAny && (
                      <span
                        className="absolute inset-y-0 left-0 bg-orange-500/15 transition-all"
                        style={{ width: `${opt.percentage || 0}%` }}
                      />
                    )}
                    <span className="relative z-10 flex items-center justify-between gap-2">
                      <span>{opt.optionText}</span>
                      {votedAny && (
                        <span className="font-semibold text-orange-700 tabular-nums">
                          {opt.percentage}% ({opt.voteCount})
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tags */}
        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {post.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onTagClick?.(tag)}
                className="rounded-full bg-orange-50/90 border border-orange-200/70 px-2.5 py-0.5 text-[11px] font-medium text-orange-700 hover:bg-orange-100 transition"
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Footer Action Bar */}
      <div className="mt-4 pt-3 border-t border-white/75 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onToggleLike?.(post.id)}
            className={`inline-flex items-center gap-1.5 transition ${
              post.likedByCurrentUser ? "text-[#FF9900]" : "hover:text-[#172033]"
            }`}
          >
            <span>{post.likedByCurrentUser ? "👍" : "👍🏻"}</span>
            <span>{post.likeCount}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenDetail?.(post)}
            className="inline-flex items-center gap-1.5 hover:text-[#172033] transition"
          >
            <span>💬</span>
            <span>{post.commentCount} Comments</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleBookmark?.(post.id)}
            className={`inline-flex items-center gap-1.5 transition ${
              post.bookmarkedByCurrentUser ? "text-[#FF9900]" : "hover:text-[#172033]"
            }`}
          >
            <span>{post.bookmarkedByCurrentUser ? "🔖 Saved" : "🔖 Save"}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onShare?.(post)}
          className="inline-flex items-center gap-1 hover:text-[#172033] transition"
        >
          <span>↗ Share</span>
        </button>
      </div>
    </article>
  );
}
