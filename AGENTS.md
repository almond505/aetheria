# AGENTS.md — AETHERIA

Guide for AI coding agents working in this repository.

---

## 1. Project Overview & UI Philosophy
- **Concept:** **AETHERIA** is a vertical, mobile-first (`9:16`, `100dvh`, `430px` max-width centered phone shell against `#090B10`) anime gacha web game inspired by *Punishing: Gray Raven*, *Honkai: Star Rail*, *Neverness to Everness*, and *Blue Archive*.
- **Minimalist Aesthetic:** Clean frosted glassmorphism (`.glass-panel`, `.glass-panel-strong`, `.glass-pill`, `.glass-dialogue`), hairline borders, smooth Framer Motion transitions, and zero pop-up/notification-dot bloat.
- **Navigation & Top Bar:**
  - Exactly **3 primary bottom tabs**: `LOUNGE`, `RECRUIT`, `BATTLE` (compact floating pill dock in `src/App.tsx`).
  - **Gems-only top bar** (`+` opens the Free Top-Up Shop), paired with Settings and Mute buttons. **Aether Cores** are intentionally kept out of the top bar and surfaced in Lounge drawers, Battle Victory rewards, and Bond level-up toasts.
  - **Theme Status:** Clean Light theme is active. Dark theme controls were temporarily removed from `src/App.tsx` and `src/components/SettingsModal.tsx` (dormant dark styles/state remain in `src/index.css` and `src/store/gameStore.ts` for future re-enablement — do not expose dark mode toggles unless explicitly asked).

---

## 2. Tech Stack & Commands
- **Stack:** Vite `6.2`, React `19`, TypeScript `5.7`, Tailwind CSS `v4` (`@tailwindcss/vite`), Framer Motion `12`, Lucide React `0.475`, Zustand `5` (`persist` middleware under `localStorage` key `aetheria-save-v1`).
- **Commands:**
  - Dev server: `npm run dev`
  - Typecheck + production build: `npx tsc --noEmit && npm run build`
  - Typecheck only: `npx tsc --noEmit`

---

## 3. Architecture & File Map
```
├── index.html                  # App shell, Google Fonts, viewport config
├── project.md                  # Historical development log & milestone tracker
├── README.md                   # User-facing overview
├── public/assets/
│   ├── chars/                  # 15 transparent RGBA heroine portraits (3 per heroine)
│   ├── bosses/                 # 3 transparent boss portraits
│   └── bgs/                    # 3 lounge backdrops + 2 battle arena backgrounds
└── src/
    ├── main.tsx                # React entrypoint
    ├── index.css               # Tailwind v4 entry, glass tokens, Live2D/boss animations, dormant .dark styles
    ├── App.tsx                 # 430px vertical shell, top bar, 3-tab dock, modals
    ├── data/
    │   └── roster.ts           # Heroines, skins, weapons, bosses, scaling formulas, shop packs, dialogues, KO lines
    ├── store/
    │   └── gameStore.ts        # Zustand store + localStorage persist, gacha math, leveling, save import/export/reset
    ├── utils/
    │   └── sfx.ts              # Procedural Web Audio API synthesizer (compressor, distortion, combat/UI SFX)
    └── components/
        ├── Lounge.tsx          # Full-screen showcase, touch zones, cycling, drawers (CHARACTER/SKINS/EQUIP/BG), Clean view
        ├── Recruit.tsx         # 3 gacha banners (CHARACTERS/SKINS/WEAPONS), pity bars, 3-phase summon cinematic
        ├── Battle.tsx          # 50ms real-time combat, Matrix Evade, Skill Break, 3-stage Ult, KO & Victory overlays
        ├── BattleArenaBg.tsx   # Multi-layer reactive arena visuals (camera punch, beams, 3D sigils, weather, Overdrive)
        ├── WeaponArt.tsx       # Procedural SVG weapon & gacha item artwork (code-driven, no external image files)
        ├── FreeShopModal.tsx   # Free Top-Up Shop with crossed-out prices and particle bursts
        └── SettingsModal.tsx   # Audio mute + Save Data Export/Copy/Import/Paste/Reset modal
```

---

## 4. Core Game Systems & Progression

### Roster & Assets
- **5 Heroines** in `src/data/roster.ts`: `seraphina` (`cryo`), `akane` (`flame`), `celeste` (`prism`), `nyx` (`volt`), `vespera` (`flame`).
- **15 Skins** (3 per heroine in `public/assets/chars/`): High-resolution transparent RGBA PNGs cropped flush at the bottom edge so legs anchor seamlessly behind the bottom dock/arena floor.
- **13 Weapons**: Procedural animated/static SVGs in `src/components/WeaponArt.tsx` (SSR signature weapons grant `SYNC` bonuses when equipped on their matching heroine).
- **3 Bosses** (`boss_sentinel`, `boss_valkyrie`, `boss_sovereign`) in `public/assets/bosses/`, plus **3 Lounge backgrounds** and **2 Battle Arena backgrounds** in `public/assets/bgs/`.
- **Checklist to add a new heroine:**
  1. Place clean transparent bottom-flush RGBA cutouts in `public/assets/chars/<id>_{base,summer,...}.png`.
  2. Add the `CharacterDef`, `SkinDef` entries, `WeaponDef` signature weapon, entries in `DIALOGUE_TABLE`, and a entry in `KO_LINES` inside `src/data/roster.ts`.
  3. Add the matching SVG weapon case in `src/components/WeaponArt.tsx`.
  4. Verify `Recruit`, `Lounge` drawers + cycling, and `Battle` build cleanly with `npx tsc --noEmit && npm run build`.

