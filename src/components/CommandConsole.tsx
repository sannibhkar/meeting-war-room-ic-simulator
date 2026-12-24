"use client";

import { KeyboardEvent, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Loader2, SlidersHorizontal, Sparkles } from "lucide-react";
import {
  DebateConfig,
  DebateDepth,
  DebateIntensity,
  DebateRegion,
  DebateStage,
  IdeaPayload,
} from "@/lib/personas";
import { playButtonClick, playGavelConvene, playIdeaPop } from "@/lib/soundEffects";

interface CommandConsoleProps {
  pitch: string;
  config: DebateConfig;
  onConfigChange: (next: DebateConfig) => void;
  onPitchChange: (value: string) => void;
  onConvene: () => void;
  onGenerateIdea: () => void;
  isConvening: boolean;
  isGeneratingIdea: boolean;
  activeIdea: IdeaPayload | null;
  error: string | null;
}

const STAGE_OPTIONS: { value: DebateStage; label: string }[] = [
  { value: "pre-seed", label: "Pre-Seed" },
  { value: "seed", label: "Seed" },
  { value: "series-a", label: "Series A–B" },
  { value: "growth", label: "Growth" },
];

const REGION_OPTIONS: { value: DebateRegion; label: string }[] = [
  { value: "india", label: "India" },
  { value: "global", label: "Global / US-EU" },
  { value: "sea", label: "SEA / Emerging" },
];

const DEPTH_OPTIONS: { value: DebateDepth; label: string }[] = [
  { value: "brief", label: "Quick Brief" },
  { value: "deep", label: "Deep Memo" },
];

const INTENSITY_OPTIONS: { value: DebateIntensity; label: string }[] = [
  { value: "constructive", label: "Constructive" },
  { value: "sharp", label: "Sharp IC" },
  { value: "ruthless", label: "Ruthless" },
];

