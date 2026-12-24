"use client";

import { CameoId, PersonaId } from "@/lib/personas";

interface PixelAvatarProps {
  personaId: PersonaId;
  styleId?: string;
  cameoId?: CameoId | null;
  isSpeaking?: boolean;
  isGenerating?: boolean;
  size?: number;
  className?: string;
}

const SKIN = {
  maya: { base: "#C98C63", shade: "#A86C45", blush: "#D78A78" },
  vikram: { base: "#B87A52", shade: "#935D3B", blush: "#B87A52" },
  elena: { base: "#ECC0A2", shade: "#D4A081", blush: "#E59E93" },
};

function MayaSprite({
  styleId = "hype_vc",
  isSpeaking,
  isGenerating,
}: {
  styleId?: string;
  isSpeaking: boolean;
  isGenerating: boolean;
}) {
  const isBrand = styleId === "brand_guru";
  const isHustler = styleId === "jugaad_hustler";
  const isAI = styleId === "ai_visionary";
  const isBharat = styleId === "mass_bharat";

  const blazerOuter = isBrand
    ? "#BE185D"
    : isHustler
    ? "#3F6212"
    : isAI
    ? "#0E7490"
    : isBharat
    ? "#D97706"
    : "#059669";
  const blazerTop = isBrand
    ? "#EC4899"
    : isHustler
    ? "#4D7C0F"
    : isAI
    ? "#06B6D4"
    : isBharat
    ? "#F59E0B"
    : "#10B981";
  const blazerHi = isBrand
    ? "#F472B6"
    : isHustler
    ? "#65A30D"
    : isAI
    ? "#22D3EE"
    : isBharat
    ? "#FBBF24"
    : "#34D399";
  const lapel = isBrand
    ? "#9D174D"
    : isHustler
    ? "#1E293B"
    : isAI
    ? "#155E75"
    : isBharat
    ? "#92400E"
    : "#047857";
  const innerTop = isHustler ? "#1E293B" : isAI ? "#0F172A" : isBharat ? "#FFF7ED" : "#FAF7F0";

  return (
    <svg viewBox="0 0 24 24" className="pixelated h-full w-full block" shapeRendering="crispEdges" aria-hidden="true">
      {/* Hair Bob */}
      <rect x="6" y="4" width="12" height="10" fill={isAI ? "#0F172A" : "#18121A"} />
      <rect x="5" y="6" width="2" height="8" fill={isAI ? "#0F172A" : "#18121A"} />
      <rect x="17" y="6" width="2" height="8" fill={isAI ? "#0F172A" : "#18121A"} />
      <rect x="6" y="13" width="2" height="3" fill={isBrand ? "#4A1D3D" : "#2A1E2D"} />
      <rect x="16" y="13" width="2" height="3" fill={isBrand ? "#4A1D3D" : "#2A1E2D"} />
      <rect x="8" y="3" width="8" height="2" fill={isAI ? "#1E293B" : "#2A1E2D"} />
      <rect x="9" y="3" width="4" height="1" fill={isAI ? "#22D3EE" : isBrand ? "#F472B6" : "#46334B"} />
      <rect x="7" y="4" width="10" height="2" fill="#18121A" />

      {/* Ears & Jewelry */}
      <rect x="6" y="9" width="1" height="2" fill={SKIN.maya.shade} />
      <rect x="17" y="9" width="1" height="2" fill={SKIN.maya.shade} />
      <rect x="6" y="11" width="1" height="1" fill={isBrand ? "#F472B6" : isAI ? "#22D3EE" : "#FBBF24"} />
      <rect x="17" y="11" width="1" height="1" fill={isBrand ? "#F472B6" : isAI ? "#22D3EE" : "#FBBF24"} />

      {/* Face */}
      <rect x="7" y="6" width="10" height="8" fill={SKIN.maya.base} />
      <rect x="8" y="14" width="8" height="1" fill={SKIN.maya.base} />
      <rect x="7" y="12" width="1" height="2" fill={SKIN.maya.shade} />
      <rect x="16" y="12" width="1" height="2" fill={SKIN.maya.shade} />
      <rect x="8" y="14" width="8" height="1" fill={SKIN.maya.shade} />

      {/* Bangs */}
      <rect x="7" y="5" width="5" height="2" fill="#18121A" />
      <rect x="12" y="5" width="3" height="1" fill="#18121A" />
      <rect x="15" y="6" width="2" height="2" fill="#18121A" />
      <rect x="7" y="6" width="1" height="2" fill="#18121A" />

      {/* Street-Smart Hustler Cap */}
      {isHustler && (
        <>
          <rect x="6" y="2" width="12" height="3" fill="#0F172A" />
          <rect x="7" y="3" width="10" height="1" fill="#1E293B" />
          <rect x="5" y="5" width="14" height="1" fill="#334155" />
          <rect x="11" y="3" width="2" height="1" fill="#84CC16" />
        </>
      )}

      {/* Bindi for Bharat Hawk */}
      {isBharat && <rect x="11" y="7" width="1" height="1" fill="#B91C1C" />}

      {/* Eyebrows */}
      <rect x="8" y="8" width="2" height="1" fill="#2A1E2D" />
      <rect x="14" y="8" width="2" height="1" fill="#2A1E2D" />
      <rect x="15" y="7" width="1" height="1" fill="#2A1E2D" />

      {/* Eyes */}
      <g className="animate-pixel-blink" style={{ animationDelay: "0.4s" }}>
        <rect x="9" y="9" width="2" height="2" fill="#0F172A" />
        <rect x="13" y="9" width="2" height="2" fill="#0F172A" />
        <rect x="9" y="9" width="1" height="1" fill="#FFFFFF" />
        <rect x="13" y="9" width="1" height="1" fill="#FFFFFF" />
      </g>

      {/* Brand Guru Chic Tinted Sunglasses */}
      {isBrand && (
        <>
          <rect x="7" y="8" width="4" height="1" fill="#18181B" />
          <rect x="13" y="8" width="4" height="1" fill="#18181B" />
          <rect x="11" y="9" width="2" height="1" fill="#F472B6" />
          <rect x="8" y="9" width="3" height="2" fill="#831843" opacity="0.82" />
          <rect x="13" y="9" width="3" height="2" fill="#831843" opacity="0.82" />
          <rect x="8" y="9" width="1" height="1" fill="#FBCFE8" />
          <rect x="13" y="9" width="1" height="1" fill="#FBCFE8" />
        </>
      )}

      {/* AI Visionary Glowing AR Visor */}
      {isAI && (
        <>
          <rect x="7" y="9" width="10" height="2" fill="#083344" opacity="0.72" />
          <rect x="7" y="9" width="10" height="1" fill="#22D3EE" opacity="0.8" />
          <rect x="8" y="10" width="2" height="1" fill="#67E8F9" />
          <rect x="14" y="10" width="2" height="1" fill="#67E8F9" />
        </>
      )}

      {/* Hustler Wireless Earbud */}
      {isHustler && <rect x="17" y="10" width="1" height="2" fill="#F8FAFC" />}

      <rect x="11" y="10" width="1" height="2" fill={SKIN.maya.shade} />
      <rect x="8" y="11" width="1" height="1" fill={SKIN.maya.blush} />
      <rect x="15" y="11" width="1" height="1" fill={SKIN.maya.blush} />

      {/* Mouth */}
      {isSpeaking ? (
        <>
          <g className="animate-mouth-open">
            <rect x="10" y="12" width="4" height="2" fill="#5B1F22" />
            <rect x="11" y="12" width="2" height="1" fill="#FFFFFF" />
          </g>
          <g className="animate-mouth-mid">
            <rect x="10" y="12" width="4" height="1" fill="#5B1F22" />
            <rect x="11" y="13" width="2" height="1" fill="#8C333A" />
          </g>
          <g className="animate-mouth-closed">
            <rect x="10" y="12" width="4" height="1" fill="#7C2D36" />
          </g>
        </>
      ) : isGenerating ? (
        <rect x="11" y="12" width="2" height="1" fill="#7C2D36" />
      ) : (
        <>
          <rect x="10" y="12" width="4" height="1" fill="#7C2D36" />
          <rect x="13" y="12" width="1" height="1" fill="#9D4047" />
        </>
      )}

      <rect x="10" y="15" width="4" height="2" fill={SKIN.maya.shade} />

      {/* Dynamic Outfit */}
      <rect x="4" y="17" width="16" height="7" fill={blazerOuter} />
      <rect x="5" y="16" width="14" height="1" fill={blazerTop} />
      <rect x="4" y="17" width="3" height="1" fill={blazerHi} />
      <rect x="17" y="17" width="3" height="1" fill={blazerHi} />
      <rect x="9" y="17" width="6" height="7" fill={innerTop} />
      <rect x="10" y="16" width="4" height="1" fill={isAI ? "#0E7490" : isHustler ? "#334155" : "#E7E0D0"} />

      {/* Brand Guru Scarf Accent */}
      {isBrand ? (
        <>
          <rect x="8" y="16" width="8" height="2" fill="#0D9488" />
          <rect x="10" y="18" width="2" height="5" fill="#14B8A6" />
        </>
      ) : isHustler ? (
        /* Hoodie drawstrings */
        <>
          <rect x="10" y="18" width="1" height="3" fill="#CBD5E1" />
          <rect x="13" y="18" width="1" height="3" fill="#CBD5E1" />
        </>
      ) : isBharat ? (
        /* Dupatta / Ethnic stole trim */
        <>
          <rect x="8" y="17" width="1" height="7" fill="#B45309" />
          <rect x="15" y="17" width="1" height="7" fill="#B45309" />
          <rect x="11" y="18" width="2" height="1" fill="#92400E" />
        </>
      ) : isAI ? (
        /* Glowing chest AI core strip */
        <>
          <rect x="11" y="19" width="2" height="1" fill="#22D3EE" />
          <rect x="10" y="21" width="4" height="1" fill="#0891B2" />
        </>
      ) : (
        <rect x="11" y="18" width="2" height="1" fill="#F59E0B" />
      )}

      {/* Lapels */}
      <rect x="8" y="17" width="2" height="4" fill={lapel} />
      <rect x="14" y="17" width="2" height="4" fill={lapel} />
      <rect x="9" y="21" width="1" height="3" fill={lapel} />
      <rect x="14" y="21" width="1" height="3" fill={lapel} />
      <rect x="4" y="18" width="1" height="6" fill="#0F172A" opacity="0.28" />
      <rect x="19" y="18" width="1" height="6" fill="#0F172A" opacity="0.28" />
    </svg>
  );
}

