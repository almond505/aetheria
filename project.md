# AETHERIA // Project Tracker & Progress

**Last Updated:** 2026-12-18  
**Status:** Complete & Verified (All Track 1 & Track 2 milestones shipped)  
**Stack:** Vite · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · Lucide React · Zustand (`persist`)

---

## 1. Project Overview & Locked Design Decisions
- **Viewport & Shell:** Vertical 9:16 mobile-first (`100dvh`), centered `430px` max-width portrait frame on desktop against matte-black `#090B10`.
- **UI Aesthetic:** **Blue Archive Frosted Minimal** — bright airy frosted-white translucent glass, `1px` crisp hairlines, sky-cyan (`#0EA5E9`) & slate-navy (`#0F172A`) accents, and rarity tiers (`SSR 5★` Gold, `SR 4★` Violet, `R 3★` Cyan).
- **Navigation:** Minimal top bar (brand mark, Settings & Save Data gear button, mute toggle, Gem balance + `+` Free Shop button) and 3 primary bottom tabs (`LOUNGE`, `RECRUIT`, `BATTLE`) in a compact single-row pill dock.
- **Save System:** Client-side auto-save to `localStorage` under key `aetheria-save-v1` via Zustand `persist` (persists gems, owned heroines/skins/weapons, Resonance/Overclock, Affection XP & levels, pity counters, combat shards, active selections, and mute state; excludes ephemeral UI flags like `shopOpen`, `cleanView`, `cinematicActive`, `previewSkinId`).
- **Combat Direction:** Real-time 50ms action combat with Gemini-generated anime battle arena backgrounds (`arena_valkyrie.jpg`, `arena_sovereign.jpg`) + reactive `BattleArenaBg.tsx` combat overlays, live Boss Attack Gauge, warning window (`>=75%`), **Perfect Evade (Matrix)**, `BASIC` / `SKILL` / `ULTIMATE` (with HSR/PGR horizontal diagonal eye Skill Cut-In), and an **Alluring Anime KO Sequence** when Player HP hits `0`.
- **Art Direction:** **Weapons & Equipment (`WeaponArt.tsx`)** are permanently **code-based** (procedural SVG/gradient/CSS art), while **Characters, Bosses, Lounge Backgrounds, and Battle Arena Backgrounds** use high-resolution generated anime illustrations.

---

## 2. Completed Milestones

- [x] **Project Scaffold & Config:** Initialized `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/index.css`, `src/main.tsx`, and installed all dependencies.
- [x] **Transparent Anime Assets (`public/assets/`):**
  - [x] 12 transparent RGBA heroine cutouts (`seraphina_{base,summer,lounge}`, `akane_{base,summer,bunny}`, `celeste_{base,summer,idol}`, `nyx_{base,summer,lounge}`).
  - [x] 3 transparent RGBA boss cutouts (`boss_sentinel`, `boss_valkyrie`, `boss_sovereign`).
  - [x] 3 Daylight-to-Twilight Lounge backgrounds (`bg_penthouse`, `bg_sunset`, `bg_neon`).
  - [x] 2 Gemini-generated 9:16 Battle Arena backgrounds (`arena_valkyrie.jpg`, `arena_sovereign.jpg`).
- [x] **Core Engine & Data:**
  - [x] `src/components/WeaponArt.tsx` — luminous PGR/HSR-style multi-layered SVG/gradient renders for 12 weapons (`R`/`SR`/`SSR` across Cryo/Flame/Prism/Volt) + 2 gacha items (`gift_prism`, `shard_aether`).
  - [x] `src/data/roster.ts` — 4 heroines (Seraphina, Akane, Celeste, Nyx), 12 skins, 12 weapons (`SYNC +20%` on signatures), 3 real-time bosses (Hollow Seraph, Ashborn Valkyrie, Void Sovereign), 3 Lounge BGs, 2 Battle Arena BGs, 6 Free Top-Up packs, skin × zone × affection-tier dialogues, and KO lines.
  - [x] `src/utils/sfx.ts` — procedural Web Audio API SFX (UI taps, gem claim, summon/reveal, heart chime, elemental attacks, crit, boss warning, dodge, player hit, knockout, ultimate cut-in, victory).
  - [x] `src/store/gameStore.ts` — Zustand store with `localStorage` persistence, 50-pull hard SSR pity (soft ramp from 36), 10-pull SR+ guarantee, dupe-protected skins, Resonance `R1–R5`, Overclock `O1–O5`, and Affection Lv. 1–10.
