import { NextResponse } from "next/server";
import { IdeaPayload } from "@/lib/personas";
import { callGeminiJson } from "@/lib/gemini";
import { generateFallbackIdea } from "@/lib/fallbackEngine";

interface GeminiIdeaShape {
  title?: string;
  category?: string;
  region?: string;
  prompt?: string;
  metricsHint?: string;
}

const SYSTEM_PROMPT = `You are a Venture Partner & Strategy Editor curating crisp, high-signal Investment Committee (IC) case prompts.
Generate fresh, realistic, genuinely debatable startup pitches or executive strategy dilemmas—rotating across Indian and global consumer brands, quick-commerce, D2C, AI-native SaaS, fintech, B2B growth, healthcare, and logistics.
Avoid cliché ideas like "Uber for pets" or "AI wrapper for resumes." Every idea must contain concrete tension between breakout upside, unit economics, and operational execution. Include realistic numbers (pricing, margins, CAC, CapEx, or SLA constraints) in the pitch.`;

export async function POST(req: Request) {
  try {
    let excludeTitles: string[] = [];
    try {
      const body = (await req.json()) as { excludeTitles?: string[] };
      if (Array.isArray(body?.excludeTitles)) {
        excludeTitles = body.excludeTitles.slice(-15).map((t) => String(t));
      }
    } catch {
      // Allow empty POST body
    }

    const fallback = generateFallbackIdea(excludeTitles);

    const userPrompt = `Generate 1 fresh, thought-provoking IC debate dilemma.
Do NOT repeat any of these previous titles: ${excludeTitles.length ? excludeTitles.join(" | ") : "None yet"}.

Return ONLY valid JSON with this exact schema:
{
  "title": "Concise punchy title (5-10 words)",
  "category": "e.g. Quick-Commerce | AI-Native SaaS | D2C | B2B Growth | Fintech | Mobility",
  "region": "e.g. India · Metros | Global · Enterprise | US & India",
  "prompt": "A sharp 2-sentence startup pitch or strategic dilemma with concrete pricing/economics/tension (35-60 words).",
  "metricsHint": "Short unit-econ strip (e.g. 'AOV ₹420 · GM 46% · Payback ?')"
}`;

    const result = await callGeminiJson<GeminiIdeaShape>(SYSTEM_PROMPT, userPrompt, 1.0);

    if (!result.usedGemini || !result.data?.title || !result.data?.prompt) {
      return NextResponse.json(fallback);
    }

    const idea: IdeaPayload = {
      title: result.data.title.trim().slice(0, 90),
      category: (result.data.category || "Strategy").trim().slice(0, 28),
      region: (result.data.region || "Global").trim().slice(0, 28),
      prompt: result.data.prompt.trim().slice(0, 420),
      metricsHint: (result.data.metricsHint || "Debate key unit economics").trim().slice(0, 60),
      source: "gemini",
    };

    return NextResponse.json(idea);
  } catch {
    return NextResponse.json(generateFallbackIdea());
  }
}