function VikramSprite({
  styleId = "skeptical_cfo",
  isSpeaking,
  isGenerating,
}: {
  styleId?: string;
  isSpeaking: boolean;
  isGenerating: boolean;
}) {
  const isPE = styleId === "pe_shark";
  const isLala = styleId === "lala_merchant";
  const isAuditor = styleId === "forensic_auditor";
  const isBarbell = styleId === "barbell_allocator";

  const suitOuter = isPE
    ? "#0B192C"
    : isLala
    ? "#7F1D1D"
    : isAuditor
    ? "#3F3A36"
    : isBarbell
    ? "#334155"
    : "#1E293B";
  const suitTop = isPE
    ? "#1E3A5F"
    : isLala
    ? "#991B1B"
    : isAuditor
    ? "#57534E"
    : isBarbell
    ? "#475569"
    : "#334155";
  const shirt = isLala ? "#FEF3C7" : isBarbell ? "#0F172A" : "#F8FAFC";
  const tie = isPE ? "#DC2626" : isAuditor ? "#15803D" : "#F59E0B";

  return (
    <svg viewBox="0 0 24 24" className="pixelated h-full w-full block" shapeRendering="crispEdges" aria-hidden="true">
      {/* Hair */}
      <rect x="7" y="3" width="10" height="2" fill={isPE ? "#0F172A" : "#1E293B"} />
      <rect x="6" y="4" width="12" height="3" fill={isPE ? "#020617" : "#111827"} />
      <rect x="8" y="3" width="4" height="1" fill={isPE ? "#475569" : "#334155"} />
      <rect x="6" y="6" width="1" height="3" fill={isLala || isAuditor ? "#CBD5E1" : "#64748B"} />
      <rect x="17" y="6" width="1" height="3" fill={isLala || isAuditor ? "#CBD5E1" : "#64748B"} />

      {/* Ears */}
      <rect x="6" y="9" width="1" height="2" fill={SKIN.vikram.shade} />
      <rect x="17" y="9" width="1" height="2" fill={SKIN.vikram.shade} />

      {/* Face */}
      <rect x="7" y="6" width="10" height="8" fill={SKIN.vikram.base} />
      <rect x="8" y="14" width="8" height="1" fill={SKIN.vikram.base} />
      <rect x="7" y="12" width="1" height="2" fill={SKIN.vikram.shade} />
      <rect x="16" y="12" width="1" height="2" fill={SKIN.vikram.shade} />
      <rect x="8" y="13" width="8" height="2" fill="#8C5939" opacity="0.35" />

      {/* Classic Lala Tilak + Mustache */}
      {isLala && (
        <>
          <rect x="11" y="6" width="1" height="1" fill="#DC2626" />
          <rect x="9" y="12" width="6" height="1" fill="#1C1917" />
          <rect x="8" y="13" width="1" height="1" fill="#1C1917" />
          <rect x="15" y="13" width="1" height="1" fill="#1C1917" />
        </>
      )}

      {/* Eyebrows */}
      <rect x="8" y="8" width="3" height="1" fill="#0F172A" />
      <rect x="13" y="7" width="2" height="1" fill="#0F172A" />
      <rect x="15" y="8" width="1" height="1" fill="#0F172A" />

      {/* Eyes */}
      <g className="animate-pixel-blink" style={{ animationDelay: "1.9s" }}>
        <rect x="9" y="9" width="2" height="2" fill="#0F172A" />
        <rect x="13" y="9" width="2" height="2" fill="#0F172A" />
        <rect x="9" y="9" width="1" height="1" fill="#E2E8F0" />
        <rect x="13" y="9" width="1" height="1" fill="#E2E8F0" />
      </g>

      {/* Spectacles per style */}
      {isLala ? (
        /* Round Gold Spectacles */
        <>
          <rect x="8" y="8" width="3" height="1" fill="#FBBF24" />
          <rect x="13" y="8" width="3" height="1" fill="#FBBF24" />
          <rect x="11" y="9" width="2" height="1" fill="#F59E0B" />
          <rect x="8" y="11" width="3" height="1" fill="#FBBF24" />
          <rect x="13" y="11" width="3" height="1" fill="#FBBF24" />
        </>
      ) : isAuditor ? (
        /* Oversized Green-Tinted Banker Lens */
        <>
          <rect x="7" y="9" width="4" height="2" fill="#10B981" opacity="0.35" />
          <rect x="13" y="9" width="4" height="2" fill="#10B981" opacity="0.35" />
          <rect x="7" y="8" width="4" height="1" fill="#1C1917" />
          <rect x="13" y="8" width="4" height="1" fill="#1C1917" />
          <rect x="11" y="9" width="2" height="1" fill="#1C1917" />
          <rect x="7" y="11" width="4" height="1" fill="#1C1917" />
          <rect x="13" y="11" width="4" height="1" fill="#1C1917" />
        </>
      ) : isBarbell ? (
        /* Minimalist Rimless Wireframes */
        <>
          <rect x="8" y="9" width="3" height="1" fill="#94A3B8" opacity="0.65" />
          <rect x="13" y="9" width="3" height="1" fill="#94A3B8" opacity="0.65" />
          <rect x="11" y="9" width="2" height="1" fill="#CBD5E1" />
        </>
      ) : (
        /* Default Dark Executive Frames */
        <>
          <rect x="7" y="9" width="4" height="1" fill="#0F172A" opacity="0.95" />
          <rect x="13" y="9" width="4" height="1" fill="#0F172A" opacity="0.95" />
          <rect x="11" y="9" width="2" height="1" fill={isPE ? "#EF4444" : "#F59E0B"} />
          <rect x="7" y="10" width="1" height="1" fill="#0F172A" />
          <rect x="11" y="10" width="1" height="1" fill="#0F172A" />
          <rect x="12" y="10" width="1" height="1" fill="#0F172A" />
          <rect x="16" y="10" width="1" height="1" fill="#0F172A" />
          <rect x="8" y="11" width="3" height="1" fill="#334155" />
          <rect x="13" y="11" width="3" height="1" fill="#334155" />
        </>
      )}

      <rect x="11" y="11" width="2" height="1" fill={SKIN.vikram.shade} />

      {/* Mouth */}
      {isSpeaking ? (
        <>
          <g className="animate-mouth-open">
            <rect x="10" y="13" width="4" height="2" fill="#3D1A18" />
            <rect x="11" y="13" width="2" height="1" fill="#F8FAFC" />
          </g>
          <g className="animate-mouth-mid">
            <rect x="10" y="13" width="4" height="1" fill="#3D1A18" />
          </g>
          <g className="animate-mouth-closed">
            <rect x="10" y="13" width="4" height="1" fill="#5F3227" />
          </g>
        </>
      ) : isGenerating ? (
        <rect x="10" y="13" width="3" height="1" fill="#5F3227" />
      ) : (
        <rect x="10" y="13" width="4" height="1" fill="#5F3227" />
      )}

      <rect x="10" y="15" width="4" height="2" fill={SKIN.vikram.shade} />

      {/* Suit / Kurta / Turtleneck */}
      <rect x="3" y="17" width="18" height="7" fill={suitOuter} />
      <rect x="5" y="16" width="14" height="1" fill={suitTop} />
      <rect x="3" y="17" width="2" height="7" fill="#020617" opacity="0.35" />
      <rect x="19" y="17" width="2" height="7" fill="#020617" opacity="0.35" />

      {/* Pinstripes for PE Shark */}
      {isPE && (
        <>
          <rect x="6" y="18" width="1" height="6" fill="#334155" opacity="0.6" />
          <rect x="17" y="18" width="1" height="6" fill="#334155" opacity="0.6" />
        </>
      )}

      <rect x="9" y="17" width="6" height="7" fill={shirt} />
      {!isBarbell && (
        <>
          <rect x="9" y="16" width="2" height="2" fill={isLala ? "#FDE68A" : "#E2E8F0"} />
          <rect x="13" y="16" width="2" height="2" fill={isLala ? "#FDE68A" : "#E2E8F0"} />
        </>
      )}

      {isLala ? (
        /* Kurta gold buttons */
        <>
          <rect x="11" y="18" width="1" height="1" fill="#F59E0B" />
          <rect x="11" y="20" width="1" height="1" fill="#F59E0B" />
          <rect x="11" y="22" width="1" height="1" fill="#F59E0B" />
        </>
      ) : isAuditor ? (
        /* Forensic Bow Tie */
        <>
          <rect x="10" y="17" width="4" height="1" fill={tie} />
          <rect x="11" y="17" width="2" height="1" fill="#064E3B" />
        </>
      ) : isBarbell ? (
        /* Cashmere Turtleneck Neck */
        <rect x="9" y="15" width="6" height="2" fill="#1E293B" />
      ) : (
        /* Power Tie + Tie Bar */
        <>
          <rect x="11" y="17" width="2" height="2" fill={tie} opacity="0.85" />
          <rect x="11" y="19" width="2" height="4" fill={tie} />
          <rect x="11" y="23" width="2" height="1" fill="#0F172A" opacity="0.4" />
          {isPE && <rect x="11" y="20" width="2" height="1" fill="#FBBF24" />}
        </>
      )}

      {/* Lapels */}
      <rect x="8" y="17" width="2" height="4" fill="#0F172A" opacity="0.55" />
      <rect x="14" y="17" width="2" height="4" fill="#0F172A" opacity="0.55" />
      <rect x="9" y="21" width="1" height="3" fill="#0F172A" opacity="0.55" />
      <rect x="14" y="21" width="1" height="3" fill="#0F172A" opacity="0.55" />
      <rect x="16" y="20" width="2" height="1" fill={isPE ? "#EF4444" : "#FBBF24"} />
    </svg>
  );
}