- [x] **UI & Game Views:**
  - [x] `src/App.tsx` — 430px mobile frame, top bar, 3-tab dock, smooth Framer Motion transitions.
  - [x] `src/components/FreeShopModal.tsx` — 6 Free Gem packs (`600`–`32,800`), crossed-out real-money prices, `FREE` badges, radial particle burst.
  - [x] `src/components/Lounge.tsx` — Live2D breathing, 2.5D parallax, Lv. 5+ heart-halo aura, 3 touch zones (`head`, `torso`, `lower`) with particles + Bond dialogue, Clean View (`1.0×` / `1.35×` / `1.75×` zoom/pan), Equipped Weapon badge, and slide-up customization drawer (`CHARACTER`, `SKINS`, `EQUIP`, `BG`).
  - [x] `src/components/Recruit.tsx` — 3 banners (`CHARACTERS`, `SKINS`, `WEAPONS`), featured carousel, pity bar, and 3-phase prism summon cinematic with `SKIP`.
  - [x] `src/components/Battle.tsx` — Real-time combat loop, Boss Attack Gauge + warning ring, Perfect Evade Matrix, `BASIC`/`SKILL`/`ULTIMATE` cut-in, alluring KO animation + recovery card, and Victory rewards.
- [x] **Initial Build & Browser QA:**
  - [x] `npx tsc --noEmit` and `npm run build` passed with 0 errors.
  - [x] Headless Chromium QA verified `1280x800` desktop and `390x844` mobile viewports (0 console errors, 0 broken images, transparent cutouts, full gameplay loop).

---

## 3. Completed Tracks & Status Log

**Remaining Planned Tasks:** None — all Track 1, Track 2, and Track 3 deliverables are complete and verified.

### Track 1: Immediate Polish & Spec-Alignment (Completed & Verified)
- [x] **Lounge (`src/components/Lounge.tsx`):**
  - [x] Fix `CRIT%` decimal formatting in `EQUIP` drawer (`Math.round(w.critBonus * 100)%` so `0.04` renders as `CRIT +4%`).
  - [x] Add live combat stat summary header (`ATK`, `MAX HP`, `CRIT%`, `SYNC +20%`, `BOND +X%`) in `EQUIP` drawer using `getCharacterStats`, plus `animated` `WeaponArt` badge.
  - [x] Enable touch interactions in **Clean View Mode** (`Math.hypot(dx, dy) < 6` tap vs drag-to-pan so tapping triggers bounce, particles, Affection XP, and a 2.4s auto-fading frosted subtitle).
- [x] **Recruit (`src/components/Recruit.tsx`, `src/store/gameStore.ts`):**
  - [x] Align displayed rate pills (`SSR 5★ 7% · SR 4★ 18% · R 3★ 75%`) with `gameStore.ts` and fix `SR+ GUARANTEED` badge positioning.
  - [x] Persist true per-banner `srPity` in `gameStore.ts` (safe `merge` fallback for existing `aetheria-save-v1` saves) so `SR+ X/10` tracks accurately across both `1×` and `10×` pulls.
