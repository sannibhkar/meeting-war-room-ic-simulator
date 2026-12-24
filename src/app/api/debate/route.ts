import { NextResponse } from "next/server";
import {
  DEFAULT_DEBATE_CONFIG,
  DEFAULT_PERSONA_NAMES,
  DEFAULT_PERSONA_STYLES,
  DebateConfig,
  Opinion,
  PERSONA_ORDER,
  PERSONAS,
  PersonaId,
  PersonaNames,
  PersonaStyles,
  StanceLabel,
  getCameoConfig,
  getFirstName,
  getStyleConfig,
  sanitizePersonaNames,
  sanitizePersonaStyles,
} from "@/lib/personas";
import { callGeminiJson } from "@/lib/gemini";
import { generateFallbackOpinion } from "@/lib/fallbackEngine";

interface GeminiOpinionShape {
  headline?: string;
  argument?: string;
  stance?: string;
  conviction?: number;
  keyMetric?: string;
  challengeTo?: string;
  killerQuestion?: string;
  dealBreaker?: string;
}

function formatStage(stage: DebateConfig["stage"]): string {
  if (stage === "pre-seed") return "Pre-Seed / Concept (high uncertainty, prove wedge & early willingness to pay)";
  if (stage === "seed") return "Seed Stage (prove repeatable cohorts, initial unit economics & channel signal)";
  if (stage === "series-a") return "Series A–B (demand durable payback, scalable org/SLAs & defensible moats)";
  return "Growth / Enterprise Scale (strict margin discipline, ROIC, governance & competitive defense)";
}

function formatRegion(region: DebateConfig["region"]): string {
  if (region === "india") return "India (use ₹/INR where natural; consider UPI, quick-commerce, Tier-1/2 realities, RBI/DPDP/FSSAI/CDSCO context)";
  if (region === "sea") return "Southeast Asia / Emerging Markets (fragmented logistics, mobile-first acquisition, localization & FX risk)";
  return "Global / US-EU (use $/USD where natural; enterprise SaaS/consumer benchmarks, SOC 2/FDA/FTC/GDPR context)";
}

function formatIntensity(intensity: DebateConfig["intensity"]): string {
  if (intensity === "constructive") return "Constructive Partner Review — direct and honest, flagging key risks while proposing actionable fixes.";
  if (intensity === "ruthless") return "Ruthless Shark IC — brutally skeptical, zero politeness, expose every hidden assumption or vanity metric immediately.";
  return "Sharp Adversarial IC — high-conviction pushback, challenge peers directly, demand concrete numbers.";
}

const VALID_STANCES: StanceLabel[] = [
  "BULLISH",
  "HIGH CONVICTION",
  "CONSTRUCTIVE",
  "CAUTIOUS",
  "SKEPTICAL",
  "BEARISH",
  "CONDITIONAL",
];

function isPersonaId(value: unknown): value is PersonaId {
  return value === "growth" || value === "cfo" || value === "ops";
}

function sanitizeStance(value: string | undefined, fallback: StanceLabel): StanceLabel {
  const upper = (value || "").toUpperCase().trim() as StanceLabel;
  return VALID_STANCES.includes(upper) ? upper : fallback;
}