function ElenaSprite({
  styleId = "ops_coo",
  isSpeaking,
  isGenerating,
}: {
  styleId?: string;
  isSpeaking: boolean;
  isGenerating: boolean;
}) {
  const isSupply = styleId === "supply_chain";
  const isLegal = styleId === "regulatory_hawk";
  const isTalent = styleId === "talent_builder";
  const isCX = styleId === "cx_mechanic";

  const blazerOuter = isSupply
    ? "#1E3A5F"
    : isLegal
    ? "#1F1D2B"
    : isTalent
    ? "#0F766E"
    : isCX
    ? "#312E81"
    : "#4F46E5";
  const blazerTop = isSupply
    ? "#2563EB"
    : isLegal
    ? "#312C45"
    : isTalent
    ? "#14B8A6"
    : isCX
    ? "#4338CA"
    : "#6366F1";

  return (
    <svg viewBox="0 0 24 24" className="pixelated h-full w-full block" shapeRendering="crispEdges" aria-hidden="true">
      {/* Hair */}
      <rect x="16" y="7" width="3" height="4" fill="#4A2E20" />
      <rect x="6" y="4" width="12" height="8" fill="#5A3825" />
      <rect x="8" y="3" width="8" height="2" fill="#704731" />
      <rect x="9" y="3" width="3" height="1" fill="#8E5D43" />

      {/* Supply Chain Yellow Hard-Hat */}
      {isSupply && (
        <>
          <rect x="6" y="2" width="12" height="3" fill="#F59E0B" />
          <rect x="8" y="1" width="8" height="1" fill="#FBBF24" />
          <rect x="5" y="4" width="14" height="2" fill="#D97706" />
          <rect x="10" y="2" width="4" height="2" fill="#FEF3C7" />
        </>
      )}

      {/* Ears */}
      <rect x="6" y="9" width="1" height="2" fill={SKIN.elena.shade} />
      <rect x="17" y="9" width="1" height="2" fill={SKIN.elena.shade} />

      {/* Headsets per style */}
      {isCX ? (
        /* Pro Dual-Ear Customer Support Headset */
        <>
          <rect x="6" y="3" width="12" height="1" fill="#0F172A" />
          <rect x="5" y="5" width="1" height="6" fill="#0F172A" />
          <rect x="18" y="5" width="1" height="6" fill="#0F172A" />
          <rect x="4" y="8" width="2" height="3" fill="#6366F1" />
          <rect x="18" y="8" width="2" height="3" fill="#6366F1" />
          <rect x="5" y="11" width="5" height="1" fill="#0F172A" />
          <rect x="9" y="12" width="2" height="1" fill="#38BDF8" />
        </>
      ) : !isLegal && !isTalent ? (
        /* Ops Command Earpiece */
        <>
          <rect x="5" y="8" width="2" height="3" fill="#312E81" />
          <rect x="5" y="9" width="1" height="1" fill={isSupply ? "#FBBF24" : "#818CF8"} />
          <rect x="6" y="11" width="3" height="1" fill="#1E1B4B" />
          <rect x="8" y="12" width="1" height="1" fill={isSupply ? "#F59E0B" : "#6366F1"} />
        </>
      ) : null}

      {/* Face */}
      <rect x="7" y="6" width="10" height="8" fill={SKIN.elena.base} />
      <rect x="8" y="14" width="8" height="1" fill={SKIN.elena.base} />
      <rect x="7" y="12" width="1" height="2" fill={SKIN.elena.shade} />
      <rect x="16" y="12" width="1" height="2" fill={SKIN.elena.shade} />
      <rect x="8" y="14" width="8" height="1" fill={SKIN.elena.shade} />

      {!isSupply && (
        <>
          <rect x="7" y="5" width="7" height="2" fill="#5A3825" />
          <rect x="14" y="5" width="3" height="2" fill="#4A2E20" />
          <rect x="7" y="6" width="1" height="2" fill="#5A3825" />
          <rect x="16" y="6" width="1" height="2" fill="#4A2E20" />
        </>
      )}

      {/* Eyebrows */}
      <rect x="8" y="8" width="3" height="1" fill="#3D2418" />
      <rect x="13" y="8" width="3" height="1" fill="#3D2418" />

      {/* Eyes */}
      <g className="animate-pixel-blink" style={{ animationDelay: "3.1s" }}>
        <rect x="9" y="9" width="2" height="2" fill="#1E293B" />
        <rect x="13" y="9" width="2" height="2" fill="#1E293B" />
        <rect x="9" y="9" width="1" height="1" fill="#FFFFFF" />
        <rect x="13" y="9" width="1" height="1" fill="#FFFFFF" />
      </g>

      {/* Compliance Legal Strict Rectangular Glasses */}
      {isLegal && (
        <>
          <rect x="7" y="8" width="4" height="1" fill="#0F172A" />
          <rect x="13" y="8" width="4" height="1" fill="#0F172A" />
          <rect x="11" y="9" width="2" height="1" fill="#7C3AED" />
          <rect x="7" y="11" width="4" height="1" fill="#334155" />
          <rect x="13" y="11" width="4" height="1" fill="#334155" />
        </>
      )}

      {/* Talent Builder Friendly Round Glasses */}
      {isTalent && (
        <>
          <rect x="8" y="8" width="3" height="1" fill="#B45309" />
          <rect x="13" y="8" width="3" height="1" fill="#B45309" />
          <rect x="11" y="9" width="2" height="1" fill="#D97706" />
          <rect x="8" y="11" width="3" height="1" fill="#B45309" />
          <rect x="13" y="11" width="3" height="1" fill="#B45309" />
        </>
      )}

      <rect x="11" y="10" width="1" height="2" fill={SKIN.elena.shade} />
      <rect x="8" y="11" width="1" height="1" fill={SKIN.elena.blush} />
      <rect x="15" y="11" width="1" height="1" fill={SKIN.elena.blush} />

      {/* Mouth */}
      {isSpeaking ? (
        <>
          <g className="animate-mouth-open">
            <rect x="10" y="12" width="4" height="2" fill="#5E2326" />
            <rect x="11" y="12" width="2" height="1" fill="#FFFFFF" />
          </g>
          <g className="animate-mouth-mid">
            <rect x="10" y="12" width="4" height="1" fill="#5E2326" />
            <rect x="11" y="13" width="2" height="1" fill="#9E3F44" />
          </g>
          <g className="animate-mouth-closed">
            <rect x="10" y="12" width="4" height="1" fill="#8C3B40" />
          </g>
        </>
      ) : isGenerating ? (
        <rect x="10" y="12" width="3" height="1" fill="#8C3B40" />
      ) : (
        <rect x="10" y="12" width="4" height="1" fill="#8C3B40" />
      )}

      <rect x="10" y="15" width="4" height="2" fill={SKIN.elena.shade} />

      {/* Dynamic Outfit */}
      <rect x="4" y="17" width="16" height="7" fill={blazerOuter} />
      <rect x="5" y="16" width="14" height="1" fill={blazerTop} />

      {isSupply ? (
        /* High-Vis Safety Vest Stripes */
        <>
          <rect x="6" y="17" width="3" height="7" fill="#F59E0B" />
          <rect x="15" y="17" width="3" height="7" fill="#F59E0B" />
          <rect x="6" y="21" width="12" height="1" fill="#E2E8F0" />
          <rect x="9" y="17" width="6" height="7" fill="#0F172A" />
        </>
      ) : isLegal ? (
        /* White Legal Collar / Jabot + Gold Pin */
        <>
          <rect x="9" y="16" width="6" height="7" fill="#FAF7F0" />
          <rect x="10" y="17" width="4" height="2" fill="#E2E8F0" />
          <rect x="11" y="19" width="2" height="3" fill="#FFFFFF" />
          <rect x="16" y="19" width="1" height="1" fill="#FBBF24" />
        </>
      ) : isTalent ? (
        /* Friendly Cardigan + ID Badge Lanyard */
        <>
          <rect x="9" y="17" width="6" height="7" fill="#FFF7ED" />
          <rect x="11" y="16" width="1" height="5" fill="#F59E0B" />
          <rect x="10" y="21" width="3" height="2" fill="#F8FAFC" />
          <rect x="11" y="21" width="1" height="1" fill="#0F766E" />
        </>
      ) : isCX ? (
        /* Crisp Support Polo */
        <>
          <rect x="9" y="16" width="6" height="2" fill="#4338CA" />
          <rect x="11" y="18" width="2" height="3" fill="#1E1B4B" />
          <rect x="15" y="19" width="2" height="1" fill="#38BDF8" />
        </>
      ) : (
        /* Default Ops Turtleneck */
        <>
          <rect x="9" y="15" width="6" height="2" fill="#1E1B4B" />
          <rect x="9" y="17" width="6" height="7" fill="#0F172A" />
          <rect x="15" y="19" width="1" height="1" fill="#C7D2FE" />
        </>
      )}

      <rect x="4" y="18" width="1" height="6" fill="#0F172A" opacity="0.28" />
      <rect x="19" y="18" width="1" height="6" fill="#0F172A" opacity="0.28" />
    </svg>
  );
}

