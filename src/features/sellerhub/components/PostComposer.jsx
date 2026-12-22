import { useRef, useState } from "react";
import { resolveMediaUrl, uploadSellerHubImage } from "../services/sellerHubApi";

const CATEGORIES = [
  "Amazon PPC",
  "FBA & Fees",
  "Returns & RTO",
  "Product Research",
  "Account Health",
  "Growth Strategy",
];

const POST_TYPES = [
  { id: "DISCUSSION", label: "Discussion" },
  { id: "QUESTION", label: "Ask a Question" },
  { id: "EXPERIENCE", label: "Experience" },
  { id: "SUCCESS_STORY", label: "Success Story" },
  { id: "POLL", label: "Poll" },
];

export default function PostComposer({
  sellerName,
  avatarUrl,
  expanded,
  onExpandChange,
  onPublish,
  submitting,
  onNotify,
}) {
  const fileRef = useRef(null);
  const [postType, setPostType] = useState("DISCUSSION");
  const [category, setCategory] = useState("Amazon PPC");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState(["Amazon PPC"]);
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingImg, setUploadingImg] = useState(false);
  const [showPoll, setShowPoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState(["", ""]);

  const initial = (sellerName || "S").charAt(0).toUpperCase();

  const openWithMode = (mode) => {
    onExpandChange(true);
    setPostType(mode);
    setShowPoll(mode === "POLL");
  };

  const handleAddTag = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const cleaned = tagInput.replace(",", "").trim();
      if (cleaned && !tags.includes(cleaned) && tags.length < 6) {
        setTags([...tags, cleaned]);
      }
      setTagInput("");
    }
  };

  const handleImagePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      onNotify?.("error", "Image size must be under 5 MB.");
      return;
    }
    setUploadingImg(true);
    try {
      const res = await uploadSellerHubImage(file);
      if (res?.imageUrl) {
        setImageUrl(res.imageUrl);
        onExpandChange(true);
        onNotify?.("success", "Image attached cleanly.");
      }
    } catch (err) {
      onNotify?.("error", err?.response?.data?.message || "Image upload failed.");
    } finally {
      setUploadingImg(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      onNotify?.("error", "Please enter both a title and post description.");
      return;
    }
    const cleanPollOpts = showPoll
      ? pollOptions.map((o) => o.trim()).filter(Boolean)
      : [];
    if (showPoll && cleanPollOpts.length < 2) {
      onNotify?.("error", "Please enter at least 2 poll options.");
      return;
    }

    const ok = await onPublish({
      title: title.trim(),
      content: content.trim(),
      postType: showPoll ? "POLL" : postType,
      category,
      imageUrl: imageUrl || null,
      tags,
      pollQuestion: showPoll ? pollQuestion.trim() || title.trim() : null,
      pollOptions: showPoll ? cleanPollOpts : null,
    });
    if (ok) {
      setTitle("");
      setContent("");
      setTags([]);
      setImageUrl("");
      setShowPoll(false);
      setPollQuestion("");
      setPollOptions(["", ""]);
      setPostType("DISCUSSION");
      onExpandChange(false);
    }
  };

  return (
    <div className="glass-panel p-4 sm:p-5">
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleImagePick}
        className="hidden"
      />

      {!expanded ? (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            {avatarUrl ? (
              <img
                src={resolveMediaUrl(avatarUrl)}
                alt={sellerName}
                className="h-9 w-9 rounded-full object-cover border border-orange-200 shrink-0"
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-xs font-bold text-white shadow-xs">
                {initial}
              </div>
            )}
            <button
              type="button"
              onClick={() => openWithMode("DISCUSSION")}
              className="flex-1 rounded-xl border border-white/85 bg-white/60 px-4 py-2.5 text-left text-xs sm:text-sm text-slate-600 hover:border-orange-300 hover:bg-white/85 transition"
            >
              Share a question, experience, or insight with other sellers...
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/75">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="glass-pill inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-orange-700 transition"
              >
                <span>🖼</span>
                <span>{uploadingImg ? "Uploading..." : "Photo"}</span>
              </button>
              <button
                type="button"
                onClick={() => openWithMode("POLL")}
                className="glass-pill inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-orange-700 transition"
              >
                <span>📊</span>
                <span>Poll</span>
              </button>
              <button
                type="button"
                onClick={() => openWithMode("QUESTION")}
                className="glass-pill inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-orange-700 transition"
              >
                <span>❓</span>
                <span>Ask a Question</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => openWithMode("DISCUSSION")}
              className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-1.5 text-xs font-bold text-white shadow-sm shadow-orange-500/25 hover:brightness-105 transition"
            >
              Post
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {POST_TYPES.map((pt) => (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => {
                    setPostType(pt.id);
                    setShowPoll(pt.id === "POLL");
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    postType === pt.id
                      ? "bg-[#FF9900] text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-orange-50 hover:text-orange-700"
                  }`}
                >
                  {pt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onExpandChange(false)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Cancel
            </button>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <input
                type="text"
                placeholder="Write a clear discussion title..."
                value={title}
                maxLength={220}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full !rounded-xl !px-3.5 !py-2 text-sm border-slate-200 focus:!border-[#FF9900]"
              />
            </div>
            <div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Discussion Category"
                className="w-full !rounded-xl !px-3 !py-2 text-xs font-semibold border-slate-200"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <textarea
            rows={3}
            placeholder="Describe your metrics, strategy, or question clearly (avoid sharing confidential customer PII)..."
            value={content}
            maxLength={8000}
            onChange={(e) => setContent(e.target.value)}
            className="w-full !rounded-xl !px-3.5 !py-2.5 text-sm border-slate-200 focus:!border-[#FF9900]"
          />

          {imageUrl && (
            <div className="relative inline-block">
              <img
                src={resolveMediaUrl(imageUrl)}
                alt="Attached post preview"
                className="max-h-44 rounded-xl border border-slate-200 object-cover"
              />
              <button
                type="button"
                onClick={() => setImageUrl("")}
                className="absolute top-1.5 right-1.5 rounded-full bg-slate-900/80 px-2 py-0.5 text-[11px] font-bold text-white"
              >
                ✕
              </button>
            </div>
          )}

          {showPoll && (
            <div className="rounded-xl border border-orange-200 bg-orange-50/45 p-3 space-y-2">
              <p className="text-xs font-bold text-[#172033]">Seller Poll Options</p>
              <input
                type="text"
                placeholder="Poll question (optional — defaults to post title)"
                value={pollQuestion}
                onChange={(e) => setPollQuestion(e.target.value)}
                className="!rounded-lg !px-3 !py-1.5 text-xs border-orange-200"
              />
              <div className="space-y-1.5">
                {pollOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder={`Option ${idx + 1}`}
                      value={opt}
                      onChange={(e) => {
                        const copy = [...pollOptions];
                        copy[idx] = e.target.value;
                        setPollOptions(copy);
                      }}
                      className="!rounded-lg !px-3 !py-1.5 text-xs border-slate-200"
                    />
                    {pollOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() => setPollOptions(pollOptions.filter((_, i) => i !== idx))}
                        className="text-xs text-slate-400 hover:text-rose-600 px-1.5"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {pollOptions.length < 6 && (
                <button
                  type="button"
                  onClick={() => setPollOptions([...pollOptions, ""])}
                  className="text-xs font-semibold text-orange-700 hover:text-orange-800"
                >
                  + Add Poll Option
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            {tags.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1 rounded-full bg-orange-50 border border-orange-200 px-2.5 py-0.5 text-[11px] font-semibold text-orange-700"
              >
                #{t}
                <button
                  type="button"
                  onClick={() => setTags(tags.filter((x) => x !== t))}
                  className="text-orange-500 hover:text-orange-800"
                >
                  ×
                </button>
              </span>
            ))}
            <input
              type="text"
              placeholder="Add tag + Enter (e.g. FBA, ACOS)"
              value={tagInput}
              onKeyDown={handleAddTag}
              onChange={(e) => setTagInput(e.target.value)}
              className="!w-48 !rounded-full !px-3 !py-1 text-xs border-slate-200"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploadingImg}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-orange-300"
              >
                {uploadingImg ? "Uploading..." : "Attach Photo"}
              </button>
              <button
                type="button"
                onClick={() => setShowPoll((v) => !v)}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-orange-300"
              >
                {showPoll ? "Remove Poll" : "Add Poll"}
              </button>
            </div>
            <button
              type="submit"
              disabled={submitting || uploadingImg}
              className="rounded-xl bg-[#FF9900] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-orange-600 transition"
            >
              {submitting ? "Publishing..." : "Publish Post"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
