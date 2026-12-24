"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Loader2, MessageSquarePlus, Send, Users, Volume2, VolumeX } from "lucide-react";
import {
  DEFAULT_DEBATE_CONFIG,
  DEFAULT_PERSONA_NAMES,
  DEFAULT_PERSONA_STYLES,
  DebateConfig,
  IdeaPayload,
  Opinion,
  PERSONA_ORDER,
  PersonaId,
  PersonaNames,
  PersonaStyles,
  SummaryResponse,
  sanitizePersonaNames,
  sanitizePersonaStyles,
} from "@/lib/personas";
import { useWarRoomVoice } from "@/hooks/useWarRoomVoice";
import { ThemeToggle } from "./ThemeToggle";
import { CommandConsole } from "./CommandConsole";
import { BoardroomScene } from "./BoardroomScene";
import { OpinionCard } from "./OpinionCard";
import { VerdictSection } from "./VerdictSection";
import { RosterModal } from "./RosterModal";
import {
  playButtonClick,
  playPartnerAppear,
  playRebuttal,
  playVerdictFanfare,
  setSoundEnabled,
  useSoundEnabled,
} from "@/lib/soundEffects";

const CAST_STORAGE_KEY = "warroom-cast-v3";

const castListeners = new Set<() => void>();
function emitCastChange() {
  castListeners.forEach((cb) => cb());
}
function subscribeCast(callback: () => void) {
  castListeners.add(callback);
  return () => {
    castListeners.delete(callback);
  };
}
function getCastSnapshot(): string {
  try {
    const raw = localStorage.getItem(CAST_STORAGE_KEY);
    if (raw) return raw;
  } catch {
    // ignore storage errors
  }
  return JSON.stringify({
    names: DEFAULT_PERSONA_NAMES,
    styles: DEFAULT_PERSONA_STYLES,
  });
}
function getCastServerSnapshot(): string {
  return JSON.stringify({
    names: DEFAULT_PERSONA_NAMES,
    styles: DEFAULT_PERSONA_STYLES,
  });
}
const subscribeNoop = () => () => {};
const getIsClient = () => true;
const getIsServer = () => false;

type OpinionHistoryMap = Record<PersonaId, Opinion[]>;

const EMPTY_HISTORY: OpinionHistoryMap = {
  growth: [],
  cfo: [],
  ops: [],
};

function BrandPixelMark() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="pixelated h-8 w-8 shrink-0 transition-transform duration-150 hover:scale-105 hover:-rotate-3"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="1" y="0" width="14" height="16" fill="#0F172A" className="dark:fill-slate-100" />
      <rect x="0" y="1" width="16" height="14" fill="#0F172A" className="dark:fill-slate-100" />
      <rect x="1" y="1" width="14" height="14" fill="#131C2E" />
      {/* Tiny debate spark */}
      <rect x="7" y="2" width="2" height="1" fill="#FDE047" />
      <rect x="6" y="3" width="4" height="1" fill="#FACC15" />
      <rect x="7" y="4" width="2" height="1" fill="#FDE047" />
      {/* Left: Growth */}
      <rect x="2" y="6" width="3" height="3" fill="#10B981" />
      <rect x="3" y="7" width="1" height="1" fill="#ECFDF5" />
      <rect x="2" y="9" width="3" height="2" fill="#047857" />
      {/* Center: CFO */}
      <rect x="6" y="5" width="4" height="3" fill="#F59E0B" />
      <rect x="7" y="6" width="1" height="1" fill="#0F172A" />
      <rect x="8" y="6" width="1" height="1" fill="#0F172A" />
      <rect x="6" y="8" width="4" height="3" fill="#B45309" />
      {/* Right: Ops */}
      <rect x="11" y="6" width="3" height="3" fill="#6366F1" />
      <rect x="12" y="7" width="1" height="1" fill="#EEF2FF" />
      <rect x="11" y="9" width="3" height="2" fill="#3730A3" />
      {/* Mini boardroom table */}
      <rect x="1" y="11" width="14" height="2" fill="#E2E8F0" />
      <rect x="1" y="11" width="14" height="1" fill="#FFFFFF" />
      <rect x="3" y="10" width="1" height="1" fill="#34D399" />
      <rect x="12" y="10" width="1" height="1" fill="#818CF8" />
      <rect x="2" y="13" width="12" height="1" fill="#475569" />
    </svg>
  );
}