/* ==================== CAMEO SPRITES ==================== */

function IronManSprite({ isSpeaking }: { isSpeaking: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="pixelated h-full w-full block" shapeRendering="crispEdges" aria-hidden="true">
      {/* Crimson Helmet */}
      <rect x="7" y="2" width="10" height="2" fill="#B91C1C" />
      <rect x="6" y="4" width="12" height="10" fill="#DC2626" />
      <rect x="7" y="14" width="10" height="1" fill="#991B1B" />
      {/* Helmet highlight */}
      <rect x="7" y="3" width="3" height="1" fill="#EF4444" />
      <rect x="10" y="3" width="4" height="2" fill="#FBBF24" />
      {/* Ears / Bolts */}
      <rect x="5" y="8" width="1" height="4" fill="#991B1B" />
      <rect x="18" y="8" width="1" height="4" fill="#991B1B" />
      <rect x="5" y="9" width="1" height="2" fill="#F59E0B" />
      <rect x="18" y="9" width="1" height="2" fill="#F59E0B" />
      {/* Iconic Gold Faceplate */}
      <rect x="8" y="5" width="8" height="8" fill="#F59E0B" />
      <rect x="9" y="5" width="6" height="1" fill="#FBBF24" />
      <rect x="8" y="7" width="1" height="4" fill="#D97706" />
      <rect x="15" y="7" width="1" height="4" fill="#D97706" />
      <rect x="9" y="13" width="6" height="1" fill="#D97706" />
      {/* Forehead crimson notch */}
      <rect x="11" y="5" width="2" height="2" fill="#B91C1C" />
      {/* Cheek plates */}
      <rect x="8" y="10" width="2" height="2" fill="#D97706" />
      <rect x="14" y="10" width="2" height="2" fill="#D97706" />
      {/* Glowing Cyan Eyes */}
      <rect x="8" y="8" width="3" height="2" fill="#0F172A" />
      <rect x="13" y="8" width="3" height="2" fill="#0F172A" />
      <rect x="9" y="8" width="2" height="1" fill={isSpeaking ? "#E0F2FE" : "#38BDF8"} />
      <rect x="13" y="8" width="2" height="1" fill={isSpeaking ? "#E0F2FE" : "#38BDF8"} />
      {/* Mouth slit (pulses subtly while speaking) */}
      {isSpeaking ? (
        <>
          <g className="animate-mouth-open">
            <rect x="10" y="12" width="4" height="1" fill="#38BDF8" />
          </g>
          <g className="animate-mouth-mid">
            <rect x="10" y="12" width="4" height="1" fill="#0F172A" />
          </g>
          <g className="animate-mouth-closed">
            <rect x="10" y="12" width="4" height="1" fill="#7F1D1D" />
          </g>
        </>
      ) : (
        <rect x="10" y="12" width="4" height="1" fill="#7F1D1D" />
      )}
      {/* Neck Armor */}
      <rect x="9" y="15" width="6" height="1" fill="#7F1D1D" />
      {/* Crimson & Gold Chest Armor */}
      <rect x="3" y="17" width="18" height="7" fill="#B91C1C" />
      <rect x="4" y="16" width="16" height="2" fill="#DC2626" />
      {/* Gold shoulder pauldrons */}
      <rect x="3" y="17" width="3" height="3" fill="#F59E0B" />
      <rect x="18" y="17" width="3" height="3" fill="#F59E0B" />
      <rect x="4" y="17" width="2" height="1" fill="#FBBF24" />
      <rect x="18" y="17" width="2" height="1" fill="#FBBF24" />
      {/* Gold Collar Trim */}
      <rect x="8" y="16" width="8" height="1" fill="#FBBF24" />
      {/* Armor Panel Lines */}
      <rect x="7" y="18" width="10" height="4" fill="#991B1B" />
      <rect x="8" y="18" width="8" height="3" fill="#DC2626" />
      {/* Glowing Arc Reactor */}
      <rect x="10" y="19" width="4" height="3" fill="#0F172A" />
      <rect x="11" y="19" width="2" height="2" fill={isSpeaking ? "#FFFFFF" : "#38BDF8"} />
      <rect x="11" y="20" width="2" height="1" fill="#7DD3FC" />
    </svg>
  );
}

