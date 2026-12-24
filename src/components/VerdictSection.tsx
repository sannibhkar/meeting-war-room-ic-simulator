"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  Loader2,
  RotateCcw,
  Scale,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  DebateConfig,
  Opinion,
  PERSONA_ORDER,
  PERSONAS,
  PersonaId,
  PersonaNames,
  PostureKey,
  PosturePlaybook,
  SummaryResponse,
  VerdictType,
  getFirstName,
  normalizeWeights,
} from "@/lib/personas";
import { playCopySparkle, playSliderTick } from "@/lib/soundEffects";

interface VerdictSectionProps {
  pitch: string;
  config: DebateConfig;
  opinions: Opinion[];
  personaNames: PersonaNames;
  hasOpinions: boolean;
  isConvening: boolean;
  summary: SummaryResponse | null;
  isSummarizing: boolean;
  sliderValue: number; // 0 = Aggressive Growth, 50 = AI Balanced, 100 = Capital/Execution
  onSliderChange: (value: number) => void;
  onSynthesize: () => void;
  summaryStale: boolean;
}

const VERDICT_STYLES: Record<
  VerdictType,
  { bg: string; border: string; text: string; bar: string }
> = {
  "BACK IT": {
    bg: "bg-emerald-500/15",
    border: "border-emerald-500",
    text: "text-emerald-700 dark:text-emerald-300",
    bar: "#10B981",
  },
  "CONDITIONAL PASS": {
    bg: "bg-amber-500/15",
    border: "border-amber-500",
    text: "text-amber-700 dark:text-amber-300",
    bar: "#F59E0B",
  },
  "HARD PASS": {
    bg: "bg-red-500/15",
    border: "border-red-500",
    text: "text-red-700 dark:text-red-300",
    bar: "#EF4444",
  },
};

function computeAdjustedWeights(
  baseline: Record<PersonaId, number>,
  slider: number
): Record<PersonaId, number> {
  if (slider === 50) return baseline;

  // Preserve CFO vs Ops relative share when leaning right
  const cfoOpsSum = Math.max(1, baseline.cfo + baseline.ops);
  const cfoShare = baseline.cfo / cfoOpsSum;
  const opsShare = baseline.ops / cfoOpsSum;

  if (slider < 50) {
    // Lean toward Aggressive Growth (0 => growth ~70%, cfo/ops split remaining)
    const t = (50 - slider) / 50; // 0 -> 1
    const growth = baseline.growth + (70 - baseline.growth) * t;
    const rem = 100 - growth;
    return normalizeWeights({
      growth,
      cfo: rem * cfoShare,
      ops: rem * opsShare,
    });
  }

  // Lean toward Capital Efficiency & Execution (100 => growth ~10%, cfo/ops boosted)
  const t = (slider - 50) / 50; // 0 -> 1
  const growth = baseline.growth + (10 - baseline.growth) * t;
  const rem = 100 - growth;
  return normalizeWeights({
    growth,
    cfo: rem * Math.min(0.62, Math.max(0.42, cfoShare + 0.04 * t)),
    ops: rem * (1 - Math.min(0.62, Math.max(0.42, cfoShare + 0.04 * t))),
  });
}

function decisionScore(verdict: VerdictType): number {
  if (verdict === "BACK IT") return 1;
  if (verdict === "HARD PASS") return -1;
  return 0;
}

