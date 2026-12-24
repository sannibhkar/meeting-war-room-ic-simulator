const GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
];

interface GeminiResult<T> {
  data: T | null;
  usedGemini: boolean;
}

function extractJsonObject(text: string): string {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1] ? fenced[1].trim() : trimmed;
  if (candidate.startsWith("{") && candidate.endsWith("}")) {
    return candidate;
  }
  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return candidate.slice(firstBrace, lastBrace + 1);
  }
  return candidate;
}

function parseLenientJson<T>(rawText: string): T | null {
  const extracted = extractJsonObject(rawText);
  try {
    return JSON.parse(extracted) as T;
  } catch {
    try {
      // Strip trailing commas before } or ] that LLMs occasionally emit
      const cleaned = extracted.replace(/,\s*([}\]])/g, "$1");
      return JSON.parse(cleaned) as T;
    } catch {
      return null;
    }
  }
}

export async function callGeminiJson<T>(
  systemPrompt: string,
  userPrompt: string,
  temperature: number = 0.85,
  maxOutputTokens: number = 1400
): Promise<GeminiResult<T>> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "your_key_here") {
    return { data: null, usedGemini: false };
  }

  for (const model of GEMINI_MODELS) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        signal: AbortSignal.timeout(22000),
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: userPrompt }],
            },
          ],
          generationConfig: {
            temperature,
            responseMimeType: "application/json",
            maxOutputTokens,
          },
        }),
      });

      if (!response.ok) {
        continue;
      }

      const payload = (await response.json()) as {
        candidates?: Array<{
          content?: {
            parts?: Array<{ text?: string }>;
          };
        }>;
      };

      const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) continue;

      const parsed = parseLenientJson<T>(rawText);
      if (parsed && typeof parsed === "object") {
        return { data: parsed, usedGemini: true };
      }
    } catch {
      // Fall through cleanly to next model or deterministic fallback engine
      continue;
    }
  }

  return { data: null, usedGemini: false };
}