function ModijiSprite({ isSpeaking }: { isSpeaking: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="pixelated h-full w-full block" shapeRendering="crispEdges" aria-hidden="true">
      {/* Neat White Hair */}
      <rect x="7" y="3" width="10" height="2" fill="#F1F5F9" />
      <rect x="6" y="4" width="12" height="3" fill="#E2E8F0" />
      <rect x="8" y="3" width="5" height="1" fill="#FFFFFF" />
      {/* Sides */}
      <rect x="6" y="6" width="1" height="4" fill="#CBD5E1" />
      <rect x="17" y="6" width="1" height="4" fill="#CBD5E1" />
      {/* Ears */}
      <rect x="6" y="9" width="1" height="2" fill="#B57B54" />
      <rect x="17" y="9" width="1" height="2" fill="#B57B54" />
      {/* Face */}
      <rect x="7" y="6" width="10" height="7" fill="#C98F65" />
      {/* Forehead highlight */}
      <rect x="9" y="6" width="6" height="1" fill="#D49E75" />
      {/* White Eyebrows */}
      <rect x="8" y="7" width="3" height="1" fill="#E2E8F0" />
      <rect x="13" y="7" width="3" height="1" fill="#E2E8F0" />
      {/* Eyes + Blink */}
      <g className="animate-pixel-blink" style={{ animationDelay: "1.4s" }}>
        <rect x="9" y="9" width="2" height="1" fill="#0F172A" />
        <rect x="13" y="9" width="2" height="1" fill="#0F172A" />
      </g>
      {/* Thin Rimless Glasses */}
      <rect x="8" y="8" width="3" height="1" fill="#94A3B8" opacity="0.65" />
      <rect x="13" y="8" width="3" height="1" fill="#94A3B8" opacity="0.65" />
      <rect x="11" y="9" width="2" height="1" fill="#CBD5E1" />
      <rect x="8" y="10" width="3" height="1" fill="#CBD5E1" opacity="0.55" />
      <rect x="13" y="10" width="3" height="1" fill="#CBD5E1" opacity="0.55" />
      {/* Nose */}
      <rect x="11" y="9" width="2" height="2" fill="#B57B54" />
      {/* Iconic Full White Beard & Mustache */}
      <rect x="7" y="11" width="10" height="4" fill="#F1F5F9" />
      <rect x="8" y="15" width="8" height="2" fill="#E2E8F0" />
      <rect x="9" y="16" width="6" height="1" fill="#CBD5E1" />
      <rect x="9" y="11" width="6" height="1" fill="#FFFFFF" />
      {/* Mouth inside beard */}
      {isSpeaking ? (
        <>
          <g className="animate-mouth-open">
            <rect x="10" y="12" width="4" height="2" fill="#6B2123" />
            <rect x="11" y="12" width="2" height="1" fill="#FFFFFF" />
          </g>
          <g className="animate-mouth-mid">
            <rect x="10" y="12" width="4" height="1" fill="#6B2123" />
          </g>
          <g className="animate-mouth-closed">
            <rect x="10" y="12" width="4" height="1" fill="#8C3B3E" />
          </g>
        </>
      ) : (
        <rect x="10" y="12" width="4" height="1" fill="#8C3B3E" />
      )}
      {/* White Kurta Base + Saffron Nehru Jacket */}
      <rect x="4" y="17" width="16" height="7" fill="#F97316" />
      <rect x="5" y="16" width="14" height="1" fill="#FB923C" />
      {/* Kurta Collar / Center Strip */}
      <rect x="10" y="17" width="4" height="7" fill="#FAF7F0" />
      <rect x="11" y="17" width="2" height="7" fill="#FFFFFF" />
      {/* Saffron Jacket Edges & Buttons */}
      <rect x="9" y="17" width="1" height="7" fill="#EA580C" />
      <rect x="14" y="17" width="1" height="7" fill="#EA580C" />
      <rect x="4" y="18" width="1" height="6" fill="#C2410C" />
      <rect x="19" y="18" width="1" height="6" fill="#C2410C" />
      {/* Neat Cream Pocket Square */}
      <rect x="16" y="20" width="2" height="1" fill="#FEF3C7" />
    </svg>
  );
}

