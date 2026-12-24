import { NextResponse } from "next/server";
import { PersonaId, getCameoConfig, getStyleConfig } from "@/lib/personas";

const TTS_MODELS = [
  "gemini-3.8-flash-lite-tts",
  "gemini-3.1-flash-tts-preview",
];

const FALLBACK_TTS_VOICE: Record<PersonaId, string> = {
  growth: "Aoede",
  cfo: "Charon",
  ops: "Kore",
};

function wrapPcm16ToWav(pcmBuffer: Buffer, sampleRate: number = 24000, numChannels: number = 1): Buffer {
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

function parseSampleRate(mimeType: string): number {
  const match = mimeType.match(/rate=(\d+)/i);
  return match ? Number(match[1]) : 24000;
}

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === "your_key_here") {
      return NextResponse.json({ fallback: true, reason: "no_key" }, { status: 503 });
    }

    const body = (await req.json()) as {
      personaId?: PersonaId;
      styleId?: string;
      text?: string;
    };

    const personaId: PersonaId =
      body.personaId === "growth" || body.personaId === "cfo" || body.personaId === "ops"
        ? body.personaId
        : "growth";

    const rawText = (body.text || "").replace(/\s+/g, " ").trim().slice(0, 900);
    if (!rawText) {
      return NextResponse.json({ error: "Text is required for TTS." }, { status: 400 });
    }

    const styleConfig = getStyleConfig(personaId, body.styleId);
    const cameoConfig = getCameoConfig(body.styleId);
    const isHindiHeavyCameo = cameoConfig?.id === "modiji" || cameoConfig?.id === "gabbar";
    const ttsLang = isHindiHeavyCameo ? "hi-IN" : "en-IN";
    // Respect male/female gender strictly — cameos (Iron Man, Modiji, Batman, Gabbar) always use a male voice even in IC-01/IC-03
    const seatDefaultVoice = cameoConfig?.gender === "male" ? "Charon" : FALLBACK_TTS_VOICE[personaId];
    const candidateVoices = Array.from(
      new Set([styleConfig.ttsVoice, seatDefaultVoice])
    );

    for (const model of TTS_MODELS) {
      for (const voiceName of candidateVoices) {
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          signal: AbortSignal.timeout(20000),
          body: JSON.stringify({
            // Pass ONLY the exact spoken text — TTS models read any extra prompt aloud.
            contents: [{ parts: [{ text: rawText }] }],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                languageCode: ttsLang,
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
            },
          }),
        });

        if (response.status === 429) break;
        if (!response.ok) continue;

        const payload = (await response.json()) as {
          candidates?: Array<{
            content?: {
              parts?: Array<{
                inlineData?: { mimeType?: string; data?: string };
              }>;
            };
          }>;
        };

        const inlineData = payload?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        if (!inlineData?.data) continue;

        const mimeType = (inlineData.mimeType || "audio/wav").toLowerCase();
        const rawBytes = Buffer.from(inlineData.data, "base64");

        let wavBytes: Buffer;
        if (mimeType.includes("wav")) {
          wavBytes = rawBytes;
        } else if (mimeType.includes("l16") || mimeType.includes("pcm")) {
          wavBytes = wrapPcm16ToWav(rawBytes, parseSampleRate(mimeType), 1);
        } else {
          // Pass through other browser-supported audio types directly
          return new Response(new Uint8Array(rawBytes), {
            status: 200,
            headers: {
              "Content-Type": mimeType,
              "Content-Length": String(rawBytes.length),
              "Cache-Control": "private, max-age=3600",
            },
          });
        }

        return new Response(new Uint8Array(wavBytes), {
          status: 200,
          headers: {
            "Content-Type": "audio/wav",
            "Content-Length": String(wavBytes.length),
            "Cache-Control": "private, max-age=3600",
          },
        });
      } catch {
        continue;
      }
      }
    }

    return NextResponse.json({ fallback: true, reason: "tts_unavailable" }, { status: 503 });
  } catch {
    return NextResponse.json({ fallback: true, reason: "tts_error" }, { status: 500 });
  }
}
