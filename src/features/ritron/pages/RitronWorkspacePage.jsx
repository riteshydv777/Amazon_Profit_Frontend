import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Navbar from "../../../components/Navbar";
import RitronAvatar from "../components/RitronAvatar";
import RitronOrb from "../components/RitronOrb";
import RitronSidebar from "../components/RitronSidebar";
import RitronDynamicPanel from "../components/RitronDynamicPanel";
import FloatingProductCard from "../components/FloatingProductCard";
import useRitronVoice from "../hooks/useRitronVoice";
import {
  getRitronBusinessContext,
  getRitronMemoryProfile,
  listRitronConversations,
  getRitronConversationMessages,
  deleteRitronConversation,
  sendRitronChatMessage,
  updateRitronMemoryProfile,
  updateRitronPreferences,
  uploadAdvertisingCsv,
  uploadInventoryCsv,
} from "../services/ritronApi";

const STARTER_PROMPTS = [
  "Which product is generating losses?",
  "Show my most profitable product.",
  "Analyse my top-selling product.",
  "Compare my top 2 products",
];

function formatInr(v) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(v) || 0);
}

function getTimeGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return "Good Morning";
  if (hr < 17) return "Good Afternoon";
  return "Good Evening";
}

function SeverityIcon({ severity }) {
  if (severity === "CRITICAL") {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-100/90 text-rose-600">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          <path d="M12 9v4M12 16h.01" />
        </svg>
      </span>
    );
  }
  if (severity === "WARNING") {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100/90 text-orange-600">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
          <path d="m3 11 18-5v12L3 13v-2Z" />
          <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
        </svg>
      </span>
    );
  }
  if (severity === "POSITIVE") {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100/90 text-emerald-600">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
          <path d="m3 17 6-6 4 4 8-8" />
          <path d="M17 7h4v4" />
        </svg>
      </span>
    );
  }
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-100/90 text-sky-600">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
        <path d="M3 3v18h18" />
        <path d="m19 9-5 5-4-4-3 3" />
      </svg>
    </span>
  );
}

