import { useCallback, useEffect, useRef, useState } from "react";
import {
  createRitronVoiceSession,
  getRitronVoiceProviders,
  requestRitronSpeechSynthesis,
} from "../services/ritronApi";
import {
  buildNaturalSpeechText,
  chunkSpeechSentences,
  detectSpokenLanguage,
} from "../utils/ritronSpeechNormalizer";

export const VOICE_STATES = {
  IDLE: "Idle",
  LISTENING: "Listening",
  UNDERSTANDING: "Understanding",
  THINKING: "Thinking",
  RESPONDING: "Responding",
  SPEAKING: "Speaking",
  READY: "Idle",
  PROCESSING: "Thinking",
  ERROR: "Error",
};

// 1-sample silent WAV used synchronously inside user gestures to keep Chrome/Edge HTMLAudio autoplay unlocked
const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

function getSpeechRecognitionCtor() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function scoreBrowserVoice(voice, targetLocale) {
  const name = (voice?.name || "").toLowerCase();
  const lang = (voice?.lang || "").toLowerCase();
  const target = (targetLocale || "en-IN").toLowerCase();
  const targetPrefix = target.split("-")[0];

  let score = 0;
  if (lang === target) score += 50;
  else if (target === "hinglish" && (lang === "en-in" || lang === "hi-in")) score += 45;
  else if (lang.startsWith(targetPrefix)) score += 30;
  else if (lang.startsWith("en")) score += 10;

  if (/online.*natural|neural|wavenet|copilot|andrew|ava|prabhat|neerja|swara|madhur/i.test(name)) {
    score += 100;
  } else if (/google/i.test(name)) {
    score += 60;
  } else if (/ravi|heera|natural/i.test(name)) {
    score += 40;
  } else if (/desktop/i.test(name)) {
    score -= 10;
  }
  return score;
}

function pickBestBrowserVoice(voices, targetLocale, preferredVoiceId = "auto") {
  if (!Array.isArray(voices) || voices.length === 0) return null;

  if (preferredVoiceId && preferredVoiceId.startsWith("browser:")) {
    const exactName = preferredVoiceId.slice("browser:".length);
    const found = voices.find((v) => v.name === exactName);
    if (found) return found;
  }

  const ranked = [...voices].sort(
    (a, b) => scoreBrowserVoice(b, targetLocale) - scoreBrowserVoice(a, targetLocale)
  );
  return ranked[0] || null;
}

function quickNormalizeTranscript(raw) {
  return String(raw || "")
    .replace(/\b(?:right\s*on|retrain|riton|retorn|ritron\s*eye)\b/gi, "RITRON")
    .replace(/\b(?:product\s*i\s*q|product\s*iq)\b/gi, "ProductIQ")
    .replace(/\b(?:a\s*cos|a\s*cost|ecos)\b/gi, "ACoS")
    .replace(/\b(?:ta\s*cos|tacos)\b/gi, "TACoS")
    .replace(/\b(?:tumra|tumhra)\b/gi, "tumhara")
    .trim();
}

