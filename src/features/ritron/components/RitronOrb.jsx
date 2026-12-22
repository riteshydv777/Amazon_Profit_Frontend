import { VOICE_STATES } from "../hooks/useRitronVoice";

const SIDE_BARS = [24, 48, 72, 38, 88, 56, 94, 46, 68, 34, 52, 28];

export default function RitronOrb({
  voiceState = VOICE_STATES.IDLE,
  listening = false,
  speaking = false,
  onToggleMic,
  onFocusInput,
  language = "auto",
  onLanguageChange,
  voiceOutputEnabled = true,
  onToggleVoiceOutput,
}) {
  const isListening = voiceState === VOICE_STATES.LISTENING || listening;
  const isUnderstanding = voiceState === VOICE_STATES.UNDERSTANDING;
  const isThinking = voiceState === VOICE_STATES.THINKING;
  const isResponding = voiceState === VOICE_STATES.RESPONDING;
  const isSpeaking = voiceState === VOICE_STATES.SPEAKING || speaking;
  const isProcessing = isUnderstanding || isThinking || isResponding;
  const isError = voiceState === VOICE_STATES.ERROR;
  const animateWave = isListening || isSpeaking;

  const statusText = isListening
    ? "Listening... Speak now"
    : isUnderstanding
    ? "Understanding speech..."
    : isThinking
    ? "Thinking & analysing..."
    : isResponding
    ? "Preparing natural voice..."
    : isSpeaking
    ? "Speaking response..."
    : isError
    ? "Microphone paused"
    : "Idle • Tap mic to speak";

  const activeStageKey = isListening
    ? "LISTENING"
    : isUnderstanding
    ? "UNDERSTANDING"
    : isThinking
    ? "THINKING"
    : isResponding
    ? "RESPONDING"
    : isSpeaking
    ? "SPEAKING"
    : "IDLE";

  return (
    <div className="flex flex-col items-center space-y-2 py-0.5">
      {/* Wide Luminous Holographic Portal Showing Bust, Side Holograms & Pedestal Rings */}
      <div className="relative flex w-full max-w-[330px] flex-col items-center justify-center">
        {/* Warm Sunset Amber Radiant Halo Behind Hologram */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-4 top-2 bottom-5 rounded-full blur-2xl transition-all duration-500 ${
            isListening
              ? "bg-orange-400/55 scale-105"
              : isSpeaking
              ? "bg-amber-400/50 scale-105"
              : "bg-orange-300/40"
          }`}
        />

        {/* Framed Holographic Stage */}
        <div
          className={`relative w-full aspect-[4/2.85] overflow-hidden rounded-[24px] border transition-all duration-500 ${
            isListening
              ? "border-orange-400/90 shadow-lg shadow-orange-500/25 ring-2 ring-orange-300/50"
              : isSpeaking
              ? "border-amber-400/90 shadow-lg shadow-amber-500/25"
              : "border-white/85 shadow-md shadow-orange-950/10"
          }`}
        >
          <img
            src="/ritron-agent-orb.jpg"
            alt="RITRON AI Holographic Business Partner"
            className={`h-full w-full object-cover object-center transition-transform duration-700 ${
              animateWave ? "scale-[1.06]" : "scale-[1.02]"
            }`}
          />

          {/* Warm Inner Edge Glow & Top Specular Glass Sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[24px] bg-gradient-to-b from-white/10 via-transparent to-orange-950/10 shadow-[inset_0_0_24px_rgba(255,255,255,0.45)]"
          />

          {animateWave && (
            <span
              aria-hidden="true"
              className="ritron-sonar-ring pointer-events-none absolute inset-3 rounded-full border-2 border-orange-400/60"
            />
          )}
        </div>

        {/* Distinct Voice Status Pill Overlapping Pedestal Rim */}
        <div className="relative z-10 -mt-3.5 inline-flex items-center gap-2 rounded-full border border-white/60 bg-slate-900/80 px-3.5 py-1 text-[11px] font-semibold text-white shadow-lg backdrop-blur-md">
          <span
            className={`h-2 w-2 rounded-full ${
              isListening
                ? "bg-emerald-400 animate-ping"
                : isProcessing
                ? "bg-amber-400 animate-pulse"
                : isSpeaking
                ? "bg-orange-400 animate-pulse"
                : isError
                ? "bg-rose-400"
                : "bg-emerald-400"
            }`}
          />
          <span>{statusText}</span>
        </div>

        {/* Authentic 6-Stage Cognitive Lifecycle Indicator */}
        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1 text-[9px] font-semibold tracking-wide text-slate-400">
          {[
            { k: "IDLE", lbl: "IDLE" },
            { k: "LISTENING", lbl: "LISTEN" },
            { k: "UNDERSTANDING", lbl: "UNDERSTAND" },
            { k: "THINKING", lbl: "THINK" },
            { k: "RESPONDING", lbl: "RESPOND" },
            { k: "SPEAKING", lbl: "SPEAK" },
          ].map((st) => (
            <span
              key={st.k}
              className={`rounded px-1.5 py-0.5 transition-colors ${
                activeStageKey === st.k
                  ? "bg-orange-500/15 text-orange-700 font-bold"
                  : "text-slate-400/80"
              }`}
            >
              {st.lbl}
            </span>
          ))}
        </div>
      </div>

      {/* Dual Symmetric Waveforms Flanking Central Glowing Orange Mic */}
      <div className="flex w-full items-center justify-center gap-2.5 px-2 pt-0.5">
        <WaveTrack bars={SIDE_BARS} active={animateWave} reverse />

        <button
          type="button"
          onClick={onToggleMic}
          aria-label="Microphone voice input"
          className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-white/95 text-white shadow-lg transition-all ${
            isListening
              ? "bg-gradient-to-br from-orange-600 to-amber-500 scale-105 shadow-orange-500/55 ring-4 ring-orange-400/35"
              : isSpeaking
              ? "bg-slate-900 shadow-slate-900/25 ring-4 ring-orange-300/30"
              : "bg-gradient-to-br from-orange-500 to-amber-500 shadow-orange-500/40 hover:scale-105"
          }`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className="h-5 w-5">
            <rect x="9" y="2" width="6" height="12" rx="3" />
            <path d="M5 10a7 7 0 0 0 14 0" />
            <path d="M12 17v5M8 22h8" />
          </svg>
        </button>

        <WaveTrack bars={SIDE_BARS} active={animateWave} />
      </div>

      {/* Minimal Secondary Action Strip Matching Mockup: Keyboard | Language | Voice Output */}
      <div className="flex items-center justify-between w-full px-1 gap-2">
        <button
          type="button"
          onClick={onFocusInput}
          title="Type message instead"
          aria-label="Focus text chat input"
          className="glass-pill flex h-7 w-9 items-center justify-center rounded-xl text-slate-600 hover:text-orange-700 transition"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M8 13h8" />
          </svg>
        </button>

        <div className="flex items-center gap-1.5">
          <select
            aria-label="Language Selector"
            value={language}
            onChange={(e) => onLanguageChange?.(e.target.value)}
            className="glass-pill !w-auto !py-1 !px-2.5 !rounded-full text-[11px] font-semibold text-slate-700"
          >
            <option value="auto">Auto (EN/HI/Hinglish)</option>
            <option value="en">English (IN)</option>
            <option value="hinglish">Hinglish</option>
            <option value="hi">Hindi (HI)</option>
          </select>

          <button
            type="button"
            onClick={onToggleVoiceOutput}
            aria-label={voiceOutputEnabled ? "Mute voice reply" : "Enable voice reply"}
            title={voiceOutputEnabled ? "Voice reply ON" : "Voice reply muted"}
            className={`glass-pill flex h-7 w-7 items-center justify-center rounded-full transition ${
              voiceOutputEnabled ? "text-orange-600 border-orange-300/80" : "text-slate-400"
            }`}
          >
            {voiceOutputEnabled ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5">
                <path d="M11 5 6 9H2v6h4l5 4V5Z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5">
                <path d="M11 5 6 9H2v6h4l5 4V5Z" />
                <path d="m22 9-6 6M16 9l6 6" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function WaveTrack({ bars, active, reverse = false }) {
  const ordered = reverse ? [...bars].reverse() : bars;
  return (
    <div aria-hidden="true" className="flex h-7 items-center gap-[3px]">
      {ordered.map((pct, i) => (
        <span
          key={i}
          className={`w-[2.5px] rounded-full transition-all duration-300 ${
            active
              ? "ritron-wave-bar bg-gradient-to-t from-orange-600 to-amber-400"
              : "bg-orange-500/55"
          }`}
          style={{
            height: active ? `${Math.max(22, pct)}%` : `${Math.max(16, Math.round(pct * 0.42))}%`,
            animationDelay: `${i * 55}ms`,
          }}
        />
      ))}
    </div>
  );
}
