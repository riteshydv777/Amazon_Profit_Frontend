import { useEffect, useState } from "react";
import {
  addPostComment,
  deletePostComment,
  listPostComments,
  resolveMediaUrl,
} from "../services/sellerHubApi";
import { formatRelativeTime } from "./CommunityPostCard";

export default function PostDetailModal({
  post,
  editingPost,
  onClose,
  onSaveEdit,
  onCommentCountChange,
  onNotify,
}) {
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const target = editingPost || post;

  useEffect(() => {
    if (!target) return;
    if (editingPost) {
      setEditTitle(editingPost.title || "");
      setEditContent(editingPost.content || "");
      return;
    }
    setLoadingComments(true);
    listPostComments(target.id)
      .then((list) => setComments(Array.isArray(list) ? list : []))
      .catch(() => setComments([]))
      .finally(() => setLoadingComments(false));
  }, [target, editingPost]);

  if (!target) return null;

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || submittingComment) return;
    setSubmittingComment(true);
    try {
      const created = await addPostComment(target.id, commentText.trim());
      const next = [...comments, created];
      setComments(next);
      setCommentText("");
      onCommentCountChange?.(target.id, next.length);
    } catch (err) {
      onNotify?.("error", err?.response?.data?.message || "Failed to add comment.");
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await deletePostComment(commentId);
      const next = comments.filter((c) => c.id !== commentId);
      setComments(next);
      onCommentCountChange?.(target.id, next.length);
      onNotify?.("success", "Comment deleted.");
    } catch (err) {
      onNotify?.("error", err?.response?.data?.message || "Could not delete comment.");
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editTitle.trim() || !editContent.trim()) return;
    setSavingEdit(true);
    try {
      await onSaveEdit?.(editingPost.id, {
        title: editTitle.trim(),
        content: editContent.trim(),
      });
      onClose?.();
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FF9900]">
              {editingPost ? "Edit Your Post" : `${target.category} • Discussion`}
            </p>
            <h3 className="text-lg font-bold text-[#172033] mt-0.5">
              {editingPost ? "Update Post Details" : target.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            ✕
          </button>
        </div>

        {editingPost ? (
          <form onSubmit={handleEditSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Title</label>
              <input
                type="text"
                value={editTitle}
                maxLength={220}
                onChange={(e) => setEditTitle(e.target.value)}
                className="!rounded-xl !px-3.5 !py-2 text-sm border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
              <textarea
                rows={5}
                value={editContent}
                maxLength={8000}
                onChange={(e) => setEditContent(e.target.value)}
                className="!rounded-xl !px-3.5 !py-2 text-sm border-slate-200"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="rounded-xl bg-[#FF9900] px-5 py-2 text-xs font-bold text-white hover:bg-orange-600"
              >
                {savingEdit ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="space-y-3">
              <p className="text-xs text-[#64748B]">
                Posted by <strong className="text-[#172033]">{target.authorName}</strong> ({target.authorSellerType}) • {formatRelativeTime(target.createdAt)}
              </p>
              <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                {target.content}
              </p>
              {target.imageUrl && (
                <img
                  src={resolveMediaUrl(target.imageUrl)}
                  alt={target.title}
                  className="max-h-80 w-full rounded-xl border border-slate-200 object-contain bg-slate-50"
                />
              )}
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-3">
              <h4 className="text-sm font-bold text-[#172033]">
                Seller Comments ({comments.length})
              </h4>

              <form onSubmit={handleAddComment} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Write a helpful reply or share your numbers..."
                  value={commentText}
                  maxLength={2500}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="flex-1 !rounded-xl !px-3.5 !py-2 text-xs border-slate-200"
                />
                <button
                  type="submit"
                  disabled={submittingComment || !commentText.trim()}
                  className="rounded-xl bg-[#FF9900] px-4 py-2 text-xs font-bold text-white hover:bg-orange-600 shrink-0"
                >
                  {submittingComment ? "Posting..." : "Reply"}
                </button>
              </form>

              {loadingComments ? (
                <div className="space-y-2 py-2">
                  <div className="h-12 rounded-xl bg-slate-100 animate-pulse" />
                  <div className="h-12 rounded-xl bg-slate-100 animate-pulse" />
                </div>
              ) : comments.length === 0 ? (
                <p className="text-xs text-[#64748B] py-3">
                  No replies yet. Start the discussion with your insight.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {comments.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl border border-slate-200/80 bg-[#F7F8FA] p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#172033]">
                          {c.authorName}{" "}
                          <span className="font-normal text-[#64748B]">
                            • {c.authorSellerType} • {formatRelativeTime(c.createdAt)}
                          </span>
                        </span>
                        {c.ownedByCurrentUser && (
                          <button
                            type="button"
                            onClick={() => handleDeleteComment(c.id)}
                            className="text-[11px] font-semibold text-rose-600 hover:underline"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                      <p className="text-slate-700 leading-relaxed">{c.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
