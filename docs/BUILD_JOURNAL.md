# Meeting War Room — Step-by-Step Build & Engineering Decision Journal

This document captures the chronological progression, prompt engineering strategy, architectural trade-offs, and real bugs discovered while building **Meeting War Room** from concept to deployed production app using **Generative AI** and iterative engineering.

---

## Phase 1: Concept, Positioning & Adversarial Architecture
- **Problem:** Single-agent AI chats tend to validate user assumptions politely instead of stress-testing them.
- **Decision:** Split the committee into three structurally opposed seats (`IC-01` Growth, `IC-02` CFO, `IC-03` Operations) orchestrated **sequentially** rather than in parallel, injecting prior turns into each subsequent prompt so partners directly confront each other by name.
- **Prompt Engineering Rule:** Every system prompt explicitly bans polite agreement, requires concrete domain metrics, enforces strict JSON schemas, and keeps conviction calibrated (`60–96`) as strength of belief *regardless* of bullish/bearish direction.
- **Visual Direction:** Paired `Silkscreen` (micro-labels/badges), `Inter` (readable body copy), and `JetBrains Mono` (scores/metrics) over a crisp blueprint-grid canvas with auto-syncing `prefers-color-scheme` Morning/Night themes and FOUC-free initialization script.

---

## Phase 2: Model Benchmarking & Secure Backend-Only AI
- **Model Discovery:** Probed the live Gemini API key instead of assuming legacy model names. Found `gemini-2.5-flash` and `gemini-2.0-flash` returned `404` for new users, `gemini-3.8-flash` took `~50s` with heavy thinking overhead, and `gemini-flash-latest` hit `503`.
- **Selection:** Selected **`gemini-3.5-flash-lite`** (`~1.3s`) primary with **`gemini-flash-lite-latest`** (`~1.46s`) failover for crisp real-time sequential debates.
- **Security:** Stored `GEMINI_API_KEY` solely on the server via `x-goog-api-key` headers (never query params, never client UI, never committed). Added `.env.local.example` and built a deterministic `fallbackEngine.ts` so the app runs cleanly even without a key.
- **Hardening:** Added React 19-safe `useSyncExternalStore` patterns for theme and browser capability detection, clearing all ESLint `react-hooks/set-state-in-effect` errors.

---

## Phase 3: Customizable Cast, Refresh UX & Responsive Scaling
- **Launch Cast Editor:** Built `RosterModal` + `POST /api/generate-names` so users can edit names, roll a fresh diverse cast, or swap a single seat via dice icon. Propagated custom names into Gemini prompts so partners address each other naturally inside arguments.
- **User Defaults:** Set default committee to *Jagari Mandal* (`IC-01`), *Sannibh Kar* (`IC-02`), and *Suranjana Mandal* (`IC-03`). Bumped `localStorage` keys to ensure new defaults surface cleanly.
- **Refresh Behavior:** Replaced `sessionStorage` dismissal with pure client state so the cast/character menu always opens first thing on every page reload while remembering prior choices.
- **Responsive Engineering:** Reworked `BoardroomScene`, `PixelAvatar`, `RosterModal`, `CommandConsole`, `OpinionCard`, and `VerdictSection` to eliminate horizontal overflow at `390×844` phones (horizontal compact modal rows, short mobile nameplate roles, stacked CTAs) while expanding comfortably to `max-w-7xl` on `1440px+` laptops.

---

## Phase 4: Deep Diligence Controls & Founder Rebuttal
- Added a collapsible **`COMMITTEE BRIEFING`** drawer (`Stage`, `Market`, `Analysis Depth: Quick Brief / Deep Memo`, `IC Rigour`, `Check Size / Budget`, `Custom Focus Lens`) so advice shifts dramatically between a ₹20Cr Series A India quick-commerce bet and a US seed SaaS pitch.
- Upgraded `Opinion` schema with expandable **`Killer Question`** and **`Deal-Breaker`** diligence notes (auto-expanded in `Deep Memo` mode).
- Built the **`REBUT COMMITTEE`** interjection bar so users can drop real pilot data or counter-constraints mid-debate and watch all three partners react in a new round (`REBUTTAL`).
- Added **`Copy Memo`** and **`.MD` Export** generating a clean structured Markdown IC memo.

---

