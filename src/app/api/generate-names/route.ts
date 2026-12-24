import { NextResponse } from "next/server";
import { PersonaId, PersonaNames, sanitizePersonaNames } from "@/lib/personas";
import { callGeminiJson } from "@/lib/gemini";

const NAME_POOLS: Record<PersonaId, string[]> = {
  growth: [
    "Ananya Iyer",
    "Priya Nair",
    "Zara Kulkarni",
    "Chloe Vance",
    "Nisha Verma",
    "Camila Ortiz",
    "Kavya Menon",
    "Hannah Park",
    "Meera Kapoor",
    "Sora Takahashi",
    "Aanya Sharma",
    "Tessa Morgan",
  ],
  cfo: [
    "Rohan Malhotra",
    "Arjun Mehta",
    "Siddharth Bose",
    "Marcus Chen",
    "Kabir Sethi",
    "David Alcott",
    "Nikhil Rao",
    "Arthur Patel",
    "Julian Grant",
    "Devika Sinha",
    "Samir Khanna",
    "Graham Reid",
  ],
  ops: [
    "Clara Novak",
    "Rhea Chatterjee",
    "Nadia Okafor",
    "Claire Bennett",
    "Sana Qureshi",
    "Rachel Kim",
    "Tanya Deshmukh",
    "Daniela Silva",
    "Maya Lindqvist",
    "Deepa Krishnan",
    "Lauren Hayes",
    "Kiran Joshi",
  ],
};

function pickRandom(pool: string[], exclude: Set<string>): string {
  const candidates = pool.filter((n) => !exclude.has(n.toLowerCase()));
  const source = candidates.length > 0 ? candidates : pool;
  return source[Math.floor(Math.random() * source.length)];
}

function generateFallbackNames(
  exclude: string[] = [],
  singlePersona?: PersonaId
): PersonaNames | { personaId: PersonaId; name: string } {
  const excludedSet = new Set(exclude.map((n) => n.toLowerCase().trim()));
  if (singlePersona) {
    return {
      personaId: singlePersona,
      name: pickRandom(NAME_POOLS[singlePersona], excludedSet),
    };
  }
  const growth = pickRandom(NAME_POOLS.growth, excludedSet);
  excludedSet.add(growth.toLowerCase());
  const cfo = pickRandom(NAME_POOLS.cfo, excludedSet);
  excludedSet.add(cfo.toLowerCase());
  const ops = pickRandom(NAME_POOLS.ops, excludedSet);
  return { growth, cfo, ops };
}

export async function POST(req: Request) {
  try {
    let exclude: string[] = [];
    let personaId: PersonaId | undefined;

    try {
      const body = (await req.json()) as {
        exclude?: string[];
        personaId?: PersonaId;
      };
      if (Array.isArray(body?.exclude)) {
        exclude = body.exclude.slice(-20).map((n) => String(n));
      }
      if (
        body?.personaId === "growth" ||
        body?.personaId === "cfo" ||
        body?.personaId === "ops"
      ) {
        personaId = body.personaId;
      }
    } catch {
      // Allow empty POST body
    }

    const fallback = generateFallbackNames(exclude, personaId);

    const systemPrompt = `You generate realistic, grounded, culturally diverse executive partner names (blend of Indian and global names) for a Venture Capital Investment Committee. Avoid clichés, fictional pop-culture names, or overly ornate names. Return crisp First + Last names only (2 words).`;

    if (personaId) {
      const roleDesc =
        personaId === "growth"
          ? "Growth & Consumer Partner"
          : personaId === "cfo"
          ? "Skeptical CFO"
          : "Operations & Execution Lead";

      const res = await callGeminiJson<{ name?: string }>(
        systemPrompt,
        `Generate 1 fresh realistic full name for the ${roleDesc} role. Do NOT use any of: ${exclude.join(", ") || "none"}. Return ONLY JSON: { "name": "First Last" }`,
        1.0
      );

      if (res.usedGemini && res.data?.name) {
        const cleaned = res.data.name.replace(/\s+/g, " ").trim().slice(0, 32);
        if (cleaned.length >= 2) {
          return NextResponse.json({ personaId, name: cleaned, source: "gemini" });
        }
      }

      return NextResponse.json({
        ...(fallback as { personaId: PersonaId; name: string }),
        source: "simulation",
      });
    }

    const res = await callGeminiJson<Partial<PersonaNames>>(
      systemPrompt,
      `Generate 3 distinct, realistic executive partner names (one for each role: growth partner, skeptical CFO, operations lead). Do NOT reuse any of these names: ${exclude.join(", ") || "none"}. Return ONLY valid JSON: { "growth": "First Last", "cfo": "First Last", "ops": "First Last" }`,
      1.0
    );

    if (res.usedGemini && res.data?.growth && res.data?.cfo && res.data?.ops) {
      return NextResponse.json({
        names: sanitizePersonaNames(res.data),
        source: "gemini",
      });
    }

    return NextResponse.json({
      names: fallback as PersonaNames,
      source: "simulation",
    });
  } catch {
    return NextResponse.json({
      names: generateFallbackNames() as PersonaNames,
      source: "simulation",
    });
  }
}
