import api from "./axios";

export const getAdminOverview = async () => {
  const res = await api.get("/api/admin/overview");
  return res.data;
};

export const getAdminUsers = async () => {
  const res = await api.get("/api/admin/users");
  return res.data;
};

export const grantUserFreeAccess = async (userId, payload) => {
  const res = await api.post(`/api/admin/users/${userId}/grant-access`, payload);
  return res.data;
};

export const revokeUserFreeAccess = async (userId) => {
  const res = await api.post(`/api/admin/users/${userId}/revoke-access`);
  return res.data;
};

export const toggleUserStatus = async (userId, active) => {
  const res = await api.patch(`/api/admin/users/${userId}/status`, { active });
  return res.data;
};

export const getServerMetrics = async () => {
  const res = await api.get("/api/admin/server-metrics");
  return res.data;
};

export const getDatabaseOverview = async () => {
  const res = await api.get("/api/admin/database/overview");
  return res.data;
};

export const getDatabaseTableRows = async (tableName, page = 0, size = 25) => {
  const res = await api.get(`/api/admin/database/tables/${tableName}`, {
    params: { page, size },
  });
  return res.data;
};

export const getAdminPricing = async () => {
  const res = await api.get("/api/admin/pricing");
  return res.data;
};

export const updateAdminPricing = async (id, payload) => {
  const res = await api.put(`/api/admin/pricing/${id}`, payload);
  return res.data;
};

export const getAdminDiagnostics = async () => {
  const res = await api.get("/api/admin/diagnostics");
  return res.data;
};

export const clearAdminDiagnostics = async () => {
  const res = await api.delete("/api/admin/diagnostics");
  return res.data;
};
