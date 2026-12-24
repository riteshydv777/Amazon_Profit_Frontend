import api from "../../../api/axios";

const BASE = "/api/v1/productiq";

export const getProductIqDashboard = async () => (await api.get(`${BASE}/dashboard`)).data;

export const getDiscoverySources = async () => (await api.get(`${BASE}/discovery/sources`)).data;

export const createManualProduct = async (payload) =>
  (await api.post(`${BASE}/discovery/manual`, payload)).data;

export const importDiscoveryProducts = async (file, marketplace = "AMAZON_IN") => {
  const fd = new FormData();
  fd.append("file", file);
  return (await api.post(`${BASE}/discovery/import`, fd, { params: { marketplace } })).data;
};

export const listProducts = async (params = {}) =>
  (await api.get(`${BASE}/products`, { params })).data;

export const getProduct = async (id) => (await api.get(`${BASE}/products/${id}`)).data;

export const updateProduct = async (id, payload) =>
  (await api.put(`${BASE}/products/${id}`, payload)).data;

export const updateProductStatus = async (id, status) =>
  (await api.patch(`${BASE}/products/${id}/status`, { status })).data;

export const duplicateProduct = async (id) =>
  (await api.post(`${BASE}/products/${id}/duplicate`)).data;

export const deleteProduct = async (id) =>
  (await api.delete(`${BASE}/products/${id}`)).data;

// Market Research
export const getMarketResearch = async (productId) =>
  (await api.get(`${BASE}/products/${productId}/market-research`)).data;

export const saveMarketResearch = async (productId, payload) =>
  (await api.post(`${BASE}/products/${productId}/market-research`, payload)).data;

export const importMarketResearch = async (productId, file) => {
  const fd = new FormData();
  fd.append("file", file);
  return (await api.post(`${BASE}/products/${productId}/market-research/import`, fd)).data;
};

// Competitors
export const getCompetitors = async (productId) =>
  (await api.get(`${BASE}/products/${productId}/competitors`)).data;

export const addCompetitor = async (productId, payload) =>
  (await api.post(`${BASE}/products/${productId}/competitors`, payload)).data;

export const updateCompetitor = async (competitorId, payload) =>
  (await api.put(`${BASE}/competitors/${competitorId}`, payload)).data;

export const deleteCompetitor = async (competitorId) =>
  (await api.delete(`${BASE}/competitors/${competitorId}`)).data;

export const importCompetitors = async (productId, file) => {
  const fd = new FormData();
  fd.append("file", file);
  return (await api.post(`${BASE}/products/${productId}/competitors/import`, fd)).data;
};

// Keywords
export const getProductKeywords = async (productId) =>
  (await api.get(`${BASE}/products/${productId}/keywords`)).data;

export const addProductKeyword = async (productId, payload) =>
  (await api.post(`${BASE}/products/${productId}/keywords`, payload)).data;

export const unlinkProductKeyword = async (productId, keywordId) =>
  (await api.delete(`${BASE}/products/${productId}/keywords/${keywordId}`)).data;

export const importKeywords = async (productId, file) => {
  const fd = new FormData();
  fd.append("file", file);
  const params = productId ? { productId } : {};
  return (await api.post(`${BASE}/keywords/import`, fd, { params })).data;
};

export const getKeywordVault = async (params = {}) =>
  (await api.get(`${BASE}/keyword-vault`, { params })).data;

export const toggleKeywordVault = async (keywordId, inVault) =>
  (await api.patch(`${BASE}/keywords/${keywordId}/vault`, { inVault })).data;

// Suppliers
export const getSuppliers = async (productId) =>
  (await api.get(`${BASE}/products/${productId}/suppliers`)).data;

export const addSupplier = async (productId, payload) =>
  (await api.post(`${BASE}/products/${productId}/suppliers`, payload)).data;

export const updateSupplier = async (supplierId, payload) =>
  (await api.put(`${BASE}/suppliers/${supplierId}`, payload)).data;

