"use client";

import { useSyncExternalStore } from "react";
import { PersonaId, VerdictType } from "./personas";

const SFX_STORAGE_KEY = "warroom-sfx-enabled";
const sfxListeners = new Set<() => void>();

function emitSfxChange() {
  sfxListeners.forEach((cb) => cb());
}

function subscribeSfx(callback: () => void) {
  sfxListeners.add(callback);
  return () => {
    sfxListeners.delete(callback);
  };
}

export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem(SFX_STORAGE_KEY) !== "0";
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SFX_STORAGE_KEY, enabled ? "1" : "0");
  } catch {
    // ignore storage failures
  }
  emitSfxChange();
}

export function useSoundEnabled(): boolean {
  return useSyncExternalStore(subscribeSfx, isSoundEnabled, () => true);
}

// Singleton AudioContext lazily unlocked on first user gesture
let sharedCtx: AudioContext | null = null;
let lastSliderTickTime = 0;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined" || !isSoundEnabled()) return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedCtx) {
      sharedCtx = new AudioCtx();
    }
    if (sharedCtx.state === "suspended") {
      void sharedCtx.resume();
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = "square",
  gainPeak: number = 0.08,
  freqEnd?: number
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (freqEnd !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playNoiseBurst(
  ctx: AudioContext,
  startOffset: number,
  duration: number,
  filterFreq: number,
  gainPeak: number = 0.09
) {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(filterFreq, ctx.currentTime + startOffset);
  filter.Q.setValueAtTime(1.8, ctx.currentTime + startOffset);

  const gain = ctx.createGain();
  const now = ctx.currentTime + startOffset;
  gain.gain.setValueAtTime(gainPeak, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(now);
}

/** Tactile mechanical wall-switch click when toggling Morning / Night theme */
export function playToggleSwitch(toDark: boolean) {
  const ctx = getCtx();
  if (!ctx) return;
  // Crisp plastic switch snap
  playNoiseBurst(ctx, 0, 0.032, toDark ? 1200 : 2100, 0.14);
  playTone(ctx, toDark ? 420 : 580, 0.0, 0.045, "triangle", 0.09, toDark ? 170 : 940);
  // Playful tiny sunrise ding or bedtime cozy boop
  if (toDark) {
    playTone(ctx, 310, 0.045, 0.09, "sine", 0.07, 195);
    playTone(ctx, 220, 0.09, 0.12, "sine", 0.05, 165);
  } else {
    playTone(ctx, 660, 0.045, 0.075, "triangle", 0.07, 880);
    playTone(ctx, 990, 0.095, 0.11, "sine", 0.06, 1180);
  }
}

/** Tiny bouncy mechanical keycap tap */
export function playButtonClick() {
  const ctx = getCtx();
  if (!ctx) return;
  playNoiseBurst(ctx, 0, 0.018, 2400, 0.06);
  playTone(ctx, 520, 0, 0.04, "triangle", 0.05, 380);
}

/** Rapid retro tumbling dice rattle */
export function playDiceRoll() {
  const ctx = getCtx();
  if (!ctx) return;
  const pitches = [380, 520, 440, 660, 560, 780];
  pitches.forEach((p, idx) => {
    const t = idx * 0.048;
    playNoiseBurst(ctx, t, 0.02, 1800 + idx * 240, 0.055);
    playTone(ctx, p, t, 0.042, "square", 0.042, p * 1.18);
  });
  playTone(ctx, 1046, 0.3, 0.11, "triangle", 0.07, 1318);
}

/** Sparkly cartoon lightbulb pop for Generate New Idea */
export function playIdeaPop() {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 330, 0, 0.06, "sine", 0.08, 660);
  playTone(ctx, 523.25, 0.065, 0.06, "triangle", 0.07);
  playTone(ctx, 659.25, 0.125, 0.06, "triangle", 0.07);
  playTone(ctx, 1046.5, 0.185, 0.18, "sine", 0.09, 1318.5);
  playTone(ctx, 1568, 0.22, 0.14, "triangle", 0.04);
}

/** Cheeky boardroom gavel BONK-BONK + arcade fanfare for Convene War Room */
export function playGavelConvene() {
  const ctx = getCtx();
  if (!ctx) return;
  // Double wooden gavel bonk
  [0, 0.11].forEach((offset) => {
    playTone(ctx, 210, offset, 0.075, "triangle", 0.16, 78);
    playNoiseBurst(ctx, offset, 0.035, 900, 0.11);
  });
  // Playful start arpeggio
  playTone(ctx, 440, 0.24, 0.065, "square", 0.048);
  playTone(ctx, 554.37, 0.305, 0.065, "square", 0.048);
  playTone(ctx, 659.25, 0.37, 0.065, "square", 0.048);
  playTone(ctx, 880, 0.435, 0.16, "triangle", 0.08);
}

/** Cheerful arcade boot chime when entering the War Room */
export function playEnterRoom() {
  const ctx = getCtx();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => {
    playTone(ctx, n, i * 0.055, i === notes.length - 1 ? 0.22 : 0.07, "triangle", 0.065);
  });
}

/** Quirky signature pop when each partner finishes thinking */
export function playPartnerAppear(personaId: PersonaId) {
  const ctx = getCtx();
  if (!ctx) return;
  if (personaId === "growth") {
    // Upbeat hype whee-PING!
    playTone(ctx, 440, 0, 0.08, "sine", 0.07, 880);
    playTone(ctx, 1174.66, 0.085, 0.12, "triangle", 0.065);
  } else if (personaId === "cfo") {
    // Dry skeptical ka-CHING -> descending eyebrow raise
    playTone(ctx, 987.77, 0, 0.06, "square", 0.045);
    playTone(ctx, 1318.5, 0.06, 0.07, "triangle", 0.05);
    playTone(ctx, 320, 0.14, 0.11, "sawtooth", 0.035, 210);
  } else {
    // Crisp ops radar beep-boop-CHECK!
    playTone(ctx, 620, 0, 0.05, "square", 0.042);
    playTone(ctx, 480, 0.06, 0.05, "square", 0.042);
    playTone(ctx, 920, 0.12, 0.09, "triangle", 0.055);
  }
}

/** Funny springy BOING-zap for Push Harder */
export function playPushHarder() {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 240, 0, 0.1, "sine", 0.1, 680);
  playTone(ctx, 680, 0.09, 0.09, "sine", 0.08, 340);
  playTone(ctx, 520, 0.17, 0.1, "triangle", 0.065, 860);
}