function buildMarkdownMemo(
  pitch: string,
  config: DebateConfig,
  personaNames: PersonaNames,
  opinions: Opinion[],
  summary: SummaryResponse,
  activeWeights: Record<PersonaId, number>,
  activeDecision: VerdictType,
  activePosture: PostureKey,
  activePlaybook: PosturePlaybook | null
): string {
  const lines: string[] = [
    `# Meeting War Room — IC Decision Memo`,
    ``,
    `**Verdict:** ${activeDecision} — *${activePlaybook?.headline || summary.headline}*`,
    `**Posture:** ${activePosture.toUpperCase()}`,
    `**Briefing:** Stage: ${config.stage} | Market: ${config.region} | Depth: ${config.depth} | Rigour: ${config.intensity}${config.budget ? ` | Budget: ${config.budget}` : ""}`,
    config.focusNote ? `**Custom Focus:** ${config.focusNote}` : "",
    ``,
    `## Pitch / Dilemma`,
    pitch.trim(),
    ``,
    `## Core Tension`,
    summary.coreTension,
    ``,
    `## Active Strategy Thesis (${activePosture.toUpperCase()})`,
    activePlaybook?.thesis || summary.rationale,
    ...(activePlaybook
      ? [
          `- **First Move:** ${activePlaybook.firstMove}`,
          `- **North-Star Metric:** ${activePlaybook.northStarMetric}`,
          `- **Accepted Trade-Off:** ${activePlaybook.tradeOff}`,
          `- **Capital Plan:** ${activePlaybook.capitalPlan}`,
        ]
      : []),
    ``,
    `## Logical Weight Split`,
    `- **${personaNames.growth}** (Growth): ${activeWeights.growth}% — Vote: ${summary.personaDecisions.growth}`,
    `- **${personaNames.cfo}** (CFO): ${activeWeights.cfo}% — Vote: ${summary.personaDecisions.cfo}`,
    `- **${personaNames.ops}** (Ops): ${activeWeights.ops}% — Vote: ${summary.personaDecisions.ops}`,
    ``,
    ...(summary.scenarios?.length
      ? [
          `## Bull / Base / Bear Scenarios`,
          ...summary.scenarios.map(
            (s) => `- **${s.label} (${s.title}):** ${s.outcome} *(Trigger: ${s.trigger})*`
          ),
          ``,
        ]
      : []),
    ...(summary.keyAssumptions?.length
      ? [
          `## Key Bet-Breaking Assumptions`,
          ...summary.keyAssumptions.map((a, i) => `${i + 1}. ${a}`),
          ``,
        ]
      : []),
    `## Top 3 Blind Spots`,
    ...summary.blindSpots.map((b, i) => `${i + 1}. ${b}`),
    ``,
    `## Risk Register`,
    ...summary.riskRegister.map(
      (r) => `- **[${r.severity}] ${r.title}** *(Owner: ${personaNames[r.owner]})* — ${r.mitigation}`
    ),
    ``,
    `## Next Diligence Steps`,
    ...summary.diligenceSteps.map((s) => `- [ ] ${s}`),
    ``,
    `## Debate Transcript`,
  ];

  for (const op of opinions) {
    lines.push(
      `### ${personaNames[op.personaId]} (${PERSONAS[op.personaId].shortRole}) — R${op.round} · ${op.stance} (${op.conviction}%)`
    );
    lines.push(`**"${op.headline}"**`);
    lines.push(op.argument);
    lines.push(`- Metric: \`${op.keyMetric}\``);
    if (op.killerQuestion) lines.push(`- Killer Question: ${op.killerQuestion}`);
    if (op.dealBreaker) lines.push(`- Deal-Breaker: ${op.dealBreaker}`);
    lines.push(``);
  }

  return lines.filter((line) => line !== undefined).join("\n");
}