## Phase 5: Debugging Voice Playback & Upgrading to Neural TTS
- **Bug Discovered:** Clicking `Play` produced no sound in many browsers/webviews. Two root causes: (1) empty/silent `speechSynthesis` in sandboxed webviews, and (2) wrapping `synth.speak()` inside a `45ms setTimeout` broke browser user-gesture autoplay activation.
- **Solution:** Built **`POST /api/tts`** using `gemini-3.8-flash-lite-tts` (native `audio/wav`, `~2.3s`) with `gemini-3.1-flash-tts-preview` (`audio/l16` → custom 44-byte WAV header wrapper) failover, in-memory Blob URL caching for instant replay, and a synchronous `speechSynthesis` fallback.
- **Second Bug Discovered (Prompt Leakage):** Passing acting directions inside `contents[0].parts[0].text` caused Gemini TTS to **read the acting prompt out loud** before the partner's line. Probed `systemInstruction` empirically and confirmed the TTS model rejects it (`400 Developer instruction is not enabled for this model`).
- **Fix:** Sent **strictly `rawText` only** to Gemini TTS, verified via `curl` byte-length check (`103,724` bytes / `~2.1s` for one sentence), and moved character pacing to client-side `playbackRate`.

---

## Phase 6: Indian English Authenticity & Hindi-First Cameos
- Tested `speechConfig.languageCode: "en-IN"` (`200 OK audio/wav`) so natural Indian English intonation and sprinkled Hinglish words (*dekho*, *yaar*, *hisaab*, *ekdum*, *jugaad*) pronounce authentically without caricature.
- For **Modiji** and **Gabbar Singh**, switched prompts to **mostly Hindi (Roman Hinglish, ~70% Hindi / ~30% English business terms)** and set TTS/fallback locale hints to **`hi-IN`**.

---

## Phase 7: 15 Character Archetypes, 4 Secret Cameos & Web Audio Magic
- **19 Distinct 8-Bit Sprites:** Built dynamic layered outfits, glasses, hard-hats, headsets, scarves, caps, AR visors, and ethnic wear across all 15 regular styles plus 4 custom cameo sprites (**Iron Man**, **Modiji**, **Batman**, **Gabbar Singh**).
- **Hidden Easter Egg UX:** Hid the cameo shelf underneath the 3 columns behind a **delayed 1.5s fade-in hint** (`Pssst… tap here for a little surprise ???`) so it feels rewarding to discover without distracting from the core IC workflow.
- **Strict Gender Matching Bug Fix:** Discovered that placing a male cameo inside `IC-01` or `IC-03` could inherit the seat's female fallback voice. Added explicit `gender: "male"` override on cameos and strict scoring penalties against mismatched genders.
- **Real-Time Web Audio Cameo Vocal FX Rack:** Added per-cameo audio chains directly on same-origin `blob:` audio: pitch-lowered bass rumble + saturation grit (**Batman**), rugged bark + dusty canyon echo (**Gabbar**), metallic high-shelf + slap-back (**Iron Man**), and warm rally-mic resonance (**Modiji**).
- **Pure Web Audio 8-Bit SFX:** Synthesized mechanical toggle clicks, wooden gavel *BONK*, tumbling dice rattle, lightbulb *DING*, springy *BOING*, courtroom rebuttal chord, xylophone slider ticks, and verdict fanfares (including a tiny sad trombone on `HARD PASS`) with zero external MP3 assets and a persistent `SFX` / `MUTE` button.

---

## Phase 8: Dynamic Slider Playbooks, Audit Fixes & Minimal Favicon
- **Dynamic Insights:** Upgraded `/api/summarize` to generate **3 posture-keyed playbooks** (`growth` / `balanced` / `discipline`), a **`BULL / BASE / BEAR` scenario matrix**, and **`keyAssumptions`**. Dragging the slider dynamically transforms the headline, thesis, 4-tile playbook, active scenario, and **Risk Register sort order**.
- **Comprehensive Audit Fixes:**
  1. Fixed truncated fallback pitch quotes (`"...blood and"`) by stripping trailing stopwords in `extractPitchAnchor()`.
  2. Fixed `SKEPTICAL` growth-seat votes being labeled `BACK IT` in `fallbackEngine.ts` and hardened `summarize/route.ts` prompt rules.
  3. Added lenient JSON parsing (trailing-comma stripping) and raised Gemini timeout (`16s → 22s`).
  4. Resumed `fxCtxRef` Web Audio context when unpausing cameo audio.
  5. Prevented `Push Harder` footer button from wrapping onto two lines while audio played on tablet widths.
  6. Ensured `tts/route.ts` fails over immediately on `429` burst limits instead of retrying the same model.
  7. Replaced the default Next.js `favicon.ico` with a minimal 16×16 8-bit boardroom **`src/app/icon.svg`** and matching animated header mark.

---

## Phase 9: Verification Discipline
Every iteration passed:
- Secret scan confirming zero API keys in tracked source or docs
- `npx tsc --noEmit` (zero errors)
- `npm run lint` (zero errors, zero warnings)
- `npm run build` (clean production Turbopack build)
- Automated browser QA across phone (`390×844`) and desktop (`1440×900`) viewports, themes, modals, API payloads, audio state transitions, and console/hydration logs
- Production deployment verified `READY` on Vercel