export function CommandConsole({
  pitch,
  config,
  onConfigChange,
  onPitchChange,
  onConvene,
  onGenerateIdea,
  isConvening,
  isGeneratingIdea,
  activeIdea,
  error,
}: CommandConsoleProps) {
  const [configOpen, setConfigOpen] = useState(false);
  const [convenePop, setConvenePop] = useState(0);
  const [ideaPop, setIdeaPop] = useState(0);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (!isConvening && pitch.trim().length >= 8) {
        playGavelConvene();
        setConvenePop((c) => c + 1);
        onConvene();
      }
    }
  };

  const canConvene = pitch.trim().length >= 8 && !isConvening;

  return (
    <section
      aria-label="Command Console"
      className="mx-auto w-full max-w-4xl xl:max-w-5xl"
    >
      {/* Hero Headline */}
      <div className="mb-5 sm:mb-6 text-center">
        <div className="mb-2.5 sm:mb-3 inline-flex items-center gap-2 border-2 border-line-strong bg-surface px-2.5 sm:px-3 py-1 pixel-shadow-sm">
          <span className="h-2 w-2 bg-growth inline-block" />
          <span className="font-pixel text-[8px] sm:text-[9px] tracking-widest text-ink-secondary">
            MULTI-AGENT IC SIMULATOR
          </span>
        </div>

        <h1 className="font-pixel text-xl sm:text-3xl lg:text-4xl tracking-tight text-ink leading-tight">
          MEETING WAR ROOM
        </h1>
        <p className="mx-auto mt-2 sm:mt-2.5 max-w-2xl text-xs sm:text-sm lg:text-[15px] text-ink-secondary leading-relaxed px-1">
          Stress-test any startup pitch or strategic dilemma in front of three adversarial
          partners — <span className="font-medium text-emerald-600 dark:text-emerald-400">Growth</span>,{" "}
          <span className="font-medium text-amber-600 dark:text-amber-400">CFO</span>, and{" "}
          <span className="font-medium text-indigo-600 dark:text-indigo-400">Operations</span>.
        </p>
      </div>

      {/* Central Input Box */}
      <div className="border-2 border-line-strong bg-surface p-3.5 sm:p-5 lg:p-6 pixel-shadow">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="warroom-pitch"
            className="font-pixel text-[9px] tracking-wider text-ink-muted uppercase"
          >
            Pitch or Strategic Dilemma
          </label>
          <span className="font-mono text-[10px] text-ink-muted hidden sm:inline">
            ⌘/Ctrl + Enter to convene
          </span>
        </div>

        <textarea
          id="warroom-pitch"
          value={pitch}
          onChange={(e) => onPitchChange(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={3}
          maxLength={1500}
          placeholder="Describe your startup idea, pricing shift, market expansion, or CapEx bet..."
          className="w-full resize-none border-2 border-line bg-elevated px-3.5 py-3 text-sm sm:text-[15px] leading-relaxed text-ink placeholder:text-ink-muted/75 focus:border-line-strong focus:outline-none transition-colors"
        />

        {/* Optional Metadata Strip when populated by Idea Generator */}
        {activeIdea && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2 border-l-2 border-growth pl-2.5 py-0.5 text-xs">
            <span className="font-semibold text-ink">{activeIdea.title}</span>
            <span className="border border-line bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-ink-secondary">
              {activeIdea.category}
            </span>
            <span className="border border-line bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-ink-secondary">
              {activeIdea.region}
            </span>
            <span className="font-mono text-[10px] text-ink-muted">
              {activeIdea.metricsHint}
            </span>
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="mt-2.5 border-2 border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-700 dark:text-red-300"
          >
            {error}
          </p>
        )}

        {/* Collapsible Committee Briefing Controls */}
        <div className="mt-3 border border-line bg-elevated/80">
          <button
            type="button"
            onClick={() => {
              playButtonClick();
              setConfigOpen((v) => !v);
            }}
            aria-expanded={configOpen}
            className="w-full flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-left hover:bg-surface-muted/70 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <SlidersHorizontal className="h-3.5 w-3.5 text-ink-muted shrink-0" />
              <span className="font-pixel text-[8.5px] tracking-wider text-ink">
                COMMITTEE BRIEFING
              </span>
              <span className="hidden sm:inline font-mono text-[10px] text-ink-muted truncate">
                {config.stage.toUpperCase()} · {config.region.toUpperCase()} ·{" "}
                {config.depth === "deep" ? "DEEP MEMO" : "QUICK BRIEF"} ·{" "}
                {config.intensity.toUpperCase()}
                {config.budget.trim() ? ` · ${config.budget.trim()}` : ""}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-ink-muted shrink-0">
              <span>{configOpen ? "Hide" : "Customize"}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  configOpen ? "rotate-180" : ""
                }`}
              />
            </span>
          </button>

          <AnimatePresence initial={false}>
            {configOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden border-t border-line"
              >
                <div className="p-3 sm:p-4 space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {/* Stage */}
                    <div>
                      <div className="mb-1.5 font-mono text-[9px] uppercase tracking-wider text-ink-muted">
                        Stage
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        {STAGE_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => onConfigChange({ ...config, stage: opt.value })}
                            className={`border px-2 py-1 font-mono text-[10px] font-medium transition-colors cursor-pointer ${
                              config.stage === opt.value
                                ? "border-line-strong bg-ink text-canvas"
                                : "border-line bg-surface text-ink-secondary hover:border-line-strong"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Market */}
                    <div>
                      <div className="mb-1.5 font-mono text-[9px] uppercase tracking-wider text-ink-muted">
                        Market / Region
                      </div>
                      <div className="flex flex-col gap-1">
                        {REGION_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => onConfigChange({ ...config, region: opt.value })}
                            className={`border px-2 py-1 font-mono text-[10px] font-medium text-left transition-colors cursor-pointer ${
                              config.region === opt.value
                                ? "border-line-strong bg-ink text-canvas"
                                : "border-line bg-surface text-ink-secondary hover:border-line-strong"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Depth */}
                    <div>
                      <div className="mb-1.5 font-mono text-[9px] uppercase tracking-wider text-ink-muted">
                        Analysis Depth
                      </div>
                      <div className="flex flex-col gap-1">
                        {DEPTH_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => onConfigChange({ ...config, depth: opt.value })}
                            className={`border px-2 py-1.5 font-mono text-[10px] font-medium text-left transition-colors cursor-pointer ${
                              config.depth === opt.value
                                ? "border-line-strong bg-ink text-canvas"
                                : "border-line bg-surface text-ink-secondary hover:border-line-strong"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Intensity */}
                    <div>
                      <div className="mb-1.5 font-mono text-[9px] uppercase tracking-wider text-ink-muted">
                        IC Rigour
                      </div>
                      <div className="flex flex-col gap-1">
                        {INTENSITY_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => onConfigChange({ ...config, intensity: opt.value })}
                            className={`border px-2 py-1 font-mono text-[10px] font-medium text-left transition-colors cursor-pointer ${
                              config.intensity === opt.value
                                ? "border-line-strong bg-ink text-canvas"
                                : "border-line bg-surface text-ink-secondary hover:border-line-strong"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Budget & Custom Focus */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-dashed border-line">
                    <div>
                      <label
                        htmlFor="briefing-budget"
                        className="block mb-1 font-mono text-[9px] uppercase tracking-wider text-ink-muted"
                      >
                        Check Size / Budget (Optional)
                      </label>
                      <input
                        id="briefing-budget"
                        type="text"
                        maxLength={60}
                        value={config.budget}
                        onChange={(e) => onConfigChange({ ...config, budget: e.target.value })}
                        placeholder="e.g. ₹15Cr / $2M Seed"
                        className="w-full border border-line bg-surface px-2.5 py-1.5 text-xs text-ink placeholder:text-ink-muted/70 focus:border-line-strong focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="briefing-focus"
                        className="block mb-1 font-mono text-[9px] uppercase tracking-wider text-ink-muted"
                      >
                        Custom Focus Lens / Constraints (Optional)
                      </label>
                      <input
                        id="briefing-focus"
                        type="text"
                        maxLength={220}
                        value={config.focusNote}
                        onChange={(e) => onConfigChange({ ...config, focusNote: e.target.value })}
                        placeholder="e.g. Stress-test offline margins & private-label risk from Blinkit"
                        className="w-full border border-line bg-surface px-2.5 py-1.5 text-xs text-ink placeholder:text-ink-muted/70 focus:border-line-strong focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                playGavelConvene();
                setConvenePop((c) => c + 1);
                onConvene();
              }}
              disabled={!canConvene}
              className="relative pixel-btn inline-flex h-11 items-center justify-center gap-2 border-2 border-line-strong bg-ink px-5 font-pixel text-[10px] tracking-wider text-canvas pixel-shadow-sm disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer overflow-visible"
            >
              {convenePop > 0 && (
                <span
                  key={`bonk-${convenePop}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2 left-1/2 font-pixel text-[8px] text-emerald-500 animate-sfx-pop-float whitespace-nowrap"
                >
                  BONK!
                </span>
              )}
              {isConvening ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>CONVENING...</span>
                </>
              ) : (
                <>
                  <span>CONVENE WAR ROOM</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                playIdeaPop();
                setIdeaPop((c) => c + 1);
                onGenerateIdea();
              }}
              disabled={isGeneratingIdea || isConvening}
              className="relative pixel-btn inline-flex h-11 items-center justify-center gap-2 border-2 border-line-strong bg-surface-muted px-4 font-pixel text-[10px] tracking-wider text-ink pixel-shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer overflow-visible"
            >
              {ideaPop > 0 && (
                <span
                  key={`ding-${ideaPop}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2 left-1/2 font-pixel text-[8px] text-amber-500 animate-sfx-pop-float whitespace-nowrap"
                >
                  DING!
                </span>
              )}
              {isGeneratingIdea ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>GENERATING...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  <span>GENERATE NEW IDEA</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 font-mono text-[10px] text-ink-muted">
            <span>{pitch.length}/1500</span>
          </div>
        </div>
      </div>
    </section>
  );
}
