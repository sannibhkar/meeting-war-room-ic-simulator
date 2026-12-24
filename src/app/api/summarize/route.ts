import { NextResponse } from "next/server";
import {
  DEFAULT_DEBATE_CONFIG,
  DEFAULT_PERSONA_NAMES,
  DEFAULT_PERSONA_STYLES,
  DebateConfig,
  Opinion,
  PersonaId,
  PersonaNames,
  PersonaStyles,
  PostureKey,
  PosturePlaybook,
  RiskItem,
  ScenarioCase,
  SummaryResponse,
  VerdictType,
  getStyleConfig,
  normalizeWeights,
  sanitizePersonaNames,
  sanitizePersonaStyles,
} from "@/lib/personas";
import { callGeminiJson } from "@/lib/gemini";
import { generateFallbackSummary } from "@/lib/fallbackEngine";

interface GeminiSummaryShape {
  decision?: string;
  headline?: string;
  coreTension?: string;
  rationale?: string;
  blindSpots?: string[];
  riskRegister?: Array<{
    title?: string;
    owner?: string;
    severity?: string;
    mitigation?: string;
  }>;
  diligenceSteps?: string[];
  weights?: {
    growth?: number;
    cfo?: number;
    ops?: number;
  };
  personaDecisions?: {
    growth?: string;
    cfo?: string;
    ops?: string;
  };
  keyAssumptions?: string[];
  playbooks?: Partial<Record<PostureKey, Partial<PosturePlaybook>>>;
  scenarios?: Array<{
    label?: string;
    title?: string;
    outcome?: string;
    trigger?: string;
  }>;
}

function sanitizeVerdict(val: string | undefined, fallback: VerdictType): VerdictType {
  const upper = (val || "").toUpperCase().trim();
  if (upper.includes("HARD") || upper === "PASS") return "HARD PASS";
  if (upper.includes("BACK") || upper.includes("INVEST") || upper.includes("YES")) return "BACK IT";
  if (upper.includes("COND")) return "CONDITIONAL PASS";
  return fallback;
}

function sanitizeOwner(val: string | undefined, fallback: PersonaId): PersonaId {
  if (val === "growth" || val === "cfo" || val === "ops") return val;
  return fallback;
}

function sanitizeSeverity(val: string | undefined): "HIGH" | "MEDIUM" | "LOW" {
  const upper = (val || "").toUpperCase();
  if (upper === "HIGH" || upper === "MEDIUM" || upper === "LOW") return upper;
  return "MEDIUM";
}