export function WarRoomClient() {
  const isClient = useSyncExternalStore(subscribeNoop, getIsClient, getIsServer);
  const castJson = useSyncExternalStore(
    subscribeCast,
    getCastSnapshot,
    getCastServerSnapshot
  );

  let parsedNames: Partial<Record<PersonaId, unknown>> = DEFAULT_PERSONA_NAMES;
  let parsedStyles: Partial<Record<PersonaId, unknown>> = DEFAULT_PERSONA_STYLES;
  try {
    const parsed = JSON.parse(castJson) as {
      names?: Partial<Record<PersonaId, unknown>>;
      styles?: Partial<Record<PersonaId, unknown>>;
    };
    if (parsed?.names) parsedNames = parsed.names;
    if (parsed?.styles) parsedStyles = parsed.styles;
  } catch {
    parsedNames = DEFAULT_PERSONA_NAMES;
    parsedStyles = DEFAULT_PERSONA_STYLES;
  }
  const personaNames: PersonaNames = sanitizePersonaNames(parsedNames);
  const personaStyles: PersonaStyles = sanitizePersonaStyles(parsedStyles);

  // Always show the roster modal on every fresh page load / refresh
  const [launchDismissed, setLaunchDismissed] = useState(false);
  const [manualRosterOpen, setManualRosterOpen] = useState(false);
  const [rosterOpenCount, setRosterOpenCount] = useState(0);

  const needsLaunchModal = isClient && !launchDismissed;
  const isRosterOpen = needsLaunchModal || manualRosterOpen;
  const sfxEnabled = useSoundEnabled();

  const [pitch, setPitch] = useState("");
  const [debateConfig, setDebateConfig] = useState<DebateConfig>(DEFAULT_DEBATE_CONFIG);
  const [rebuttalText, setRebuttalText] = useState("");
  const [isRebutting, setIsRebutting] = useState(false);
  const [activeIdea, setActiveIdea] = useState<IdeaPayload | null>(null);
  const [seenIdeaTitles, setSeenIdeaTitles] = useState<string[]>([]);
  const [history, setHistory] = useState<OpinionHistoryMap>(EMPTY_HISTORY);
  const [isConvening, setIsConvening] = useState(false);
  const [isGeneratingIdea, setIsGeneratingIdea] = useState(false);
  const [generatingPersonaId, setGeneratingPersonaId] = useState<PersonaId | null>(null);
  const [selectedPersonaId, setSelectedPersonaId] = useState<PersonaId | null>(null);
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summaryStale, setSummaryStale] = useState(false);
  const [sliderValue, setSliderValue] = useState(50);
  const [error, setError] = useState<string | null>(null);
  const [sessionSource, setSessionSource] = useState<"gemini" | "simulation" | null>(null);

  const runTokenRef = useRef(0);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const verdictRef = useRef<HTMLDivElement | null>(null);

  const {
    speakingPersonaId,
    loadingPersonaId,
    isPaused,
    isSupported: voiceSupported,
    speak,
    stop: stopVoice,
    togglePause,
  } = useWarRoomVoice();

  const allOpinions = [
    ...history.growth,
    ...history.cfo,
    ...history.ops,
  ];
  const hasOpinions = allOpinions.length > 0;

  useEffect(() => {
    // Cleanup speech if user leaves
    return () => {
      runTokenRef.current += 1;
    };
  }, []);

  const handlePitchChange = useCallback(
    (value: string) => {
      setPitch(value);
      setError(null);
      if (activeIdea && value.trim() !== activeIdea.prompt.trim()) {
        setActiveIdea(null);
      }
    },
    [activeIdea]
  );

  const handleGenerateIdea = useCallback(async () => {
    stopVoice();
    setError(null);
    setIsGeneratingIdea(true);

    try {
      const response = await fetch("/api/generate-idea", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ excludeTitles: seenIdeaTitles }),
      });

      if (!response.ok) {
        throw new Error("Could not generate a fresh dilemma right now.");
      }

      const idea = (await response.json()) as IdeaPayload;
      setPitch(idea.prompt);
      setActiveIdea(idea);
      setSeenIdeaTitles((prev) => [...prev.slice(-14), idea.title]);
    } catch {
      setError("Unable to generate a new idea right now. Please try again.");
    } finally {
      setIsGeneratingIdea(false);
    }
  }, [seenIdeaTitles, stopVoice]);

  const handleConvene = useCallback(async () => {
    const trimmed = pitch.trim();
    if (trimmed.length < 8) {
      setError("Enter a startup pitch or strategic dilemma (at least 8 characters).");
      return;
    }

    const myToken = runTokenRef.current + 1;
    runTokenRef.current = myToken;

    stopVoice();
    setError(null);
    setIsConvening(true);
    setSummary(null);
    setSummaryStale(false);
    setSliderValue(50);
    setHistory({ growth: [], cfo: [], ops: [] });
    setSessionSource(null);

    // Smoothly bring the Boardroom Stage into view
    stageRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });

    const collected: Opinion[] = [];
    let usedGemini = false;

    try {
      for (const personaId of PERSONA_ORDER) {
        if (runTokenRef.current !== myToken) return;
        setGeneratingPersonaId(personaId);
        setSelectedPersonaId(personaId);

        const response = await fetch("/api/debate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pitch: trimmed,
            personaId,
            round: 1,
            previousOpinions: collected,
            personaNames,
            personaStyles,
            config: debateConfig,
          }),
        });

        if (!response.ok) {
          throw new Error("Committee debate request failed.");
        }

        const data = (await response.json()) as {
          opinion: Opinion;
          mode: "gemini" | "simulation";
        };

        if (runTokenRef.current !== myToken) return;
        if (data.opinion.source === "gemini") usedGemini = true;

        collected.push(data.opinion);
        playPartnerAppear(personaId);
        setHistory((prev) => ({
          ...prev,
          [personaId]: [data.opinion],
        }));
      }

      if (runTokenRef.current === myToken) {
        setSessionSource(usedGemini ? "gemini" : "simulation");
      }
    } catch {
      if (runTokenRef.current === myToken) {
        setError("Something interrupted the War Room session. Please click Convene War Room again.");
      }
    } finally {
      if (runTokenRef.current === myToken) {
        setGeneratingPersonaId(null);
        setIsConvening(false);
      }
    }
  }, [debateConfig, personaNames, personaStyles, pitch, stopVoice]);

  const handleRebuttal = useCallback(async () => {
    const trimmedPitch = pitch.trim();
    const trimmedRebuttal = rebuttalText.trim();
    if (trimmedPitch.length < 8 || trimmedRebuttal.length < 6 || isConvening || isRebutting || generatingPersonaId) {
      return;
    }

    const myToken = runTokenRef.current + 1;
    runTokenRef.current = myToken;

    stopVoice();
    playRebuttal();
    setError(null);
    setIsRebutting(true);

    const collected: Opinion[] = PERSONA_ORDER.flatMap((id) => {
      const list = history[id];
      return list.length > 0 ? [list[list.length - 1]] : [];
    });

    try {
      for (const personaId of PERSONA_ORDER) {
        if (runTokenRef.current !== myToken) return;
        setGeneratingPersonaId(personaId);
        setSelectedPersonaId(personaId);
        const nextRound = history[personaId].length + 1;

        const response = await fetch("/api/debate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pitch: trimmedPitch,
            personaId,
            round: nextRound,
            previousOpinions: collected,
            personaNames,
            personaStyles,
            config: debateConfig,
            rebuttal: trimmedRebuttal,
          }),
        });

        if (!response.ok) throw new Error("Rebuttal failed");

        const data = (await response.json()) as {
          opinion: Opinion;
          mode: "gemini" | "simulation";
        };

        if (runTokenRef.current !== myToken) return;
        collected.push(data.opinion);
        setHistory((prev) => ({
          ...prev,
          [personaId]: [...prev[personaId], data.opinion],
        }));
        if (data.opinion.source === "gemini") {
          setSessionSource("gemini");
        }
      }

      if (runTokenRef.current === myToken) {
        setRebuttalText("");
        if (summary) setSummaryStale(true);
      }
    } catch {
      if (runTokenRef.current === myToken) {
        setError("Could not process your rebuttal right now. Please try again.");
      }
    } finally {
      if (runTokenRef.current === myToken) {
        setGeneratingPersonaId(null);
        setIsRebutting(false);
      }
    }
  }, [debateConfig, generatingPersonaId, history, isConvening, isRebutting, personaNames, personaStyles, pitch, rebuttalText, stopVoice, summary]);

  const handlePushHarder = useCallback(
    async (personaId: PersonaId) => {
      const trimmed = pitch.trim();
      if (trimmed.length < 8 || generatingPersonaId || isConvening) return;

      stopVoice();
      setError(null);
      setGeneratingPersonaId(personaId);
      setSelectedPersonaId(personaId);

      const personaHistory = history[personaId];
      const nextRound = personaHistory.length + 1;
      const contextOpinions: Opinion[] = PERSONA_ORDER.flatMap((id) => {
        const list = history[id];
        return list.length > 0 ? [list[list.length - 1]] : [];
      });

      try {
        const response = await fetch("/api/debate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pitch: trimmed,
            personaId,
            round: nextRound,
            previousOpinions: contextOpinions,
            personaNames,
            personaStyles,
            config: debateConfig,
          }),
        });

        if (!response.ok) {
          throw new Error("Follow-up request failed.");
        }

        const data = (await response.json()) as {
          opinion: Opinion;
          mode: "gemini" | "simulation";
        };

        setHistory((prev) => ({
          ...prev,
          [personaId]: [...prev[personaId], data.opinion],
        }));
        if (data.opinion.source === "gemini") {
          setSessionSource("gemini");
        }
        if (summary) {
          setSummaryStale(true);
        }
      } catch {
        setError(`Could not pull a follow-up argument from ${personaNames[personaId]}.`);
      } finally {
        setGeneratingPersonaId(null);
      }
    },
    [debateConfig, generatingPersonaId, history, isConvening, personaNames, personaStyles, pitch, stopVoice, summary]
  );

  const handleSynthesize = useCallback(async () => {
    const trimmed = pitch.trim();
    if (trimmed.length < 8 || !hasOpinions) return;

    stopVoice();
    setError(null);
    setIsSummarizing(true);

    const latestTranscript = PERSONA_ORDER.flatMap((id) => history[id]);

    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pitch: trimmed,
          opinions: latestTranscript,
          personaNames,
          personaStyles,
          config: debateConfig,
        }),
      });

      if (!response.ok) {
        throw new Error("Verdict synthesis failed.");
      }

      const data = (await response.json()) as SummaryResponse;
      playVerdictFanfare(data.decision);
      setSummary(data);
      setSummaryStale(false);
      setSliderValue(50);

      window.setTimeout(() => {
        verdictRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 120);
    } catch {
      setError("Unable to synthesize the IC verdict right now. Please try again.");
    } finally {
      setIsSummarizing(false);
    }
  }, [debateConfig, hasOpinions, history, personaNames, personaStyles, pitch, stopVoice]);

  const handleSaveRoster = useCallback((names: PersonaNames, styles: PersonaStyles) => {
    try {
      localStorage.setItem(CAST_STORAGE_KEY, JSON.stringify({ names, styles }));
    } catch {
      // ignore storage errors
    }
    setLaunchDismissed(true);
    setManualRosterOpen(false);
    emitCastChange();
  }, []);

  const handleCloseRoster = useCallback(() => {
    setLaunchDismissed(true);
    setManualRosterOpen(false);
  }, []);

  const handleOpenRoster = useCallback(() => {
    playButtonClick();
    setRosterOpenCount((c) => c + 1);
    setManualRosterOpen(true);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Executive Navigation Bar */}
      <header className="sticky top-0 z-30 border-b-2 border-line bg-canvas/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8 h-14">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <BrandPixelMark />
            <div className="leading-none min-w-0">
              <div className="font-pixel text-[10px] sm:text-xs tracking-wider text-ink truncate">
                WAR ROOM
              </div>
              <div className="hidden sm:block font-mono text-[9px] uppercase tracking-widest text-ink-muted mt-0.5 truncate">
                AI Investment Committee
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {speakingPersonaId && (
              <button
                type="button"
                onClick={stopVoice}
                className="inline-flex h-9 items-center gap-1.5 border-2 border-line-strong bg-surface px-2.5 font-mono text-[10px] font-medium text-ink cursor-pointer"
                title="Stop voice playback"
              >
                <VolumeX className="h-3.5 w-3.5 text-red-500" />
                <span className="hidden sm:inline">Stop Audio</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                const next = !sfxEnabled;
                setSoundEnabled(next);
                if (next) playButtonClick();
              }}
              aria-label={sfxEnabled ? "Mute fun sound effects" : "Enable fun sound effects"}
              title={sfxEnabled ? "Mute sound effects (SFX ON)" : "Unmute sound effects (SFX OFF)"}
              className={`pixel-btn inline-flex h-9 w-9 sm:w-auto items-center justify-center gap-1.5 border-2 bg-surface px-2 sm:px-2.5 font-pixel text-[9px] tracking-wider pixel-shadow-sm cursor-pointer ${
                sfxEnabled
                  ? "border-line-strong text-ink"
                  : "border-line text-ink-muted"
              }`}
            >
              {sfxEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-ink-muted" />
              )}
              <span className="hidden md:inline">{sfxEnabled ? "SFX" : "MUTE"}</span>
            </button>
            <button
              type="button"
              onClick={handleOpenRoster}
              className="pixel-btn inline-flex h-9 items-center gap-1.5 border-2 border-line-strong bg-surface px-2.5 sm:px-3 font-pixel text-[10px] tracking-wider text-ink pixel-shadow-sm cursor-pointer"
              title="Customize or generate partner names"
            >
              <Users className="h-3.5 w-3.5 text-ink-secondary" />
              <span className="hidden sm:inline">CAST</span>
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Single-Page Experience */}
      <main className="mx-auto flex-1 w-full max-w-7xl px-3 sm:px-6 lg:px-8 py-5 sm:py-8 lg:py-10 space-y-6 sm:space-y-8 lg:space-y-10">
        {/* 1. Center Command Console */}
        <CommandConsole
          pitch={pitch}
          config={debateConfig}
          onConfigChange={setDebateConfig}
          onPitchChange={handlePitchChange}
          onConvene={handleConvene}
          onGenerateIdea={handleGenerateIdea}
          isConvening={isConvening || isRebutting}
          isGeneratingIdea={isGeneratingIdea}
          activeIdea={activeIdea}
          error={error}
        />

        {/* 2. Pixelated Boardroom Stage + Opinion Cards */}
        <div ref={stageRef} className="space-y-5 scroll-mt-20">
          <BoardroomScene
            personaNames={personaNames}
            personaStyles={personaStyles}
            speakingPersonaId={speakingPersonaId}
            generatingPersonaId={generatingPersonaId}
            selectedPersonaId={selectedPersonaId}
            hasOpinions={hasOpinions}
            onSelectPersona={(id) => setSelectedPersonaId(id)}
            sessionSource={sessionSource}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 items-stretch">
            {PERSONA_ORDER.map((personaId) => (
              <OpinionCard
                key={personaId}
                personaId={personaId}
                personaNames={personaNames}
                styleId={personaStyles[personaId]}
                depth={debateConfig.depth}
                history={history[personaId]}
                isGenerating={generatingPersonaId === personaId}
                isAnyGenerating={Boolean(generatingPersonaId) || isConvening || isRebutting}
                isSpeaking={speakingPersonaId === personaId}
                isLoadingVoice={loadingPersonaId === personaId}
                isPaused={speakingPersonaId === personaId && isPaused}
                isHighlighted={selectedPersonaId === personaId}
                voiceSupported={voiceSupported}
                onPlayVoice={speak}
                onPauseVoice={togglePause}
                onStopVoice={stopVoice}
                onPushHarder={handlePushHarder}
              />
            ))}
          </div>
          {/* Founder Rebuttal / Interjection Bar */}
          {hasOpinions && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleRebuttal();
              }}
              className="border-2 border-line bg-surface p-3.5 sm:p-4 pixel-shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
            >
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <MessageSquarePlus className="h-4 w-4 text-ink-muted shrink-0" />
                <input
                  type="text"
                  value={rebuttalText}
                  onChange={(e) => setRebuttalText(e.target.value)}
                  maxLength={500}
                  disabled={isConvening || isRebutting || Boolean(generatingPersonaId)}
                  placeholder="Interject as Founder — add new metrics, defend an assumption, or test a constraint..."
                  className="w-full min-w-0 bg-transparent text-xs sm:text-[13.5px] text-ink placeholder:text-ink-muted/80 focus:outline-none py-1"
                />
              </div>
              <button
                type="submit"
                disabled={
                  rebuttalText.trim().length < 6 ||
                  isConvening ||
                  isRebutting ||
                  Boolean(generatingPersonaId)
                }
                className="pixel-btn shrink-0 inline-flex h-9 items-center justify-center gap-1.5 border-2 border-line-strong bg-surface-muted px-3.5 font-pixel text-[9px] tracking-wider text-ink disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                {isRebutting ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>RESPONDING...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3 w-3" />
                    <span>REBUT COMMITTEE</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* 3. Executive Summary & Interactive Decision Engine */}
        <div ref={verdictRef} className="scroll-mt-20">
          <VerdictSection
            pitch={pitch}
            config={debateConfig}
            opinions={PERSONA_ORDER.flatMap((id) => history[id])}
            personaNames={personaNames}
            hasOpinions={hasOpinions}
            isConvening={isConvening || isRebutting}
            summary={summary}
            isSummarizing={isSummarizing}
            sliderValue={sliderValue}
            onSliderChange={setSliderValue}
            onSynthesize={handleSynthesize}
            summaryStale={summaryStale}
          />
        </div>
      </main>

      {/* Subtle Executive Footer */}
      <footer className="border-t border-line bg-surface-muted/40 py-4 sm:py-5 px-3 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] sm:text-[11px] font-mono text-ink-muted text-center sm:text-left">
          <span>MEETING WAR ROOM // ADVERSARIAL IC SIMULATOR</span>
          <span>GROWTH · CFO · OPERATIONS</span>
        </div>
      </footer>

      {/* Launch & Edit Committee Roster Modal */}
      <RosterModal
        key={isRosterOpen ? `open-${rosterOpenCount}-${needsLaunchModal ? "launch" : "edit"}` : "closed"}
        isOpen={isRosterOpen}
        initialNames={personaNames}
        initialStyles={personaStyles}
        isLaunchMode={needsLaunchModal}
        onSave={handleSaveRoster}
        onClose={handleCloseRoster}
      />
    </div>
  );
}
