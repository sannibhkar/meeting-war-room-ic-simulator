"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Loader2,
  Pause,
  Play,
  RotateCw,
  ShieldX,
  Square,
  Volume2,
} from "lucide-react";
import {
  DebateDepth,
  Opinion,
  PERSONAS,
  PersonaId,
  PersonaNames,
  getCameoConfig,
  getFirstName,
  getStyleConfig,
} from "@/lib/personas";
import { playButtonClick, playPushHarder, playVoicePop } from "@/lib/soundEffects";

interface OpinionCardProps {
  personaId: PersonaId;
  personaNames: PersonaNames;
  styleId: string;
  depth: DebateDepth;
  history: Opinion[];
  isGenerating: boolean;
  isAnyGenerating: boolean;
  isSpeaking: boolean;
  isLoadingVoice: boolean;
  isPaused: boolean;
  isHighlighted: boolean;
  voiceSupported: boolean;
  onPlayVoice: (personaId: PersonaId, text: string, styleId?: string) => void;
  onPauseVoice: () => void;
  onStopVoice: () => void;
  onPushHarder: (personaId: PersonaId) => void;
}

const STANCE_STYLES: Record<string, string> = {
  BULLISH: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40",
  "HIGH CONVICTION": "bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 border-emerald-500/50",
  CONSTRUCTIVE: "bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/40",
  CAUTIOUS: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/40",
  CONDITIONAL: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40",
  SKEPTICAL: "bg-amber-500/20 text-amber-800 dark:text-amber-200 border-amber-500/50",
  BEARISH: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/40",
};

function PixelEqualizer({ color }: { color: string }) {
  return (
    <span className="inline-flex items-end gap-[2px] h-3.5" aria-hidden="true">
      {[0, 1, 2, 3].map((idx) => (
        <span
          key={idx}
          className="w-[3px] h-full origin-bottom block"
          style={{
            backgroundColor: color,
            animation: "eq-bar 0.55s steps(3, end) infinite",
            animationDelay: `${idx * 0.11}s`,
          }}
        />
      ))}
    </span>
  );
}