const SYSTEM_PROMPT = `You are the Managing Partner synthesizing an adversarial Venture Capital Investment Committee (IC) debate.
Your job is to produce an incisive, partner-ready decision memo—NOT a wishy-washy compromise.
Score the exact logical weight (%) of whose argument is most decisive for THIS specific dilemma (growth, cfo, ops — integers summing to 100). Reflect the true strategic bottleneck: capital-heavy unit traps favor CFO; execution/compliance-heavy plays favor Ops; rare distribution windows favor Growth.`;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      pitch?: string;
      opinions?: Opinion[];
      personaNames?: Partial<Record<PersonaId, unknown>>;
      personaStyles?: Partial<Record<PersonaId, unknown>>;
      config?: Partial<DebateConfig>;
    };

    const personaStyles: PersonaStyles = body.personaStyles
      ? sanitizePersonaStyles(body.personaStyles)
      : DEFAULT_PERSONA_STYLES;

    const config: DebateConfig = {
      ...DEFAULT_DEBATE_CONFIG,
      ...(body.config || {}),
    };

    const personaNames: PersonaNames = body.personaNames
      ? sanitizePersonaNames(body.personaNames)
      : DEFAULT_PERSONA_NAMES;

    const pitch = (body.pitch || "").trim().slice(0, 1500);
    const opinions = Array.isArray(body.opinions) ? body.opinions.slice(-12) : [];

    if (pitch.length < 8 || opinions.length === 0) {
      return NextResponse.json(
        { error: "Pitch and debate opinions are required to synthesize a verdict." },
        { status: 400 }
      );
    }

    const fallback = generateFallbackSummary(pitch, opinions, personaNames);

    const transcript = opinions
      .map(
        (op) =>
          `[${personaNames[op.personaId]} | ${getStyleConfig(op.personaId, personaStyles[op.personaId]).label} | Round ${op.round} | Stance: ${op.stance} | Conviction: ${op.conviction}%]\nHeadline: ${op.headline}\nArgument: ${op.argument}\nMetric: ${op.keyMetric}`
      )
      .join("\n\n");

    const userPrompt = `Pitch / Strategic Dilemma:
"""
${pitch}
"""

Committee Briefing Context:
Stage: ${config.stage} | Market: ${config.region} | Depth: ${config.depth} | Rigour: ${config.intensity}${config.budget ? ` | Budget/Check: ${config.budget}` : ""}${config.focusNote ? `\nCustom Focus: ${config.focusNote}` : ""}

Full IC Debate Transcript:
${transcript}

Return ONLY valid JSON with this exact schema:
{
  "decision": "BACK IT | CONDITIONAL PASS | HARD PASS",
  "headline": "Sharp 6-10 word partner verdict headline",
  "coreTension": "Single incisive sentence naming the fundamental strategic trade-off",
  "rationale": "2-3 sentence executive synthesis explaining why the weighted decision holds",
  "blindSpots": ["Blind spot 1", "Blind spot 2", "Blind spot 3"],
  "riskRegister": [
    { "title": "Concise risk", "owner": "growth | cfo | ops", "severity": "HIGH | MEDIUM | LOW", "mitigation": "Concrete mitigation" }
  ],
  "diligenceSteps": ["Step 1", "Step 2", "Step 3", "Step 4"],
  "weights": { "growth": 35, "cfo": 40, "ops": 25 },
  "personaDecisions": {
    "growth": "BACK IT | CONDITIONAL PASS | HARD PASS",
    "cfo": "BACK IT | CONDITIONAL PASS | HARD PASS",
    "ops": "BACK IT | CONDITIONAL PASS | HARD PASS"
  },
  "keyAssumptions": ["Critical bet-breaking assumption 1", "Assumption 2", "Assumption 3"],
  "playbooks": {
    "growth": {
      "headline": "Sharp 7-11 word aggressive-growth headline",
      "thesis": "2 sentences tailored to this exact pitch if the committee prioritizes velocity & TAM",
      "firstMove": "Concrete 90-day growth sprint",
      "northStarMetric": "Specific quantitative metric",
      "tradeOff": "What risk/cost you consciously accept",
      "capitalPlan": "Tranche/allocation recommendation for aggressive posture"
    },
    "balanced": {
      "headline": "Sharp 7-11 word balanced IC headline",
      "thesis": "2 sentences balancing growth upside against unit economics & execution",
      "firstMove": "Concrete 6-week gated pilot",
      "northStarMetric": "Specific dual metric",
      "tradeOff": "What you consciously trade off",
      "capitalPlan": "Milestone-gated tranche split"
    },
    "discipline": {
      "headline": "Sharp 7-11 word capital/execution-discipline headline",
      "thesis": "2 sentences focused on downside protection, cash math & 10x ops reliability",
      "firstMove": "Concrete 30-day margin/SLA hardening action",
      "northStarMetric": "Specific efficiency/SLA metric",
      "tradeOff": "What upside risk you accept",
      "capitalPlan": "Strict capital hold / repair allocation"
    }
  },
  "scenarios": [
    { "label": "BULL", "title": "Short 3-5 word title", "outcome": "Sharp 1-sentence outcome", "trigger": "Specific metric threshold" },
    { "label": "BASE", "title": "Short 3-5 word title", "outcome": "Sharp 1-sentence outcome", "trigger": "Specific metric threshold" },
    { "label": "BEAR", "title": "Short 3-5 word title", "outcome": "Sharp 1-sentence outcome", "trigger": "Specific metric threshold" }
  ]
}
Important: Each entry in "personaDecisions" MUST faithfully match that specific partner's latest stated stance (e.g., a SKEPTICAL or CAUTIOUS partner is CONDITIONAL PASS, a BEARISH partner is HARD PASS, and only BULLISH/HIGH CONVICTION partners are BACK IT).`;

    const result = await callGeminiJson<GeminiSummaryShape>(SYSTEM_PROMPT, userPrompt, 0.55, 2400);

    if (!result.usedGemini || !result.data?.decision || !result.data?.coreTension) {
      return NextResponse.json(fallback);
    }

    const d = result.data;
    const weights = d.weights
      ? normalizeWeights({
          growth: Number(d.weights.growth) || fallback.weights.growth,
          cfo: Number(d.weights.cfo) || fallback.weights.cfo,
          ops: Number(d.weights.ops) || fallback.weights.ops,
        })
      : fallback.weights;

    const riskRegister: RiskItem[] =
      Array.isArray(d.riskRegister) && d.riskRegister.length > 0
        ? d.riskRegister.slice(0, 4).map((r, idx) => ({
            title: (r.title || fallback.riskRegister[idx]?.title || "Execution Risk").slice(0, 70),
            owner: sanitizeOwner(r.owner, fallback.riskRegister[idx]?.owner || "ops"),
            severity: sanitizeSeverity(r.severity),
            mitigation: (
              r.mitigation ||
              fallback.riskRegister[idx]?.mitigation ||
              "Validate before scaling capital."
            ).slice(0, 160),
          }))
        : fallback.riskRegister;

    const sanitizePlaybook = (key: PostureKey): PosturePlaybook => {
      const raw = d.playbooks?.[key];
      const fb = fallback.playbooks![key];
      return {
        headline: (raw?.headline || fb.headline).trim().slice(0, 110),
        thesis: (raw?.thesis || fb.thesis).trim().slice(0, 320),
        firstMove: (raw?.firstMove || fb.firstMove).trim().slice(0, 200),
        northStarMetric: (raw?.northStarMetric || fb.northStarMetric).trim().slice(0, 80),
        tradeOff: (raw?.tradeOff || fb.tradeOff).trim().slice(0, 180),
        capitalPlan: (raw?.capitalPlan || fb.capitalPlan).trim().slice(0, 200),
      };
    };

    const scenarios: ScenarioCase[] =
      Array.isArray(d.scenarios) && d.scenarios.length >= 3
        ? (["BULL", "BASE", "BEAR"] as const).map((label, idx) => {
            const match =
              d.scenarios!.find((s) => (s.label || "").toUpperCase().includes(label)) ||
              d.scenarios![idx];
            const fb = fallback.scenarios![idx];
            return {
              label,
              title: (match?.title || fb.title).trim().slice(0, 50),
              outcome: (match?.outcome || fb.outcome).trim().slice(0, 180),
              trigger: (match?.trigger || fb.trigger).trim().slice(0, 140),
            };
          })
        : fallback.scenarios!;

    const summary: SummaryResponse = {
      decision: sanitizeVerdict(d.decision, fallback.decision),
      headline: (d.headline || fallback.headline).trim().slice(0, 100),
      coreTension: (d.coreTension || fallback.coreTension).trim().slice(0, 240),
      rationale: (d.rationale || fallback.rationale).trim().slice(0, 480),
      blindSpots:
        Array.isArray(d.blindSpots) && d.blindSpots.length >= 2
          ? d.blindSpots.slice(0, 3).map((b) => String(b).trim().slice(0, 180))
          : fallback.blindSpots,
      riskRegister,
      diligenceSteps:
        Array.isArray(d.diligenceSteps) && d.diligenceSteps.length >= 2
          ? d.diligenceSteps.slice(0, 4).map((s) => String(s).trim().slice(0, 180))
          : fallback.diligenceSteps,
      keyAssumptions:
        Array.isArray(d.keyAssumptions) && d.keyAssumptions.length >= 2
          ? d.keyAssumptions.slice(0, 3).map((a) => String(a).trim().slice(0, 180))
          : fallback.keyAssumptions,
      playbooks: {
        growth: sanitizePlaybook("growth"),
        balanced: sanitizePlaybook("balanced"),
        discipline: sanitizePlaybook("discipline"),
      },
      scenarios,
      weights,
      personaDecisions: {
        growth: sanitizeVerdict(d.personaDecisions?.growth, fallback.personaDecisions.growth),
        cfo: sanitizeVerdict(d.personaDecisions?.cfo, fallback.personaDecisions.cfo),
        ops: sanitizeVerdict(d.personaDecisions?.ops, fallback.personaDecisions.ops),
      },
      source: "gemini",
    };

    return NextResponse.json(summary);
  } catch {
    return NextResponse.json(
      { error: "Unable to synthesize the IC verdict right now." },
      { status: 500 }
    );
  }
}
