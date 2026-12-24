"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CameoId, PERSONAS, PersonaId, getCameoConfig, getStyleConfig } from "@/lib/personas";

interface VoiceState {
  speakingPersonaId: PersonaId | null;
  loadingPersonaId: PersonaId | null;
  isPaused: boolean;
  engine: "gemini-tts" | "browser" | null;
  errorMessage: string | null;
}

const QUALITY_HINTS = [
  "natural",
  "neural",
  "enhanced",
  "premium",
  "google",
  "microsoft",
  "online",
];

function scoreVoice(
  voice: SpeechSynthesisVoice,
  preferredNames: string[],
  preferredGender: "female" | "male",
  preferHindi: boolean = false
): number {
  const nameLower = voice.name.toLowerCase();
  const langLower = voice.lang.toLowerCase();
  if (!langLower.startsWith("en") && !(preferHindi && langLower.startsWith("hi"))) {
    return -1000;
  }

  let score = 0;
  if (preferHindi && langLower === "hi-in") score += 62;
  else if (langLower === "en-in") score += 48;
  else if (langLower === "en-gb" || langLower === "en-us") score += 20;
  else if (langLower === "en-au") score += 16;
  else score += 10;

  for (const hint of QUALITY_HINTS) {
    if (nameLower.includes(hint)) score += 14;
  }

  preferredNames.forEach((pref, index) => {
    if (nameLower.includes(pref.toLowerCase())) {
      score += 60 - index * 4;
    }
  });

  const femaleHints = ["female", "samantha", "karen", "moira", "tessa", "victoria", "serena", "aria", "jenny", "sonia", "libby", "ava", "allison", "veena", "neerja", "heera", "ananya", "kavya"];
  const maleHints = ["male", "daniel", "rishi", "prabhat", "ravi", "madhur", "oliver", "alex", "guy", "ryan", "david", "mark", "fred", "george", "thomas", "arthur", "aaron"];

  if (preferredGender === "female") {
    if (femaleHints.some((h) => nameLower.includes(h))) score += 45;
    if (maleHints.some((h) => nameLower.includes(h))) score -= 60;
  }
  if (preferredGender === "male") {
    if (maleHints.some((h) => nameLower.includes(h))) score += 45;
    if (femaleHints.some((h) => nameLower.includes(h))) score -= 60;
  }

  if (
    nameLower.includes("compact") ||
    nameLower.includes("novelty") ||
    nameLower.includes("trinoids") ||
    nameLower.includes("bells") ||
    nameLower.includes("zarvox") ||
    nameLower.includes("whisper")
  ) {
    score -= 80;
  }

  return score;
}

function pickBestVoiceByGender(
  voices: SpeechSynthesisVoice[],
  preferredGender: "female" | "male",
  preferredNames: string[],
  preferHindi: boolean = false
): SpeechSynthesisVoice | null {
  const pool = voices.filter(
    (v) =>
      v.lang.toLowerCase().startsWith("en") ||
      (preferHindi && v.lang.toLowerCase().startsWith("hi"))
  );
  const candidates = pool.length > 0 ? pool : voices;
  const ranked = [...candidates]
    .map((voice) => ({
      voice,
      score: scoreVoice(voice, preferredNames, preferredGender, preferHindi),
    }))
    .sort((a, b) => b.score - a.score);
  return ranked[0]?.voice ?? null;
}