function BatmanSprite({ isSpeaking }: { isSpeaking: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="pixelated h-full w-full block" shapeRendering="crispEdges" aria-hidden="true">
      {/* Pointed Bat Ears */}
      <rect x="6" y="1" width="2" height="4" fill="#0F172A" />
      <rect x="6" y="2" width="1" height="2" fill="#334155" />
      <rect x="16" y="1" width="2" height="4" fill="#0F172A" />
      <rect x="17" y="2" width="1" height="2" fill="#334155" />
      {/* Matte Black Cowl */}
      <rect x="6" y="4" width="12" height="8" fill="#0F172A" />
      <rect x="7" y="3" width="10" height="2" fill="#1E293B" />
      <rect x="6" y="4" width="1" height="8" fill="#020617" />
      <rect x="17" y="4" width="1" height="8" fill="#020617" />
      {/* Brow shadow */}
      <rect x="7" y="7" width="10" height="1" fill="#020617" />
      {/* Intense White Slit Eyes */}
      <g className="animate-pixel-blink" style={{ animationDelay: "2.4s" }}>
        <rect x="8" y="8" width="3" height="1" fill="#F8FAFC" />
        <rect x="13" y="8" width="3" height="1" fill="#F8FAFC" />
      </g>
      {/* Exposed Square Jaw */}
      <rect x="8" y="11" width="8" height="4" fill="#E3B79A" />
      <rect x="7" y="11" width="1" height="3" fill="#0F172A" />
      <rect x="16" y="11" width="1" height="3" fill="#0F172A" />
      <rect x="8" y="14" width="8" height="1" fill="#C9997C" />
      {/* Chin shadow */}
      <rect x="10" y="14" width="4" height="1" fill="#B08164" />
      {/* Brooding Mouth */}
      {isSpeaking ? (
        <>
          <g className="animate-mouth-open">
            <rect x="10" y="12" width="4" height="2" fill="#3B1D1B" />
            <rect x="11" y="12" width="2" height="1" fill="#E2E8F0" />
          </g>
          <g className="animate-mouth-mid">
            <rect x="10" y="12" width="4" height="1" fill="#3B1D1B" />
          </g>
          <g className="animate-mouth-closed">
            <rect x="10" y="13" width="4" height="1" fill="#6E4638" />
          </g>
        </>
      ) : (
        <rect x="10" y="13" width="4" height="1" fill="#6E4638" />
      )}
      {/* Cape & Shoulders */}
      <rect x="2" y="17" width="20" height="7" fill="#0F172A" />
      <rect x="4" y="15" width="16" height="2" fill="#1E293B" />
      {/* Dark Charcoal Armor Chest */}
      <rect x="6" y="17" width="12" height="7" fill="#334155" />
      <rect x="7" y="17" width="10" height="6" fill="#475569" />
      {/* Classic Gold Bat-Emblem Oval */}
      <rect x="9" y="19" width="6" height="3" fill="#FACC15" />
      <rect x="10" y="20" width="4" height="1" fill="#0F172A" />
      <rect x="11" y="19" width="2" height="2" fill="#0F172A" />
      {/* Cape Collar */}
      <rect x="6" y="16" width="2" height="8" fill="#020617" />
      <rect x="16" y="16" width="2" height="8" fill="#020617" />
    </svg>
  );
}

