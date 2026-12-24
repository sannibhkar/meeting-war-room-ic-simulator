<div align="center">

<img src="src/app/icon.svg" width="76" height="76" alt="Meeting War Room 8-bit Icon" />

# MEETING WAR ROOM

**An AI-powered, multi-agent Investment Committee (IC) & Strategy Debate Simulator — wrapped in an executive 8-bit animated boardroom.**

Built end-to-end with **Generative AI**, **adversarial prompt engineering**, **Next.js App Router**, **server-side Gemini neural TTS**, and a **pure Web Audio 8-bit sound engine**.

[![Live Demo](https://img.shields.io/badge/LIVE_DEMO-meeting--war--room.vercel.app-10B981?style=for-the-badge&logo=vercel&logoColor=white)](https://meeting-war-room.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js_16-App_Router-0F172A?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Gemini AI](https://img.shields.io/badge/Google_Gemini-Multi--Agent_+_TTS-F59E0B?style=for-the-badge)](https://ai.google.dev/)

</div>

---

## 1. Strategic Thesis: Why This Exists

Most AI brainstorming tools fail founders, operators, and strategists for one predictable reason: **sycophancy**. Ask a single LLM *"Is my startup idea good?"* and you get a polite, hedged essay that validates weak assumptions and hides the kill-switch risks.

**Meeting War Room flips the interaction model from a polite assistant into an adversarial Investment Committee.**

Every idea is forced through **three structurally conflicting analytical lenses** sequentially—so each partner reads, attacks, and exposes blind spots in the previous speaker's thesis:

| Seat | Role Lens | Core Bias | Signature Question |
| --- | --- | --- | --- |
| **`IC-01`** | **Growth & Consumer Partner** | TAM, distribution wedges, habit loops, breakout velocity | *"Who owns the default customer habit before copycats wake up?"* |
| **`IC-02`** | **Skeptical CFO** | CM1/CM2, CAC/LTV, payback period, working capital, burn multiple | *"Strip out discounts—what real cash stays after Month 6?"* |
| **`IC-03`** | **Operations & Execution Lead** | Supply chains, SLAs, hiring churn, regulatory exposure | *"What snaps first when peak weekly volume jumps 10×?"* |

Rather than stopping at opinions, the simulator turns debate transcripts into a **decision engine**:
- **Structured Diligence Outputs** — every partner commits to a stance, conviction score (60–96%), metric target, `Killer Question`, and `Deal-Breaker` threshold.
- **Interactive Founder Rebuttal** — users interject mid-meeting with new pilot metrics or constraints, forcing a live Round 2 update.
- **Dynamic Strategy Stress-Testing** — dragging the Priority Weighting Slider (*Aggressive Growth ↔ AI Balanced ↔ Capital & Execution*) recalculates **logical weights, final verdict, active thesis, 4-tile strategic playbook, Bull/Base/Bear scenario highlight, and Risk Register priority ordering** in real time.
- **Exportable Partner Memo** — one-click Markdown copy / `.md` download ready for Notion, Slack, or IC pre-reads.

> **Transparency Note:** This entire web application—architecture, interface code, pixel-art SVGs, adversarial system prompts, audio synthesis engine, QA verification, and documentation—was built collaboratively using **Generative AI** and iterative **prompt engineering**. Every model choice, API trade-off, UX constraint, and bug fix below reflects deliberate engineering decisions tested against real runtime behavior.

---

## 2. Visual Tour

### Morning Boardroom & Nighttime War Room (Auto-Syncing OS Theme)
Detects `prefers-color-scheme` live on load and responds to system changes, with a crisp tactile switch (`MORNING` / `NIGHT`) and a reset-to-auto monitor button.

| Nighttime War Room (Dark Mode) | Morning Boardroom (Light Mode) |
| :---: | :---: |
| ![Nighttime War Room](docs/screenshots/01-hero-night-1440.png) | ![Morning Boardroom](docs/screenshots/02-hero-morning-1440.png) |

### Every Refresh Opens the Cast & Character Menu (15 Styles + 4 Hidden Cameos)
| Dynamic 8-Bit Outfits per Style | Live Boardroom Wardrobes |
| :---: | :---: |
| ![Custom Character Styles Modal](docs/screenshots/04-custom-character-styles.png) | ![Boardroom Custom Wardrobes](docs/screenshots/07-boardroom-custom-wardrobes.png) |

### Deep Memo Analysis, Diligence Notes & Live Voice Playback
| Active Neural Voice & Speaking Animation | Deep Memo + Killer Questions + Deal-Breakers |
| :---: | :---: |
| ![Speaking Animation Live](docs/screenshots/08-speaking-animation-live.png) | ![Deep Memo Diligence Notes](docs/screenshots/09-deep-memo-diligence-notes.png) |

### Dynamic Slider-Driven Decision Engine (Same Pitch, Opposite Postures)
Drag left (`0` — Aggressive Growth) vs. right (`100` — Capital & Execution) to watch the **verdict, headline, active thesis, 4-tile playbook, scenario matrix, and risk register** transform live:

| Slider = `0` (Aggressive Growth → `BACK IT`) | Slider = `100` (Capital & Ops → `CONDITIONAL PASS`) |
| :---: | :---: |
| ![Verdict Aggressive Growth](docs/screenshots/11-verdict-aggressive-growth.png) | ![Verdict Capital Discipline](docs/screenshots/13-verdict-capital-discipline.png) |
| ![Bull Scenario Active](docs/screenshots/12-scenario-matrix-bull-active.png) | ![Bear Scenario & Sorted Risks](docs/screenshots/14-scenario-matrix-bear-risks.png) |

### Responsive Across Large Laptops & Phones (`390px` → `1440px+`)
| Mobile Launch Cast Modal (`390×844`) | Mobile Boardroom Stage (`390×844`) |
| :---: | :---: |
| <img src="docs/screenshots/15-mobile-launch-modal.png" width="260" alt="Mobile Launch Modal" /> | <img src="docs/screenshots/16-mobile-boardroom-390.png" width="260" alt="Mobile Boardroom" /> |

---

## 3. Architecture & System Design

```mermaid
flowchart LR
  subgraph Client["Next.js Client (Zero API Keys)"]
    UI["Single-Page War Room\n(Boardroom · Console · Verdict)"]
    SFX["Web Audio 8-Bit SFX\n(Zero-latency Synth)"]
    FX["Cameo Vocal FX Rack\n(EQ · Grit · Delay · Pitch)"]
    Cache["In-Memory Audio Blob Cache\n+ SpeechSynthesis Fallback"]
  end

  subgraph Server["Vercel Serverless Route Handlers"]
    Debate["POST /api/debate"]
    Idea["POST /api/generate-idea"]
    Names["POST /api/generate-names"]
    Sum["POST /api/summarize"]
    TTS["POST /api/tts"]
    FB["Deterministic Fallback Engine"]
  end

  subgraph AI["Google Gemini API"]
    TextModel["gemini-3.5-flash-lite\n(fallback: flash-lite-latest)"]
    TTSModel["gemini-3.8-flash-lite-tts\n(fallback: 3.1-flash-tts-preview)"]
  end

  UI --> Debate & Idea & Names & Sum
  UI --> TTS
  Debate & Idea & Names & Sum --> TextModel
  TextModel -. "timeout / missing key" .-> FB
  TTS --> TTSModel
  TTSModel -- "audio/wav" --> FX --> Cache --> UI
  UI --> SFX
```

### Strategic Engineering Decisions & Trade-Offs

| Decision | Choice Made | Why It Won |
| --- | --- | --- |
| **Security Posture** | Strict backend-only `GEMINI_API_KEY` (`x-goog-api-key` header) | Zero BYOK modals, zero keys in query strings or client bundles; Vercel stores the secret as `sensitive` encrypted env var. |
| **Latency vs. Depth** | Benchmarked live Gemini models and selected `gemini-3.5-flash-lite` (~1.3s) over heavier thinking models (~50s) | Sequential 3-partner debate feels snappy in real time; heavier reasoning models broke interactive pacing. |
| **Reliability** | Lenient JSON parser + deterministic `fallbackEngine.ts` + PCM→WAV wrapper | Even if an LLM emits a trailing comma, hits a `429` quota burst, or runs without an API key, the app never throws an ugly error screen. |
| **Multi-Agent Debate vs. Parallel Calls** | Sequential `IC-01 → IC-02 → IC-03` with transcript injection | Partners directly challenge each other by custom name (*"Jagari's fantasy ignores..."*), creating genuine cross-examination instead of three isolated essays. |
| **Audio Playback** | Server-side Gemini neural TTS (`POST /api/tts`) + synchronous `speechSynthesis` fallback | Browser `speechSynthesis` failed silently inside webviews and broke autoplay when wrapped in `setTimeout`. Real WAV blobs + caching work everywhere. |
| **Zero-Asset SFX** | Pure Web Audio API oscillator & filtered-noise synthesizer | Zero MP3 network downloads, zero asset bloat, instant click/gavel/dice/trombone response. |
| **Design Restraint** | `Silkscreen` strictly for micro-labels/badges · `Inter` for reading · `JetBrains Mono` for metrics | Captures executive credibility inside a playful 8-bit theme without becoming cluttered or childish. |

---

## 4. API Routes Reference

| Endpoint | Method | Responsibility |
| --- | --- | --- |
| `/api/debate` | `POST` | Runs single-turn or full sequential IC debate honoring custom names, character archetypes, stage/market/depth/rigour briefing, and founder rebuttals. |
| `/api/generate-idea` | `POST` | Generates fresh, numbers-backed startup dilemmas across Indian & global quick-commerce, D2C, AI SaaS, fintech, healthcare, and logistics. |
| `/api/generate-names` | `POST` | Generates fresh full-cast or single-seat culturally diverse executive names with exclusion memory. |
| `/api/summarize` | `POST` | Produces the full Partner Decision Memo, stance-consistent votes, AI logical weights, 3 slider-keyed playbooks, Bull/Base/Bear scenarios, assumptions, risk register, and diligence steps. |
| `/api/tts` | `POST` | Synthesizes clean `audio/wav` via Gemini TTS (`en-IN` / `hi-IN`) using **only** the spoken line (zero meta-prompt leakage). |

---

## 5. Now for the Fun Stuff!

### The Delayed Hidden Easter Egg (`???`)
Open the **`CAST YOUR BOARDROOM`** menu, pause for **1.5 seconds**, and look right below the three partner columns…

| Hidden Hint (Fades in After 1.5s) | Secret Cameo Shelf Revealed |
| :---: | :---: |
| ![Hidden Surprise Hint](docs/screenshots/03-cast-modal-hidden-easter-egg.png) | ![Secret Cameo Guests](docs/screenshots/05-secret-cameo-guests.png) |

Drop any of the **4 iconic guest judges** straight into `IC-1`, `IC-2`, or `IC-3`—complete with custom 24×24 pixel sprites, matching nameplate/laptop glow colors, male-voice override (even in female seats!), and real-time **Web Audio vocal acoustics**:

| Guest Cameo | Pixel Look | Debate Personality | Voice & Acoustic FX |
| --- | --- | --- | --- |
| **Iron Man** (`Tony Stark`) | Crimson & gold helmet, glowing cyan eyes, Arc Reactor chest | Cocky billionaire-inventor roasting timid spreadsheets with moonshot engineering | `en-IN` male · `1.07×` snappy pacing · bright metallic shelf (`+4.5dB @ 2.6kHz`) + `24ms` helmet slap-back |
| **Modiji** | White hair & full white beard, rimless glasses, saffron Nehru jacket | **Mostly Hindi (Roman Hinglish)** — warm *Mitron / Digital India / Aatmanirbhar* scale & foundation critique | `hi-IN` male · `0.91×` pitch-lowered warm baritone + rally-mic resonance (`+5.5dB @ 210Hz`) |
| **Batman** (`Bruce Wayne`) | Matte black pointed cowl, white slit eyes, gold bat-emblem & cape | Brooding zero-trust strategist demanding Plan B & Plan C for dark-case survival | `en-IN` male · deep pitch-lowered baritone (`0.83×`, `preservesPitch: false`) + `+9dB` bass rumble + gravelly grit saturation |
| **Gabbar Singh** | Rugged beard, khaki jacket, cross-chest brass bullet bandolier | **Mostly Hindi (Roman Hinglish)** — *"Arre o founders! Kitne customers the? Jo darr gaya, samjho churn ho gaya!"* | `hi-IN` male · booming pitch-lowered baritone (`0.88×`) + mid-bark boost + `145ms` dusty canyon echo |

| Live Cameo Boardroom | Cameo Debate Transcript |
| :---: | :---: |
| ![Live Cameos at Boardroom Table](docs/screenshots/06-boardroom-cameos-live.png) | ![Cameo Debate Transcript](docs/screenshots/10-cameo-debate-transcript.png) |

*(Honest note on voices: real-world individuals' exact biometric voices are not cloned. Instead, each cameo pairs neural `en-IN`/`hi-IN` male TTS with custom Web Audio EQ, delay, pitch, and saturation shaping for an unmistakable, playful theatrical vibe.)*

### 19 Custom 8-Bit Character Designs (15 Archetypes + 4 Cameos)
Switching a partner's style doesn't just change the prompt—it **changes their outfit, glasses, hats, headsets, and pacing live**:
- **Growth (`IC-01`):** *Hyper-Growth VC* (emerald blazer) · *Cultural Brand Guru* (magenta blazer, tinted shades, teal scarf) · *Street-Smart Hustler* (baseball cap, olive bomber, hoodie, earbud) · *AI-Native Visionary* (cyan AR visor, cyber jacket) · *Bharat Mass-Market Hawk* (amber ethnic kurta jacket & bindi).
- **Finance (`IC-02`):** *Ruthless CFO* (charcoal suit, gold tie) · *Private Equity Shark* (navy pinstripe, crimson tie, tie bar) · *Old-School Lala CFO* (gold round glasses, tilak, mustache, cream kurta & maroon waistcoat) · *Forensic Risk Hawk* (green-tinted banker glasses, bow tie, tweed) · *Barbell Allocator* (rimless glasses, cashmere turtleneck).
- **Operations (`IC-03`):** *10× Ops & Execution* (cobalt blazer, earpiece) · *Supply Chain General* (yellow hard-hat & high-vis vest) · *Compliance & Legal Hawk* (formal plum/black suit, white collar & strict frames) · *Org & Talent Realist* (teal cardigan, round glasses & lanyard) · *CX & Retention Mechanic* (indigo polo & dual-ear support headset).

### Synthesized 8-Bit Sound Effects (`SFX` / `MUTE` Toggle)
Zero external MP3 files—every sound is synthesized in real time via [src/lib/soundEffects.ts](src/lib/soundEffects.ts):
- **`MORNING` / `NIGHT` toggle:** Mechanical wall-switch *CLACK-click* + sunrise chime / cozy bedtime boop + icon wiggle & ring burst
- **`GENERATE NEW IDEA`:** Cartoon lightbulb *boop-BOOP-DING!* + floating **`DING!`** pop
- **`CONVENE WAR ROOM`:** Double wooden gavel *BONK-BONK!* + arcade fanfare + floating **`BONK!`** pop
- **Partner arrival chirps:** Unique mini entrance tone per seat
- **`GENERATE NAMES` / Dice:** Rapid tumbling retro dice rattle + floating **`RATTLE!`**
- **`Push Harder`:** Springy *BOING-zap!* + floating **`BOING!`** pop
- **`REBUT COMMITTEE`:** Dramatic courtroom *"OBJECTION!"* retro chord sting
- **Verdict reveal:** Victory chime (`BACK IT`) · Curious *"hmmm…?"* (`CONDITIONAL PASS`) · Tiny comedic **sad trombone** (`HARD PASS`)
- **Priority slider:** Pitch-shifting xylophone ticks as you drag

---

## 6. Step-by-Step Build Journey & Prompt Engineering Decisions

Read the full chronological engineering & iteration log—including **every real bug caught empirically** (like why Gemini TTS initially read its own style prompt out loud, why `batman` sat in a female seat and needed gender override, why `SKEPTICAL` votes misaligned with `BACK IT`, and how `429` TTS bursts were handled)—in **[`docs/BUILD_JOURNAL.md`](docs/BUILD_JOURNAL.md)**.

---

## 7. Run Locally

### Prerequisites
- Node.js `20+` (built & tested on Node `26.x`)
- Optional: A Google Gemini API key (the app works seamlessly offline via its simulation engine if omitted)

### Setup
```bash
git clone https://github.com/sannibhkar/meeting-war-room-ic-simulator.git
cd meeting-war-room-ic-simulator
npm install

# Copy env template and add your key (never commit .env.local!)
cp .env.local.example .env.local
# Edit .env.local -> GEMINI_API_KEY=your_key_here

npm run dev
```
Open `http://localhost:3000`.

### Production Checks
```bash
npx tsc --noEmit
npm run lint
npm run build
```

---

## 8. Project Structure

```text
src/
├── app/
│   ├── icon.svg                    # Minimal 16×16 8-bit boardroom favicon
│   ├── globals.css                 # Dual Morning/Night tokens + pixel keyframes
│   ├── layout.tsx                  # Silkscreen, Inter & JetBrains Mono + FOUC-free theme init
│   ├── page.tsx                    # Entry page
│   └── api/
│       ├── debate/route.ts         # Multi-agent adversarial turns + cameos + rebuttals
│       ├── generate-idea/route.ts  # High-signal Indian & global pitch generator
│       ├── generate-names/route.ts # Full-cast & single-seat name generator
│       ├── summarize/route.ts      # Verdict memo + playbooks + scenarios + weights
│       └── tts/route.ts            # Gemini neural TTS (en-IN / hi-IN) + PCM→WAV wrapper
├── components/
│   ├── BoardroomScene.tsx          # Panoramic window (clouds vs pixel moon/cityscape) + table
│   ├── CommandConsole.tsx          # Pitch input + collapsible Committee Briefing drawer
│   ├── OpinionCard.tsx             # Structured card + IC Diligence Notes + voice/push controls
│   ├── PixelAvatar.tsx             # 19 custom 24×24 SVG pixel sprites + speaking mouth frames
│   ├── RosterModal.tsx             # Refresh-time cast editor + 15 styles + hidden cameo Easter egg
│   ├── ThemeToggle.tsx             # Auto-syncing Morning/Night switch + tactile SFX
│   ├── VerdictSection.tsx          # Dynamic slider playbooks, scenarios, risk sorting & MD export
│   └── WarRoomClient.tsx           # Single-page orchestration, founder rebuttal & SFX mute toggle
├── hooks/
│   └── useWarRoomVoice.ts          # Cached WAV playback + cameo FX rack + gender-matched fallback
└── lib/
    ├── fallbackEngine.ts           # Deterministic simulation & cameo fallback dialogue
    ├── gemini.ts                   # Model failover + lenient JSON extraction
    ├── personas.ts                 # 3 seats, 15 styles, 4 cameos & prompt engineering rules
    └── soundEffects.ts             # Zero-dependency Web Audio 8-bit SFX synthesizer
docs/
├── BUILD_JOURNAL.md                # Full step-by-step build & engineering decision log
└── screenshots/                    # Verified desktop & mobile captures
```

---

<div align="center">

Built with **Next.js**, **TypeScript**, **Google Gemini**, **Prompt Engineering**, **Web Audio API**, and a healthy refusal to let polite AI agree with bad unit economics.

</div>