/** Light saturation curve to give Batman a subtle gravelly grit */
function makeGritCurve(amount: number): Float32Array<ArrayBuffer> {
  const samples = 256;
  const buffer = new ArrayBuffer(samples * 4);
  const curve = new Float32Array(buffer);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

/** Real-time Web Audio vocal FX rack so each Cameo sounds unmistakably iconic */
function attachCameoAudioFx(
  audio: HTMLAudioElement,
  cameoId: CameoId | null
): AudioContext | null {
  if (!cameoId || typeof window === "undefined") return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const source = ctx.createMediaElementSource(audio);
    let node: AudioNode = source;

    // Master output safety gain
    const masterGain = ctx.createGain();
    masterGain.gain.value = 1.0;

    if (cameoId === "batman") {
      // Deep, grunty, gravelly Dark Knight baritone
      audio.preservesPitch = false;
      const bass = ctx.createBiquadFilter();
      bass.type = "lowshelf";
      bass.frequency.value = 170;
      bass.gain.value = 9;

      const grit = ctx.createWaveShaper();
      grit.curve = makeGritCurve(12);
      grit.oversample = "2x";

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.value = 2800;

      node.connect(bass);
      bass.connect(grit);
      grit.connect(lowpass);
      node = lowpass;
      masterGain.gain.value = 1.15;
    } else if (cameoId === "gabbar") {
      // Booming rugged baritone with subtle dusty Sholay canyon echo
      audio.preservesPitch = false;
      const bark = ctx.createBiquadFilter();
      bark.type = "peaking";
      bark.frequency.value = 620;
      bark.Q.value = 1.2;
      bark.gain.value = 5;

      const bass = ctx.createBiquadFilter();
      bass.type = "lowshelf";
      bass.frequency.value = 190;
      bass.gain.value = 6;

      const delay = ctx.createDelay(0.5);
      delay.delayTime.value = 0.145;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.22;
      const wet = ctx.createGain();
      wet.gain.value = 0.15;

      node.connect(bass);
      bass.connect(bark);
      bark.connect(masterGain);

      bark.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(wet);
      wet.connect(masterGain);

      masterGain.connect(ctx.destination);
      void ctx.resume();
      return ctx;
    } else if (cameoId === "ironman") {
      // Crisp, smug, metallic helmet slap-back shimmer
      const high = ctx.createBiquadFilter();
      high.type = "highshelf";
      high.frequency.value = 2600;
      high.gain.value = 4.5;

      const delay = ctx.createDelay(0.2);
      delay.delayTime.value = 0.024;
      const wet = ctx.createGain();
      wet.gain.value = 0.12;

      node.connect(high);
      high.connect(masterGain);
      high.connect(delay);
      delay.connect(wet);
      wet.connect(masterGain);

      masterGain.connect(ctx.destination);
      void ctx.resume();
      return ctx;
    } else if (cameoId === "modiji") {
      // Warm, commanding rally-mic baritone with gentle auditorium resonance
      audio.preservesPitch = false;
      const warmth = ctx.createBiquadFilter();
      warmth.type = "lowshelf";
      warmth.frequency.value = 210;
      warmth.gain.value = 5.5;

      const presence = ctx.createBiquadFilter();
      presence.type = "peaking";
      presence.frequency.value = 1400;
      presence.Q.value = 1.0;
      presence.gain.value = 3;

      const delay = ctx.createDelay(0.4);
      delay.delayTime.value = 0.11;
      const wet = ctx.createGain();
      wet.gain.value = 0.09;

      node.connect(warmth);
      warmth.connect(presence);
      presence.connect(masterGain);
      presence.connect(delay);
      delay.connect(wet);
      wet.connect(masterGain);

      masterGain.connect(ctx.destination);
      void ctx.resume();
      return ctx;
    }

    node.connect(masterGain);
    masterGain.connect(ctx.destination);
    void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function useWarRoomVoice() {
  const [state, setState] = useState<VoiceState>({
    speakingPersonaId: null,
    loadingPersonaId: null,
    isPaused: false,
    engine: null,
    errorMessage: null,
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fxCtxRef = useRef<AudioContext | null>(null);
  const blobCacheRef = useRef<Map<string, string>>(new Map());
  const allVoicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const activeTokenRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const keepAliveRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const closeFxCtx = useCallback(() => {
    if (fxCtxRef.current) {
      void fxCtxRef.current.close().catch(() => {});
      fxCtxRef.current = null;
    }
  }, []);

  const clearKeepAlive = useCallback(() => {
    if (keepAliveRef.current) {
      clearInterval(keepAliveRef.current);
      keepAliveRef.current = null;
    }
  }, []);

  const refreshVoices = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const list = window.speechSynthesis.getVoices();
    if (list.length > 0) {
      allVoicesRef.current = list;
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("speechSynthesis" in window) {
      refreshVoices();
      window.speechSynthesis.addEventListener?.("voiceschanged", refreshVoices);
    }

    const cache = blobCacheRef.current;

    return () => {
      activeTokenRef.current += 1;
      abortRef.current?.abort();
      clearKeepAlive();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
      closeFxCtx();
      if ("speechSynthesis" in window) {
        window.speechSynthesis.removeEventListener?.("voiceschanged", refreshVoices);
        window.speechSynthesis.cancel();
      }
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
    };
  }, [clearKeepAlive, closeFxCtx, refreshVoices]);

  const stop = useCallback(() => {
    activeTokenRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    clearKeepAlive();

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    closeFxCtx();

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    }

    setState({
      speakingPersonaId: null,
      loadingPersonaId: null,
      isPaused: false,
      engine: null,
      errorMessage: null,
    });
  }, [clearKeepAlive, closeFxCtx]);

  const speakWithBrowserFallback = useCallback(
    (personaId: PersonaId, cleanText: string, myToken: number, styleId?: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setState({
          speakingPersonaId: null,
          loadingPersonaId: null,
          isPaused: false,
          engine: null,
          errorMessage: "Audio playback unavailable in this browser.",
        });
        return;
      }

      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) {
        synth.cancel();
      }

      if (allVoicesRef.current.length === 0) {
        refreshVoices();
      }

      const styleOption = getStyleConfig(personaId, styleId);
      const cameoOption = getCameoConfig(styleId);
      // Strictly match gender — cameos (Iron Man, Modiji, Batman, Gabbar) ALWAYS use a male voice in ANY seat!
      const targetGender: "male" | "female" =
        cameoOption?.gender ?? PERSONAS[personaId].voice.preferredGender;
      const preferredNames =
        cameoOption?.gender === "male"
          ? PERSONAS.cfo.voice.preferredNames
          : PERSONAS[personaId].voice.preferredNames;

      const isHindiHeavyCameo =
        cameoOption?.id === "modiji" || cameoOption?.id === "gabbar";

      const chosenVoice = pickBestVoiceByGender(
        allVoicesRef.current,
        targetGender,
        preferredNames,
        isHindiHeavyCameo
      );
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = styleOption.fallbackRate;
      utterance.pitch = styleOption.fallbackPitch;
      utterance.volume = 1;
      utterance.lang = chosenVoice?.lang || (isHindiHeavyCameo ? "hi-IN" : "en-IN");
      if (chosenVoice) {
        utterance.voice = chosenVoice;
      }

      const finish = () => {
        if (activeTokenRef.current !== myToken) return;
        clearKeepAlive();
        setState({
          speakingPersonaId: null,
          loadingPersonaId: null,
          isPaused: false,
          engine: null,
          errorMessage: null,
        });
      };

      utterance.onend = finish;
      utterance.onerror = finish;

      setState({
        speakingPersonaId: personaId,
        loadingPersonaId: null,
        isPaused: false,
        engine: "browser",
        errorMessage: null,
      });

      // Invoke synchronously to preserve browser autoplay permission
      synth.speak(utterance);

      keepAliveRef.current = setInterval(() => {
        if (activeTokenRef.current !== myToken) {
          clearKeepAlive();
          return;
        }
        if (!synth.speaking) {
          finish();
          return;
        }
        if (!synth.paused) {
          synth.pause();
          synth.resume();
        }
      }, 10000);
    },
    [clearKeepAlive, refreshVoices]
  );

  const playBlobUrl = useCallback(
    async (
      personaId: PersonaId,
      objectUrl: string,
      myToken: number,
      playbackRate: number,
      cameoId: CameoId | null
    ) => {
      if (audioRef.current) {
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current.pause();
        audioRef.current.src = "";
      }
      closeFxCtx();

      const audio = new Audio(objectUrl);
      audio.preload = "auto";
      audio.volume = 1;
      audio.playbackRate = playbackRate;
      audioRef.current = audio;

      // Apply iconic real-time Web Audio FX for cameo guests (deep Batman grit, Gabbar echo, Tony metallic crispness, Modiji resonant warmth)
      fxCtxRef.current = attachCameoAudioFx(audio, cameoId);

      audio.onended = () => {
        if (activeTokenRef.current !== myToken) return;
        closeFxCtx();
        setState({
          speakingPersonaId: null,
          loadingPersonaId: null,
          isPaused: false,
          engine: null,
          errorMessage: null,
        });
      };

      audio.onerror = () => {
        if (activeTokenRef.current !== myToken) return;
        closeFxCtx();
        setState({
          speakingPersonaId: null,
          loadingPersonaId: null,
          isPaused: false,
          engine: null,
          errorMessage: "Unable to play audio clip.",
        });
      };

      await audio.play();

      if (activeTokenRef.current !== myToken) {
        audio.pause();
        closeFxCtx();
        return;
      }

      setState({
        speakingPersonaId: personaId,
        loadingPersonaId: null,
        isPaused: false,
        engine: "gemini-tts",
        errorMessage: null,
      });
    },
    [closeFxCtx]
  );

  const togglePause = useCallback(() => {
    if (!state.speakingPersonaId) return;

    if (state.engine === "gemini-tts" && audioRef.current) {
      if (audioRef.current.paused) {
        void fxCtxRef.current?.resume().catch(() => {});
        void audioRef.current.play();
        setState((prev) => ({ ...prev, isPaused: false }));
      } else {
        audioRef.current.pause();
        setState((prev) => ({ ...prev, isPaused: true }));
      }
      return;
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const synth = window.speechSynthesis;
      if (synth.paused) {
        synth.resume();
        setState((prev) => ({ ...prev, isPaused: false }));
      } else if (synth.speaking) {
        synth.pause();
        setState((prev) => ({ ...prev, isPaused: true }));
      }
    }
  }, [state.engine, state.speakingPersonaId]);

  const speak = useCallback(
    async (personaId: PersonaId, text: string, styleId?: string) => {
      if (typeof window === "undefined") return;

      const cleanText = text.replace(/\s+/g, " ").trim();
      if (!cleanText) return;

      const styleOption = getStyleConfig(personaId, styleId);
      const cameoOption = getCameoConfig(styleId);

      // Cancel any previous playback or in-flight TTS request
      activeTokenRef.current += 1;
      const myToken = activeTokenRef.current;
      abortRef.current?.abort();
      clearKeepAlive();

      if (audioRef.current) {
        audioRef.current.pause();
      }
      closeFxCtx();
      if ("speechSynthesis" in window && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
        window.speechSynthesis.cancel();
      }

      // Check cache for instant replay
      const cacheKey = `${personaId}:${styleOption.id}:${cleanText}`;
      const cachedUrl = blobCacheRef.current.get(cacheKey);
      if (cachedUrl) {
        try {
          await playBlobUrl(
            personaId,
            cachedUrl,
            myToken,
            styleOption.playbackRate,
            cameoOption?.id ?? null
          );
          return;
        } catch {
          // Fall through to re-fetch or browser fallback
        }
      }

      // Fetch crisp neural audio from server-side Gemini TTS
      const controller = new AbortController();
      abortRef.current = controller;

      setState({
        speakingPersonaId: null,
        loadingPersonaId: personaId,
        isPaused: false,
        engine: "gemini-tts",
        errorMessage: null,
      });

      try {
        const response = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({ personaId, styleId: styleOption.id, text: cleanText }),
        });

        if (activeTokenRef.current !== myToken) return;

        if (!response.ok) {
          speakWithBrowserFallback(personaId, cleanText, myToken, styleOption.id);
          return;
        }

        const blob = await response.blob();
        if (activeTokenRef.current !== myToken) return;

        if (blob.size < 256) {
          speakWithBrowserFallback(personaId, cleanText, myToken, styleOption.id);
          return;
        }

        const objectUrl = URL.createObjectURL(blob);
        blobCacheRef.current.set(cacheKey, objectUrl);

        await playBlobUrl(
          personaId,
          objectUrl,
          myToken,
          styleOption.playbackRate,
          cameoOption?.id ?? null
        );
      } catch (err) {
        if (activeTokenRef.current !== myToken) return;
        if ((err as { name?: string })?.name === "AbortError") return;
        // Fallback smoothly to synchronous browser speech synthesis
        speakWithBrowserFallback(personaId, cleanText, myToken, styleOption.id);
      }
    },
    [clearKeepAlive, closeFxCtx, playBlobUrl, speakWithBrowserFallback]
  );

  return {
    speakingPersonaId: state.speakingPersonaId,
    loadingPersonaId: state.loadingPersonaId,
    isPaused: state.isPaused,
    isSupported: true,
    engine: state.engine,
    errorMessage: state.errorMessage,
    speak,
    stop,
    togglePause,
  };
}