function GabbarSprite({ isSpeaking }: { isSpeaking: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="pixelated h-full w-full block" shapeRendering="crispEdges" aria-hidden="true">
      {/* Rugged Dark Windswept Hair */}
      <rect x="6" y="3" width="12" height="3" fill="#1C1917" />
      <rect x="5" y="5" width="2" height="5" fill="#1C1917" />
      <rect x="17" y="5" width="2" height="5" fill="#1C1917" />
      <rect x="8" y="2" width="3" height="2" fill="#292524" />
      <rect x="13" y="2" width="3" height="2" fill="#292524" />
      {/* Ears */}
      <rect x="6" y="9" width="1" height="2" fill="#9A643F" />
      <rect x="17" y="9" width="1" height="2" fill="#9A643F" />
      {/* Face */}
      <rect x="7" y="6" width="10" height="8" fill="#B57B52" />
      <rect x="8" y="14" width="8" height="1" fill="#B57B52" />
      {/* Rugged Stubble & Full Dark Beard */}
      <rect x="7" y="11" width="10" height="4" fill="#292524" opacity="0.88" />
      <rect x="8" y="14" width="8" height="2" fill="#1C1917" />
      {/* Thick Stern Eyebrows */}
      <rect x="8" y="7" width="3" height="2" fill="#1C1917" />
      <rect x="13" y="7" width="3" height="2" fill="#1C1917" />
      {/* Intense Eyes */}
      <g className="animate-pixel-blink" style={{ animationDelay: "0.9s" }}>
        <rect x="9" y="9" width="2" height="2" fill="#0F172A" />
        <rect x="13" y="9" width="2" height="2" fill="#0F172A" />
        <rect x="9" y="9" width="1" height="1" fill="#FDE68A" />
        <rect x="13" y="9" width="1" height="1" fill="#FDE68A" />
      </g>
      {/* Nose */}
      <rect x="11" y="9" width="2" height="2" fill="#9A643F" />
      {/* Dramatic Mischievous Mouth / Mustache */}
      {isSpeaking ? (
        <>
          <g className="animate-mouth-open">
            <rect x="10" y="12" width="4" height="2" fill="#450A0A" />
            <rect x="10" y="12" width="4" height="1" fill="#FEF3C7" />
          </g>
          <g className="animate-mouth-mid">
            <rect x="10" y="12" width="4" height="1" fill="#450A0A" />
          </g>
          <g className="animate-mouth-closed">
            <rect x="10" y="12" width="4" height="1" fill="#7F1D1D" />
          </g>
        </>
      ) : (
        <>
          <rect x="10" y="12" width="4" height="1" fill="#450A0A" />
          <rect x="11" y="12" width="2" height="1" fill="#FEF3C7" />
        </>
      )}
      {/* Khaki / Olive Military Jacket */}
      <rect x="3" y="17" width="18" height="7" fill="#57534E" />
      <rect x="5" y="16" width="14" height="1" fill="#78716C" />
      <rect x="3" y="17" width="2" height="7" fill="#44403C" />
      <rect x="19" y="17" width="2" height="7" fill="#44403C" />
      {/* Open collar */}
      <rect x="10" y="16" width="4" height="2" fill="#9A643F" />
      {/* Iconic Cross-Chest Bullet Bandolier */}
      <rect x="6" y="17" width="2" height="1" fill="#292524" />
      <rect x="7" y="18" width="2" height="1" fill="#292524" />
      <rect x="9" y="19" width="2" height="1" fill="#292524" />
      <rect x="11" y="20" width="2" height="1" fill="#292524" />
      <rect x="13" y="21" width="2" height="1" fill="#292524" />
      <rect x="15" y="22" width="2" height="1" fill="#292524" />
      {/* Brass Bullets */}
      <rect x="6" y="17" width="1" height="1" fill="#F59E0B" />
      <rect x="8" y="18" width="1" height="1" fill="#FBBF24" />
      <rect x="10" y="19" width="1" height="1" fill="#F59E0B" />
      <rect x="12" y="20" width="1" height="1" fill="#FBBF24" />
      <rect x="14" y="21" width="1" height="1" fill="#F59E0B" />
      <rect x="16" y="22" width="1" height="1" fill="#FBBF24" />
    </svg>
  );
}