export default function RitronWorkspacePage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showQuickPrompts, setShowQuickPrompts] = useState(false);
  const [businessContext, setBusinessContext] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [activeResponse, setActiveResponse] = useState(null);
  const [floatingSpotlight, setFloatingSpotlight] = useState(null);
  const [lastUserQuery, setLastUserQuery] = useState("");
  const [inputText, setInputText] = useState("");
  const [uploadStatusMsg, setUploadStatusMsg] = useState("");
  const [language, setLanguage] = useState("auto");
  const [learningOptIn, setLearningOptIn] = useState(false);
  const [memoryProfile, setMemoryProfile] = useState({
    sellerExperience: "INTERMEDIATE",
    targetMarginPct: 18,
    primaryGoal: "",
  });
  const [loadingContext, setLoadingContext] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const handleSendRef = useRef(null);
  const dynamicRef = useRef(null);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  const voice = useRitronVoice({
    initialLocale: businessContext?.voiceLocale || "en-IN",
    initialVoiceOutput: businessContext?.voiceOutputEnabled ?? true,
    initialPreferredVoice: businessContext?.preferredVoice || "auto",
    initialSpeechRate: typeof businessContext?.speechRate === "number" ? businessContext.speechRate : 0.98,
    initialVoiceVolume: typeof businessContext?.voiceVolume === "number" ? businessContext.voiceVolume : 0.92,
    initialLanguagePreference: businessContext?.preferredLanguage || "auto",
    isBusyProcessing: sending,
    onTranscriptReady: (transcript) => {
      if (transcript) {
        handleSendRef.current?.(transcript, "VOICE");
      }
    },
  });

  const applyResponseVisuals = useCallback((res) => {
    setActiveResponse(res || null);
    const spotlightBlock = res?.blocks?.find(
      (b) => b.type === "PRODUCT_SPOTLIGHT" && Array.isArray(b?.data?.products) && b.data.products.length > 0
    );
    if (spotlightBlock) {
      setFloatingSpotlight({
        title: spotlightBlock.title,
        products: spotlightBlock.data.products,
      });
    } else {
      setFloatingSpotlight(null);
    }
  }, []);

  const refreshBusinessContext = useCallback(async () => {
    setLoadingContext(true);
    try {
      const [ctxRes, convRes, memRes] = await Promise.allSettled([
        getRitronBusinessContext(),
        listRitronConversations(),
        getRitronMemoryProfile(),
      ]);

      if (ctxRes.status === "fulfilled") {
        setBusinessContext(ctxRes.value);
        setLanguage(ctxRes.value?.preferredLanguage || "auto");
        setLearningOptIn(Boolean(ctxRes.value?.learningOptIn));
      } else if (ctxRes.reason?.response?.status === 503) {
        setError(ctxRes.reason?.response?.data?.message || "RITRON AI is currently disabled.");
      }

      if (convRes.status === "fulfilled" && Array.isArray(convRes.value)) {
        setConversations(convRes.value);
      }
      if (memRes.status === "fulfilled" && memRes.value) {
        setMemoryProfile({
          sellerExperience: memRes.value.sellerExperience || "INTERMEDIATE",
          targetMarginPct: memRes.value.targetMarginPct ?? 18,
          primaryGoal: memRes.value.primaryGoal || "",
        });
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to sync RITRON workspace.");
    } finally {
      setLoadingContext(false);
    }
  }, []);

  useEffect(() => {
    refreshBusinessContext();
  }, [refreshBusinessContext]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const handleSelectConversation = async (convId) => {
    setActiveConversationId(convId);
    setError("");
    try {
      const msgs = await getRitronConversationMessages(convId);
      const list = Array.isArray(msgs) ? msgs : [];
      setMessages(list);
      const lastAssistant = [...list].reverse().find((m) => m.role === "ASSISTANT" && m.structuredResponse);
      const lastUser = [...list].reverse().find((m) => m.role === "USER");
      applyResponseVisuals(lastAssistant ? lastAssistant.structuredResponse : null);
      if (lastUser?.content) setLastUserQuery(lastUser.content);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load conversation.");
    }
  };

  const handleNewConversation = () => {
    voice.stopSpeaking();
    setActiveConversationId(null);
    setMessages([]);
    setActiveResponse(null);
    setFloatingSpotlight(null);
    setLastUserQuery("");
    setError("");
    setShowQuickPrompts(false);
  };

  const handleClearConversation = async () => {
    voice.stopSpeaking();
    if (!activeConversationId) {
      handleNewConversation();
      return;
    }
    try {
      await deleteRitronConversation(activeConversationId);
      setConversations((prev) => prev.filter((c) => c.id !== activeConversationId));
      handleNewConversation();
    } catch (err) {
      setError(err?.response?.data?.message || "Could not clear conversation.");
    }
  };

  const handleSend = useCallback(
    async (overrideText, inputMode = "TEXT") => {
      const prompt = (overrideText ?? inputText).trim();
      if (!prompt || sending) return;

      voice.unlockAudio?.();
      voice.stopSpeaking();
      setError("");
      setLastUserQuery(prompt);
      setShowQuickPrompts(false);
      if (!overrideText) setInputText("");
      setSending(true);

      const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const optimisticUser = {
        id: `temp-${Date.now()}`,
        role: "USER",
        inputMode,
        content: prompt,
        timeLabel: timeStr,
      };
      setMessages((prev) => [...prev, optimisticUser]);

      try {
        const res = await sendRitronChatMessage({
          conversationId: activeConversationId,
          message: prompt,
          language,
          inputMode,
        });

        if (res?.conversationId && res.conversationId !== activeConversationId) {
          setActiveConversationId(res.conversationId);
          listRitronConversations()
            .then((list) => Array.isArray(list) && setConversations(list))
            .catch(() => {});
        }

        const assistantMsg = {
          id: res?.messageId || `ai-${Date.now()}`,
          role: "ASSISTANT",
          content: res?.narrative || "",
          structuredResponse: res,
          timeLabel: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };

        setMessages((prev) => [...prev, assistantMsg]);
        applyResponseVisuals(res);

        if ((voice.voiceOutputEnabled || inputMode === "VOICE") && (res?.speechText || res?.narrative)) {
          voice.speakResponse(
            {
              speechText: res.speechText,
              displayText: res.narrative,
              language: res.language,
            },
            language !== "auto" ? language : res.language
          );
        }
      } catch (err) {
        setError(err?.response?.data?.message || "RITRON AI could not process your question.");
      } finally {
        setSending(false);
      }
    },
    [activeConversationId, applyResponseVisuals, inputText, language, sending, voice]
  );

  useEffect(() => {
    handleSendRef.current = handleSend;
  }, [handleSend]);

  const handlePreferenceUpdate = async (patch) => {
    try {
      await updateRitronPreferences(patch);
    } catch {
      // ignore non-blocking preference sync
    }
  };

  const sellerName = useMemo(() => {
    if (businessContext?.sellerDisplayName) return businessContext.sellerDisplayName;
    const email = typeof window !== "undefined" ? localStorage.getItem("userEmail") || "" : "";
    return email ? email.split("@")[0] : "Seller";
  }, [businessContext]);

  const hasProfit = businessContext?.profitDatasetAvailable;
  const totalAnalyzedProducts =
    (businessContext?.totalSkus || 0) + (businessContext?.researchedProductsCount || 0);
  const attentionInsights = Array.isArray(businessContext?.attentionInsights)
    ? businessContext.attentionInsights.slice(0, 3)
    : [];
  const primaryRec = businessContext?.primaryRecommendation;
  const suggestedPrompts =
    businessContext?.suggestedQuestions?.length > 0
      ? businessContext.suggestedQuestions
      : STARTER_PROMPTS;

  const avatarState = voice.listening
    ? "listening"
    : sending ||
      voice.voiceState === "Understanding" ||
      voice.voiceState === "Responding" ||
      voice.speaking
    ? "thinking"
    : "ready";
  const hasSpotlight = Boolean(floatingSpotlight?.products?.length);

  return (
    <div className="ritron-ambient-canvas relative min-h-screen flex flex-col text-slate-900 overflow-x-hidden">
      {/* Flowing Golden Amber & Sky-Pearl Silk Light Waves Behind Frosted Glass Panels */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-24 left-[8%] h-[520px] w-[620px] rounded-full bg-gradient-to-br from-orange-400/35 via-amber-300/30 to-transparent blur-3xl" />
        <div className="absolute -top-16 right-[4%] h-[480px] w-[560px] rounded-full bg-gradient-to-bl from-sky-300/40 via-amber-200/20 to-transparent blur-3xl" />
        <div className="absolute top-[36%] left-[32%] h-[440px] w-[560px] rounded-full bg-gradient-to-tr from-amber-300/35 via-orange-300/25 to-transparent blur-3xl" />
        <div className="absolute -bottom-28 right-[8%] h-[500px] w-[640px] rounded-full bg-gradient-to-tl from-orange-400/40 via-amber-200/30 to-transparent blur-3xl" />
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full opacity-55"
        >
          <defs>
            <linearGradient id="ritronSilkGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FB923C" stopOpacity="0.24" />
              <stop offset="50%" stopColor="#FBBF24" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.22" />
            </linearGradient>
            <linearGradient id="ritronSilkRibbon" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F97316" stopOpacity="0.20" />
              <stop offset="60%" stopColor="#FDE68A" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.12" />
            </linearGradient>
          </defs>
          <path
            d="M-60,640 C260,480 560,760 920,560 C1180,415 1330,490 1520,380 L1520,940 L-60,940 Z"
            fill="url(#ritronSilkGold)"
          />
          <path
            d="M-40,220 C320,380 680,80 1060,260 C1280,365 1380,290 1500,210"
            fill="none"
            stroke="url(#ritronSilkRibbon)"
            strokeWidth="56"
            strokeLinecap="round"
          />
          <path
            d="M120,860 C460,660 820,810 1480,580"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="22"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <Navbar sidebarMode />

      <div className="relative z-10 mx-auto w-full max-w-[1520px] flex-1 px-3 sm:px-6 lg:px-8 py-4 sm:py-5">
        {/* Mobile Sidebar Toggle Bar */}
        <div className="xl:hidden mb-4 flex items-center justify-between glass-panel px-4 py-3">
          <div className="flex items-center gap-2.5">
            <RitronAvatar size="sm" state={avatarState} />
            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-extrabold text-slate-900">RITRON AI</p>
                <span className="rounded-full bg-orange-500 px-2 py-0.5 text-[9px] font-bold uppercase text-white">
                  Live Agent
                </span>
              </div>
              <p className="text-[11px] text-orange-700 font-medium">Your Intelligent Business Partner</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="glass-pill rounded-xl px-3 py-1.5 text-xs font-semibold text-orange-700"
          >
            {sidebarOpen ? "Close Menu" : "Navigation"}
          </button>
        </div>

        <div className="flex flex-col xl:flex-row gap-5 items-start">
          <RitronSidebar
            mobileOpen={sidebarOpen}
            onCloseMobile={() => setSidebarOpen(false)}
            onQuickQuery={(q) => handleSend(q, "TEXT")}
          />

          {/* MAIN WORKSPACE SPLIT: LEFT = HOLOGRAPHIC AI AGENT + CHAT | RIGHT = GREETING + KPI + ALERTS + SPOTLIGHT */}
          <main className="flex-1 w-full min-w-0 grid gap-4 lg:grid-cols-12 items-start">
            {/* LEFT PANEL: RITRON LIVE AGENT + HOLOGRAPHIC AVATAR + VOICE + CHAT */}
            <section className="lg:col-span-5 glass-panel-elevated p-3.5 sm:p-4 flex flex-col min-h-[620px] lg:h-[calc(100vh-6.2rem)] lg:max-h-[780px]">
              {/* Top Header Row: Brand Identity + Live Agent Badge + History/New/Settings */}
              <div className="relative flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/75">
                <div className="flex items-center gap-2.5 min-w-0">
                  <RitronAvatar size="md" state={avatarState} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900">
                        RITRON AI
                      </h2>
                      <span className="rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow-sm">
                        Live Agent
                      </span>
                    </div>
                    <p className="text-[11px] font-medium text-slate-500 truncate">
                      Your Intelligent Business Partner
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {conversations.length > 0 && (
                    <select
                      aria-label="Conversation History"
                      value={activeConversationId || ""}
                      onChange={(e) => e.target.value && handleSelectConversation(Number(e.target.value))}
                      className="glass-pill !w-auto max-w-[105px] !py-1 !px-2 !rounded-full text-[11px] font-medium text-slate-700"
                    >
                      <option value="">History ({conversations.length})</option>
                      {conversations.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  )}

                  <button
                    type="button"
                    onClick={handleNewConversation}
                    className="glass-pill rounded-full px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:text-orange-700"
                  >
                    New
                  </button>

                  {(messages.length > 0 || activeConversationId) && (
                    <button
                      type="button"
                      onClick={handleClearConversation}
                      className="glass-pill rounded-full px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:text-rose-600"
                    >
                      Clear
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setSettingsOpen((v) => !v)}
                    aria-label="Voice & Privacy Settings"
                    className="glass-pill flex h-7 w-7 items-center justify-center rounded-full text-xs text-slate-600 hover:text-orange-700"
                    title="Voice & Privacy Settings"
                  >
                    ⚙
                  </button>
                </div>

                {settingsOpen && (
                  <div className="absolute right-0 top-11 z-30 w-72 max-h-[75vh] overflow-y-auto glass-panel-elevated p-3.5 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span>Voice &amp; Assistant Settings</span>
                      <button type="button" onClick={() => setSettingsOpen(false)} className="text-slate-500">
                        ✕
                      </button>
                    </div>
                    <div className="rounded-lg border border-orange-200/70 bg-orange-50/70 px-2.5 py-1.5 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase text-orange-700">Voice Engine</span>
                        <span className="text-[10px] font-semibold text-slate-700 truncate">{voice.activeTtsEngine}</span>
                      </div>
                      {voice.ttsLimitationNote && (
                        <p className="text-[10px] text-slate-600 leading-snug">{voice.ttsLimitationNote}</p>
                      )}
                    </div>
                    <label className="flex items-center justify-between cursor-pointer">
                      <span>Auto Speech (Voice Reply)</span>
                      <input
                        type="checkbox"
                        checked={voice.voiceOutputEnabled}
                        onChange={(e) => {
                          const c = e.target.checked;
                          voice.setVoiceOutputEnabled(c);
                          if (!c) voice.stopSpeaking();
                          handlePreferenceUpdate({ voiceOutputEnabled: c });
                        }}
                        className="accent-orange-500"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] text-slate-600">Voice Selection</span>
                      <select
                        aria-label="Voice Selection"
                        value={voice.preferredVoice}
                        onChange={(e) => {
                          const v = e.target.value;
                          voice.setPreferredVoice(v);
                          handlePreferenceUpdate({ preferredVoice: v });
                        }}
                        className="glass-pill w-full !py-1 !px-2 !rounded-lg text-[11px]"
                      >
                        <option value="auto">Auto (Smart EN / HI / Hinglish Neural)</option>
                        {voice.neuralVoices?.length > 0 && (
                          <optgroup label="Neural AI Voices (Recommended)">
                            {voice.neuralVoices.map((nv) => (
                              <option key={nv.id} value={nv.id}>
                                {nv.label}
                              </option>
                            ))}
                          </optgroup>
                        )}
                        {voice.browserVoices?.length > 0 && (
                          <optgroup label="Device Browser Fallback Voices">
                            {voice.browserVoices.map((bv) => (
                              <option key={bv.name} value={`browser:${bv.name}`}>
                                {bv.name} ({bv.lang})
                              </option>
                            ))}
                          </optgroup>
                        )}
                      </select>
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] text-slate-600">Language Mode</span>
                      <select
                        aria-label="Language Preference"
                        value={language}
                        onChange={(e) => {
                          const val = e.target.value;
                          setLanguage(val);
                          voice.setLanguagePreference(val);
                          const loc = val === "hi" ? "hi-IN" : "en-IN";
                          voice.setVoiceLocale(loc);
                          handlePreferenceUpdate({ preferredLanguage: val, voiceLocale: loc });
                        }}
                        className="glass-pill w-full !py-1 !px-2 !rounded-lg text-[11px]"
                      >
                        <option value="auto">Auto Detect (EN / HI / Hinglish)</option>
                        <option value="en">English (India)</option>
                        <option value="hinglish">Hinglish (Bilingual)</option>
                        <option value="hi">Hindi</option>
                      </select>
                    </label>
                    <label className="block space-y-1">
                      <div className="flex justify-between text-[11px] text-slate-600">
                        <span>Speaking Speed</span>
                        <span className="font-semibold text-slate-800">{Number(voice.speechRate).toFixed(2)}x</span>
                      </div>
                      <input
                        type="range"
                        aria-label="Speaking Speed"
                        min="0.85"
                        max="1.20"
                        step="0.02"
                        value={voice.speechRate}
                        onChange={(e) => {
                          const r = Number(e.target.value);
                          voice.setSpeechRate(r);
                        }}
                        onMouseUp={() => handlePreferenceUpdate({ speechRate: voice.speechRate })}
                        onTouchEnd={() => handlePreferenceUpdate({ speechRate: voice.speechRate })}
                        className="w-full accent-orange-500"
                      />
                    </label>
                    <label className="block space-y-1">
                      <div className="flex justify-between text-[11px] text-slate-600">
                        <span>Voice Volume</span>
                        <span className="font-semibold text-slate-800">{Math.round(voice.voiceVolume * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        aria-label="Voice Volume"
                        min="0.1"
                        max="1.0"
                        step="0.05"
                        value={voice.voiceVolume}
                        onChange={(e) => {
                          const vol = Number(e.target.value);
                          voice.setVoiceVolume(vol);
                        }}
                        onMouseUp={() => handlePreferenceUpdate({ voiceVolume: voice.voiceVolume })}
                        onTouchEnd={() => handlePreferenceUpdate({ voiceVolume: voice.voiceVolume })}
                        className="w-full accent-orange-500"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        voice.unlockAudio?.();
                        const sample =
                          language === "hi"
                            ? "नमस्ते, मैं RITRON AI हूँ। आपका नेट प्रॉफ़िट ₹48,250 और ACoS 18.4% है।"
                            : language === "hinglish"
                            ? "Namaste! Mera naam RITRON AI hai. Aapke Amazon store ka ACoS 18.4% aur net margin ₹48,250 hai."
                            : "Hello! I'm RITRON AI, your business advisor. Your net profit reached ₹48,250 and ACoS improved to 18.4%.";
                        voice.speakResponse({ displayText: sample, language }, language);
                      }}
                      className="w-full rounded-lg border border-orange-300/80 bg-white/85 px-2.5 py-1.5 text-[11px] font-semibold text-orange-700 hover:bg-orange-50 transition"
                    >
                      ▶ Test Current Voice
                    </button>
                    <label className="flex items-center justify-between cursor-pointer">
                      <span>Allow Learning</span>
                      <input
                        type="checkbox"
                        checked={learningOptIn}
                        onChange={(e) => {
                          const c = e.target.checked;
                          setLearningOptIn(c);
                          handlePreferenceUpdate({ learningOptIn: c });
                        }}
                        className="accent-orange-500"
                      />
                    </label>
                    <div className="border-t border-white/70 pt-2 space-y-2">
                      <p className="font-bold text-[10px] uppercase text-orange-700">Advisory Profile</p>
                      <label className="block space-y-1">
                        <span className="text-[11px] text-slate-600">Experience Level</span>
                        <select
                          value={memoryProfile.sellerExperience}
                          onChange={(e) => {
                            const next = { ...memoryProfile, sellerExperience: e.target.value };
                            setMemoryProfile(next);
                            updateRitronMemoryProfile(next).catch(() => {});
                          }}
                          className="glass-pill w-full !py-1 !px-2 !rounded-lg text-[11px]"
                        >
                          <option value="BEGINNER">Beginner</option>
                          <option value="INTERMEDIATE">Intermediate</option>
                          <option value="ADVANCED">Advanced</option>
                        </select>
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[11px] text-slate-600">Target Net Margin %</span>
                        <input
                          type="number"
                          min="1"
                          max="70"
                          value={memoryProfile.targetMarginPct}
                          onChange={(e) => setMemoryProfile({ ...memoryProfile, targetMarginPct: Number(e.target.value) || 18 })}
                          onBlur={() => updateRitronMemoryProfile(memoryProfile).catch(() => {})}
                          className="glass-pill w-full !py-1 !px-2 !rounded-lg text-[11px]"
                        />
                      </label>
                    </div>
                    <div className="border-t border-white/70 pt-2 space-y-1.5">
                      <p className="font-bold text-[10px] uppercase text-orange-700">Optional CSV Data Integrations</p>
                      <label className="block cursor-pointer rounded-lg border border-orange-200/80 bg-white/70 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-orange-50/80">
                        <span>+ Upload Advertising Report (.csv)</span>
                        <input
                          type="file"
                          accept=".csv,.tsv,.txt"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            try {
                              const res = await uploadAdvertisingCsv(f);
                              setUploadStatusMsg(`Ads CSV synced (${res?.data?.recordsImported || 0} rows)`);
                              getRitronBusinessContext().then(setBusinessContext).catch(() => {});
                            } catch (err) {
                              setUploadStatusMsg(err?.response?.data?.message || "Ads CSV upload failed");
                            }
                            e.target.value = "";
                          }}
                        />
                      </label>
                      <label className="block cursor-pointer rounded-lg border border-orange-200/80 bg-white/70 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-orange-50/80">
                        <span>+ Upload FBA Inventory (.csv)</span>
                        <input
                          type="file"
                          accept=".csv,.tsv,.txt"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            try {
                              const res = await uploadInventoryCsv(f);
                              setUploadStatusMsg(`FBA Inventory synced (${res?.data?.skusTracked || 0} SKUs)`);
                              getRitronBusinessContext().then(setBusinessContext).catch(() => {});
                            } catch (err) {
                              setUploadStatusMsg(err?.response?.data?.message || "Inventory CSV upload failed");
                            }
                            e.target.value = "";
                          }}
                        />
                      </label>
                      {uploadStatusMsg && (
                        <p className="text-[10px] font-semibold text-orange-700">{uploadStatusMsg}</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Holographic Sphere Agent + Status Pill + Dual Waveforms + Central Mic */}
              <div className="py-1 border-b border-white/65">
                <RitronOrb
                  voiceState={voice.voiceState}
                  listening={voice.listening}
                  speaking={voice.speaking}
                  onToggleMic={voice.toggleMicrophone}
                  onFocusInput={() => inputRef.current?.focus()}
                  language={language}
                  onLanguageChange={(val) => {
                    setLanguage(val);
                    voice.setLanguagePreference(val);
                    const loc = val === "hi" ? "hi-IN" : "en-IN";
                    voice.setVoiceLocale(loc);
                    handlePreferenceUpdate({ preferredLanguage: val, voiceLocale: loc });
                  }}
                  voiceOutputEnabled={voice.voiceOutputEnabled}
                  onToggleVoiceOutput={() => {
                    const next = !voice.voiceOutputEnabled;
                    voice.setVoiceOutputEnabled(next);
                    if (!next) voice.stopSpeaking();
                    handlePreferenceUpdate({ voiceOutputEnabled: next });
                  }}
                />
              </div>

              {/* Scrollable Chat History Inside Same Glass Panel */}
              <div className="flex-1 overflow-y-auto py-3 pr-1 space-y-3">
                {messages.length === 0 ? (
                  <div className="space-y-3">
                    <div className="rounded-2xl border border-white/85 bg-white/75 p-3.5 text-xs text-slate-700 leading-relaxed shadow-sm">
                      <div className="flex items-center gap-1.5 mb-1">
                        <RitronAvatar size="sm" state={avatarState} />
                        <span className="font-bold text-orange-700">RITRON</span>
                      </div>
                      <p>
                        {hasProfit
                          ? `I've analysed your reports (${businessContext.totalSkus} SKUs, ${formatInr(businessContext.netProfit)} net profit). Tap the mic or ask a question below.`
                          : "Ask me about your ProductIQ research, or upload Order & Settlement reports in Sales Analytics for live P&L insights."}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {suggestedPrompts.slice(0, 4).map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => handleSend(q, "TEXT")}
                          className="glass-pill rounded-full px-3 py-1.5 text-[11px] font-medium text-slate-700 hover:text-orange-700 transition text-left"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col ${m.role === "USER" ? "items-end" : "items-start"}`}
                    >
                      <div className="flex items-center gap-1.5 px-1 mb-0.5 text-[10px] font-semibold text-slate-500">
                        {m.role === "ASSISTANT" && (
                          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-orange-500 text-[8px] font-bold text-white">
                            R
                          </span>
                        )}
                        <span>{m.role === "USER" ? "You" : "RITRON"}</span>
                        {m.timeLabel && <span>{m.timeLabel}</span>}
                      </div>
                      <div
                        onClick={() => m.structuredResponse && applyResponseVisuals(m.structuredResponse)}
                        className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                          m.role === "USER"
                            ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white font-medium"
                            : "border border-white/90 bg-white/80 text-slate-800 cursor-pointer hover:border-orange-300"
                        }`}
                      >
                        {m.content}
                      </div>
                    </div>
                  ))
                )}

                {voice.liveTranscript && (
                  <div className="rounded-2xl border border-orange-300/80 bg-orange-50/85 px-3 py-2 text-xs text-orange-900">
                    &ldquo;{voice.liveTranscript}&rdquo;
                  </div>
                )}

                {sending && (
                  <div className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-orange-500 animate-bounce" />
                    <span className="h-1.5 w-1.5 rounded-full bg-orange-400 animate-bounce" style={{ animationDelay: "120ms" }} />
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: "240ms" }} />
                  </div>
                )}

                {(error || voice.friendlyError) && (
                  <div className="rounded-xl border border-amber-300/80 bg-amber-50/85 px-3 py-2 text-xs text-amber-950">
                    {error || voice.friendlyError}
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Optional Toggleable Suggested Prompts Drawer */}
              {showQuickPrompts && messages.length > 0 && (
                <div className="pb-2 flex flex-wrap gap-1.5">
                  {suggestedPrompts.slice(0, 3).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSend(q, "TEXT")}
                      className="glass-pill rounded-full px-2.5 py-1 text-[10px] font-medium text-slate-700 hover:text-orange-700"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {/* Bottom Frosted Input Pill */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend(undefined, "TEXT");
                }}
                className="pt-2.5 border-t border-white/75 flex items-center gap-2"
              >
                <button
                  type="button"
                  onClick={() => setShowQuickPrompts((v) => !v)}
                  title="Suggested questions"
                  aria-label="Toggle suggested prompts"
                  className="glass-pill flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 hover:text-orange-600"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                    <path d="M12 3v3M5.6 5.6l2.1 2.1M3 12h3M18.4 5.6l-2.1 2.1M21 12h-3M12 18v3" />
                  </svg>
                </button>
                <input
                  ref={inputRef}
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={language === "hi" ? "RITRON से अपने बिज़नेस के बारे में पूछें..." : "Ask RITRON about your business..."}
                  className="!rounded-full !bg-white/85 !border-white/95 !py-2.5 !px-4 text-xs sm:text-sm flex-1"
                />
                <button
                  type="submit"
                  disabled={sending || !inputText.trim()}
                  aria-label="Send message"
                  className="btn-shimmer flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/25 hover:from-orange-600 hover:to-amber-600"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className="h-4 w-4">
                    <path d="M22 2 11 13" />
                    <path d="m22 2-7 20-4-9-9-4 20-7Z" />
                  </svg>
                </button>
              </form>
            </section>

            {/* RIGHT MAIN AREA: TOP GREETING + 4 SPARKLINE KPIS + ALERTS + RECOMMENDATION + SPOTLIGHT */}
            <div className="lg:col-span-7 space-y-4">
              {/* Top Greeting + Business Synced + 4 Essential Glass KPI Cards */}
              <header className="glass-panel p-3.5 sm:p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h1 className="text-lg sm:text-2xl font-extrabold tracking-tight text-slate-900 capitalize">
                      {getTimeGreeting()}, {sellerName}! 👋
                    </h1>
                    <p className="mt-0.5 text-xs text-slate-600">
                      I&apos;ve analysed your latest business data ({totalAnalyzedProducts} products). Here&apos;s what needs your attention today.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right space-y-0.5">
                      <div className="inline-flex items-center gap-1.5 glass-pill rounded-full px-3 py-1 text-[11px] font-semibold text-emerald-700 whitespace-nowrap">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span>{hasProfit ? "Business Synced" : "ProductIQ Synced"}</span>
                      </div>
                      {businessContext?.lastAnalysisTimestamp && (
                        <p className="text-[10px] text-slate-500 whitespace-nowrap">
                          Analysed: {businessContext.lastAnalysisTimestamp}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={refreshBusinessContext}
                      aria-label="Refresh business sync"
                      title="Refresh latest synced metrics"
                      className="glass-pill flex h-8 w-8 items-center justify-center rounded-full text-slate-600 hover:text-orange-600"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className={`h-3.5 w-3.5 ${loadingContext ? "animate-spin" : ""}`}
                      >
                        <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                        <path d="M21 3v5h-5" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* 4 Horizontal Sparkline Metric Tiles */}
                <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
                  <GlassKpiCard
                    label="Revenue"
                    value={loadingContext ? "..." : hasProfit ? formatInr(businessContext.totalGrossSales) : "No Upload"}
                    sub={hasProfit ? `${businessContext.totalOrders} orders` : "Upload in Sales Analytics"}
                    icon="₹"
                    tone="emerald"
                  />
                  <GlassKpiCard
                    label="Net Profit"
                    value={loadingContext ? "..." : hasProfit ? formatInr(businessContext.netProfit) : "—"}
                    sub={hasProfit ? businessContext.profitDataScopeNote : "Calculated after upload"}
                    icon="↗"
                    tone={hasProfit ? (businessContext.netProfit >= 0 ? "emerald" : "rose") : "slate"}
                  />
                  <GlassKpiCard
                    label="Profit Margin"
                    value={loadingContext ? "..." : hasProfit ? `${businessContext.profitMarginPct}%` : "—"}
                    sub={hasProfit ? `ROI: ${businessContext.roiPct}%` : "Net margin %"}
                    icon="%"
                    tone={hasProfit && businessContext.profitMarginPct < 0 ? "rose" : "orange"}
                  />
                  <GlassKpiCard
                    label="Products Analysed"
                    value={loadingContext ? "..." : String(totalAnalyzedProducts)}
                    sub={`${businessContext?.totalSkus || 0} P&L SKUs • ${businessContext?.researchedProductsCount || 0} ProductIQ`}
                    icon="◫"
                    tone="sky"
                  />
                </div>
              </header>

              {/* Middle Split: Priority Alerts + Recommendation + Conditional Product Intelligence */}
              <div className="grid gap-4 xl:grid-cols-12 items-start">
                <div className={hasSpotlight ? "xl:col-span-5 space-y-4" : "xl:col-span-12 grid gap-4 md:grid-cols-12 items-start"}>
                  {/* What Needs Your Attention? */}
                  <section className={`glass-panel p-3.5 sm:p-4 space-y-2.5 ${hasSpotlight ? "" : "md:col-span-7"}`}>
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-xs font-bold">
                        ◎
                      </span>
                      <div>
                        <h2 className="text-sm sm:text-base font-extrabold text-slate-900 leading-none">
                          What Needs Your Attention?
                        </h2>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Top {attentionInsights.length} Priority Signals
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {attentionInsights.map((ins, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => ins.actionPrompt && handleSend(ins.actionPrompt, "TEXT")}
                          className="glass-pill w-full rounded-2xl p-2.5 text-left flex items-center justify-between gap-2.5 hover:border-orange-300 transition"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <SeverityIcon severity={ins.severity} />
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`inline-block rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                                    ins.severity === "CRITICAL"
                                      ? "bg-rose-100 text-rose-700"
                                      : ins.severity === "WARNING"
                                      ? "bg-amber-100 text-amber-800"
                                      : ins.severity === "POSITIVE"
                                      ? "bg-emerald-100 text-emerald-700"
                                      : "bg-sky-100 text-sky-700"
                                  }`}
                                >
                                  {ins.severity}
                                </span>
                                {ins.potentialImpact && (
                                  <span className="text-[9px] font-semibold text-slate-500 truncate">
                                    {ins.potentialImpact}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs font-bold text-slate-900 truncate">{ins.title}</p>
                              <p className="text-[11px] text-slate-600 line-clamp-1">{ins.whatHappened}</p>
                            </div>
                          </div>
                          <span className="text-slate-400 text-sm shrink-0">›</span>
                        </button>
                      ))}
                    </div>
                  </section>

                  {/* Primary RITRON Recommendation */}
                  <section className={`glass-panel p-3.5 sm:p-4 space-y-2.5 ${hasSpotlight ? "" : "md:col-span-5"}`}>
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-amber-600 text-xs font-bold">
                        ✦
                      </span>
                      <h2 className="text-sm font-extrabold text-slate-900">RITRON Recommendation</h2>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {primaryRec?.title} {primaryRec?.rationale}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        handleSend(primaryRec?.actionPrompt || "Which product is generating losses?", "TEXT")
                      }
                      className="btn-shimmer w-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-orange-500/20 hover:from-orange-600 hover:to-amber-600"
                    >
                      {primaryRec?.ctaLabel || "Analyse My Biggest Loss"} →
                    </button>
                  </section>
                </div>

                {/* Desktop Inline Holographic Product Intelligence Spotlight */}
                {hasSpotlight && (
                  <div className="hidden md:block xl:col-span-7">
                    <FloatingProductCard
                      inlineMode
                      products={floatingSpotlight.products}
                      onClose={() => setFloatingSpotlight(null)}
                      onOpenFullReport={() =>
                        dynamicRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
                      }
                      onTriggerActionPlan={(item) =>
                        handleSend(`How can I improve my profit margin on ${item.sku}?`, "TEXT")
                      }
                    />
                  </div>
                )}
              </div>

              {/* Contextual Charts, Comparisons & Tables Below */}
              <div ref={dynamicRef}>
                <RitronDynamicPanel
                  activeResponse={activeResponse}
                  lastUserQuery={lastUserQuery}
                  onPromptClick={(q) => handleSend(q, "TEXT")}
                  onReopenSpotlight={(block) =>
                    setFloatingSpotlight({
                      title: block.title,
                      products: block.data?.products || [],
                    })
                  }
                />
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Mobile Responsive Bottom Sheet Overlay for Floating Product Intelligence */}
      {hasSpotlight && (
        <div className="md:hidden">
          <FloatingProductCard
            products={floatingSpotlight.products}
            onClose={() => setFloatingSpotlight(null)}
            onOpenFullReport={() => {
              setFloatingSpotlight(null);
              dynamicRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            onTriggerActionPlan={(item) => {
              setFloatingSpotlight(null);
              handleSend(`How can I improve my profit margin on ${item.sku}?`, "TEXT");
            }}
          />
        </div>
      )}
    </div>
  );
}

function GlassKpiCard({ label, value, sub, icon, tone = "orange" }) {
  const toneStyles =
    tone === "emerald"
      ? { badge: "bg-amber-100/90 text-amber-700", text: "text-slate-900", stroke: "#10B981" }
      : tone === "rose"
      ? { badge: "bg-rose-100/90 text-rose-600", text: "text-rose-600", stroke: "#EF4444" }
      : tone === "sky"
      ? { badge: "bg-orange-100/90 text-orange-600", text: "text-slate-900", stroke: "#38BDF8" }
      : { badge: "bg-orange-100/90 text-orange-600", text: "text-slate-900", stroke: "#F97316" };

  return (
    <div className="glass-pill relative overflow-hidden rounded-2xl p-2.5 pb-4 flex items-start gap-2">
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${toneStyles.badge}`}
      >
        {icon}
      </span>
      <div className="min-w-0 relative z-10 flex-1">
        <p className="text-[11px] font-medium text-slate-600 truncate">{label}</p>
        <p className={`text-[13px] xl:text-[14px] font-extrabold font-mono-num whitespace-nowrap tracking-tight ${toneStyles.text}`}>
          {value}
        </p>
        {sub && <p className="text-[10px] text-slate-500 truncate">{sub}</p>}
      </div>

      {/* Subtle Ambient Bottom Sparkline Wave */}
      <svg
        viewBox="0 0 120 24"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-4 w-full opacity-55"
      >
        <path
          d="M0 18 Q 20 8, 42 15 T 84 10 T 120 13"
          fill="none"
          stroke={toneStyles.stroke}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