export const deleteSupplier = async (supplierId) =>
  (await api.delete(`${BASE}/suppliers/${supplierId}`)).data;

// Profitability
export const getProductProfitability = async (productId, overrides = {}) =>
  (await api.get(`${BASE}/products/${productId}/profitability`, { params: overrides })).data;

// Acid Test
export const runAcidTest = async (productId) =>
  (await api.post(`${BASE}/products/${productId}/acid-test/run`)).data;

export const getLatestAcidTest = async (productId) =>
  (await api.get(`${BASE}/products/${productId}/acid-test`)).data;

export const getAcidTestHistory = async (productId) =>
  (await api.get(`${BASE}/products/${productId}/acid-test/history`)).data;

// Score & Decisions
export const calculateOpportunityScore = async (productId) =>
  (await api.post(`${BASE}/products/${productId}/score/calculate`)).data;

export const getLatestScore = async (productId) =>
  (await api.get(`${BASE}/products/${productId}/score`)).data;

export const recordDecision = async (productId, payload) =>
  (await api.post(`${BASE}/products/${productId}/decision`, payload)).data;

export const getDecisionHistory = async (productId) =>
  (await api.get(`${BASE}/products/${productId}/decisions`)).data;

// Notes & History
export const getNotes = async (productId) =>
  (await api.get(`${BASE}/products/${productId}/notes`)).data;

export const addNote = async (productId, payload) =>
  (await api.post(`${BASE}/products/${productId}/notes`, payload)).data;

export const deleteNote = async (noteId) =>
  (await api.delete(`${BASE}/notes/${noteId}`)).data;

export const getHistory = async (productId) =>
  (await api.get(`${BASE}/products/${productId}/history`)).data;

// Comparison & Reports
export const compareProducts = async (productIds) =>
  (await api.post(`${BASE}/compare`, { productIds })).data;

export const generateProductReport = async (productId, format = "PDF") =>
  (await api.post(`${BASE}/products/${productId}/reports`, null, { params: { format } })).data;

export const generateComparisonReport = async (productIds, format = "PDF") =>
  (await api.post(`${BASE}/reports/comparison`, { productIds, format })).data;

export const listReports = async () => (await api.get(`${BASE}/reports`)).data;

export const downloadReportFile = async (reportId, format) => {
  const res = await api.get(`${BASE}/reports/${reportId}/download`, { responseType: "blob" });
  const ext = format === "EXCEL" ? "xlsx" : format === "PDF" ? "pdf" : "csv";
  const url = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `productiq-report-${reportId}.${ext}`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

// Settings & Demo Workspace
export const getProductIqSettings = async () => (await api.get(`${BASE}/settings`)).data;

export const updateProductIqSettings = async (payload) =>
  (await api.put(`${BASE}/settings`, payload)).data;

export const pasteDiscoveryProducts = async (text, marketplace = "AMAZON_IN") =>
  (await api.post(`${BASE}/discovery/paste`, { text, marketplace })).data;

export const pasteCompetitors = async (productId, text, dataSource = "Spreadsheet / Tool Paste") =>
  (await api.post(`${BASE}/products/${productId}/competitors/paste`, { text, dataSource })).data;

export const pasteKeywords = async (productId, text, dataSource = "Spreadsheet / Tool Paste") =>
  (await api.post(`${BASE}/keywords/paste`, { text, dataSource }, { params: productId ? { productId } : {} })).data;

export const loadDemoWorkspace = async () => (await api.post(`${BASE}/demo/load`)).data;

// Review Pain-Point, Differentiation & Pricing Intelligence
export const getProductIntelligence = async (productId) =>
  (await api.get(`${BASE}/products/${productId}/intelligence`)).data;

export const analyzeProductIntelligence = async (productId, payload) =>
  (await api.post(`${BASE}/products/${productId}/intelligence/analyze`, payload)).data;