/** Dramatic courtroom OBJECTION sting for Founder Rebuttal */
export function playRebuttal() {
  const ctx = getCtx();
  if (!ctx) return;
  playNoiseBurst(ctx, 0, 0.04, 1500, 0.1);
  playTone(ctx, 293.66, 0, 0.08, "sawtooth", 0.055);
  playTone(ctx, 440, 0.08, 0.08, "sawtooth", 0.055);
  playTone(ctx, 587.33, 0.16, 0.22, "square", 0.052, 615);
}

/** Tiny speech-bubble pop when clicking Play on a voice card */
export function playVoicePop(personaId: PersonaId) {
  const ctx = getCtx();
  if (!ctx) return;
  const startFreq = personaId === "growth" ? 560 : personaId === "cfo" ? 280 : 420;
  playTone(ctx, startFreq, 0, 0.055, "sine", 0.07, startFreq * 1.65);
}

/** Hilarious verdict reveal fanfare: triumph / hmm? / sad trombone */
export function playVerdictFanfare(verdict: VerdictType) {
  const ctx = getCtx();
  if (!ctx) return;
  if (verdict === "BACK IT") {
    // Victory chime!
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, idx) => {
      playTone(ctx, n, idx * 0.075, idx === 4 ? 0.28 : 0.09, "triangle", 0.08);
    });
  } else if (verdict === "CONDITIONAL PASS") {
    // Cheeky curious "hmmm... maybe?"
    playTone(ctx, 440, 0, 0.1, "triangle", 0.07);
    playTone(ctx, 415.3, 0.11, 0.1, "triangle", 0.07);
    playTone(ctx, 493.88, 0.23, 0.2, "sine", 0.075, 587.33);
  } else {
    // Comedic tiny sad trombone: wah-wah-wah-WAAAAH
    playTone(ctx, 311.13, 0, 0.18, "sawtooth", 0.055, 293.66);
    playTone(ctx, 293.66, 0.2, 0.18, "sawtooth", 0.055, 277.18);
    playTone(ctx, 277.18, 0.4, 0.18, "sawtooth", 0.055, 261.63);
    playTone(ctx, 261.63, 0.6, 0.38, "sawtooth", 0.06, 225);
  }
}

/** Subtle musical xylophone tick as the user drags the priority slider */
export function playSliderTick(value: number) {
  const nowMs = Date.now();
  if (nowMs - lastSliderTickTime < 65) return;
  lastSliderTickTime = nowMs;

  const ctx = getCtx();
  if (!ctx) return;
  // Map 0 (Growth) -> high playful pitch, 100 (CFO/Ops) -> grounded low pitch
  const freq = 760 - (Math.max(0, Math.min(100, value)) / 100) * 420;
  playTone(ctx, freq, 0, 0.032, "triangle", 0.042);
}

/** Crisp sparkle when copying/exporting the IC Memo */
export function playCopySparkle() {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 880, 0, 0.055, "sine", 0.065);
  playTone(ctx, 1318.5, 0.055, 0.12, "triangle", 0.07);
}