export function PixelAvatar({
  personaId,
  styleId,
  cameoId = null,
  isSpeaking = false,
  isGenerating = false,
  size,
  className = "",
}: PixelAvatarProps) {
  const accentMap: Record<PersonaId, string> = {
    growth: "#10B981",
    cfo: "#F59E0B",
    ops: "#6366F1",
  };
  const cameoAccentMap: Record<CameoId, string> = {
    ironman: "#EF4444",
    modiji: "#F97316",
    batman: "#94A3B8",
    gabbar: "#B45309",
  };
  const accent = cameoId ? cameoAccentMap[cameoId] : accentMap[personaId];
  const isActive = isSpeaking || isGenerating;

  return (
    <div
      className={`relative inline-flex items-end justify-center select-none ${
        size ? "" : "aspect-square"
      } ${className}`}
      style={size ? { width: size, height: size } : undefined}
    >
      {isActive && (
        <span
          className="absolute inset-0 border-2 animate-ping opacity-35 pointer-events-none"
          style={{ borderColor: accent }}
        />
      )}

      <div
        className={`relative h-full w-full ${
          isSpeaking ? "animate-pixel-bob-fast" : "animate-pixel-bob"
        }`}
        style={{
          animationDelay:
            personaId === "growth" ? "0s" : personaId === "cfo" ? "0.6s" : "1.1s",
        }}
      >
        {cameoId === "ironman" ? (
          <IronManSprite isSpeaking={isSpeaking} />
        ) : cameoId === "modiji" ? (
          <ModijiSprite isSpeaking={isSpeaking} />
        ) : cameoId === "batman" ? (
          <BatmanSprite isSpeaking={isSpeaking} />
        ) : cameoId === "gabbar" ? (
          <GabbarSprite isSpeaking={isSpeaking} />
        ) : personaId === "growth" ? (
          <MayaSprite styleId={styleId} isSpeaking={isSpeaking} isGenerating={isGenerating} />
        ) : personaId === "cfo" ? (
          <VikramSprite styleId={styleId} isSpeaking={isSpeaking} isGenerating={isGenerating} />
        ) : (
          <ElenaSprite styleId={styleId} isSpeaking={isSpeaking} isGenerating={isGenerating} />
        )}
      </div>

      {isSpeaking && (
        <div
          className="absolute -top-2 -right-2 flex items-end gap-[2px] border-2 px-1.5 py-1 bg-surface pixel-shadow-sm"
          style={{ borderColor: accent }}
          aria-label="Speaking"
        >
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-[3px] h-2.5 origin-bottom block"
              style={{
                backgroundColor: accent,
                animation: `eq-bar 0.45s steps(3, end) infinite`,
                animationDelay: `${i * 0.12}s`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
