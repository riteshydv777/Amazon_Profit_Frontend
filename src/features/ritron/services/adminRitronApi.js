import api from "../../../api/axios";

export async function getAdminRitronOverview() {
  const { data } = await api.get("/api/admin/ritron/overview");
  return data;
}

export async function listAdminRitronKnowledge() {
  const { data } = await api.get("/api/admin/ritron/knowledge");
  return data;
}

export async function saveAdminRitronKnowledge(doc) {
  const { data } = await api.post("/api/admin/ritron/knowledge", doc);
  return data;
}

export async function deleteAdminRitronKnowledge(id) {
  const { data } = await api.delete(`/api/admin/ritron/knowledge/${id}`);
  return data;
}

export async function listAdminRitronDatasets() {
  const { data } = await api.get("/api/admin/ritron/datasets");
  return data;
}

export async function curateAdminRitronDataset(notes) {
  const { data } = await api.post("/api/admin/ritron/datasets/curate", { notes });
  return data;
}

export async function listAdminRitronModels() {
  const { data } = await api.get("/api/admin/ritron/models");
  return data;
}

export async function listAdminRitronEvaluations() {
  const { data } = await api.get("/api/admin/ritron/evaluations");
  return data;
}

export async function evaluateAdminRitronModel(modelVersionTag) {
  const { data } = await api.post("/api/admin/ritron/models/evaluate", { modelVersionTag });
  return data;
}

export async function deployAdminRitronModel(id) {
  const { data } = await api.post(`/api/admin/ritron/models/${id}/deploy`);
  return data;
}

export async function rollbackAdminRitronModel(id) {
  const { data } = await api.post(`/api/admin/ritron/models/${id}/rollback`);
  return data;
}

export async function listAdminRitronTrainingJobs() {
  const { data } = await api.get("/api/admin/ritron/training-jobs");
  return data;
}

  export async function scheduleAdminRitronTraining(datasetVersionTag, baseModel) {
    const { data } = await api.post("/api/admin/ritron/training-jobs", {
      datasetVersionTag,
      baseModel,
    });
    return data;
  }

  // --- Loop 1: Knowledge Draft, Outdated Detection, Approval & Rollback ---

  export async function listOutdatedAdminRitronKnowledge() {
    const { data } = await api.get("/api/admin/ritron/knowledge/outdated");
    return data;
  }

  export async function submitAdminRitronKnowledgeDraft(payload) {
    const { data } = await api.post("/api/admin/ritron/knowledge/draft", payload);
    return data;
  }

  export async function approveAdminRitronKnowledge(id) {
    const { data } = await api.post(`/api/admin/ritron/knowledge/${id}/approve`);
    return data;
  }

  export async function rollbackAdminRitronKnowledge(id) {
    const { data } = await api.post(`/api/admin/ritron/knowledge/${id}/rollback`);
    return data;
  }

  // --- Loop 2: Feedback Review & Behaviour / Personality Rules ---

  export async function listAdminRitronFeedback(status = "") {
    const query = status ? `?status=${encodeURIComponent(status)}` : "";
    const { data } = await api.get(`/api/admin/ritron/feedback${query}`);
    return data;
  }

  export async function reviewAdminRitronFeedback(id, payload) {
    const { data } = await api.post(`/api/admin/ritron/feedback/${id}/review`, payload);
    return data;
  }

  export async function listAdminRitronBehaviourRules() {
    const { data } = await api.get("/api/admin/ritron/behaviour-rules");
    return data;
  }

  export async function saveAdminRitronBehaviourRuleDraft(payload) {
    const { data } = await api.post("/api/admin/ritron/behaviour-rules", payload);
    return data;
  }

  export async function approveAdminRitronBehaviourRule(id) {
    const { data } = await api.post(`/api/admin/ritron/behaviour-rules/${id}/approve`);
    return data;
  }

  export async function rollbackAdminRitronBehaviourRule(id) {
    const { data } = await api.post(`/api/admin/ritron/behaviour-rules/${id}/rollback`);
    return data;
  }

  // --- Loop 3: Business Intelligence Scenarios & Eval Gate ---

  export async function listAdminRitronScenarios() {
    const { data } = await api.get("/api/admin/ritron/scenarios");
    return data;
  }

  export async function saveAdminRitronScenarioDraft(payload) {
    const { data } = await api.post("/api/admin/ritron/scenarios", payload);
    return data;
  }

  export async function evaluateAdminRitronScenario(id) {
    const { data } = await api.post(`/api/admin/ritron/scenarios/${id}/evaluate`);
    return data;
  }

  export async function rollbackAdminRitronScenario(id) {
    const { data } = await api.post(`/api/admin/ritron/scenarios/${id}/rollback`);
    return data;
  }

  // --- Examples Approval & 3-Track JSONL Export ---

  export async function listAdminRitronExamples() {
    const { data } = await api.get("/api/admin/ritron/examples");
    return data;
  }

  export async function reviewAdminRitronExample(id, payload) {
    const { data } = await api.post(`/api/admin/ritron/examples/${id}/review`, payload);
    return data;
  }

  export async function exportAdminRitronThreeTracks(writeToDisk = true) {
    const { data } = await api.post(`/api/admin/ritron/datasets/export-tracks?writeToDisk=${writeToDisk}`);
    return data;
  }