async function generateOneOpinion(
  pitch: string,
  personaId: PersonaId,
  round: number,
  previousOpinions: Opinion[],
  personaNames: PersonaNames,
  personaStyles: PersonaStyles,
  config: DebateConfig,
  rebuttal?: string
): Promise<Opinion> {
  const persona = PERSONAS[personaId];
  const styleOption = getStyleConfig(personaId, personaStyles[personaId]);
  const cameoOption = getCameoConfig(personaStyles[personaId]);
  const fallback = generateFallbackOpinion(
    pitch,
    personaId,
    round,
    previousOpinions,
    personaNames,
    config,
    rebuttal,
    cameoOption?.id
  );

  const gName = personaNames.growth;
  const gFirst = getFirstName(gName);
  const cName = personaNames.cfo;
  const cFirst = getFirstName(cName);
  const oName = personaNames.ops;
  const oFirst = getFirstName(oName);

  const isDeep = config.depth === "deep";
  const lengthInstruction = isDeep
    ? "110-165 words (4-6 crisp, substantive sentences covering unit math/mechanics, competitive or execution nuance, and a direct rebuttal to the other partners — zero fluff)"
    : "55-85 words (3-4 punchy sentences — zero fluff)";

  const personalizedSystemPrompt = cameoOption
    ? `You are ${personaNames[personaId]} (${cameoOption.label}) appearing as a hilarious special cameo guest sitting in the ${persona.title} seat of a Venture Capital Investment Committee.
${cameoOption.promptDirective}
Other committee members seated with you: ${gName} (${PERSONAS.growth.shortRole}), ${cName} (${PERSONAS.cfo.shortRole}), and ${oName} (${PERSONAS.ops.shortRole}).
Rules:
- Stay delightfully and unmistakably in character while giving genuinely sharp, insightful business/startup analysis specific to the pitch!
- Challenge the other seated partners directly by name.
- Keep your stance headline under 12 words — iconic, punchy, and quotable.
- Keep your argument crisp: ${lengthInstruction}. No fluff, no bullet lists, no markdown.
Intensity mode: ${formatIntensity(config.intensity)}`
    : persona.systemPrompt
        .replaceAll("Jagari Mandal", gName)
        .replaceAll("Sannibh Kar", cName)
        .replaceAll("Suranjana Mandal", oName)
        .replaceAll("Jagari", gFirst)
        .replaceAll("Sannibh", cFirst)
        .replaceAll("Suranjana", oFirst)
        .replace(/55–85 words max/gi, isDeep ? "110–165 words" : "55–85 words") +
      `\n\nACTIVE CHARACTER ARCHETYPE (stay sharply in character!):\n${styleOption.promptDirective}\nIntensity mode: ${formatIntensity(config.intensity)}`;

  const transcript = previousOpinions
    .slice(-6)
    .map(
      (op) =>
        `${personaNames[op.personaId]} (${PERSONAS[op.personaId].shortRole}, R${op.round}): "${op.headline}" — ${op.argument}`
    )
    .join("\n");

  const isFollowUp = round > 1;
  const cleanRebuttal = (rebuttal || "").trim().slice(0, 600);

  const briefingLines = [
    `Stage: ${formatStage(config.stage)}`,
    `Market/Region: ${formatRegion(config.region)}`,
    config.budget.trim() ? `Capital / Check Size Constraint: ${config.budget.trim().slice(0, 80)}` : "",
    config.focusNote.trim() ? `Committee Custom Focus Lens: ${config.focusNote.trim().slice(0, 260)}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const userPrompt = `Startup pitch / strategic dilemma to evaluate:
"""
${pitch}
"""

Committee Briefing Context:
${briefingLines}

Round: ${round} (${
    cleanRebuttal
      ? "FOUNDER REBUTTAL RESPONSE — the founder just pushed back with new evidence or constraints below. Interrogate it directly, update or harden your thesis, and do NOT repeat earlier boilerplate."
      : isFollowUp
      ? "FOLLOW-UP PUSH HARDER — deliver a sharper, deeper NEW counter-argument that raises the stakes and does NOT repeat earlier points."
      : "OPENING IC ARGUMENT"
  })
${
  cleanRebuttal
    ? `\nFounder's new rebuttal / evidence / constraint:\n"""\n${cleanRebuttal}\n"""\n`
    : ""
}
${
  transcript
    ? `\nRecent committee statements you MUST directly challenge or expose blind spots in:\n${transcript}\n`
    : "\nYou are opening the floor. Pre-emptively challenge what the other partners typically miss.\n"
}

Return ONLY valid JSON with this exact schema:
{
  "headline": "Sharp 1-line stance headline (6-12 words, no quotes)",
  "argument": "Punchy boardroom argument (${lengthInstruction}). Directly challenge the other partners.",
  "stance": "One of: BULLISH | HIGH CONVICTION | CONSTRUCTIVE | CAUTIOUS | SKEPTICAL | BEARISH | CONDITIONAL",
  "conviction": 82,
  "keyMetric": "Short executive target/metric (e.g. 'Payback Target: < 9 mo')",
  "challengeTo": "growth | cfo | ops",
  "killerQuestion": "One razor-sharp, uncomfortable diligence question you would ask the founder (12-22 words).",
  "dealBreaker": "The single concrete threshold/failure that flips you to an instant HARD PASS (10-18 words)."
}
Note: "conviction" must be an integer 60-96 measuring how STRONGLY you hold your stated stance (a strongly BEARISH CFO still has high conviction like 84-92).`;

  const result = await callGeminiJson<GeminiOpinionShape>(
    personalizedSystemPrompt,
    userPrompt,
    isFollowUp || cleanRebuttal ? 0.9 : 0.82,
    isDeep ? 1800 : 1200
  );

  if (!result.usedGemini || !result.data?.headline || !result.data?.argument) {
    return fallback;
  }

  const rawChallenge = result.data.challengeTo;
  const challengeTo: PersonaId =
    isPersonaId(rawChallenge) && rawChallenge !== personaId
      ? rawChallenge
      : fallback.challengeTo;

  const rawConviction = Number(result.data.conviction);
  const conviction = Number.isFinite(rawConviction)
    ? Math.max(40, Math.min(98, Math.round(rawConviction)))
    : fallback.conviction;

  return {
    id: `${personaId}-r${round}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    personaId,
    headline: result.data.headline.trim().slice(0, 120),
    argument: result.data.argument.trim().slice(0, isDeep ? 1250 : 680),
    stance: sanitizeStance(result.data.stance, fallback.stance),
    conviction,
    keyMetric: (result.data.keyMetric || fallback.keyMetric).trim().slice(0, 48),
    challengeTo,
    killerQuestion: (result.data.killerQuestion || fallback.killerQuestion || "").trim().slice(0, 200) || undefined,
    dealBreaker: (result.data.dealBreaker || fallback.dealBreaker || "").trim().slice(0, 180) || undefined,
    isRebuttalResponse: Boolean(cleanRebuttal),
    round,
    source: "gemini",
    timestamp: new Date().toISOString(),
  };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      pitch?: string;
      personaId?: PersonaId;
      round?: number;
      previousOpinions?: Opinion[];
      personaNames?: Partial<Record<PersonaId, unknown>>;
      personaStyles?: Partial<Record<PersonaId, unknown>>;
      config?: Partial<DebateConfig>;
      rebuttal?: string;
    };

    const personaNames: PersonaNames = body.personaNames
      ? sanitizePersonaNames(body.personaNames)
      : DEFAULT_PERSONA_NAMES;

    const personaStyles: PersonaStyles = body.personaStyles
      ? sanitizePersonaStyles(body.personaStyles)
      : DEFAULT_PERSONA_STYLES;

    const config: DebateConfig = {
      stage:
        body.config?.stage === "pre-seed" ||
        body.config?.stage === "seed" ||
        body.config?.stage === "series-a" ||
        body.config?.stage === "growth"
          ? body.config.stage
          : DEFAULT_DEBATE_CONFIG.stage,
      region:
        body.config?.region === "india" ||
        body.config?.region === "global" ||
        body.config?.region === "sea"
          ? body.config.region
          : DEFAULT_DEBATE_CONFIG.region,
      depth:
        body.config?.depth === "brief" || body.config?.depth === "deep"
          ? body.config.depth
          : DEFAULT_DEBATE_CONFIG.depth,
      intensity:
        body.config?.intensity === "constructive" ||
        body.config?.intensity === "sharp" ||
        body.config?.intensity === "ruthless"
          ? body.config.intensity
          : DEFAULT_DEBATE_CONFIG.intensity,
      budget: typeof body.config?.budget === "string" ? body.config.budget.slice(0, 80) : "",
      focusNote: typeof body.config?.focusNote === "string" ? body.config.focusNote.slice(0, 260) : "",
    };

    const rebuttal = typeof body.rebuttal === "string" ? body.rebuttal.trim().slice(0, 600) : undefined;

    const pitch = (body.pitch || "").trim();
    if (pitch.length < 8) {
      return NextResponse.json(
        { error: "Please provide a clear startup pitch or strategic dilemma (at least 8 characters)." },
        { status: 400 }
      );
    }

    const sanitizedPitch = pitch.slice(0, 1500);
    const previousOpinions = Array.isArray(body.previousOpinions)
      ? body.previousOpinions.slice(0, 12)
      : [];

    // Single-persona turn (used for sequential live streaming + Push Harder follow-ups)
    if (body.personaId && isPersonaId(body.personaId)) {
      const round = Math.max(1, Math.min(10, Math.floor(Number(body.round) || 1)));
      const opinion = await generateOneOpinion(
        sanitizedPitch,
        body.personaId,
        round,
        previousOpinions,
        personaNames,
        personaStyles,
        config,
        rebuttal
      );
      return NextResponse.json({
        opinion,
        mode: opinion.source,
      });
    }

    // Full sequential 3-persona committee run
    const collected: Opinion[] = [...previousOpinions];
    const generated: Opinion[] = [];
    for (const id of PERSONA_ORDER) {
      const op = await generateOneOpinion(
        sanitizedPitch,
        id,
        1,
        collected,
        personaNames,
        personaStyles,
        config,
        rebuttal
      );
      generated.push(op);
      collected.push(op);
    }

    const usedGemini = generated.some((o) => o.source === "gemini");
    return NextResponse.json({
      opinions: generated,
      mode: usedGemini ? "gemini" : "simulation",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to convene the War Room right now. Please try again." },
      { status: 500 }
    );
  }
}