- [x] **Battle (`src/components/BattleArenaBg.tsx`, `src/components/Battle.tsx`):**
  - [x] Created `BattleArenaBg.tsx` procedural boss-reactive anime sci-fi sky-citadel arena (3D perspective grid floor, reactive warning/evade/ultimate/KO states).
  - [x] Removed redundant `pt-[56px]` top padding, shrank bottom HUD to compact `40px` action pill dock, scaled heroine showcase to `h-[280px] sm:h-[310px]`, and positioned `DEFEAT // VITALITY DEPLETED` KO badge cleanly below the Boss HUD (`pt-[122px]`) with zero overlap.
  - [x] Added heroine upward lunge, 2 cyan Matrix Evade afterimage ghosts, `60ms` impact hit-stop + micro-camera zoom punch, element-distinct multi-layered VFX (`cryo`/`flame`/`prism`) + directional sparks, boss incoming attack projectiles, and frosted rose-crystal glass-shatter KO burst.
- [x] **Save Data QOL (`src/store/gameStore.ts`, `src/components/FreeShopModal.tsx`) & Weapon Polish (`src/components/WeaponArt.tsx`):**
  - [x] Added `exportSaveData`, `importSaveData` (file picker + inline JSON paste), and 2-step `resetSave` in `FreeShopModal` footer.
  - [x] Upgraded `w_cryo_r`, `w_flame_r`, `w_prism_r` with metallic gradients & glow filters, and added `animated` SSR shimmer to `WeaponArt.tsx`.

### Track 2: Completed via Gemini `/browser` Generation
> **Note:** Weapons and Equipment (`WeaponArt.tsx`) remain permanently **code-based**. All Track 2 character & boss portraits were generated via Gemini in `/browser` and processed into transparent RGBA cutouts.
- [x] **4th Heroine — NYX (`volt` element):**
  - [x] Generated & cut out 3 transparent portraits: `nyx_base.png`, `nyx_summer.png` (*Neon Poolside*, SR), `nyx_lounge.png` (*Velvet After-Hours*, SSR).
  - [x] Added `'volt'` element support across `roster.ts`, `WeaponArt.tsx`, `sfx.ts`, `gameStore.ts`, `Lounge.tsx`, `Recruit.tsx`, and `Battle.tsx`.
  - [x] Added Nyx's 3 Volt weapons (`w_nyx_ssr` *Valkyrie Pulse Railgun* Sync, `w_volt_sr`, `w_volt_r`), Lounge dialogues, and KO lines.
- [x] **3rd Boss — `AEGIS-01 // Hollow Seraph`:**
  - [x] Generated & cut out `public/assets/bosses/boss_sentinel.png` as Tier I Cryo Boss (shifting Valkyrie -> Tier II, Sovereign -> Tier III).
  - [x] Rendered all 3 boss tier pills dynamically (`I · SENTINEL`, `II · VALKYRIE`, `III · SOVEREIGN`) in `Battle.tsx`.

### Track 3: Arena Feel, Combat Audio & UI Ergonomics (Completed & Verified)
- [x] **Settings & Save Data Modal (`src/components/SettingsModal.tsx`, `src/App.tsx`, `src/components/FreeShopModal.tsx`):**
  - [x] Added dedicated top-bar Settings gear modal with live progress summary (`Gems`, `Heroines`, `Skins`, `Weapons`), Web Audio SFX mute toggle, **Export JSON** download, **Copy JSON** to clipboard, **Import File** / **Paste JSON**, and 2-step **Reset Save Data** confirmation (removed from Free Shop footer).
- [x] **Living Battle Arena FX (`src/components/BattleArenaBg.tsx`):**
  - [x] Added continuous camera drift + attack zoom-punch, sweeping volumetric light beams, 3D-tilted (`rotateX(68deg)`) spinning SVG ground sigils, 18 element-tailored weather particles, hit shockwaves, Matrix Evade cyan-indigo perspective grid + double sonar ripples, Ult-ready sky-crest halo, and Boss Overdrive (`< 50% HP`) rim glow + horizon energy cracks.
- [x] **Cinematic Combat Audio (`src/utils/sfx.ts`):**
  - [x] Added `DynamicsCompressorNode` master bus, `WaveShaperNode` soft-clipping grit, swept `BiquadFilterNode` noise bursts, `subDrop` punches, `playSkill(element)`, `playUltimateFinisher(element)` (plasma beam roar + detonation explosion), and directional/Matrix `playDodge(isPerfect)`.