export function VerdictSection({
  pitch,
  config,
  opinions,
  personaNames,
  hasOpinions,
  isConvening,
  summary,
  isSummarizing,
  sliderValue,
  onSliderChange,
  onSynthesize,
  summaryStale,
}: VerdictSectionProps) {
  const [copied, setCopied] = useState(false);
  const computed = useMemo(() => {
    if (!summary) return null;

    const activeWeights = computeAdjustedWeights(summary.weights, sliderValue);

    // Weighted vote across the 3 personas
    const weightedScore =
      (activeWeights.growth / 100) * decisionScore(summary.personaDecisions.growth) +
      (activeWeights.cfo / 100) * decisionScore(summary.personaDecisions.cfo) +
      (activeWeights.ops / 100) * decisionScore(summary.personaDecisions.ops);

    let activeDecision: VerdictType = summary.decision;
    if (sliderValue !== 50) {
      if (weightedScore >= 0.28) {
        activeDecision = "BACK IT";
      } else if (weightedScore <= -0.25) {
        activeDecision = "HARD PASS";
      } else {
        activeDecision = "CONDITIONAL PASS";
      }
    }

    const dominantPersonaId: PersonaId =
      activeWeights.growth >= activeWeights.cfo && activeWeights.growth >= activeWeights.ops
        ? "growth"
        : activeWeights.cfo >= activeWeights.ops
        ? "cfo"
        : "ops";

    const postureKey: PostureKey =
      sliderValue < 33
        ? "growth"
        : sliderValue > 67
        ? "discipline"
        : "balanced";

    const modeLabel =
      postureKey === "growth"
        ? "AGGRESSIVE GROWTH"
        : postureKey === "discipline"
        ? "CAPITAL & EXECUTION"
        : "BALANCED IC";

    const activePlaybook: PosturePlaybook | null = summary.playbooks?.[postureKey] ?? null;

    // Dynamically sort Risk Register so the risks tied to the dominant slider lens float to the top!
    const prioritizedRisks = [...summary.riskRegister].sort((a, b) => {
      const weightDiff = activeWeights[b.owner] - activeWeights[a.owner];
      if (weightDiff !== 0) return weightDiff;
      const sev = { HIGH: 3, MEDIUM: 2, LOW: 1 };
      return sev[b.severity] - sev[a.severity];
    });

    const activeScenarioLabel: "BULL" | "BASE" | "BEAR" =
      postureKey === "growth" ? "BULL" : postureKey === "discipline" ? "BEAR" : "BASE";

    return {
      activeWeights,
      activeDecision,
      dominantPersonaId,
      postureKey,
      modeLabel,
      activePlaybook,
      prioritizedRisks,
      activeScenarioLabel,
      weightedScore,
    };
  }, [summary, sliderValue]);

  if (!hasOpinions) return null;

  return (
    <section
      aria-label="Executive Summary and Decision Engine"
      className="space-y-4"
    >
      {/* Pre-summary Synthesize Trigger Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-2 border-line-strong bg-surface p-4 sm:p-5 pixel-shadow">
        <div>
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-ink-muted" />
            <span className="font-pixel text-[10px] tracking-wider text-ink">
              EXECUTIVE VERDICT ENGINE
            </span>
            {summaryStale && summary && (
              <span className="border border-amber-500/50 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-amber-700 dark:text-amber-300">
                NEW ROUNDS ADDED
              </span>
            )}
          </div>
          <p className="mt-1 text-xs sm:text-sm text-ink-secondary">
            {summary
              ? "Adjust the committee priority slider below to stress-test the verdict across Growth vs Capital & Execution."
              : "Synthesize all partner arguments into a decision memo, risk register, and AI-scored weighting split."}
          </p>
        </div>

        <button
          type="button"
          onClick={onSynthesize}
          disabled={isSummarizing || isConvening}
          className="pixel-btn shrink-0 inline-flex h-11 items-center gap-2 border-2 border-line-strong bg-ink px-5 font-pixel text-[10px] tracking-wider text-canvas pixel-shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isSummarizing ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>SYNTHESIZING...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span>{summary ? "RE-SYNTHESIZE VERDICT" : "SYNTHESIZE VERDICT"}</span>
            </>
          )}
        </button>
      </div>

      {/* Rendered Partner Summary Card */}
      {summary && computed && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="border-2 border-line-strong bg-surface pixel-shadow overflow-hidden"
        >
          {/* Decision Banner Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-line bg-surface-muted/70 p-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-pixel text-[9px] tracking-wider text-ink-muted">
                  PARTNER DECISION MEMO
                </span>
                {sliderValue !== 50 && (
                  <span className="border border-line-strong bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink">
                    LIVE WEIGHTING: {computed.modeLabel}
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-ink leading-snug">
                {sliderValue === 50
                  ? summary.headline
                  : computed.activePlaybook?.headline || summary.headline}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={async () => {
                  const md = buildMarkdownMemo(
                    pitch,
                    config,
                    personaNames,
                    opinions,
                    summary,
                    computed.activeWeights,
                    computed.activeDecision,
                    computed.postureKey,
                    computed.activePlaybook
                  );
                  try {
                    await navigator.clipboard.writeText(md);
                    playCopySparkle();
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 1800);
                  } catch {
                    // ignore clipboard error
                  }
                }}
                className="pixel-btn inline-flex h-10 items-center gap-1.5 border-2 border-line bg-surface px-3 font-mono text-[10px] font-medium text-ink hover:border-line-strong cursor-pointer"
                title="Copy full IC Memo as Markdown"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? "Copied" : "Copy Memo"}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const md = buildMarkdownMemo(
                    pitch,
                    config,
                    personaNames,
                    opinions,
                    summary,
                    computed.activeWeights,
                    computed.activeDecision,
                    computed.postureKey,
                    computed.activePlaybook
                  );
                  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "war-room-ic-memo.md";
                  a.click();
                  playCopySparkle();
                  URL.revokeObjectURL(url);
                }}
                className="pixel-btn inline-flex h-10 items-center gap-1.5 border-2 border-line bg-surface px-3 font-mono text-[10px] font-medium text-ink hover:border-line-strong cursor-pointer"
                title="Download Markdown IC Memo"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">.MD</span>
              </button>

              <motion.div
                key={computed.activeDecision}
                initial={{ scale: 0.94, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.18 }}
                className={`border-2 px-4 py-2 text-center pixel-shadow-sm ${
                  VERDICT_STYLES[computed.activeDecision].bg
                } ${VERDICT_STYLES[computed.activeDecision].border}`}
              >
                <div className="font-mono text-[9px] uppercase tracking-widest text-ink-muted">
                  {sliderValue === 50 ? "AI Verdict" : "Weighted Verdict"}
                </div>
                <div
                  className={`font-pixel text-xs sm:text-sm tracking-wider mt-0.5 ${
                    VERDICT_STYLES[computed.activeDecision].text
                  }`}
                >
                  {computed.activeDecision}
                </div>
              </motion.div>
            </div>
          </div>

          {/* Body Content */}
          <div className="p-5 sm:p-6 space-y-6">
            {/* Core Tension + Rationale */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
              <div className="lg:col-span-2 border-l-4 border-amber-500 bg-elevated p-4">
                <div className="font-pixel text-[9px] tracking-wider text-amber-600 dark:text-amber-400 mb-1.5">
                  CORE TENSION
                </div>
                <p className="text-sm font-medium leading-relaxed text-ink">
                  {summary.coreTension}
                </p>
              </div>
              <div className="lg:col-span-3 border border-line bg-elevated p-4">
                <div className="font-pixel text-[9px] tracking-wider text-ink-muted mb-1.5">
                  {sliderValue === 50
                    ? "COMMITTEE SYNTHESIS"
                    : `ACTIVE THESIS // ${computed.modeLabel}`}
                </div>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {sliderValue === 50
                    ? summary.rationale
                    : computed.activePlaybook?.thesis || summary.rationale}
                </p>
              </div>
            </div>

            {/* Dynamic Slider-Driven Strategic Playbook */}
            {computed.activePlaybook && (
              <motion.div
                key={computed.postureKey}
                initial={{ opacity: 0.75, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 border-2 border-line bg-surface-muted/40 p-3.5 sm:p-4"
                style={{
                  borderLeftWidth: "5px",
                  borderLeftColor:
                    computed.postureKey === "growth"
                      ? "#10B981"
                      : computed.postureKey === "discipline"
                      ? "#F59E0B"
                      : "#6366F1",
                }}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-wider text-ink-muted">
                    <ArrowRight className="h-3 w-3 text-emerald-500" />
                    <span>First Strategic Move</span>
                  </div>
                  <p className="text-xs leading-relaxed text-ink font-medium">
                    {computed.activePlaybook.firstMove}
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-wider text-ink-muted">
                    <Target className="h-3 w-3 text-indigo-500" />
                    <span>North-Star Metric</span>
                  </div>
                  <p className="text-xs font-mono leading-relaxed text-ink font-semibold">
                    {computed.activePlaybook.northStarMetric}
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-wider text-ink-muted">
                    <Scale className="h-3 w-3 text-amber-500" />
                    <span>Accepted Trade-Off</span>
                  </div>
                  <p className="text-xs leading-relaxed text-ink-secondary">
                    {computed.activePlaybook.tradeOff}
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-wider text-ink-muted">
                    <Wallet className="h-3 w-3 text-sky-500" />
                    <span>Capital Release Plan</span>
                  </div>
                  <p className="text-xs leading-relaxed text-ink font-medium">
                    {computed.activePlaybook.capitalPlan}
                  </p>
                </div>
              </motion.div>
            )}

            {/* AI-Scored Spectrum Bar + Interactive Priority Slider */}
            <div className="border-2 border-line bg-elevated p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-ink-muted" />
                  <span className="font-pixel text-[9px] tracking-wider text-ink">
                    {sliderValue === 50
                      ? "AI-SCORED LOGICAL WEIGHT SPLIT"
                      : "INTERACTIVE WEIGHT SPLIT"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className="font-mono text-[11px] font-medium px-2 py-0.5 border"
                    style={{
                      borderColor: `${PERSONAS[computed.dominantPersonaId].accentHex}66`,
                      color: PERSONAS[computed.dominantPersonaId].accentHex,
                      backgroundColor: PERSONAS[computed.dominantPersonaId].accentSoft,
                    }}
                  >
                    DECISIVE VOICE: {getFirstName(personaNames[computed.dominantPersonaId]).toUpperCase()}
                  </span>
                  {sliderValue !== 50 && (
                    <button
                      type="button"
                      onClick={() => onSliderChange(50)}
                      className="inline-flex items-center gap-1 border border-line bg-surface px-2 py-0.5 font-mono text-[10px] text-ink-muted hover:text-ink hover:border-line-strong cursor-pointer"
                    >
                      <RotateCcw className="h-2.5 w-2.5" />
                      Reset AI Split
                    </button>
                  )}
                </div>
              </div>

              {/* Segmented Spectrum Bar */}
              <div className="h-9 w-full flex overflow-hidden border-2 border-line-strong bg-surface">
                {PERSONA_ORDER.map((id) => {
                  const pct = computed.activeWeights[id];
                  const persona = PERSONAS[id];
                  const isWinner = computed.dominantPersonaId === id;
                  return (
                    <motion.div
                      key={id}
                      animate={{ width: `${pct}%` }}
                      transition={{ type: "spring", stiffness: 260, damping: 28 }}
                      className="relative h-full flex items-center justify-center overflow-hidden border-r last:border-r-0 border-line-strong/40"
                      style={{
                        backgroundColor: persona.accentHex,
                        opacity: isWinner ? 1 : 0.72,
                      }}
                      title={`${personaNames[id]}: ${pct}% (${summary.personaDecisions[id]})`}
                    >
                      {pct >= 16 ? (
                        <span className="font-mono text-[10px] sm:text-[11px] font-bold text-slate-950 whitespace-nowrap px-1">
                          {id === "growth" ? "GROWTH" : id === "cfo" ? "CFO" : "OPS"} {pct}%
                        </span>
                      ) : pct >= 9 ? (
                        <span className="font-mono text-[9.5px] sm:text-[10.5px] font-bold text-slate-950 whitespace-nowrap px-0.5">
                          {pct}%
                        </span>
                      ) : null}
                    </motion.div>
                  );
                })}
              </div>

              {/* Per-Persona Vote Breakdown Strip */}
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
                {PERSONA_ORDER.map((id) => {
                  const persona = PERSONAS[id];
                  const pct = computed.activeWeights[id];
                  const basePct = summary.weights[id];
                  const vote = summary.personaDecisions[id];
                  const isWinner = computed.dominantPersonaId === id;

                  return (
                    <div
                      key={id}
                      className={`border px-2 sm:px-3 py-2 transition-colors bg-surface min-w-0 ${
                        isWinner ? "border-line-strong" : "border-line"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className="font-pixel text-[7.5px] sm:text-[9px] truncate"
                          style={{ color: persona.accentHex }}
                        >
                          {getFirstName(personaNames[id]).toUpperCase()}
                        </span>
                        <span className="font-mono text-[11px] sm:text-xs font-bold text-ink shrink-0">
                          {pct}%
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center justify-between gap-1">
                        <span className="font-mono text-[8.5px] sm:text-[10px] font-medium text-ink-secondary truncate">
                          {vote}
                        </span>
                        {sliderValue !== 50 && (
                          <span className="font-mono text-[9px] text-ink-muted hidden sm:inline">
                            AI {basePct}%
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Interactive Priority Weighting Slider */}
              <div className="pt-2">
                <div className="mb-2 flex items-center justify-between font-pixel text-[8px] sm:text-[9px] tracking-wider">
                  <span className="text-emerald-600 dark:text-emerald-400">
                    ← AGGRESSIVE GROWTH
                  </span>
                  <span className="text-ink-muted hidden sm:inline">
                    AI BALANCED
                  </span>
                  <span className="text-amber-600 dark:text-amber-400">
                    CAPITAL &amp; OPS →
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={sliderValue}
                  onChange={(e) => {
                    const nextVal = Number(e.target.value);
                    playSliderTick(nextVal);
                    onSliderChange(nextVal);
                  }}
                  aria-label="Committee Risk and Priority Weighting Slider"
                  className="warroom-slider border border-line-strong"
                  style={{
                    background:
                      "linear-gradient(90deg, #10B981 0%, #94A3B8 50%, #F59E0B 78%, #6366F1 100%)",
                  }}
                />
              </div>
              {/* Dynamic Bull / Base / Bear Scenario Matrix */}
              {summary.scenarios && summary.scenarios.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-2 border-t border-dashed border-line">
                  {summary.scenarios.map((scenario) => {
                    const isFocused = scenario.label === computed.activeScenarioLabel;
                    const accent =
                      scenario.label === "BULL"
                        ? "#10B981"
                        : scenario.label === "BEAR"
                        ? "#EF4444"
                        : "#F59E0B";
                    return (
                      <div
                        key={scenario.label}
                        className={`border p-3 transition-all bg-surface ${
                          isFocused ? "border-line-strong pixel-shadow-sm" : "border-line opacity-75"
                        }`}
                        style={{
                          borderTopWidth: "3px",
                          borderTopColor: accent,
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="inline-flex items-center gap-1 font-pixel text-[8px] tracking-wider"
                            style={{ color: accent }}
                          >
                            <TrendingUp className="h-3 w-3" />
                            {scenario.label} CASE
                          </span>
                          {isFocused && (
                            <span className="font-mono text-[8.5px] font-bold px-1.5 py-0.5 border border-line-strong text-ink bg-surface-muted">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-xs font-bold text-ink">
                          {scenario.title}
                        </div>
                        <p className="mt-1 text-[11.5px] leading-snug text-ink-secondary">
                          {scenario.outcome}
                        </p>
                        <p className="mt-1.5 font-mono text-[9.5px] text-ink-muted">
                          Trigger: {scenario.trigger}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Key Bet-Breaking Assumptions Strip */}
            {summary.keyAssumptions && summary.keyAssumptions.length > 0 && (
              <div className="border border-line bg-elevated p-3.5 sm:p-4">
                <div className="mb-2 font-pixel text-[8.5px] tracking-wider text-ink-muted">
                  KEY BET-BREAKING ASSUMPTIONS
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  {summary.keyAssumptions.map((assumption, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 text-xs leading-snug text-ink-secondary border-l-2 border-indigo-500/60 pl-2.5"
                    >
                      <span>{assumption}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Bottom Grid: Blind Spots | Risk Register | Next Diligence Steps */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Top 3 Blind Spots */}
              <div className="border border-line bg-surface p-4">
                <div className="mb-3 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  <h3 className="font-pixel text-[9px] tracking-wider text-ink">
                    TOP 3 BLIND SPOTS
                  </h3>
                </div>
                <ul className="space-y-2.5">
                  {summary.blindSpots.map((spot, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs sm:text-[13px] leading-relaxed text-ink-secondary"
                    >
                      <span className="font-mono text-[10px] font-bold text-amber-600 dark:text-amber-400 mt-0.5 shrink-0">
                        0{idx + 1}
                      </span>
                      <span>{spot}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Risk Register */}
              <div className="border border-line bg-surface p-4">
                <div className="mb-3 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-red-500" />
                  <h3 className="font-pixel text-[9px] tracking-wider text-ink">
                    RISK REGISTER
                  </h3>
                </div>
                <ul className="space-y-2.5">
                  {computed.prioritizedRisks.map((risk, idx) => {
                    const owner = PERSONAS[risk.owner];
                    const isTopOwner = risk.owner === computed.dominantPersonaId;
                    return (
                      <li
                        key={`${risk.title}-${idx}`}
                        className={`border-b last:border-b-0 border-dashed border-line pb-2 last:pb-0 ${
                          idx === 0 && sliderValue !== 50 ? "border-l-2 pl-2" : ""
                        }`}
                        style={
                          idx === 0 && sliderValue !== 50
                            ? { borderLeftColor: owner.accentHex }
                            : undefined
                        }
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-ink">
                            {risk.title}
                          </span>
                          <span
                            className={`shrink-0 px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                              risk.severity === "HIGH"
                                ? "bg-red-500/15 text-red-700 dark:text-red-300"
                                : risk.severity === "MEDIUM"
                                ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                : "bg-slate-500/15 text-ink-secondary"
                            }`}
                          >
                            {risk.severity}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11.5px] leading-snug text-ink-muted">
                          {risk.mitigation}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <span
                            className="inline-block font-mono text-[9px] uppercase"
                            style={{ color: owner.accentHex }}
                          >
                            Owner: {getFirstName(personaNames[risk.owner])}
                          </span>
                          {isTopOwner && sliderValue !== 50 && (
                            <span className="font-mono text-[8.5px] font-semibold text-ink-muted">
                              · TOP FOCUS
                            </span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Next Diligence Steps */}
              <div className="border border-line bg-surface p-4">
                <div className="mb-3 flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-emerald-500" />
                  <h3 className="font-pixel text-[9px] tracking-wider text-ink">
                    NEXT DILIGENCE STEPS
                  </h3>
                </div>
                <ul className="space-y-2.5">
                  {summary.diligenceSteps.map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs sm:text-[13px] leading-relaxed text-ink-secondary"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mt-0.5 shrink-0" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </section>
  );
}
