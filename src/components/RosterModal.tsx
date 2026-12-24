"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Dices, Loader2, RotateCcw, Shuffle, Sparkles, X } from "lucide-react";
import {
  CAMEO_CHARACTERS,
  CameoId,
  DEFAULT_PERSONA_NAMES,
  DEFAULT_PERSONA_STYLES,
  PERSONA_ORDER,
  PERSONA_STYLES,
  PERSONAS,
  PersonaId,
  PersonaNames,
  PersonaStyles,
  getCameoConfig,
  getStyleConfig,
  sanitizePersonaNames,
  sanitizePersonaStyles,
} from "@/lib/personas";
import { PixelAvatar } from "./PixelAvatar";
import {
  playButtonClick,
  playDiceRoll,
  playEnterRoom,
  playIdeaPop,
} from "@/lib/soundEffects";

interface RosterModalProps {
  isOpen: boolean;
  initialNames: PersonaNames;
  initialStyles: PersonaStyles;
  isLaunchMode: boolean;
  onSave: (names: PersonaNames, styles: PersonaStyles) => void;
  onClose: () => void;
}

export function RosterModal({
  isOpen,
  initialNames,
  initialStyles,
  isLaunchMode,
  onSave,
  onClose,
}: RosterModalProps) {
  const [draftNames, setDraftNames] = useState<PersonaNames>(initialNames);
  const [draftStyles, setDraftStyles] = useState<PersonaStyles>(initialStyles);
  const [seenNames, setSeenNames] = useState<string[]>(Object.values(initialNames));
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [generatingSeat, setGeneratingSeat] = useState<PersonaId | null>(null);
  const [rollPop, setRollPop] = useState(0);
  const [cameoPop, setCameoPop] = useState<{ key: string; seq: number } | null>(null);
  const [cameosRevealed, setCameosRevealed] = useState(() =>
    Object.values(initialStyles).some((s) => Boolean(getCameoConfig(s)))
  );
  const [hintReady, setHintReady] = useState(false);

  // Show the playful surprise hint gently after a short delay (not instantaneously on open)
  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      setHintReady(true);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  const handleAssignCameo = (cameoId: CameoId, seatId: PersonaId) => {
    const cameo = getCameoConfig(cameoId);
    if (!cameo) return;
    playIdeaPop();
    setDraftNames((prev) => ({ ...prev, [seatId]: cameo.defaultName }));
    setDraftStyles((prev) => ({ ...prev, [seatId]: cameo.id }));
    setCameoPop((prev) => ({ key: `${cameoId}-${seatId}`, seq: (prev?.seq ?? 0) + 1 }));
  };

  // Close with Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const handleGenerateAll = async () => {
    playDiceRoll();
    setRollPop((c) => c + 1);
    setIsGeneratingAll(true);
    try {
      const response = await fetch("/api/generate-names", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exclude: seenNames }),
      });
      if (!response.ok) return;
      const data = (await response.json()) as { names?: PersonaNames };
      if (data.names) {
        const clean = sanitizePersonaNames(data.names);
        setDraftNames(clean);
        setSeenNames((prev) => [...prev.slice(-15), ...Object.values(clean)]);
      }
    } finally {
      setIsGeneratingAll(false);
    }
  };

  const handleGenerateOne = async (personaId: PersonaId) => {
    playDiceRoll();
    setGeneratingSeat(personaId);
    try {
      const excludeList = [...seenNames, ...Object.values(draftNames)];
      const response = await fetch("/api/generate-names", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ personaId, exclude: excludeList }),
      });
      if (!response.ok) return;
      const data = (await response.json()) as { name?: string };
      if (data.name) {
        const trimmed = data.name.replace(/\s+/g, " ").trim().slice(0, 32);
        if (trimmed.length >= 2) {
          setDraftNames((prev) => ({ ...prev, [personaId]: trimmed }));
          setSeenNames((prev) => [...prev.slice(-15), trimmed]);
        }
      }
    } finally {
      setGeneratingSeat(null);
    }
  };

  const handleRandomizeStyles = () => {
    playDiceRoll();
    const pick = (personaId: PersonaId) => {
      const options = PERSONA_STYLES[personaId].filter((o) => o.id !== draftStyles[personaId]);
      const pool = options.length > 0 ? options : PERSONA_STYLES[personaId];
      return pool[Math.floor(Math.random() * pool.length)].id;
    };
    setDraftStyles({
      growth: pick("growth"),
      cfo: pick("cfo"),
      ops: pick("ops"),
    });
  };

  const handleResetDefaults = () => {
    playButtonClick();
    setDraftNames({ ...DEFAULT_PERSONA_NAMES });
    setDraftStyles({ ...DEFAULT_PERSONA_STYLES });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playEnterRoom();
    onSave(sanitizePersonaNames(draftNames), sanitizePersonaStyles(draftStyles));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="roster-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-[2px]"
          />

          {/* Modal Frame */}
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-5xl flex-col border-2 border-line-strong bg-surface pixel-shadow-hard overflow-hidden"
          >
            {/* Header Bar */}
            <div className="shrink-0 flex items-center justify-between border-b-2 border-line bg-surface-muted px-4 sm:px-5 py-2.5 sm:py-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="h-2.5 w-2.5 bg-growth inline-block border border-line-strong shrink-0" />
                <span className="font-pixel text-[9px] sm:text-[10px] tracking-wider text-ink truncate">
                  COMMITTEE ROSTER // NAMES &amp; CHARACTERS
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  playButtonClick();
                  onClose();
                }}
                aria-label="Close roster modal"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center border border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <h2
                    id="roster-modal-title"
                    className="font-pixel text-sm sm:text-lg text-ink tracking-tight"
                  >
                    {isLaunchMode ? "CAST YOUR BOARDROOM" : "EDIT CAST & CHARACTERS"}
                  </h2>
                  <p className="mt-1 text-xs sm:text-[13px] text-ink-secondary">
                    Rename any partner and choose their debating character style—15 unique personas across Growth, Finance, and Operations.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleResetDefaults}
                  className="self-start sm:self-auto shrink-0 inline-flex items-center gap-1 font-mono text-[10px] text-ink-muted hover:text-ink underline-offset-4 hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset defaults</span>
                </button>
              </div>

              {/* 3 Partner Columns */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {PERSONA_ORDER.map((id) => {
                  const persona = PERSONAS[id];
                  const isRolling = generatingSeat === id || isGeneratingAll;
                  const styleOptions = PERSONA_STYLES[id];
                  const activeStyle = getStyleConfig(id, draftStyles[id]);
                  const activeCameo = getCameoConfig(draftStyles[id]);

                  return (
                    <div
                      key={id}
                      className="flex flex-col border-2 border-line bg-elevated p-3 sm:p-3.5"
                      style={{
                        borderTopWidth: "4px",
                        borderTopColor: activeCameo ? activeCameo.accentHex : persona.accentHex,
                      }}
                    >
                      {/* Top Header + Avatar Row */}
                      <div className="flex items-center gap-3 mb-2.5">
                        <PixelAvatar
                          personaId={id}
                          styleId={draftStyles[id]}
                          cameoId={activeCameo?.id ?? null}
                          size={58}
                          className="shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="font-pixel text-[8px] tracking-wider whitespace-nowrap shrink-0"
                              style={{ color: activeCameo ? activeCameo.accentHex : persona.accentHex }}
                            >
                              {persona.badgeCode}
                            </span>
                            {activeCameo ? (
                              <span
                                className="px-1 py-[1px] font-pixel text-[7px] text-white whitespace-nowrap"
                                style={{ backgroundColor: activeCameo.accentHex }}
                              >
                                CAMEO: {activeCameo.shortLabel}
                              </span>
                            ) : (
                              <span className="font-mono text-[9px] uppercase text-ink-muted truncate">
                                {activeStyle.shortLabel}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex items-center gap-1.5">
                            <input
                              id={`roster-input-${id}`}
                              type="text"
                              value={draftNames[id]}
                              maxLength={32}
                              aria-label={`Partner name for ${persona.title}`}
                              onChange={(e) =>
                                setDraftNames((prev) => ({ ...prev, [id]: e.target.value }))
                              }
                              placeholder={DEFAULT_PERSONA_NAMES[id]}
                              className="w-full min-w-0 border-2 border-line bg-surface px-2 py-1 text-xs font-semibold text-ink focus:border-line-strong focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handleGenerateOne(id)}
                              disabled={isRolling}
                              title={`Generate a new name for ${persona.badgeCode}`}
                              aria-label={`Generate a new name for ${persona.badgeCode}`}
                              className="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center border-2 border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink disabled:opacity-45 cursor-pointer"
                            >
                              {generatingSeat === id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Dices className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Character Style Picker Menu (5 Personas) */}
                      <div className="mt-1 border-t border-dashed border-line pt-2.5 flex-1 flex flex-col">
                        <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-ink-muted">
                          <span>Character Style</span>
                          <span style={{ color: persona.accentHex }}>
                            {styleOptions.length} options
                          </span>
                        </div>
                        <div
                          role="radiogroup"
                          aria-label={`Choose character style for ${draftNames[id]}`}
                          className="space-y-1.5 flex-1"
                        >
                          {styleOptions.map((opt) => {
                            const selected = draftStyles[id] === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                onClick={() => {
                                  playButtonClick();
                                  setDraftStyles((prev) => ({ ...prev, [id]: opt.id }));
                                }}
                                className={`w-full text-left border px-2.5 py-1.5 transition-colors cursor-pointer ${
                                  selected
                                    ? "bg-surface border-line-strong pixel-shadow-sm"
                                    : "bg-surface/55 border-line hover:border-line-strong hover:bg-surface"
                                }`}
                                style={
                                  selected
                                    ? { borderLeftWidth: "4px", borderLeftColor: persona.accentHex }
                                    : undefined
                                }
                              >
                                <div className="flex items-center justify-between gap-1.5">
                                  <span className="text-[11.5px] font-semibold text-ink truncate">
                                    {opt.label}
                                  </span>
                                  {selected && (
                                    <span
                                      className="h-2 w-2 shrink-0 inline-block"
                                      style={{ backgroundColor: persona.accentHex }}
                                    />
                                  )}
                                </div>
                                <div className="font-mono text-[9px] text-ink-muted truncate">
                                  {opt.tagline}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {/* Secret Cameo Guests — hidden underneath until tapped! */}
              <div className="pt-1">
                {!cameosRevealed ? (
                  <motion.div
                    initial={false}
                    animate={{ opacity: hintReady ? 1 : 0, y: hintReady ? 0 : 6 }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className={hintReady ? "" : "pointer-events-none select-none"}
                    aria-hidden={!hintReady}
                  >
                    <button
                      type="button"
                      tabIndex={hintReady ? 0 : -1}
                      onClick={() => {
                        playIdeaPop();
                        setCameosRevealed(true);
                      }}
                      className="group w-full border-2 border-dashed border-amber-500/45 hover:border-amber-500 bg-amber-500/[0.03] hover:bg-amber-500/[0.08] px-4 py-2.5 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-amber-500 group-hover:animate-pulse" />
                      <span className="font-mono text-[11px] font-medium text-ink-secondary group-hover:text-ink">
                        Pssst… tap here for a little surprise
                      </span>
                      <span className="font-pixel text-[8px] text-amber-600 dark:text-amber-400">
                        ???
                      </span>
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28 }}
                    className="border-2 border-dashed border-amber-500/55 bg-amber-500/[0.04] dark:bg-amber-500/[0.06] p-3.5 sm:p-4"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-pixel text-[9px] sm:text-[10px] tracking-wider text-amber-600 dark:text-amber-400">
                          ★ SECRET CAMEO GUESTS
                        </span>
                        <span className="hidden sm:inline font-mono text-[10px] text-ink-muted">
                          You found the Easter egg! Drop an iconic guest into any seat
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          playButtonClick();
                          setCameosRevealed(false);
                        }}
                        className="border border-amber-500/40 bg-surface px-1.5 py-0.5 font-mono text-[9px] text-amber-700 dark:text-amber-300 hover:border-amber-500 cursor-pointer"
                      >
                        Hide
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {CAMEO_CHARACTERS.map((cameo) => {
                        const activeInSeats = PERSONA_ORDER.filter(
                          (s) => draftStyles[s] === cameo.id
                        );
                        const isJustPicked = cameoPop?.key.startsWith(`${cameo.id}-`);

                        return (
                          <div
                            key={cameo.id}
                            className={`relative flex flex-col border-2 bg-surface p-2.5 transition-all ${
                              activeInSeats.length > 0
                                ? "border-line-strong pixel-shadow-sm"
                                : "border-line hover:border-line-strong"
                            }`}
                            style={{
                              borderTopWidth: "4px",
                              borderTopColor: cameo.accentHex,
                            }}
                          >
                            {isJustPicked && (
                              <span
                                key={`${cameoPop?.key}-${cameoPop?.seq}`}
                                aria-hidden="true"
                                className="pointer-events-none absolute -top-2 right-2 font-pixel text-[7.5px] animate-sfx-pop-float whitespace-nowrap"
                                style={{ color: cameo.accentHex }}
                              >
                                SEATED!
                              </span>
                            )}

                            <div className="flex items-center gap-2.5">
                              <PixelAvatar
                                personaId="growth"
                                cameoId={cameo.id}
                                size={50}
                                className="shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1">
                                  <span className="text-xs font-bold text-ink truncate">
                                    {cameo.label}
                                  </span>
                                </div>
                                <div
                                  className="font-pixel text-[7px] tracking-wider mt-0.5"
                                  style={{ color: cameo.accentHex }}
                                >
                                  {cameo.badgeText}
                                </div>
                                <p className="mt-1 font-mono text-[9px] text-ink-muted leading-tight line-clamp-2">
                                  {cameo.tagline}
                                </p>
                              </div>
                            </div>

                            <div className="mt-2.5 pt-2 border-t border-dashed border-line flex items-center gap-1">
                              <span className="font-mono text-[8.5px] text-ink-muted mr-0.5">
                                Seat:
                              </span>
                              {PERSONA_ORDER.map((seatId) => {
                                const isHere = draftStyles[seatId] === cameo.id;
                                const seatShort = seatId === "growth" ? "1" : seatId === "cfo" ? "2" : "3";
                                return (
                                  <button
                                    key={seatId}
                                    type="button"
                                    onClick={() => handleAssignCameo(cameo.id, seatId)}
                                    title={`Put ${cameo.label} in ${PERSONAS[seatId].badgeCode} (${PERSONAS[seatId].shortRole})`}
                                    className={`flex-1 border py-0.5 font-mono text-[9.5px] font-semibold transition-colors cursor-pointer ${
                                      isHere
                                        ? "text-white border-line-strong"
                                        : "bg-surface-muted text-ink-secondary border-line hover:border-line-strong hover:text-ink"
                                    }`}
                                    style={
                                      isHere
                                        ? { backgroundColor: cameo.accentHex }
                                        : undefined
                                    }
                                  >
                                    IC-{seatShort}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Sticky Footer Actions */}
            <div className="shrink-0 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2 border-t-2 border-line bg-surface-muted/75 px-4 sm:px-5 py-3">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <button
                  type="button"
                  onClick={handleGenerateAll}
                  disabled={isGeneratingAll || Boolean(generatingSeat)}
                  className="relative pixel-btn inline-flex h-10 items-center justify-center gap-2 border-2 border-line-strong bg-surface px-4 font-pixel text-[9px] tracking-wider text-ink pixel-shadow-sm disabled:opacity-50 cursor-pointer overflow-visible"
                >
                  {rollPop > 0 && (
                    <span
                      key={`dice-pop-${rollPop}`}
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-2 left-1/2 font-pixel text-[8px] text-amber-500 animate-sfx-pop-float whitespace-nowrap"
                    >
                      RATTLE!
                    </span>
                  )}
                  {isGeneratingAll ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>GENERATING...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                      <span>GENERATE NAMES</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleRandomizeStyles}
                  className="pixel-btn inline-flex h-10 items-center justify-center gap-1.5 border-2 border-line bg-surface px-3.5 font-pixel text-[9px] tracking-wider text-ink-secondary hover:border-line-strong hover:text-ink pixel-shadow-sm cursor-pointer"
                >
                  <Shuffle className="h-3.5 w-3.5 text-indigo-500" />
                  <span>SHUFFLE STYLES</span>
                </button>
              </div>

              <button
                type="submit"
                className="pixel-btn inline-flex h-10 items-center justify-center gap-2 border-2 border-line-strong bg-ink px-5 font-pixel text-[9px] tracking-wider text-canvas pixel-shadow-sm cursor-pointer"
              >
                <span>{isLaunchMode ? "ENTER WAR ROOM" : "SAVE CAST"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  );
}