- [x] **Action-RPG Thumb Cluster, Character Animations & Ergonomics (`src/components/Battle.tsx`, `src/App.tsx`, `src/components/Lounge.tsx`):**
  - [x] Unified Battle controls into a bottom-right circular thumb cluster (`70px ATK` + 3 equal `46px` `EVADE`/`SKILL`/`ULT` buttons with SVG charge ring), paired with a bottom-left Player HP strip.
  - [x] Upgraded character combat motion: sideways dodge dashes (`dodge-left` / `dodge-right`) with directional afterimages, forward attack/skill lunges with glowing elemental body aura, 3-stage Ultimate (`cutin` -> vertical plasma `beam` -> whiteout `explosion`), and bottom-anchored heroine framing (`h-[340px] sm:h-[370px]`) tucked behind the nav bar.
  - [x] Sized the bottom pill nav dock (`max-w-[310px]`) to match Lounge's `CHARACTER / SKINS / EQUIP / BG` trigger pills and lowered the Lounge UI bar to `bottom-[54px]`.

### Verification Log
- **Typecheck & Production Build:** `npx tsc --noEmit` and `npm run build` passed with exit code `0`.
- **Browser QA (`1280×800` Desktop & `390×844` Mobile):** Verified `0` console errors and `0` broken images across:
  - **Lounge:** Live `ATK`/`MAX HP`/`CRIT%` `EQUIP` stats (`CRIT +4%`), Clean View short-tap interactions & zoom/pan, all 3 Lounge BGs.
  - **Free Top-Up Shop:** `SAVE DATA` bar (`EXPORT`, `IMPORT`, 2-step `RESET`).
  - **Recruit:** `7% / 18% / 75%` rate pills, persisted `srPity`, all 4 heroines (including Nyx × 3 skins & *Valkyrie Pulse Railgun*).
  - **Battle:** All 3 boss tiers (`I · SENTINEL`, `II · VALKYRIE`, `III · SOVEREIGN`), both Gemini-generated Battle Arena backgrounds (`arena_valkyrie.jpg`, `arena_sovereign.jpg`), compact `40px` action dock, Perfect Evade, Ultimate Cut-In, and non-overlapping KO sequence.

---

## 4. Architecture & Commands Reference

| File | Responsibility |
| :--- | :--- |
| `src/App.tsx` | `430px` mobile frame, top bar, 3-tab dock, view transitions |
| `src/store/gameStore.ts` | Zustand state + `localStorage` (`aetheria-save-v1`) + gacha/pity math |
| `src/data/roster.ts` | Heroines, skins, weapons, bosses, backgrounds, shop packs, dialogues |
| `src/utils/sfx.ts` | Procedural Web Audio API sound effects |
| `src/components/WeaponArt.tsx` | Luminous SVG/gradient weapon and gacha item art |
| `src/components/FreeShopModal.tsx` | Free Top-Up Gem Shop with crossed-out prices |
| `src/components/SettingsModal.tsx` | Top-bar Settings modal (Web Audio mute + Export/Copy/Import/Reset Save) |
| `src/components/Lounge.tsx` | Interactive character showcase, touch zones, Clean View, drawers |
| `src/components/Recruit.tsx` | 3-banner gacha, pity display, 3-phase summon cinematic |
| `src/components/BattleArenaBg.tsx` | Gemini-generated battle arena backgrounds + reactive combat overlays |
| `src/components/Battle.tsx` | Real-time 1v1 combat, Perfect Evade, Ultimate cut-in, KO sequence |
| `README.md` | Repository overview, roster/assets summary, tech stack, and setup guide |

### Useful Commands
```bash
npm run dev          # Start Vite dev server
npx tsc --noEmit     # TypeScript check
npm run build        # Production build
```
