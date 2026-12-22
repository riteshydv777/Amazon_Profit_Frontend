import api from "../../../api/axios";
import { API_BASE_URL } from "../../../api/auth";

export function resolveMediaUrl(url) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

export async function listSellerHubPosts(params = {}) {
  const { data } = await api.get("/api/v1/seller-hub/posts", { params });
  return data;
}

export async function getSellerHubPost(id) {
  const { data } = await api.get(`/api/v1/seller-hub/posts/${id}`);
  return data;
}

export async function createSellerHubPost(payload) {
  const { data } = await api.post("/api/v1/seller-hub/posts", payload);
  return data;
}

export async function updateSellerHubPost(id, payload) {
  const { data } = await api.put(`/api/v1/seller-hub/posts/${id}`, payload);
  return data;
}

export async function deleteSellerHubPost(id) {
  const { data } = await api.delete(`/api/v1/seller-hub/posts/${id}`);
  return data;
}

export async function togglePostLike(id) {
  const { data } = await api.post(`/api/v1/seller-hub/posts/${id}/like`);
  return data;
}

export async function togglePostBookmark(id) {
  const { data } = await api.post(`/api/v1/seller-hub/posts/${id}/bookmark`);
  return data;
}

export async function votePostPoll(postId, optionId) {
  const { data } = await api.post(`/api/v1/seller-hub/posts/${postId}/vote`, { optionId });
  return data;
}

export async function listPostComments(postId) {
  const { data } = await api.get(`/api/v1/seller-hub/posts/${postId}/comments`);
  return data;
}

export async function addPostComment(postId, content) {
  const { data } = await api.post(`/api/v1/seller-hub/posts/${postId}/comments`, { content });
  return data;
}

export async function deletePostComment(commentId) {
  const { data } = await api.delete(`/api/v1/seller-hub/comments/${commentId}`);
  return data;
}

export async function reportPostContent(postId, reason, commentId = null) {
  const { data } = await api.post(`/api/v1/seller-hub/posts/${postId}/report`, { reason, commentId });
  return data;
}

export async function uploadSellerHubImage(file) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post("/api/v1/seller-hub/uploads/image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function listMarketplaceUpdates(params = {}) {
  const { data } = await api.get("/api/v1/seller-hub/updates", { params });
  return data;
}

export async function listUpdateCategories() {
  const { data } = await api.get("/api/v1/seller-hub/updates/categories");
  return data;
}

export async function fetchUpdateAiSummary(id) {
  const { data } = await api.post(`/api/v1/seller-hub/updates/${id}/ai-summary`);
  return data;
}

export async function getTrendingDiscussions(limit = 6) {
  const { data } = await api.get("/api/v1/seller-hub/trending", { params: { limit } });
  return data;
}

export async function getCommunityStats() {
  const { data } = await api.get("/api/v1/seller-hub/stats");
  return data;
}

export async function getMySellerProfile() {
  const { data } = await api.get("/api/v1/seller-hub/profile/me");
  return data;
}

export async function getSellerProfile(userId) {
  const { data } = await api.get(`/api/v1/seller-hub/profile/${userId}`);
  return data;
}

export async function updateMySellerProfile(payload) {
  const { data } = await api.put("/api/v1/seller-hub/profile", payload);
  return data;
}

// ==================== ADMIN MODERATION & VERIFIED UPDATES ====================

export async function listAdminReports(status = "OPEN") {
  const { data } = await api.get("/api/admin/seller-hub/reports", { params: { status } });
  return data;
}

export async function resolveAdminReport(reportId, action, adminNote = "") {
  const { data } = await api.post(`/api/admin/seller-hub/reports/${reportId}/resolve`, {
    action,
    adminNote,
  });
  return data;
}

export async function publishAdminMarketplaceUpdate(payload) {
  const { data } = await api.post("/api/admin/seller-hub/updates", payload);
  return data;
}

export async function deleteAdminMarketplaceUpdate(id) {
  const { data } = await api.delete(`/api/admin/seller-hub/updates/${id}`);
  return data;
}