export function OpinionCard({
  personaId,
  personaNames,
  styleId,
  depth,
  history,
  isGenerating,
  isAnyGenerating,
  isSpeaking,
  isLoadingVoice,
  isPaused,
  isHighlighted,
  voiceSupported,
  onPlayVoice,
  onPauseVoice,
  onStopVoice,
  onPushHarder,
}: OpinionCardProps) {
  const persona = PERSONAS[personaId];
  const styleOption = getStyleConfig(personaId, styleId);
  const cameoOption = getCameoConfig(styleId);
  const [detailsOverride, setDetailsOverride] = useState<boolean | null>(null);
  const [pushPop, setPushPop] = useState(0);
  const showDetails = detailsOverride ?? depth === "deep";
  const [pager, setPager] = useState<{ index: number; len: number }>({
    index: Math.max(0, history.length - 1),
    len: history.length,
  });

  // Always jump to newest round when a follow-up opinion arrives
  const viewIndex =
    pager.len === history.length
      ? Math.min(pager.index, Math.max(0, history.length - 1))
      : Math.max(0, history.length - 1);

  const opinion = history[viewIndex] ?? history[history.length - 1] ?? null;
  const challengeTargetId = opinion ? opinion.challengeTo : null;
  const myDisplayName = personaNames[personaId];
  const myFirstName = getFirstName(myDisplayName);

  const handleVoiceClick = () => {
    if (!opinion) return;
    if (isLoadingVoice) {
      playButtonClick();
      onStopVoice();
    } else if (isSpeaking) {
      playButtonClick();
      onPauseVoice();
    } else {
      playVoicePop(personaId);
      onPlayVoice(personaId, `${opinion.headline}. ${opinion.argument}`, styleId);
    }
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className={`flex flex-col border-2 bg-surface transition-all pixel-shadow ${
        isSpeaking || isHighlighted
          ? "border-line-strong"
          : "border-line"
      }`}
      style={{
        borderTopWidth: "5px",
        borderTopColor: persona.accentHex,
        boxShadow: isSpeaking
          ? `0 0 0 2px ${persona.accentHex}55, 4px 4px 0px ${persona.accentHex}`
          : undefined,
      }}
    >
      {/* Card Header */}
      <div className="flex items-start justify-between gap-2 border-b border-line px-3.5 sm:px-4 lg:px-5 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="font-pixel text-[9px] tracking-wider whitespace-nowrap shrink-0"
              style={{ color: cameoOption ? cameoOption.accentHex : persona.accentHex }}
            >
              {persona.badgeCode}
            </span>
            {cameoOption && (
              <span
                className="px-1 py-[1px] font-pixel text-[7px] text-white shrink-0"
                style={{ backgroundColor: cameoOption.accentHex }}
              >
                ★ CAMEO
              </span>
            )}
            <span className="font-mono text-[10px] text-ink-muted truncate">
              {styleOption.tagline}
            </span>
          </div>
          <h2 className="mt-0.5 text-sm font-semibold text-ink truncate">
            {myDisplayName}
          </h2>
          <p className="text-[11px] text-ink-muted truncate">{styleOption.label}</p>
        </div>

        {/* Turn / Round pager if multiple rounds exist */}
        {history.length > 1 && (
          <div className="flex items-center gap-1 shrink-0 border border-line bg-surface-muted px-1 py-0.5">
            <button
              type="button"
              onClick={() =>
                setPager({ index: Math.max(0, viewIndex - 1), len: history.length })
              }
              disabled={viewIndex === 0}
              aria-label="Previous opinion round"
              className="p-0.5 text-ink-muted hover:text-ink disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="h-3 w-3" />
            </button>
            <span className="font-mono text-[10px] font-medium text-ink">
              R{opinion?.round ?? 1}/{history.length}
            </span>
            <button
              type="button"
              onClick={() =>
                setPager({
                  index: Math.min(history.length - 1, viewIndex + 1),
                  len: history.length,
                })
              }
              disabled={viewIndex >= history.length - 1}
              aria-label="Next opinion round"
              className="p-0.5 text-ink-muted hover:text-ink disabled:opacity-30 cursor-pointer"
            >
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex-1 p-3.5 sm:p-4 lg:p-5 flex flex-col">
        {isGenerating && !opinion ? (
          <div className="space-y-3 py-2" aria-busy="true">
            <div className="flex items-center gap-2 text-xs font-mono text-ink-muted">
              <Loader2
                className="h-3.5 w-3.5 animate-spin"
                style={{ color: persona.accentHex }}
              />
              <span>Formulating adversarial thesis...</span>
            </div>
            <div className="h-4 w-5/6 bg-surface-muted animate-pulse" />
            <div className="space-y-2 pt-1">
              <div className="h-3 w-full bg-surface-muted animate-pulse" />
              <div className="h-3 w-11/12 bg-surface-muted animate-pulse" />
              <div className="h-3 w-4/5 bg-surface-muted animate-pulse" />
            </div>
          </div>
        ) : !opinion ? (
          <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
            <div
              className="mb-2 h-2 w-10"
              style={{ backgroundColor: persona.accentSoft }}
            />
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Awaiting pitch
            </p>
            <p className="mt-1 max-w-[210px] text-xs text-ink-muted/80 leading-relaxed">
              Click <strong className="text-ink-secondary">Convene War Room</strong> to hear {myFirstName}&apos;s thesis.
            </p>
          </div>
        ) : (
          <div className={`flex flex-1 flex-col ${isGenerating ? "opacity-55 transition-opacity" : ""}`}>
            {/* Stance + Conviction Row */}
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`inline-flex items-center border px-2 py-0.5 font-pixel text-[8px] tracking-wider ${
                    STANCE_STYLES[opinion.stance] || "bg-surface-muted text-ink border-line"
                  }`}
                >
                  {opinion.stance}
                </span>
                {opinion.isRebuttalResponse && (
                  <span className="border border-sky-500/40 bg-sky-500/12 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-sky-700 dark:text-sky-300">
                    REBUTTAL
                  </span>
                )}
              </div>
              <span className="font-mono text-[11px] font-medium text-ink-muted shrink-0">
                CONV <strong className="text-ink">{opinion.conviction}%</strong>
              </span>
            </div>

            {/* 1-Line Stance Headline */}
            <h3 className="text-[15px] font-semibold leading-snug text-ink">
              &ldquo;{opinion.headline}&rdquo;
            </h3>

            {/* Argument Body */}
            <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink-secondary flex-1">
              {opinion.argument}
            </p>

            {/* Expandable Killer Question & Deal-Breaker */}
            {(opinion.killerQuestion || opinion.dealBreaker) && (
              <div className="mt-3 border border-line bg-elevated/80">
                <button
                  type="button"
                  onClick={() => setDetailsOverride(!showDetails)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-wider text-ink-muted hover:text-ink cursor-pointer"
                >
                  <span>IC Diligence Notes</span>
                  <ChevronDown
                    className={`h-3 w-3 transition-transform ${
                      showDetails ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {showDetails && (
                  <div className="border-t border-dashed border-line px-2.5 py-2 space-y-2 text-[11.5px] leading-snug">
                    {opinion.killerQuestion && (
                      <div className="flex items-start gap-1.5">
                        <HelpCircle
                          className="h-3.5 w-3.5 mt-0.5 shrink-0"
                          style={{ color: persona.accentHex }}
                        />
                        <div>
                          <span className="font-mono text-[9px] uppercase text-ink-muted block">
                            Killer Question
                          </span>
                          <span className="text-ink font-medium">{opinion.killerQuestion}</span>
                        </div>
                      </div>
                    )}
                    {opinion.dealBreaker && (
                      <div className="flex items-start gap-1.5">
                        <ShieldX className="h-3.5 w-3.5 mt-0.5 shrink-0 text-red-500" />
                        <div>
                          <span className="font-mono text-[9px] uppercase text-ink-muted block">
                            Deal-Breaker
                          </span>
                          <span className="text-ink-secondary">{opinion.dealBreaker}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Metric & Cross-Talk Strip */}
            <div className="mt-4 flex flex-wrap items-center gap-1.5 pt-3 border-t border-dashed border-line">
              <span
                className="border px-2 py-0.5 font-mono text-[10px] font-medium"
                style={{
                  borderColor: `${persona.accentHex}55`,
                  backgroundColor: persona.accentSoft,
                  color: persona.accentHex,
                }}
              >
                {opinion.keyMetric}
              </span>
              {challengeTargetId && (
                <span className="border border-line bg-surface-muted px-2 py-0.5 font-mono text-[10px] text-ink-muted">
                  vs {getFirstName(personaNames[challengeTargetId])}
                </span>
              )}
              {isGenerating && (
                <span className="ml-auto inline-flex items-center gap-1 font-mono text-[10px] text-ink-muted">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Updating...
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Action Footer */}
      {opinion && (
        <div className="flex items-center justify-between gap-1.5 border-t-2 border-line bg-surface-muted/60 px-2.5 sm:px-3 py-2.5">
          {/* Play / Pause Voice Button */}
          <div className="flex items-center gap-1 min-w-0">
            <button
              type="button"
              onClick={handleVoiceClick}
              disabled={!voiceSupported}
              title={
                !voiceSupported
                  ? "Voice synthesis unavailable in this browser"
                  : isSpeaking
                  ? isPaused
                    ? "Resume voice"
                    : "Pause voice"
                  : `Listen to ${myDisplayName}`
              }
              className="pixel-btn inline-flex h-8 items-center gap-1.5 border-2 border-line-strong bg-surface px-2 sm:px-2.5 font-mono text-[10.5px] font-medium text-ink disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
            >
              {isLoadingVoice ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" style={{ color: persona.accentHex }} />
                  <span>Loading...</span>
                </>
              ) : isSpeaking ? (
                <>
                  {isPaused ? (
                    <Play className="h-3 w-3 shrink-0" style={{ color: persona.accentHex }} />
                  ) : (
                    <>
                      <PixelEqualizer color={persona.accentHex} />
                      <Pause className="h-3 w-3 ml-0.5 text-ink-muted shrink-0" />
                    </>
                  )}
                  <span className="hidden xl:inline">{isPaused ? "Resume" : "Speaking"}</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5 shrink-0" style={{ color: persona.accentHex }} />
                  <span>Play</span>
                </>
              )}
            </button>

            {isSpeaking && (
              <button
                type="button"
                onClick={onStopVoice}
                aria-label="Stop voice playback"
                title="Stop voice"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center border-2 border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink cursor-pointer"
              >
                <Square className="h-3 w-3 fill-current" />
              </button>
            )}
          </div>

          {/* Push Harder / Follow-up Button */}
          <button
            type="button"
            onClick={() => {
              playPushHarder();
              setPushPop((c) => c + 1);
              onPushHarder(personaId);
            }}
            disabled={isGenerating || isAnyGenerating}
            className="relative pixel-btn ml-auto inline-flex h-8 shrink-0 whitespace-nowrap items-center gap-1.5 border-2 border-line bg-surface px-2 sm:px-2.5 font-mono text-[10px] font-medium text-ink hover:border-line-strong disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer overflow-visible"
          >
            {pushPop > 0 && (
              <span
                key={`boing-${pushPop}`}
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 left-1/2 font-pixel text-[8px] animate-sfx-pop-float whitespace-nowrap"
                style={{ color: persona.accentHex }}
              >
                BOING!
              </span>
            )}
            {isGenerating ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <RotateCw className="h-3 w-3" />
            )}
            <span>Push Harder</span>
          </button>
        </div>
      )}
    </motion.article>
  );
}
