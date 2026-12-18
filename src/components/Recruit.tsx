import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Gem,
  SkipForward,
  Sparkles,
  Star,
} from 'lucide-react';
import { PullResult, useGameStore } from '../store/gameStore';
import {
  BannerType,
  CHARACTERS,
  ELEMENT_META,
  ElementType,
  RARITY_META,
  Rarity,
  SKINS,
  WEAPONS,
  getCharacterById,
  getSkinById,
  getWeaponById,
} from '../data/roster';
import { sfx } from '../utils/sfx';
import { WeaponArt } from './WeaponArt';

type CinematicPhase = 'idle' | 'burst' | 'spotlight' | 'grid';

interface FeaturedItem {
  id: string;
  kind: 'character' | 'skin' | 'weapon';
  name: string;
  subtitle: string;
  rarity: Rarity;
  element?: ElementType;
  image?: string;
  artId?: string;
  badgeText?: string;
  ownedText?: string;
  detailLine?: string;
}

const BANNER_TABS: { id: BannerType; label: string }[] = [
  { id: 'characters', label: 'CHARACTERS' },
  { id: 'skins', label: 'SKINS' },
  { id: 'weapons', label: 'WEAPONS' },
];

const RARITY_STYLES: Record<
  Rarity,
  {
    color: string;
    border: string;
    bgTint: string;
    glow: string;
    stars: number;
    label: string;
  }
> = {
  SSR: {
    color: '#F59E0B',
    border: 'rgba(245, 158, 11, 0.72)',
    bgTint: 'rgba(245, 158, 11, 0.14)',
    glow: '0 0 28px rgba(245, 158, 11, 0.38)',
    stars: 5,
    label: 'SSR',
  },
  SR: {
    color: '#8B5CF6',
    border: 'rgba(139, 92, 246, 0.65)',
    bgTint: 'rgba(139, 92, 246, 0.12)',
    glow: '0 0 22px rgba(139, 92, 246, 0.32)',
    stars: 4,
    label: 'SR',
  },
  R: {
    color: '#06B6D4',
    border: 'rgba(6, 182, 212, 0.58)',
    bgTint: 'rgba(6, 182, 212, 0.10)',
    glow: '0 0 16px rgba(6, 182, 212, 0.24)',
    stars: 3,
    label: 'R',
  },
};

function getHighestRarity(results: PullResult[]): Rarity {
  if (results.some((r) => r.rarity === 'SSR')) return 'SSR';
  if (results.some((r) => r.rarity === 'SR')) return 'SR';
  return 'R';
}

function isSpotlightResult(r: PullResult): boolean {
  if (r.rarity === 'SSR') return true;
  if (r.kind === 'skin') return true;
  if (r.kind === 'weapon') {
    const w = getWeaponById(r.id);
    if (w?.syncCharacterId) return true;
  }
  return false;
}

const StarRow: React.FC<{ rarity: Rarity; size?: number }> = ({
  rarity,
  size = 11,
}) => {
  const count = RARITY_STYLES[rarity].stars;
  const color = RARITY_STYLES[rarity].color;
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: count }).map((_, i) => (
        <Star
          key={i}
          size={size}
          fill={color}
          color={color}
          strokeWidth={1.8}
        />
      ))}
    </div>
  );
};

