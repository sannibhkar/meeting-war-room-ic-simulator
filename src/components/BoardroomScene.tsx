"use client";

import { motion } from "framer-motion";
import {
  PERSONA_ORDER,
  PERSONAS,
  PersonaId,
  PersonaNames,
  PersonaStyles,
  getCameoConfig,
  getFirstName,
  getStyleConfig,
} from "@/lib/personas";
import { PixelAvatar } from "./PixelAvatar";

interface BoardroomSceneProps {
  personaNames: PersonaNames;
  personaStyles: PersonaStyles;
  speakingPersonaId: PersonaId | null;
  generatingPersonaId: PersonaId | null;
  selectedPersonaId: PersonaId | null;
  hasOpinions: boolean;
  onSelectPersona: (id: PersonaId) => void;
  sessionSource: "gemini" | "simulation" | null;
}

function PixelPlant({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 16"
      className={`pixelated ${className}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Leaves */}
      <rect x="4" y="1" width="4" height="2" fill="#10B981" />
      <rect x="2" y="3" width="3" height="2" fill="#059669" />
      <rect x="7" y="3" width="3" height="2" fill="#059669" />
      <rect x="4" y="3" width="4" height="3" fill="#34D399" />
      <rect x="1" y="5" width="3" height="2" fill="#047857" />
      <rect x="8" y="5" width="3" height="2" fill="#047857" />
      <rect x="3" y="6" width="6" height="2" fill="#059669" />
      {/* Stem */}
      <rect x="5" y="8" width="2" height="2" fill="#065F46" />
      {/* Pot */}
      <rect x="3" y="10" width="6" height="1" fill="#D6D3CD" />
      <rect x="3" y="11" width="6" height="4" fill="#94A3B8" />
      <rect x="4" y="11" width="2" height="4" fill="#CBD5E1" />
      <rect x="4" y="15" width="4" height="1" fill="#64748B" />
    </svg>
  );
}

function PixelLaptop({ color, glow }: { color: string; glow: boolean }) {
  return (
    <svg
      viewBox="0 0 16 10"
      className="pixelated h-5 w-8 sm:h-7 sm:w-11 lg:h-8 lg:w-12 block"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Screen */}
      <rect x="2" y="1" width="12" height="7" fill="#1E293B" />
      <rect x="3" y="2" width="10" height="5" fill={glow ? color : "#334155"} opacity={glow ? 0.9 : 0.7} />
      <rect x="4" y="3" width="4" height="1" fill="#FFFFFF" opacity={glow ? 0.75 : 0.25} />
      <rect x="4" y="5" width="6" height="1" fill="#FFFFFF" opacity={glow ? 0.45 : 0.15} />
      {/* Base */}
      <rect x="0" y="8" width="16" height="2" fill="#475569" />
      <rect x="1" y="8" width="14" height="1" fill="#94A3B8" />
    </svg>
  );
}

function PixelMug({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 7 7"
      className="pixelated h-5 w-5 block"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="1" y="2" width="4" height="4" fill={color} />
      <rect x="2" y="2" width="2" height="1" fill="#FFFFFF" opacity="0.4" />
      <rect x="5" y="3" width="1" height="2" fill={color} />
      <rect x="2" y="0" width="1" height="1" fill="#CBD5E1" opacity="0.6" />
      <rect x="4" y="1" width="1" height="1" fill="#CBD5E1" opacity="0.45" />
    </svg>
  );
}

export function BoardroomScene({
  personaNames,
  personaStyles,
  speakingPersonaId,
  generatingPersonaId,
  selectedPersonaId,
  hasOpinions,
  onSelectPersona,
  sessionSource,
}: BoardroomSceneProps) {
  const isBusy = Boolean(generatingPersonaId);
  const activePersonaId = speakingPersonaId ?? generatingPersonaId;
  const activePersona = activePersonaId ? PERSONAS[activePersonaId] : null;

  return (
    <section
      aria-label="Boardroom Stage"
      className="relative overflow-hidden border-2 border-line-strong bg-surface pixel-shadow"
    >
      {/* Top Room Header Bar */}
      <div className="flex items-center justify-between border-b-2 border-line bg-surface-muted px-4 py-2">
        <div className="flex items-center gap-2.5">
          <span
            className={`h-2.5 w-2.5 inline-block border border-line-strong ${
              speakingPersonaId
                ? "bg-emerald-500 animate-pulse"
                : isBusy
                ? "bg-amber-400 animate-pulse"
                : "bg-slate-400 dark:bg-slate-600"
            }`}
          />
          <span className="font-pixel text-[10px] tracking-wider text-ink">
            ROOM 04 // BOARDROOM STAGE
          </span>
        </div>

        <div className="flex items-center gap-3">
          {activePersona && activePersonaId && (
            <span
              className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] font-medium px-2 py-0.5 border border-line bg-surface"
              style={{ color: activePersona.accentHex }}
            >
              {speakingPersonaId ? "SPEAKING:" : "ANALYZING:"}{" "}
              <strong className="uppercase">{getFirstName(personaNames[activePersonaId])}</strong>
            </span>
          )}
          <span className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
            {sessionSource === "gemini"
              ? "IC-LIVE ENGINE"
              : hasOpinions
              ? "IC-READY ENGINE"
              : "STANDBY"}
          </span>
        </div>
      </div>

      {/* Panoramic Boardroom Backdrop + Window */}
      <div className="relative px-2.5 pt-4 sm:px-6 sm:pt-6 lg:px-8 lg:pt-8">
        {/* Wall backdrop */}
        <div
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
        >
          {/* Subtle vertical acoustic wall slats */}
          <div className="h-full w-full opacity-[0.04] dark:opacity-[0.08] bg-[repeating-linear-gradient(90deg,var(--text-primary)_0px,var(--text-primary)_2px,transparent_2px,transparent_24px)]" />
        </div>

        {/* Panoramic Window */}
        <div className="relative mx-auto max-w-5xl border-2 sm:border-4 border-line-strong overflow-hidden h-24 sm:h-32 md:h-36 lg:h-44">
          {/* MORNING (Light Mode) Sky Scene */}
          <div className="absolute inset-0 dark:hidden bg-gradient-to-b from-[#DCEEFF] via-[#EAF4FC] to-[#FEF7E6]">
            {/* Pixel Sun */}
            <div className="absolute right-8 top-4 h-10 w-10 bg-amber-300/90 border-2 border-amber-200/80 shadow-[0_0_24px_rgba(251,191,36,0.55)]" />
            {/* Diagonal Sunbeams */}
            <div className="absolute -top-6 right-16 h-48 w-16 rotate-25 bg-white/35 pointer-events-none" />
            <div className="absolute -top-6 right-40 h-48 w-10 rotate-25 bg-white/25 pointer-events-none" />
            {/* Drifting Pixel Clouds */}
            <svg
              viewBox="0 0 180 40"
              className="pixelated absolute top-3 left-6 h-10 w-44 animate-cloud-drift opacity-95"
              shapeRendering="crispEdges"
            >
              <rect x="14" y="14" width="28" height="8" fill="#FFFFFF" />
              <rect x="20" y="9" width="16" height="5" fill="#FFFFFF" />
              <rect x="96" y="18" width="38" height="8" fill="#FFFFFF" />
              <rect x="104" y="12" width="22" height="6" fill="#FFFFFF" />
              <rect x="112" y="9" width="10" height="3" fill="#FFFFFF" />
            </svg>
            {/* Distant Daylight Skyline */}
            <svg
              viewBox="0 0 400 70"
              preserveAspectRatio="none"
              className="pixelated absolute bottom-0 inset-x-0 h-16 w-full"
              shapeRendering="crispEdges"
            >
              <rect x="0" y="42" width="36" height="28" fill="#CBD5E1" />
              <rect x="34" y="28" width="28" height="42" fill="#B8C7D9" />
              <rect x="68" y="38" width="34" height="32" fill="#CBD5E1" />
              <rect x="108" y="18" width="30" height="52" fill="#B8C7D9" />
              <rect x="142" y="32" width="42" height="38" fill="#CBD5E1" />
              <rect x="192" y="24" width="26" height="46" fill="#B8C7D9" />
              <rect x="224" y="36" width="38" height="34" fill="#CBD5E1" />
              <rect x="268" y="22" width="32" height="48" fill="#B8C7D9" />
              <rect x="306" y="34" width="46" height="36" fill="#CBD5E1" />
              <rect x="358" y="26" width="42" height="44" fill="#B8C7D9" />
              {/* Subtle window reflections */}
              <rect x="114" y="24" width="3" height="3" fill="#F8FAFC" />
              <rect x="122" y="24" width="3" height="3" fill="#F8FAFC" />
              <rect x="114" y="32" width="3" height="3" fill="#F8FAFC" />
              <rect x="274" y="28" width="3" height="3" fill="#F8FAFC" />
              <rect x="282" y="28" width="3" height="3" fill="#F8FAFC" />
              {/* Terrace greenery */}
              <rect x="0" y="64" width="400" height="6" fill="#6EE7B7" opacity="0.55" />
            </svg>
          </div>

          {/* NIGHT (Dark Mode) Cityscape Scene */}
          <div className="hidden dark:block absolute inset-0 bg-gradient-to-b from-[#060B18] via-[#0B1428] to-[#13203A]">
            {/* Crisp Pixel Crescent Moon */}
            <svg
              viewBox="0 0 8 8"
              className="pixelated absolute right-4 sm:right-10 top-3 sm:top-4 h-7 w-7 sm:h-9 sm:w-9 drop-shadow-[0_0_10px_rgba(226,232,240,0.45)]"
              shapeRendering="crispEdges"
              aria-hidden="true"
            >
              <rect x="2" y="0" width="3" height="1" fill="#F1F5F9" />
              <rect x="1" y="1" width="2" height="1" fill="#F1F5F9" />
              <rect x="0" y="2" width="2" height="4" fill="#F1F5F9" />
              <rect x="1" y="6" width="3" height="1" fill="#F1F5F9" />
              <rect x="2" y="7" width="4" height="1" fill="#F1F5F9" />
              <rect x="5" y="6" width="2" height="1" fill="#F1F5F9" />
              <rect x="6" y="5" width="2" height="1" fill="#F1F5F9" />
              <rect x="3" y="1" width="1" height="1" fill="#CBD5E1" />
              <rect x="2" y="2" width="1" height="3" fill="#CBD5E1" />
              <rect x="3" y="5" width="2" height="1" fill="#CBD5E1" />
            </svg>
            {/* Pixel Stars */}
            <div className="absolute left-12 top-4 h-1 w-1 bg-slate-200 animate-window-twinkle" />
            <div className="absolute left-36 top-8 h-1 w-1 bg-teal-300 animate-window-twinkle" style={{ animationDelay: "1.1s" }} />
            <div className="absolute left-64 top-5 h-1 w-1 bg-amber-200 animate-window-twinkle" style={{ animationDelay: "2.2s" }} />
            <div className="absolute right-36 top-6 h-1 w-1 bg-indigo-200 animate-window-twinkle" style={{ animationDelay: "0.7s" }} />
            {/* Glowing Skyline Silhouette */}
            <svg
              viewBox="0 0 400 72"
              preserveAspectRatio="none"
              className="pixelated absolute bottom-0 inset-x-0 h-20 w-full"
              shapeRendering="crispEdges"
            >
              <rect x="0" y="42" width="38" height="30" fill="#0D1629" />
              <rect x="34" y="24" width="30" height="48" fill="#101B33" />
              <rect x="66" y="34" width="38" height="38" fill="#0B1324" />
              <rect x="108" y="14" width="32" height="58" fill="#111E38" />
              <rect x="142" y="28" width="44" height="44" fill="#0C1527" />
              <rect x="190" y="20" width="28" height="52" fill="#111D36" />
              <rect x="222" y="34" width="40" height="38" fill="#0B1324" />
              <rect x="268" y="18" width="34" height="54" fill="#101D35" />
              <rect x="306" y="30" width="46" height="42" fill="#0D1629" />
              <rect x="356" y="22" width="44" height="50" fill="#101B33" />
              {/* Lit Amber & Teal City Windows */}
              <rect x="40" y="30" width="3" height="3" fill="#FBBF24" />
              <rect x="48" y="30" width="3" height="3" fill="#F59E0B" opacity="0.7" />
              <rect x="40" y="38" width="3" height="3" fill="#34D399" opacity="0.65" />
              <rect x="114" y="20" width="3" height="3" fill="#38BDF8" opacity="0.8" />
              <rect x="122" y="20" width="3" height="3" fill="#FBBF24" opacity="0.9" />
              <rect x="122" y="28" width="3" height="3" fill="#10B981" opacity="0.75" />
              <rect x="114" y="36" width="3" height="3" fill="#FBBF24" opacity="0.6" />
              <rect x="150" y="34" width="3" height="3" fill="#F59E0B" opacity="0.85" />
              <rect x="198" y="26" width="3" height="3" fill="#818CF8" opacity="0.85" />
              <rect x="198" y="34" width="3" height="3" fill="#34D399" opacity="0.75" />
              <rect x="276" y="24" width="3" height="3" fill="#FBBF24" />
              <rect x="284" y="32" width="3" height="3" fill="#38BDF8" opacity="0.75" />
              <rect x="316" y="36" width="3" height="3" fill="#F59E0B" opacity="0.8" />
              <rect x="368" y="28" width="3" height="3" fill="#818CF8" opacity="0.7" />
              <rect x="376" y="36" width="3" height="3" fill="#10B981" opacity="0.8" />
              {/* Distant neon horizon reflection */}
              <rect x="0" y="69" width="400" height="3" fill="#10B981" opacity="0.2" />
            </svg>
          </div>

          {/* Window Mullion Frame Bars */}
          <div className="pointer-events-none absolute inset-0 grid grid-cols-3">
            <div className="border-r-4 border-line-strong/80" />
            <div className="border-r-4 border-line-strong/80" />
            <div />
          </div>
          {/* Executive Digital Room Plaque on Top Center Window Frame */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 border border-line-strong/70 bg-surface/90 px-2.5 py-0.5 backdrop-blur-xs">
            <span className="font-pixel text-[8px] tracking-widest text-ink-secondary">
              IC // WAR ROOM
            </span>
          </div>
        </div>

        {/* Corner potted plants */}
        <PixelPlant className="hidden md:block absolute left-3 bottom-14 h-16 w-12 opacity-90 pointer-events-none" />
        <PixelPlant className="hidden md:block absolute right-3 bottom-14 h-16 w-12 opacity-90 pointer-events-none" />

        {/* Seated Personas Row */}
        <div className="relative z-10 mx-auto max-w-5xl -mt-5 sm:-mt-8 lg:-mt-10 grid grid-cols-3 gap-1.5 sm:gap-5 lg:gap-8 px-1 sm:px-6 items-end">
          {PERSONA_ORDER.map((id) => {
            const persona = PERSONAS[id];
            const isSpeaking = speakingPersonaId === id;
            const isGenerating = generatingPersonaId === id;
            const isSelected = selectedPersonaId === id;

            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectPersona(id)}
                className="group relative flex flex-col items-center focus:outline-none cursor-pointer"
                aria-label={`Focus ${personaNames[id]}, ${persona.title}`}
              >
                {/* Floating Pixel Status Bubble */}
                <div className="mb-1 sm:mb-1.5 min-h-[20px] sm:min-h-[24px] flex items-center justify-center">
                  {isSpeaking ? (
                    <motion.span
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="inline-flex items-center gap-1 border-2 px-1.5 sm:px-2 py-0.5 font-pixel text-[7px] sm:text-[8px] tracking-wider bg-surface pixel-shadow-sm"
                      style={{ borderColor: persona.accentHex, color: persona.accentHex }}
                    >
                      SPEAKING
                    </motion.span>
                  ) : isGenerating ? (
                    <motion.span
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="inline-flex items-center gap-1 border-2 px-1.5 sm:px-2 py-0.5 font-pixel text-[7px] sm:text-[8px] tracking-wider bg-surface pixel-shadow-sm"
                      style={{ borderColor: persona.accentHex, color: persona.accentHex }}
                    >
                      THINKING
                    </motion.span>
                  ) : (
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity font-pixel text-[8px] px-1.5 py-0.5 bg-surface/90 border border-line text-ink-muted">
                      {persona.badgeCode}
                    </span>
                  )}
                </div>

                {/* High-back pixel office chair + Avatar */}
                <div className="relative flex items-end justify-center pt-1.5 sm:pt-2 px-1.5 sm:px-3">
                  {/* Chair backrest */}
                  <div
                    className={`absolute bottom-0 inset-x-1 sm:inset-x-1 top-2.5 sm:top-3 border-2 transition-colors ${
                      isSpeaking || isSelected
                        ? "bg-surface-muted"
                        : "bg-slate-200/80 dark:bg-slate-800/90"
                    }`}
                    style={{
                      borderColor:
                        isSpeaking || isGenerating || isSelected
                          ? persona.accentHex
                          : "var(--border-subtle)",
                    }}
                  />
                  {/* Avatar Sprite */}
                  <div className="relative z-10 translate-y-[2px]">
                    <PixelAvatar
                      personaId={id}
                      styleId={personaStyles[id]}
                      cameoId={getCameoConfig(personaStyles[id])?.id ?? null}
                      isSpeaking={isSpeaking}
                      isGenerating={isGenerating}
                      className="w-16 h-16 sm:w-22 sm:h-22 md:w-24 md:h-24 lg:w-28 lg:h-28"
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pixel Conference Table Foreground */}
      <div className="relative border-t-4 border-line-strong bg-[#DDD5C7] dark:bg-[#161F33] px-2.5 sm:px-6 lg:px-8 pt-2.5 sm:pt-3 pb-3.5 sm:pb-4">
        {/* Subtle tabletop highlight bevel */}
        <div className="absolute inset-x-0 top-0 h-1 bg-white/45 dark:bg-white/10" />

        <div className="mx-auto max-w-5xl grid grid-cols-3 gap-1.5 sm:gap-5 lg:gap-8 px-1 sm:px-6">
          {PERSONA_ORDER.map((id) => {
            const persona = PERSONAS[id];
            const isSpeaking = speakingPersonaId === id;
            const isGenerating = generatingPersonaId === id;
            const isActive = isSpeaking || isGenerating;
            const shortMobileRole = id === "growth" ? "GROWTH" : id === "cfo" ? "CFO" : "OPS";

            const activeCameo = getCameoConfig(personaStyles[id]);
            const seatAccent = activeCameo ? activeCameo.accentHex : persona.accentHex;

            return (
              <div key={id} className="flex flex-col items-center gap-1.5 sm:gap-2 min-w-0">
                {/* Desk props: laptop + mug */}
                <div className="flex items-end justify-center gap-1.5 sm:gap-3">
                  <div className="hidden sm:block">
                    <PixelMug color={seatAccent} />
                  </div>
                  <PixelLaptop color={seatAccent} glow={isActive || hasOpinions} />
                </div>

                {/* Tabletop Nameplate */}
                <div
                  className="w-full max-w-[200px] border-2 bg-surface px-1.5 sm:px-2.5 py-1 text-center transition-all pixel-shadow-sm min-w-0"
                  style={{
                    borderColor: isActive ? seatAccent : activeCameo ? seatAccent : "var(--border-strong)",
                    boxShadow: isActive
                      ? `0 0 0 2px ${seatAccent}33, 2px 2px 0px ${seatAccent}`
                      : undefined,
                  }}
                >
                  <div className="font-pixel text-[7px] sm:text-[8.5px] md:text-[9.5px] leading-tight tracking-wide text-ink break-words sm:truncate">
                    {personaNames[id].toUpperCase()}
                  </div>
                  <div
                    className="font-mono text-[8.5px] sm:text-[10px] font-medium truncate mt-0.5"
                    style={{ color: seatAccent }}
                  >
                    <span className="sm:hidden">
                      {activeCameo ? activeCameo.shortLabel : shortMobileRole}
                    </span>
                    <span className="hidden sm:inline">
                      {activeCameo ? `★ ${activeCameo.shortLabel}` : getStyleConfig(id, personaStyles[id]).shortLabel}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
