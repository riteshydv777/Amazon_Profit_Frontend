import api from "../../../api/axios";

export async function getRitronBusinessContext() {
  const { data } = await api.get("/api/v1/ritron/business-context");
  return data;
}

export async function getRitronInsights() {
  const { data } = await api.get("/api/v1/ritron/insights");
  return data;
}

export async function listRitronConversations() {
  const { data } = await api.get("/api/v1/ritron/conversations");
  return data;
}

export async function createRitronConversation(title, language = "en") {
  const { data } = await api.post("/api/v1/ritron/conversations", { title, language });
  return data;
}

export async function getRitronConversationMessages(conversationId) {
  const { data } = await api.get(`/api/v1/ritron/conversations/${conversationId}/messages`);
  return data;
}

export async function deleteRitronConversation(conversationId) {
  const { data } = await api.delete(`/api/v1/ritron/conversations/${conversationId}`);
  return data;
}

export async function sendRitronChatMessage(payload) {
  const { data } = await api.post("/api/v1/ritron/chat", payload);
  return data;
}

export async function submitRitronFeedback(payload) {
  const { data } = await api.post("/api/v1/ritron/feedback", payload);
  return data;
}

export async function getRitronPreferences() {
  const { data } = await api.get("/api/v1/ritron/preferences");
  return data;
}

export async function updateRitronPreferences(payload) {
  const { data } = await api.put("/api/v1/ritron/preferences", payload);
  return data;
}

export async function getRitronMemoryProfile() {
  const { data } = await api.get("/api/v1/ritron/memory-profile");
  return data;
}

export async function updateRitronMemoryProfile(payload) {
  const { data } = await api.put("/api/v1/ritron/memory-profile", payload);
  return data;
}

export async function createRitronVoiceSession(payload = {}) {
  const { data } = await api.post("/api/v1/ritron/voice/session", payload);
  return data;
}

export async function getRitronVoiceProviders() {
  const { data } = await api.get("/api/v1/ritron/voice/providers");
  return data;
}

export async function requestRitronSpeechSynthesis(arg1, localeArg = "en-IN") {
  const payload =
    typeof arg1 === "object" && arg1 !== null
      ? arg1
      : { text: arg1, locale: localeArg };

  const response = await api.post("/api/v1/ritron/voice/speak", payload, {
    responseType: "blob",
  });
  const contentType = response.headers?.["content-type"] || "";
  if (contentType.includes("audio/")) {
    return {
      audioBlob: response.data,
      providerId: response.headers?.["x-ritron-tts-provider"] || "NEURAL_TTS",
      voiceUsed: response.headers?.["x-ritron-voice-used"] || "",
      speechLang: response.headers?.["x-ritron-speech-language"] || "",
      fallback: false,
    };
  }
  const textPayload = await response.data.text();
  return { ...JSON.parse(textPayload), fallback: true };
}

export async function uploadAdvertisingCsv(file) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post("/api/upload/advertising", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function uploadInventoryCsv(file) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post("/api/upload/inventory", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}