export const Recruit: React.FC = () => {
  const gems = useGameStore((s) => s.gems);
  const pity = useGameStore((s) => s.pity);
  const srPity = useGameStore((s) => s.srPity);
  const ownedCharacters = useGameStore((s) => s.ownedCharacters);
  const ownedSkins = useGameStore((s) => s.ownedSkins);
  const ownedWeapons = useGameStore((s) => s.ownedWeapons);
  const pullGacha = useGameStore((s) => s.pullGacha);
  const setShopOpen = useGameStore((s) => s.setShopOpen);
  const setCinematicActive = useGameStore((s) => s.setCinematicActive);

  const [banner, setBanner] = useState<BannerType>('characters');
  const [featuredIndex, setFeaturedIndex] = useState(0);

  // Cinematic state
  const [phase, setPhase] = useState<CinematicPhase>('idle');
  const [lastPullCount, setLastPullCount] = useState<1 | 10>(10);
  const [results, setResults] = useState<PullResult[]>([]);
  const [spotlightQueue, setSpotlightQueue] = useState<PullResult[]>([]);
  const [spotlightIdx, setSpotlightIdx] = useState(0);

  const burstTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
      setCinematicActive(false);
    };
  }, [setCinematicActive]);

  const featuredItems: FeaturedItem[] = useMemo(() => {
    if (banner === 'characters') {
      return CHARACTERS.map((c) => {
        const baseSkin = getSkinById(`${c.id}_base`);
        const owned = ownedCharacters[c.id];
        const sigWeapon = getWeaponById(c.signatureWeaponId);
        return {
          id: c.id,
          kind: 'character',
          name: c.name,
          subtitle: c.title,
          rarity: 'SSR',
          element: c.element,
          image: baseSkin?.image ?? `/assets/chars/${c.id}_base.png`,
          badgeText: c.codename,
          ownedText: owned ? `OWNED · R${owned.resonance}` : 'RATE UP',
          detailLine: sigWeapon
            ? `Signature: ${sigWeapon.name}`
            : c.ultimateName,
        };
      });
    }

    if (banner === 'skins') {
      return SKINS.filter((s) => !s.isDefault).map((s) => {
        const char = getCharacterById(s.characterId);
        const owned = ownedSkins.includes(s.id);
        return {
          id: s.id,
          kind: 'skin',
          name: s.name,
          subtitle: `${char?.name ?? s.characterId} · ${s.subtitle}`,
          rarity: s.rarity,
          element: char?.element,
          image: s.image,
          badgeText: s.rarity === 'SSR' ? 'COLLECTOR OUTFIT' : 'SUMMER EDITION',
          ownedText: owned ? 'OWNED' : 'DUPE-PROTECTED',
          detailLine: char ? `Equippable on ${char.name}` : undefined,
        };
      });
    }

    // weapons
    const sortedWeapons = [...WEAPONS].sort((a, b) => {
      const order: Record<Rarity, number> = { SSR: 0, SR: 1, R: 2 };
      return order[a.rarity] - order[b.rarity];
    });
    return sortedWeapons
      .filter((w) => w.rarity !== 'R')
      .map((w) => {
        const syncChar = w.syncCharacterId
          ? getCharacterById(w.syncCharacterId)
          : undefined;
        const owned = ownedWeapons[w.id];
        return {
          id: w.id,
          kind: 'weapon',
          name: w.name,
          subtitle: w.skillName,
          rarity: w.rarity,
          element: w.element,
          artId: w.id,
          badgeText: syncChar ? `SYNC · ${syncChar.name.toUpperCase()}` : 'ARSENAL',
          ownedText: owned ? `OWNED · O${owned.overclock}` : `+${w.atkBonus} ATK`,
          detailLine: w.skillDesc,
        };
      });
  }, [banner, ownedCharacters, ownedSkins, ownedWeapons]);

  const safeIndex =
    featuredItems.length > 0 ? featuredIndex % featuredItems.length : 0;
  const currentFeatured = featuredItems[safeIndex];

  const handleBannerChange = (next: BannerType) => {
    if (next === banner) return;
    sfx.playTap();
    setBanner(next);
    setFeaturedIndex(0);
  };

  const handleCycle = (dir: -1 | 1) => {
    sfx.playTap();
    setFeaturedIndex((prev) => {
      const len = featuredItems.length;
      if (len === 0) return 0;
      return (prev + dir + len) % len;
    });
  };

  const startPull = (count: 1 | 10) => {
    const cost = count === 1 ? 160 : 1600;
    if (gems < cost) {
      sfx.playTap();
      setShopOpen(true);
      return;
    }

    if (burstTimerRef.current !== null) {
      window.clearTimeout(burstTimerRef.current);
      burstTimerRef.current = null;
    }

    const pulled = pullGacha(banner, count);
    const spotlights = pulled.filter(isSpotlightResult);

    setLastPullCount(count);
    setResults(pulled);
    setSpotlightQueue(spotlights);
    setSpotlightIdx(0);
    setCinematicActive(true);
    setPhase('burst');
    sfx.playSummonStart();

    burstTimerRef.current = window.setTimeout(() => {
      burstTimerRef.current = null;
      if (spotlights.length > 0) {
        setPhase('spotlight');
        sfx.playReveal(spotlights[0].rarity);
      } else if (count === 1 && pulled.length === 1) {
        setSpotlightQueue(pulled);
        setSpotlightIdx(0);
        setPhase('spotlight');
        sfx.playReveal(pulled[0].rarity);
      } else {
        setPhase('grid');
        sfx.playReveal(getHighestRarity(pulled));
      }
    }, 1100);
  };

  const handleSkip = () => {
    sfx.playTap();
    if (burstTimerRef.current !== null) {
      window.clearTimeout(burstTimerRef.current);
      burstTimerRef.current = null;
    }
    setPhase('grid');
  };

  const handleAdvanceSpotlight = () => {
    const nextIdx = spotlightIdx + 1;
    if (nextIdx < spotlightQueue.length) {
      setSpotlightIdx(nextIdx);
      sfx.playReveal(spotlightQueue[nextIdx].rarity);
    } else {
      sfx.playTap();
      setPhase('grid');
    }
  };

  const handleCloseCinematic = () => {
    sfx.playTap();
    if (burstTimerRef.current !== null) {
      window.clearTimeout(burstTimerRef.current);
      burstTimerRef.current = null;
    }
    setPhase('idle');
    setCinematicActive(false);
  };

  const currentPity = pity[banner] ?? 0;
  const srPityProgress = srPity?.[banner] ?? 0;
  const highestPulledRarity = getHighestRarity(results);
  const highestStyle = RARITY_STYLES[highestPulledRarity];
  const currentSpotlight = spotlightQueue[spotlightIdx];

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden bg-gradient-to-b from-sky-50/90 via-slate-50 to-sky-100/80 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 bg-tech-grid">
      {/* Ambient sky-cyan & soft pearl glow */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[380px] h-[260px] rounded-full opacity-60 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(14,165,233,0.22) 0%, rgba(255,255,255,0) 70%)',
        }}
      />

      {/* 1. Top Segmented Banner Switcher */}
      <div className="relative z-20 px-4 pt-2.5 pb-1.5 shrink-0">
        <div className="glass-pill rounded-2xl p-1 flex items-center gap-1">
          {BANNER_TABS.map((tab) => {
            const active = tab.id === banner;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleBannerChange(tab.id)}
                className={`relative flex-1 py-2 text-[11px] font-display font-bold tracking-[0.12em] rounded-xl transition-colors ${
                  active
                    ? 'text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="recruit-banner-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-slate-900 dark:bg-sky-500 shadow-sm"
                  />
                )}
                <span className="relative z-10 flex items-center justify-center gap-1.5">
                  {active && (
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400 dark:bg-white" />
                  )}
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Full-bleed Frosted Showcase Stage */}
      <div className="relative flex-1 min-h-0 flex flex-col px-4 pt-1 pb-2">
        <div className="relative flex-1 min-h-0 glass-panel rounded-[26px] overflow-hidden flex flex-col">
          {/* Top Row: Rarity Rate Pills */}
          <div className="relative z-20 flex items-center justify-between px-3.5 pt-3">
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-num font-bold backdrop-blur-md border text-amber-700 dark:text-amber-300 bg-amber-500/15 border-amber-500/40">
                SSR 5★ 7%
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-num font-bold backdrop-blur-md border text-violet-700 dark:text-violet-300 bg-violet-500/15 border-violet-500/40">
                SR 4★ 18%
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-num font-bold backdrop-blur-md border text-cyan-700 dark:text-cyan-300 bg-cyan-500/15 border-cyan-500/40">
                R 3★ 75%
              </span>
            </div>

            {currentFeatured?.ownedText && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-display font-bold tracking-wider bg-slate-900/90 text-sky-300 border border-white/40">
                {currentFeatured.ownedText}
              </span>
            )}
          </div>

          {/* Center Artwork Stage */}
          <div className="relative flex-1 min-h-0 flex items-center justify-center overflow-hidden">
            {/* Subtle halo behind featured item */}
            {currentFeatured && (
              <div
                className="pointer-events-none absolute w-60 h-60 rounded-full blur-2xl opacity-50"
                style={{
                  background: `radial-gradient(circle, ${
                    RARITY_STYLES[currentFeatured.rarity].color
                  }33 0%, transparent 70%)`,
                }}
              />
            )}

            <AnimatePresence mode="wait">
              {currentFeatured && (
                <motion.div
                  key={`${banner}-${currentFeatured.id}`}
                  initial={{ opacity: 0, scale: 0.96, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: -6 }}
                  transition={{ duration: 0.24, ease: 'easeOut' }}
                  className="relative w-full h-full flex items-center justify-center"
                >
                  {currentFeatured.image ? (
                    <img
                      src={currentFeatured.image}
                      alt={currentFeatured.name}
                      draggable={false}
                      className="h-[94%] w-auto max-w-[92%] object-contain object-bottom drop-shadow-[0_14px_26px_rgba(15,23,42,0.18)] animate-breathe"
                    />
                  ) : (
                    <div className="relative flex items-center justify-center p-6 rounded-3xl bg-slate-900/90 border border-white/50 shadow-[0_16px_40px_rgba(14,165,233,0.22)]">
                      <WeaponArt
                        id={currentFeatured.artId ?? currentFeatured.id}
                        className="w-40 h-40"
                        animated
                      />
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Quick-cycle Arrows */}
            {featuredItems.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous featured item"
                  onClick={() => handleCycle(-1)}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full glass-pill flex items-center justify-center text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white active:scale-95 transition"
                >
                  <ChevronLeft size={17} />
                </button>
                <button
                  type="button"
                  aria-label="Next featured item"
                  onClick={() => handleCycle(1)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full glass-pill flex items-center justify-center text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white active:scale-95 transition"
                >
                  <ChevronRight size={17} />
                </button>
              </>
            )}
          </div>

          {/* Bottom Showcase Info & Pity Bar */}
          <div className="relative z-20 px-3.5 pb-3 pt-2 bg-gradient-to-t from-white/95 via-white/85 to-white/10 dark:from-slate-950/95 dark:via-slate-900/90 dark:to-slate-900/35 backdrop-blur-md border-t border-white/70 dark:border-slate-700/60">
            {currentFeatured && (
              <div className="flex items-end justify-between gap-2 mb-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <StarRow rarity={currentFeatured.rarity} size={11} />
                    {currentFeatured.element && (
                      <span
                        className="px-1.5 py-0.2 rounded text-[9px] font-display font-bold uppercase tracking-wider border"
                        style={{
                          color: ELEMENT_META[currentFeatured.element].color,
                          borderColor: `${ELEMENT_META[currentFeatured.element].color}55`,
                          backgroundColor: `${ELEMENT_META[currentFeatured.element].color}14`,
                        }}
                      >
                        {ELEMENT_META[currentFeatured.element].label}
                      </span>
                    )}
                    {currentFeatured.badgeText && (
                      <span className="text-[9px] font-mono-num font-semibold text-slate-500 tracking-wider truncate">
                        {currentFeatured.badgeText}
                      </span>
                    )}
                  </div>
                  <h2 className="font-display font-extrabold text-lg leading-tight text-slate-900 truncate">
                    {currentFeatured.name}
                  </h2>
                  <p className="text-[11px] text-slate-600 truncate">
                    {currentFeatured.subtitle}
                    {currentFeatured.detailLine
                      ? ` · ${currentFeatured.detailLine}`
                      : ''}
                  </p>
                </div>

                {/* Pagination Dots */}
                {featuredItems.length > 1 && (
                  <div className="flex items-center gap-1.5 pb-1 shrink-0">
                    {featuredItems.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        aria-label={`Select ${item.name}`}
                        onClick={() => {
                          sfx.playTap();
                          setFeaturedIndex(idx);
                        }}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === safeIndex
                            ? 'w-5 bg-sky-500'
                            : 'w-1.5 bg-slate-300 hover:bg-slate-400 dark:bg-slate-600 dark:hover:bg-slate-500'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Live Pity Counter Bar */}
            <div className="rounded-xl bg-slate-900/[0.04] dark:bg-slate-800/75 border border-slate-900/10 dark:border-slate-700/70 px-2.5 py-1.5">
              <div className="flex items-center justify-between text-[10px] font-mono-num font-semibold text-slate-700 mb-1">
                <span>SSR PITY {currentPity}/50</span>
                <span className="text-slate-500">·</span>
                <span>SR+ {srPityProgress}/10</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-slate-700/80 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 via-sky-400 to-amber-400 transition-all duration-300"
                  style={{
                    width: `${Math.min(100, (currentPity / 50) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Bottom Summon Buttons (cleared above floating 3-tab dock) */}
      <div className="relative z-20 px-4 pb-[84px] pt-1 shrink-0">
        <div className="grid grid-cols-2 gap-2.5">
          {/* 1x RECRUIT */}
          <button
            type="button"
            onClick={() => startPull(1)}
            className="glass-panel-strong rounded-2xl py-2.5 px-3 flex flex-col items-center justify-center border border-white/95 dark:border-slate-700/80 active:scale-[0.98] transition hover:border-sky-300 dark:hover:border-sky-400/60"
          >
            <span className="font-display font-extrabold text-xs tracking-[0.12em] text-slate-900">
              1x RECRUIT
            </span>
            <span className="mt-0.5 flex items-center gap-1 text-[11px] font-mono-num font-bold text-sky-600 dark:text-sky-400">
              <Gem size={12} />
              160
            </span>
          </button>

          {/* 10x RECRUIT */}
          <button
            type="button"
            onClick={() => startPull(10)}
            className="relative overflow-visible rounded-2xl py-2.5 px-3 flex flex-col items-center justify-center bg-gradient-to-r from-slate-900 via-slate-800 to-sky-900 text-white shadow-[0_8px_24px_rgba(14,165,233,0.28)] border border-sky-400/40 active:scale-[0.98] transition"
          >
            <span className="absolute -top-2 right-2.5 px-1.5 py-[1px] rounded-full bg-slate-900 border border-sky-400/60 text-[8px] font-mono-num font-bold tracking-wider text-sky-300 shadow-sm">
              SR+ GUARANTEED
            </span>
            <span className="font-display font-extrabold text-xs tracking-[0.12em] flex items-center gap-1">
              <Sparkles size={12} className="text-sky-400" />
              10x RECRUIT
            </span>
            <span className="mt-0.5 flex items-center gap-1 text-[11px] font-mono-num font-bold text-sky-300">
              <Gem size={12} />
              1,600
            </span>
          </button>
        </div>
      </div>

      {/* 4. Summon Cinematic Overlay */}
      <AnimatePresence>
        {phase !== 'idle' && (
          <motion.div
            key="summon-cinematic"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="absolute inset-0 z-50 flex flex-col bg-slate-950 text-white overflow-hidden"
          >
            {/* Top-right SKIP button in Phases 1 & 2 */}
            {(phase === 'burst' || phase === 'spotlight') && (
              <button
                type="button"
                onClick={handleSkip}
                className="absolute top-4 right-4 z-50 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/30 text-white text-[11px] font-display font-bold tracking-[0.14em] flex items-center gap-1.5 hover:bg-white/25 active:scale-95 transition"
              >
                SKIP
                <SkipForward size={13} />
              </button>
            )}

            {/* PHASE 1: Prism / Meteor Streak & Crystalline Burst */}
            {phase === 'burst' && (
              <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                {/* Ambient tint */}
                <div
                  className="absolute inset-0 opacity-45"
                  style={{
                    background: `radial-gradient(circle at center, ${highestStyle.color}55 0%, #020617 70%)`,
                  }}
                />

                {/* Meteor streak descending */}
                <motion.div
                  initial={{ x: 180, y: -260, opacity: 0, scale: 0.6 }}
                  animate={{ x: 0, y: 0, opacity: [0, 1, 1], scale: [0.6, 1.15, 1] }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                  className="relative flex items-center justify-center"
                >
                  <div
                    className="w-2 h-44 rotate-45 rounded-full blur-[2px]"
                    style={{
                      background: `linear-gradient(to bottom, transparent, ${highestStyle.color}, #ffffff)`,
                      boxShadow: `0 0 32px ${highestStyle.color}`,
                    }}
                  />
                </motion.div>

                {/* Expanding crystalline rings */}
                <motion.div
                  initial={{ scale: 0.2, opacity: 0 }}
                  animate={{ scale: [0.2, 1.8, 2.4], opacity: [0, 0.9, 0] }}
                  transition={{ delay: 0.42, duration: 0.65, ease: 'easeOut' }}
                  className="absolute w-52 h-52 rounded-full border-2"
                  style={{
                    borderColor: highestStyle.color,
                    boxShadow: `0 0 40px ${highestStyle.color}`,
                  }}
                />
                <motion.div
                  initial={{ scale: 0.1, opacity: 0, rotate: 0 }}
                  animate={{
                    scale: [0.1, 1.35],
                    opacity: [0, 0.85, 0],
                    rotate: 45,
                  }}
                  transition={{ delay: 0.48, duration: 0.6, ease: 'easeOut' }}
                  className="absolute w-40 h-40 border-2"
                  style={{
                    borderColor: '#ffffff',
                    boxShadow: `0 0 28px ${highestStyle.color}`,
                  }}
                />

                {/* White flash before Phase 2 */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0, 0.95] }}
                  transition={{
                    duration: 1.08,
                    times: [0, 0.8, 1],
                    ease: 'easeIn',
                  }}
                  className="pointer-events-none absolute inset-0 bg-white"
                />
              </div>
            )}

            {/* PHASE 2: Dramatic Full-Screen Spotlight Reveal Card */}
            {phase === 'spotlight' && currentSpotlight && (
              <motion.div
                key={`spotlight-${spotlightIdx}-${currentSpotlight.id}`}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28 }}
                onClick={handleAdvanceSpotlight}
                className="relative w-full h-full flex flex-col items-center justify-between py-12 px-6 cursor-pointer select-none"
              >
                {/* Radial rarity spotlight */}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: `radial-gradient(circle at 50% 44%, ${
                      RARITY_STYLES[currentSpotlight.rarity].color
                    }38 0%, rgba(15,23,42,0.96) 68%)`,
                  }}
                />

                {/* Top Badge */}
                <div className="relative z-10 flex flex-col items-center gap-2">
                  <div className="flex items-center gap-2">
                    {currentSpotlight.isNew ? (
                      <span className="px-3 py-1 rounded-full text-[11px] font-display font-extrabold tracking-[0.18em] bg-amber-400 text-slate-950 shadow-[0_0_20px_rgba(245,158,11,0.6)]">
                        NEW!
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-[11px] font-display font-extrabold tracking-[0.14em] bg-sky-400/20 text-sky-200 border border-sky-400/50">
                        {currentSpotlight.dupeNote ||
                          (currentSpotlight.kind === 'weapon'
                            ? 'OVERCLOCK'
                            : 'RESONANCE')}
                      </span>
                    )}
                    <span
                      className="px-2.5 py-1 rounded-full text-[10px] font-mono-num font-bold uppercase tracking-widest border"
                      style={{
                        color: RARITY_STYLES[currentSpotlight.rarity].color,
                        borderColor:
                          RARITY_STYLES[currentSpotlight.rarity].border,
                        backgroundColor:
                          RARITY_STYLES[currentSpotlight.rarity].bgTint,
                      }}
                    >
                      {RARITY_META[currentSpotlight.rarity].label} ·{' '}
                      {currentSpotlight.kind.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Center Art */}
                <motion.div
                  initial={{ y: 24, opacity: 0, scale: 0.9 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                  className="relative z-10 flex-1 w-full flex items-center justify-center min-h-0 my-3"
                >
                  {currentSpotlight.image ? (
                    <img
                      src={currentSpotlight.image}
                      alt={currentSpotlight.name}
                      draggable={false}
                      className="max-h-full max-w-full object-contain drop-shadow-[0_18px_40px_rgba(0,0,0,0.65)]"
                    />
                  ) : (
                    <div
                      className="p-8 rounded-3xl bg-slate-900/80 border"
                      style={{
                        borderColor:
                          RARITY_STYLES[currentSpotlight.rarity].border,
                        boxShadow: RARITY_STYLES[currentSpotlight.rarity].glow,
                      }}
                    >
                      <WeaponArt
                        id={currentSpotlight.artId ?? currentSpotlight.id}
                        className="w-48 h-48"
                      />
                    </div>
                  )}
                </motion.div>

                {/* Bottom Details */}
                <div className="relative z-10 w-full flex flex-col items-center text-center">
                  <StarRow rarity={currentSpotlight.rarity} size={18} />
                  <h3 className="mt-2 font-display font-extrabold text-2xl tracking-tight text-white">
                    {currentSpotlight.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-300">
                    {currentSpotlight.subtitle}
                  </p>
                  {currentSpotlight.unownedCharacterName && (
                    <p className="mt-1.5 px-3 py-1 rounded-full bg-white/10 text-[10px] text-sky-200 border border-white/15">
                      Unlocks outfit for {currentSpotlight.unownedCharacterName}
                    </p>
                  )}
                  <p className="mt-5 text-[10px] font-display font-bold tracking-[0.22em] text-slate-400 animate-pulse">
                    TAP ANYWHERE TO CONTINUE ({spotlightIdx + 1}/
                    {spotlightQueue.length})
                  </p>
                </div>
              </motion.div>
            )}

            {/* PHASE 3: Clean 2x5 Results Grid */}
            {phase === 'grid' && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative w-full h-full flex flex-col justify-between px-4 py-6 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900"
              >
                <div className="text-center shrink-0">
                  <p className="text-[10px] font-mono-num tracking-[0.22em] text-sky-400 uppercase">
                    RECRUITMENT COMPLETE
                  </p>
                  <h3 className="font-display font-extrabold text-lg text-white mt-0.5">
                    {lastPullCount === 10
                      ? '10x Signal Manifest'
                      : '1x Signal Manifest'}
                  </h3>
                </div>

                {/* 2x5 Grid (or single centered card for 1x) */}
                <div
                  className={
                    results.length === 1
                      ? 'flex-1 flex items-center justify-center my-4'
                      : 'flex-1 grid grid-cols-2 gap-2 my-3 min-h-0 overflow-y-auto no-scrollbar py-1'
                  }
                >
                  {results.map((item, idx) => {
                    const style = RARITY_STYLES[item.rarity];
                    return (
                      <motion.div
                        key={`${item.id}-${idx}`}
                        initial={{ opacity: 0, scale: 0.92 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.03 }}
                        className={`relative rounded-2xl p-2 flex items-center gap-2.5 bg-white/10 backdrop-blur-md overflow-hidden ${
                          results.length === 1 ? 'w-64 p-4 flex-col text-center' : ''
                        }`}
                        style={{
                          border: `1.5px solid ${style.border}`,
                          boxShadow:
                            item.rarity === 'SSR' ? style.glow : undefined,
                        }}
                      >
                        {/* Rarity top-left / corner accent */}
                        <div
                          className="pointer-events-none absolute inset-0 opacity-25"
                          style={{
                            background: `linear-gradient(135deg, ${style.color}40 0%, transparent 55%)`,
                          }}
                        />

                        {/* Art */}
                        <div
                          className={`relative z-10 shrink-0 rounded-xl bg-slate-900/70 border border-white/15 flex items-center justify-center overflow-hidden ${
                            results.length === 1 ? 'w-28 h-28' : 'w-12 h-12'
                          }`}
                        >
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-contain object-top"
                            />
                          ) : (
                            <WeaponArt
                              id={item.artId ?? item.id}
                              className={
                                results.length === 1 ? 'w-20 h-20' : 'w-9 h-9'
                              }
                            />
                          )}
                        </div>

                        {/* Info */}
                        <div className="relative z-10 min-w-0 flex-1">
                          <div
                            className={`flex items-center gap-1 mb-0.5 ${
                              results.length === 1 ? 'justify-center' : ''
                            }`}
                          >
                            <StarRow rarity={item.rarity} size={9} />
                            {item.isNew ? (
                              <span className="ml-auto px-1.5 py-0.2 rounded text-[8px] font-display font-extrabold bg-amber-400 text-slate-950">
                                NEW
                              </span>
                            ) : (
                              <span className="ml-auto px-1.5 py-0.2 rounded text-[8px] font-mono-num font-bold bg-white/15 text-slate-200 truncate max-w-[68px]">
                                {item.dupeNote || 'DUPE'}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-display font-bold text-white truncate">
                            {item.name}
                          </p>
                          <p className="text-[9px] text-slate-300 truncate">
                            {item.subtitle}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Bottom Actions */}
                <div className="grid grid-cols-2 gap-2.5 shrink-0 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const cost = lastPullCount === 1 ? 160 : 1600;
                      if (gems < cost) {
                        handleCloseCinematic();
                        setShopOpen(true);
                        return;
                      }
                      startPull(lastPullCount);
                    }}
                    className="py-3 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-display font-extrabold text-xs tracking-[0.12em] flex items-center justify-center gap-1.5 shadow-[0_6px_20px_rgba(14,165,233,0.35)] active:scale-[0.98] transition"
                  >
                    <Gem size={13} />
                    PULL AGAIN ({lastPullCount}x)
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseCinematic}
                    className="py-3 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-display font-extrabold text-xs tracking-[0.14em] active:scale-[0.98] transition"
                  >
                    DONE
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Recruit;
