import { useEffect, useState } from "react";
import { resolveMediaUrl, updateMySellerProfile, uploadSellerHubImage } from "../services/sellerHubApi";

const SELLER_TYPES = [
  { value: "PRIVATE_LABEL", label: "Private Label Seller" },
  { value: "WHOLESALE", label: "Wholesale Seller" },
  { value: "RESELLER", label: "Reseller" },
  { value: "BRAND_OWNER", label: "Brand Owner" },
  { value: "D2C_BRAND", label: "D2C Brand" },
  { value: "NEW_SELLER", label: "New Seller" },
];

export default function EditProfileModal({ profile, onClose, onSaved, onNotify }) {
  const [displayName, setDisplayName] = useState("");
  const [sellerType, setSellerType] = useState("PRIVATE_LABEL");
  const [primaryMarketplace, setPrimaryMarketplace] = useState("Amazon IN");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.displayName || "");
    setSellerType(profile.sellerType || "PRIVATE_LABEL");
    setPrimaryMarketplace(profile.primaryMarketplace || "Amazon IN");
    setBio(profile.bio || "");
    setAvatarUrl(profile.avatarUrl || "");
  }, [profile]);

  if (!profile) return null;

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      onNotify?.("error", "Profile picture must be under 5 MB (PNG, JPG, WEBP).");
      return;
    }
    setUploadingPhoto(true);
    try {
      const res = await uploadSellerHubImage(file);
      if (res?.imageUrl) {
        setAvatarUrl(res.imageUrl);
        onNotify?.("success", "Photo uploaded! Click Save Profile to apply.");
      }
    } catch (err) {
      onNotify?.("error", err?.response?.data?.message || "Avatar upload failed.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!profile.editableByCurrentUser) {
      onClose?.();
      return;
    }
    if (!displayName.trim()) {
      onNotify?.("error", "Please enter your display name.");
      return;
    }
    setSaving(true);
    try {
      const updated = await updateMySellerProfile({
        displayName: displayName.trim(),
        sellerType,
        primaryMarketplace: primaryMarketplace.trim(),
        bio: bio.trim(),
        avatarUrl: avatarUrl || "",
      });
      onSaved?.(updated);
      onNotify?.("success", "Name & profile photo updated.");
      onClose?.();
    } catch (err) {
      onNotify?.("error", err?.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4 text-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {profile.editableByCurrentUser ? "Your Seller Hub Account" : profile.displayName}
            </h3>
            {profile.editableByCurrentUser && profile.email && (
              <p className="text-[11px] font-medium text-slate-600 mt-0.5">
                Signed in as <strong className="text-orange-700">{profile.email}</strong>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="flex items-center gap-3">
            {avatarUrl ? (
              <img
                src={resolveMediaUrl(avatarUrl)}
                alt={displayName}
                className="h-14 w-14 rounded-full object-cover border-2 border-orange-300 shadow-xs"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-lg font-bold text-white shadow-xs">
                {(displayName || "S").charAt(0).toUpperCase()}
              </div>
            )}
            {profile.editableByCurrentUser && (
              <div className="flex flex-wrap items-center gap-2">
                <label className="cursor-pointer rounded-xl border border-orange-200 bg-orange-50 px-3 py-1.5 font-bold text-orange-800 hover:bg-orange-100 transition">
                  {uploadingPhoto ? "Uploading..." : "Upload Profile Pic"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleAvatarUpload}
                    disabled={uploadingPhoto}
                    className="hidden"
                  />
                </label>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setAvatarUrl("")}
                    className="rounded-xl border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Remove
                  </button>
                )}
              </div>
            )}
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1">Display Name</label>
            <input
              type="text"
              required
              disabled={!profile.editableByCurrentUser}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Enter your name or store name"
              className="!rounded-xl !px-3 !py-2 text-xs text-slate-900 border-slate-300"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-bold text-slate-800 mb-1">Seller Type</label>
              <select
                disabled={!profile.editableByCurrentUser}
                value={sellerType}
                onChange={(e) => setSellerType(e.target.value)}
                className="!rounded-xl !px-3 !py-2 text-xs text-slate-900 border-slate-300"
              >
                {SELLER_TYPES.map((st) => (
                  <option key={st.value} value={st.value}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-800 mb-1">Marketplace</label>
              <input
                type="text"
                disabled={!profile.editableByCurrentUser}
                value={primaryMarketplace}
                onChange={(e) => setPrimaryMarketplace(e.target.value)}
                className="!rounded-xl !px-3 !py-2 text-xs text-slate-900 border-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1">Bio / Categories</label>
            <textarea
              rows={3}
              disabled={!profile.editableByCurrentUser}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="e.g. Selling Home & Kitchen private label products across Amazon IN FBA."
              className="!rounded-xl !px-3 !py-2 text-xs text-slate-900 border-slate-300"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
            {profile.editableByCurrentUser && (
              <button
                type="submit"
                disabled={saving || uploadingPhoto}
                className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105"
              >
                {saving ? "Saving..." : "Save Profile"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