### Economy, Free Shop & Level-Up (`Aether Cores`)
- **Gems:** Unlimited via the **Free Top-Up Shop** (`FreeShopModal.tsx`), plus gacha max-dupe refunds, Battle rewards, and Bond level-ups.
- **Aether Cores (`aetherCores`):** Upgrade currency earned strictly through gameplay:
  - Battle victories (`boss.coreReward` from `getScaledBoss`)
  - Unlimited Bond level-ups (`getBondLevelUpReward`)
  - Every Gacha pull (`+30` SSR, `+15` SR, `+5` R)
- **Unlimited `+1` Level-Ups** (in `Lounge.tsx` `CHARACTER` & `EQUIP` drawers via `levelUpCharacter` and `levelUpWeapon`):
  - **Character Level (`+1`):** Uses `getCharacterLevelUpCost(level)` (`20 + (lvl - 1) * 15` Cores). Boosts heroine Base ATK & MAX HP by `+8%` per level.
  - **Weapon Level (`+1`):** Uses `getWeaponLevelUpCost(level, rarity)`. Boosts Weapon ATK only by `+12%` per level (`getEffectiveWeaponAtk`).
  - **Automatic Gem Fallback:** If `aetherCores` are insufficient, the inline `LV UP` button automatically switches to Gem cost (`cores * 4`), or opens the Free Top-Up Shop if short on both.

### Unlimited Bond System
- Bond (`affectionLevel`) has **no level cap** (`applyAffectionXp` in `src/store/gameStore.ts`, `getCharacterStats` in `src/data/roster.ts`).
- Every Bond level grants **Gems + Aether Cores + permanent `+3%` ATK/HP** (`affectionBonusPct`).
- **5-Level Milestones** (`Lv.5, 10, 15...`) grant **2× Gems/Cores + permanent `+1%` CRIT** (`bondCritBonusPct`), celebrated via an auto-dismissing toast banner in `Lounge.tsx`.

### Real-Time Battle & Endless Bosses
- `Battle.tsx` runs a `50ms` interval loop while `phase === 'fighting'`.
- Bottom-right ARPG thumb cluster: large `70px` `ATK` surrounded by `46px` `EVADE`, `SKILL`, and `ULT` buttons. Tapping the heroine sprite also triggers `EVADE`.
- Tapping `EVADE` during Boss Warning (`>= 75%` gauge) triggers **Matrix Perfect Evade** (`+35% CRIT` counter buff + `+20% ULT`); tapping `SKILL` during warning triggers **Interrupt Break**.
- `0 HP` triggers the alluring **Knockout ("KO")** sequence with flustered dialogue, rose petals, and `RETRY BATTLE` / `GEAR UP (LOUNGE)`.
- **Endless Per-Boss Scaling:** Each boss tracks its own persisted level in `bossLevels` (`DEFAULT` `1` each) scaled by `getScaledBoss(boss, level)` (increasing `maxHp`, `attackDamage`, attack speed, `gemReward`, `affectionReward`, and `coreReward` on every victory).

---

## 5. Critical Gotchas & Conventions
1. **No Root `key` on Battle Shake:** Never key `Battle.tsx`'s root `motion.div` on `screenShake` (causes full subtree remounts and black flicker). Keep `stageControls` (`useAnimationControls()`).
2. **Decouple `encounterLevel` from `bossLevels` Mid-Victory:** `Battle.tsx` holds `encounterLevel` locally and calls `incrementBossLevel(boss.id)` inside `triggerVictory`. Keeping `resetBattle` decoupled from `bossLevels` subscription ensures the Victory overlay stays open until the user clicks `FIGHT LV.{n+1}` or `NEXT BOSS`.
3. **Never Drop `level` on Gacha Dupes:** When `pullGacha` increments weapon `overclock` or character `resonance` in `src/store/gameStore.ts`, always spread `{ ...existingW, overclock: nextOc }` / `{ ...existing, resonance: nextRes }` so `level` is preserved.
4. **Always Update Save Migration & Import/Export:** Any new persisted field in `GameState` MUST be added to `DEFAULT_PERSISTED_STATE`, `getPersistedSnapshot`, `importSaveData`, `resetSave`, and `persist.merge` (with safe fallbacks for old `localStorage` saves).
5. **Lounge `SKINS` Must Use `displayChar`:** `Lounge.tsx` derives `displayChar` from `previewSkin -> lockedPreviewChar -> activeChar`. Always read from `displayChar` / `displayOwnedChar` (including affection progress) so edge-cycling through owned/locked characters updates portraits and wardrobes together.
6. **Stop Event Propagation on Drawer Upgrade Buttons:** Inline `LV UP` buttons sit inside clickable Character and Weapon cards in `Lounge.tsx` — always call `e.stopPropagation()` so upgrading does not unintentionally switch selection or equipment.
7. **Dormant Dark Theme Rules:** If dark mode is ever re-enabled, keep fallback `.dark` rules inside `@layer components` in `src/index.css` so explicit `dark:*` utilities override them, and never invert `.text-slate-950` (needed for dark text on bright amber badges).
8. **Git/Sandbox Note:** Committing or pushing (`git commit`, `git push`) from restricted sandboxes may fail on `.git/index.lock` or network access; test standard execution first and only escalate if blocked.