export default function useRitronVoice({
  initialLocale = "en-IN",
  initialVoiceOutput = true,
  initialPreferredVoice = "auto",
  initialSpeechRate = 0.98,
  initialVoiceVolume = 0.92,
  initialLanguagePreference = "auto",
  isBusyProcessing = false,
  onTranscriptReady,
}) {
  const RecognitionCtor = getSpeechRecognitionCtor();
  const sttSupported = Boolean(RecognitionCtor);
  const ttsSupported = typeof window !== "undefined" && "speechSynthesis" in window;

  const [voiceLocale, setVoiceLocale] = useState(initialLocale);
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(initialVoiceOutput);
  const [preferredVoice, setPreferredVoice] = useState(initialPreferredVoice);
  const [speechRate, setSpeechRate] = useState(initialSpeechRate);
  const [voiceVolume, setVoiceVolume] = useState(initialVoiceVolume);
  const [languagePreference, setLanguagePreference] = useState(initialLanguagePreference);

  const [neuralVoices, setNeuralVoices] = useState([]);
  const [browserVoices, setBrowserVoices] = useState([]);
  const [activeTtsEngine, setActiveTtsEngine] = useState("Checking...");
  const [ttsLimitationNote, setTtsLimitationNote] = useState("");

  const [listening, setListening] = useState(false);
  const [understanding, setUnderstanding] = useState(false);
  const [synthesizing, setSynthesizing] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [spokenCaption, setSpokenCaption] = useState("");
  const [friendlyError, setFriendlyError] = useState("");

  const recognitionRef = useRef(null);
  const audioRef = useRef(null);
  const persistentAudioRef = useRef(null);
  const voicesRef = useRef([]);
  const speechGenerationRef = useRef(0);
  const audioUnlockedRef = useRef(false);

  const getOrCreateAudioEl = useCallback(() => {
    if (typeof Audio === "undefined") return null;
    if (!persistentAudioRef.current) {
      persistentAudioRef.current = new Audio();
      persistentAudioRef.current.preload = "auto";
    }
    return persistentAudioRef.current;
  }, []);

  const unlockAudio = useCallback(() => {
    if (audioUnlockedRef.current) return;
    const el = getOrCreateAudioEl();
    if (!el) return;
    try {
      el.muted = true;
      el.src = SILENT_WAV_DATA_URI;
      const p = el.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          el.pause();
          el.currentTime = 0;
          el.muted = false;
          audioUnlockedRef.current = true;
        }).catch(() => {
          el.muted = false;
        });
      }
    } catch {
      el.muted = false;
    }
  }, [getOrCreateAudioEl]);

  useEffect(() => {
    setVoiceLocale(initialLocale);
  }, [initialLocale]);

  useEffect(() => {
    setVoiceOutputEnabled(initialVoiceOutput);
  }, [initialVoiceOutput]);

  useEffect(() => {
    if (initialPreferredVoice) setPreferredVoice(initialPreferredVoice);
  }, [initialPreferredVoice]);

  useEffect(() => {
    if (typeof initialSpeechRate === "number") setSpeechRate(initialSpeechRate);
  }, [initialSpeechRate]);

  useEffect(() => {
    if (typeof initialVoiceVolume === "number") setVoiceVolume(initialVoiceVolume);
  }, [initialVoiceVolume]);

  useEffect(() => {
    if (initialLanguagePreference) setLanguagePreference(initialLanguagePreference);
  }, [initialLanguagePreference]);

  useEffect(() => {
    let mounted = true;
    getRitronVoiceProviders()
      .then((catalog) => {
        if (!mounted || !catalog) return;
        const nv = Array.isArray(catalog.neuralVoices) ? catalog.neuralVoices : [];
        setNeuralVoices(nv);
        setTtsLimitationNote(catalog.limitationNote || "");
        if (catalog.localOfflineNeuralConfigured) {
          setActiveTtsEngine("Piper Local Neural");
        } else if (catalog.geminiNeuralAvailable) {
          setActiveTtsEngine("Gemini AI Studio Neural");
        } else if (catalog.edgeNeuralAvailable) {
          setActiveTtsEngine("Edge Neural Warm Worker");
        } else {
          setActiveTtsEngine("Browser SpeechSynthesis Fallback");
        }
      })
      .catch(() => {
        if (mounted) {
          setActiveTtsEngine("Browser SpeechSynthesis Fallback");
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!ttsSupported) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices() || [];
      voicesRef.current = list;
      setBrowserVoices(
        list.filter((v) => /^(en|hi)/i.test(v.lang || "")).slice(0, 12)
      );
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", loadVoices);
    };
  }, [ttsSupported]);

  const stopSpeaking = useCallback(() => {
    speechGenerationRef.current += 1;
    if (ttsSupported) {
      window.speechSynthesis.cancel();
    }
    const active = audioRef.current || persistentAudioRef.current;
    if (active) {
      try {
        active.onplay = null;
        active.onended = null;
        active.onerror = null;
        active.pause();
        active.currentTime = 0;
      } catch {
        // ignore audio stop error
      }
      audioRef.current = null;
    }
    setSynthesizing(false);
    setSpeaking(false);
    setSpokenCaption("");
  }, [ttsSupported]);

  const speakViaBrowserFallback = useCallback(
    (chunks, resolvedSpokenLang, displayText, speechText, myGen) => {
      if (myGen !== speechGenerationRef.current || !ttsSupported || !Array.isArray(chunks) || chunks.length === 0) {
        setSynthesizing(false);
        setSpeaking(false);
        return;
      }
      setActiveTtsEngine("Browser SpeechSynthesis Fallback");
      try {
        const targetBcp47 = resolvedSpokenLang === "hi-IN" ? "hi-IN" : "en-IN";
        const chosen = pickBestBrowserVoice(voicesRef.current, resolvedSpokenLang, preferredVoice);

        let idx = 0;
        const speakNext = () => {
          if (myGen !== speechGenerationRef.current) return;
          if (idx >= chunks.length) {
            setSpeaking(false);
            setSpokenCaption("");
            return;
          }
          const utterance = new SpeechSynthesisUtterance(chunks[idx]);
          utterance.lang = chosen?.lang || targetBcp47;
          if (chosen) utterance.voice = chosen;
          utterance.rate = Math.max(0.75, Math.min(1.3, speechRate));
          utterance.volume = Math.max(0, Math.min(1, voiceVolume));
          utterance.pitch = 0.98;

          if (idx === 0) {
            setSynthesizing(false);
            setSpeaking(true);
            setSpokenCaption(displayText || speechText);
          }

          utterance.onend = () => {
            idx += 1;
            speakNext();
          };
          utterance.onerror = () => {
            if (myGen === speechGenerationRef.current) {
              setSynthesizing(false);
              setSpeaking(false);
              setSpokenCaption("");
            }
          };
          window.speechSynthesis.speak(utterance);
        };

        speakNext();
      } catch {
        setSynthesizing(false);
        setSpeaking(false);
      }
    },
    [preferredVoice, speechRate, ttsSupported, voiceVolume]
  );

  const playBlobOnce = useCallback(
    (audioBlob, myGen, onStarted) =>
      new Promise((resolve, reject) => {
        if (myGen !== speechGenerationRef.current) {
          reject(new Error("cancelled"));
          return;
        }
        const url = URL.createObjectURL(audioBlob);
        const audio = getOrCreateAudioEl() || new Audio();
        audio.muted = false;
        audio.volume = Math.max(0, Math.min(1, voiceVolume));
        audio.src = url;
        audioRef.current = audio;

        let settled = false;
        const cleanup = () => {
          audio.onplay = null;
          audio.onended = null;
          audio.onerror = null;
          URL.revokeObjectURL(url);
        };

        audio.onplay = () => {
          if (myGen === speechGenerationRef.current) {
            onStarted?.();
          }
        };
        audio.onended = () => {
          if (!settled) {
            settled = true;
            cleanup();
            resolve();
          }
        };
        audio.onerror = () => {
          if (!settled) {
            settled = true;
            cleanup();
            reject(new Error("audio_playback_error"));
          }
        };

        const p = audio.play();
        if (p && typeof p.catch === "function") {
          p.catch((err) => {
            if (!settled) {
              settled = true;
              cleanup();
              reject(err);
            }
          });
        }
      }),
    [getOrCreateAudioEl, voiceVolume]
  );

  const speakResponse = useCallback(
    async (textOrPayload, langHint = "auto") => {
      const isObj = typeof textOrPayload === "object" && textOrPayload !== null;
      const displayText = isObj
        ? textOrPayload.displayText || textOrPayload.narrative || ""
        : String(textOrPayload || "");
      const providedSpeechText = isObj ? textOrPayload.speechText || "" : "";
      const explicitLang = isObj ? textOrPayload.language || langHint : langHint;

      if (!voiceOutputEnabled || (!displayText && !providedSpeechText)) return;
      stopSpeaking();
      const myGen = speechGenerationRef.current;

      const resolvedSpokenLang = detectSpokenLanguage(
        displayText || providedSpeechText,
        voiceLocale,
        languagePreference !== "auto" ? languagePreference : explicitLang
      );
      const speechText =
        providedSpeechText || buildNaturalSpeechText(displayText, resolvedSpokenLang);

      if (!speechText) return;

      const chunks = chunkSpeechSentences(speechText, 190);
      if (chunks.length === 0) return;

      // 1. Progressive Neural TTS pipeline: request first chunk + prefetch next chunk in parallel
      if (!preferredVoice.startsWith("browser:")) {
        try {
          setSynthesizing(true);
          const fetchChunk = (chunkText) =>
            requestRitronSpeechSynthesis({
              text: chunkText,
              locale: resolvedSpokenLang,
              voiceId: preferredVoice,
              rate: speechRate,
              volume: voiceVolume,
              languagePreference: resolvedSpokenLang,
            });

          // Kick off first chunk AND immediately warm prefetch of chunk 1 if present
          let nextPromise = fetchChunk(chunks[0]);

          for (let i = 0; i < chunks.length; i++) {
            const res = await nextPromise;
            if (myGen !== speechGenerationRef.current) {
              setSynthesizing(false);
              return;
            }
            if (!res?.audioBlob) {
              // Server returned CLIENT_BROWSER_NATIVE fallback cleanly
              speakViaBrowserFallback(chunks.slice(i), resolvedSpokenLang, displayText, speechText, myGen);
              return;
            }

            // Start synthesizing next chunk while current audio chunk plays!
            nextPromise = i + 1 < chunks.length ? fetchChunk(chunks[i + 1]) : null;

            if (i === 0) {
              setActiveTtsEngine(
                res.providerId === "GEMINI_TTS"
                  ? `Gemini Neural (${res.voiceUsed || "Auto"})`
                  : res.providerId === "EDGE_NEURAL"
                  ? `Edge Neural (${res.voiceUsed || "Auto"})`
                  : res.providerId || "Neural TTS"
              );
              setSpokenCaption(displayText || speechText);
            }

            try {
              await playBlobOnce(res.audioBlob, myGen, () => {
                setSynthesizing(false);
                setSpeaking(true);
              });
            } catch {
              if (myGen === speechGenerationRef.current) {
                speakViaBrowserFallback(chunks.slice(i), resolvedSpokenLang, displayText, speechText, myGen);
              }
              return;
            }
          }

          if (myGen === speechGenerationRef.current) {
            setSynthesizing(false);
            setSpeaking(false);
            setSpokenCaption("");
          }
          return;
        } catch {
          setSynthesizing(false);
          // Automatic resilience fallback to browser Web Speech API
        }
      }

      speakViaBrowserFallback(chunks, resolvedSpokenLang, displayText, speechText, myGen);
    },
    [
      languagePreference,
      playBlobOnce,
      preferredVoice,
      speakViaBrowserFallback,
      speechRate,
      stopSpeaking,
      voiceLocale,
      voiceOutputEnabled,
      voiceVolume,
    ]
  );

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setListening(false);
  }, []);

  const toggleMicrophone = useCallback(async () => {
    setFriendlyError("");
    unlockAudio();

    if (speaking) {
      stopSpeaking();
    }

    if (listening) {
      stopListening();
      return;
    }

    if (!sttSupported) {
      setFriendlyError("Voice input isn't supported in this browser. Please type your question below.");
      createRitronVoiceSession({ preferredLanguage: voiceLocale, browserSpeechAvailable: false }).catch(() => {});
      return;
    }

    try {
      const recognition = new RecognitionCtor();
      const targetLang =
        languagePreference === "hi" || voiceLocale === "hi-IN" ? "hi-IN" : "en-IN";
      recognition.lang = targetLang;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      let finalCaptured = "";
      let latestTranscript = "";

      recognition.onstart = () => {
        setListening(true);
        setLiveTranscript("");
      };

      recognition.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0]?.transcript || "";
          if (event.results[i].isFinal) {
            finalCaptured += (finalCaptured ? " " : "") + piece;
          } else {
            interim += piece;
          }
        }
        latestTranscript = (finalCaptured + " " + interim).trim();
        setLiveTranscript(latestTranscript);
      };

      recognition.onerror = (event) => {
        setListening(false);
        const code = event?.error || "";
        if (code === "not-allowed" || code === "service-not-allowed") {
          setFriendlyError("Microphone access was blocked. Allow microphone permission in your browser or use text input.");
        } else if (code === "no-speech") {
          setFriendlyError("I didn't hear anything clearly. Tap the microphone again or type your question.");
        } else if (code !== "aborted") {
          setFriendlyError("Voice recognition paused due to audio clarity. Please try again or type below.");
        }
      };

      recognition.onend = () => {
        setListening(false);
        const captured = (finalCaptured || latestTranscript).trim();
        setLiveTranscript("");
        if (!captured) return;

        // Immediately dispatch normalized transcript without blocking on a serial /voice/session roundtrip
        const fastNormalized = quickNormalizeTranscript(captured);
        setUnderstanding(false);
        onTranscriptReady?.(fastNormalized || captured);

        // Background telemetry / audit logging (non-blocking)
        createRitronVoiceSession({
          preferredLanguage: targetLang,
          rawTranscript: captured,
          browserSpeechAvailable: true,
        }).catch(() => {});
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setListening(false);
      setFriendlyError("Unable to start the microphone right now. Please type your question.");
    }
  }, [
    RecognitionCtor,
    languagePreference,
    listening,
    onTranscriptReady,
    speaking,
    stopListening,
    stopSpeaking,
    sttSupported,
    unlockAudio,
    voiceLocale,
  ]);

  useEffect(() => {
    return () => {
      speechGenerationRef.current += 1;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
      if (ttsSupported) window.speechSynthesis.cancel();
      const active = audioRef.current || persistentAudioRef.current;
      if (active) {
        try {
          active.pause();
        } catch {
          // ignore
        }
      }
    };
  }, [ttsSupported]);

  const voiceState = friendlyError
    ? VOICE_STATES.ERROR
    : listening
    ? VOICE_STATES.LISTENING
    : understanding
    ? VOICE_STATES.UNDERSTANDING
    : isBusyProcessing
    ? VOICE_STATES.THINKING
    : synthesizing
    ? VOICE_STATES.RESPONDING
    : speaking
    ? VOICE_STATES.SPEAKING
    : VOICE_STATES.IDLE;

  return {
    voiceState,
    sttSupported,
    ttsSupported,
    voiceLocale,
    setVoiceLocale,
    voiceOutputEnabled,
    setVoiceOutputEnabled,
    preferredVoice,
    setPreferredVoice,
    speechRate,
    setSpeechRate,
    voiceVolume,
    setVoiceVolume,
    languagePreference,
    setLanguagePreference,
    neuralVoices,
    browserVoices,
    activeTtsEngine,
    ttsLimitationNote,
    listening,
    speaking,
    liveTranscript,
    spokenCaption,
    friendlyError,
    setFriendlyError,
    unlockAudio,
    toggleMicrophone,
    speakResponse,
    stopSpeaking,
  };
}
