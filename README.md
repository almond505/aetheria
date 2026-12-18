# AETHERIA

A vertical `9:16` mobile-first anime gacha web game (`100dvh`, `430px` max-width centered on `#090B10` on desktop) built in a frosted minimalist aesthetic inspired by *Punishing: Gray Raven*, *Honkai: Star Rail*, *Neverness to Everness*, and *Blue Archive*.

## Core Features

- **Free Top-Up Shop & Save Data**: Instant `FREE` gem packs (with crossed-out mock prices) plus `SAVE DATA` **Export (JSON)**, **Import**, and **Reset** controls, automatically persisted to `localStorage` (`aetheria-save-v1`).
- **Recruit (Gacha)**: Three focused pools (`CHARACTERS`, `SKINS`, `WEAPONS`) supporting `1x` and `10x` pulls, transparent rarity tiers (**SSR** / **SR** / **R**), a 50-pull hard SSR pity counter, 10-pull SR+ pity (`srPity`), and a 3-phase summon cinematic with `SKIP`.
- **Lounge**: Full-screen character showcase with Live2D-style breathing and parallax motion, 3 interactive touch zones, Affection Levels (1–10) with unique lines per character and skin, Clean View (Hide HUD) with zoom/pan, and a slide-up customization drawer (`CHARACTER`, `SKINS`, `EQUIP`, `BG`).
- **Real-Time 1v1 Battle**: 50ms real-time combat loop featuring a Boss Attack Gauge, warning rings, Matrix Perfect Evade, a compact action dock (`BASIC`, `SKILL`, `ULTIMATE`), elemental VFX (`cryo`, `flame`, `prism`, `volt`), a diagonal eye Ultimate Cut-In, KO sequence, and instant rematch / next-boss progression.
- **Procedural Audio**: Web Audio API sound effects engine (`src/utils/sfx.ts`) with a top-bar mute toggle.

## Roster & Assets

- **4 Playable Heroines**: Seraphina (`cryo`), Akane (`flame`), Celeste (`prism`), and Nyx (`volt`), each with 3 outfits (12 transparent RGBA PNG portraits in `public/assets/`).
- **3 Bosses & Environments**: 3 boss portraits (`boss_sentinel`, `boss_valkyrie`, `boss_sovereign`), 3 Lounge backgrounds (`bg_penthouse.jpg`, `bg_sunset.jpg`, `bg_neon.jpg`), and 2 Battle Arena backgrounds (`arena_valkyrie.jpg`, `arena_sovereign.jpg`).
- **12 Weapons**: Code-based SVG/gradient weapon and item art rendered via `src/components/WeaponArt.tsx`.

## Tech Stack

- **Framework**: React 19 + TypeScript 5.7 + Vite 6
- **Styling & Motion**: Tailwind CSS v4 (`@tailwindcss/vite`), Framer Motion 12, Lucide React
- **State**: Zustand 5 (persisted to `localStorage`)

## Getting Started

```bash
npm install
npm run dev      # Start local development server
npm run build    # Type-check and build production bundle (tsc -b && vite build)
npm run preview  # Preview production build
```

## Project Structure

```text
├── public/
│   └── assets/                  # Character portraits, skins, bosses, lounge & arena backgrounds
├── src/
│   ├── components/
│   │   ├── Battle.tsx           # Real-time 1v1 combat, Matrix Evade, Ultimate Cut-In, KO sequence
│   │   ├── BattleArenaBg.tsx    # Battle arena backgrounds & reactive elemental overlays
│   │   ├── FreeShopModal.tsx    # Free Top-Up Shop & Save Data Export/Import/Reset
│   │   ├── Lounge.tsx           # Full-screen showcase, touch zones, Clean View, drawer
│   │   ├── Recruit.tsx          # 3-banner gacha & 3-phase summon cinematic
│   │   └── WeaponArt.tsx        # Code-based SVG/gradient weapon & gear art
│   ├── data/
│   │   └── roster.ts            # Heroines, skins, weapons, bosses, shop packs, dialogues
│   ├── store/
│   │   └── gameStore.ts         # Zustand store, gacha/pity math, localStorage persistence
│   ├── utils/
│   │   └── sfx.ts               # Web Audio API procedural SFX engine
│   ├── App.tsx                  # 430px portrait shell, top bar, 3-tab bottom navigation
│   ├── index.css                # Tailwind CSS v4 entry & theme styles
│   └── main.tsx                 # React entry point
├── project.md                   # Project status & verification log
└── package.json
```
