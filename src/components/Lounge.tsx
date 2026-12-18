import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Eye,
  EyeOff,
  Gem,
  Heart,
  Image as ImageIcon,
  Lock,
  Sparkles,
  Swords,
  User,
  Users,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  BACKGROUNDS,
  CHARACTERS,
  ElementType,
  getAffectionRequiredXp,
  getBackgroundById,
  getCharacterById,
  getCharacterLevelUpCost,
  getCharacterStats,
  getEffectiveWeaponAtk,
  getSkinById,
  getSkinsForCharacter,
  getWeaponLevelUpCost,
  Rarity,
  SKINS,
  TouchZone,
  WEAPONS,
} from '../data/roster';
import { LoungeDrawerTab, useGameStore } from '../store/gameStore';
import { sfx } from '../utils/sfx';
import { WeaponArt } from './WeaponArt';

interface TapParticle {
  id: number;
  x: number;
  y: number;
  kind: 'heart' | 'sparkle' | 'blush';
  dx: number;
  dy: number;
}

const ELEMENT_PILL_STYLE: Record<ElementType, string> = {
  cryo: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-400/40',
  flame: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-400/40',
  prism: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-400/40',
  volt: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-400/40',
};

const RARITY_BADGE_STYLE: Record<Rarity, string> = {
  SSR: 'bg-amber-400/20 text-amber-700 dark:text-amber-300 border-amber-400/50',
  SR: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-400/40',
  R: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-400/40',
};

const MOTES = Array.from({ length: 10 }, (_, i) => ({
  id: i,
  left: `${8 + ((i * 19) % 84)}%`,
  top: `${12 + ((i * 23) % 72)}%`,
  size: 4 + (i % 3) * 3,
  duration: 5 + (i % 4) * 1.6,
  delay: (i % 5) * 0.6,
}));

export const Lounge: React.FC = () => {
  const aetherCores = useGameStore((s) => s.aetherCores);
  const activeCharacterId = useGameStore((s) => s.activeCharacterId);
  const activeBackgroundId = useGameStore((s) => s.activeBackgroundId);
  const ownedCharacters = useGameStore((s) => s.ownedCharacters);
  const ownedSkins = useGameStore((s) => s.ownedSkins);
  const ownedWeapons = useGameStore((s) => s.ownedWeapons);
  const combatShardBonus = useGameStore((s) => s.combatShardBonus);
  const cleanView = useGameStore((s) => s.cleanView);
  const previewSkinId = useGameStore((s) => s.previewSkinId);
  const requestedLoungeDrawer = useGameStore((s) => s.requestedLoungeDrawer);

  const setCleanView = useGameStore((s) => s.setCleanView);
  const setActiveCharacter = useGameStore((s) => s.setActiveCharacter);
  const equipSkin = useGameStore((s) => s.equipSkin);
  const setPreviewSkinId = useGameStore((s) => s.setPreviewSkinId);
  const equipWeapon = useGameStore((s) => s.equipWeapon);
  const levelUpCharacter = useGameStore((s) => s.levelUpCharacter);
  const levelUpWeapon = useGameStore((s) => s.levelUpWeapon);
  const setActiveBackground = useGameStore((s) => s.setActiveBackground);
  const interactLounge = useGameStore((s) => s.interactLounge);
  const clearRequestedLoungeDrawer = useGameStore((s) => s.clearRequestedLoungeDrawer);
  const setActiveTab = useGameStore((s) => s.setActiveTab);
  const setShopOpen = useGameStore((s) => s.setShopOpen);

  const [drawerTab, setDrawerTab] = useState<LoungeDrawerTab>(null);
  const [lockedPreviewCharId, setLockedPreviewCharId] = useState<string | null>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [bounceKey, setBounceKey] = useState(0);
  const [particles, setParticles] = useState<TapParticle[]>([]);
  const [dialogue, setDialogue] = useState<{
    line: string;
    leveledUp: boolean;
    newLevel: number;
  } | null>(null);
  const [bondToast, setBondToast] = useState<{
    level: number;
    gems: number;
    cores: number;
    isMilestone: boolean;
  } | null>(null);
  const bondToastTimerRef = useRef<number | null>(null);
  const [cleanSubtitle, setCleanSubtitle] = useState<string | null>(null);
  const cleanSubtitleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (bondToastTimerRef.current) {
        window.clearTimeout(bondToastTimerRef.current);
      }
    };
  }, []);

  // Clean view zoom & pan
  const [zoom, setZoom] = useState<1 | 1.35 | 1.75>(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });
  const pointerDownPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const stageRef = useRef<HTMLDivElement>(null);

  // Honor requestedLoungeDrawer from other tabs (e.g. Battle KO -> Gear Up)
  useEffect(() => {
    if (requestedLoungeDrawer) {
      setDrawerTab(requestedLoungeDrawer);
      clearRequestedLoungeDrawer();
    }
  }, [requestedLoungeDrawer, clearRequestedLoungeDrawer]);

  // Reset zoom/pan and subtitle timer when exiting cleanView
  useEffect(() => {
    if (!cleanView) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      setCleanSubtitle(null);
      if (cleanSubtitleTimerRef.current) {
        window.clearTimeout(cleanSubtitleTimerRef.current);
        cleanSubtitleTimerRef.current = null;
      }
    }
  }, [cleanView]);

  const activeChar = getCharacterById(activeCharacterId) ?? CHARACTERS[0];
  const ownedChar = ownedCharacters[activeChar.id];
  const activeBg = getBackgroundById(activeBackgroundId) ?? BACKGROUNDS[0];

  const sortedCharacters = useMemo(
    () =>
      [...CHARACTERS].sort(
        (a, b) => Number(Boolean(ownedCharacters[b.id])) - Number(Boolean(ownedCharacters[a.id]))
      ),
    [ownedCharacters]
  );

  const lockedPreviewChar =
    lockedPreviewCharId && !ownedCharacters[lockedPreviewCharId]
      ? getCharacterById(lockedPreviewCharId)
      : undefined;

  const previewSkin = previewSkinId ? getSkinById(previewSkinId) : undefined;
  const displayChar =
    (previewSkin ? getCharacterById(previewSkin.characterId) : undefined) ??
    lockedPreviewChar ??
    activeChar;
  const displayOwnedChar = ownedCharacters[displayChar.id];
  const isLockedDisplay = !displayOwnedChar;

  const displaySkin =
    previewSkin ??
    (displayOwnedChar ? getSkinById(displayOwnedChar.equippedSkinId) : undefined) ??
    getSkinsForCharacter(displayChar.id)[0] ??
    SKINS[0];

  const activeStats = useMemo(() => {
    const weaponId = ownedChar?.equippedWeaponId ?? activeChar.signatureWeaponId;
    const weaponState = ownedWeapons[weaponId];
    return getCharacterStats(
      activeChar.id,
      ownedChar?.resonance ?? 1,
      ownedChar?.affectionLevel ?? 1,
      weaponId,
      weaponState?.overclock ?? 1,
      combatShardBonus,
      ownedChar?.level ?? 1,
      weaponState?.level ?? 1
    );
  }, [activeChar.id, activeChar.signatureWeaponId, ownedChar, ownedWeapons, combatShardBonus]);

  const affectionLevel = displayOwnedChar?.affectionLevel ?? 1;
  const affectionXp = displayOwnedChar?.affectionXp ?? 0;
  const requiredXp = getAffectionRequiredXp(affectionLevel);
  const affectionPct = Math.min(100, Math.round((affectionXp / Math.max(1, requiredXp)) * 100));

  // Owned skins belonging to unowned heroines (for previewing)
  const unownedHeroineOwnedSkins = useMemo(
    () =>
      SKINS.filter(
        (s) => ownedSkins.includes(s.id) && !ownedCharacters[s.characterId]
      ),
    [ownedSkins, ownedCharacters]
  );

  const statSummaryBar = (
    <div className="rounded-2xl p-2.5 bg-slate-900 text-white flex items-center justify-between gap-2 shadow-sm">
      <div className="flex items-center gap-3">
        <div>
          <div className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">LV</div>
          <div className="font-mono-num text-xs font-extrabold text-white">
            {ownedChar?.level ?? 1}
          </div>
        </div>
        <div>
          <div className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">ATK</div>
          <div className="font-mono-num text-xs font-extrabold text-sky-300">
            {activeStats.atk}
          </div>
        </div>
        <div>
          <div className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">MAX HP</div>
          <div className="font-mono-num text-xs font-extrabold text-emerald-300">
            {activeStats.maxHp}
          </div>
        </div>
        <div>
          <div className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">CRIT%</div>
          <div className="font-mono-num text-xs font-extrabold text-amber-300">
            {Math.round(activeStats.critRate * 100)}%
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1 flex-wrap justify-end shrink-0">
        {activeStats.isSync && (
          <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-sky-500 text-white">
            SYNC +{activeStats.syncBonusPct}%
          </span>
        )}
        {activeStats.affectionBonusPct > 0 && (
          <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-200 border border-rose-400/40">
            BOND +{activeStats.affectionBonusPct}%
            {activeStats.bondCritBonusPct > 0 ? ` · +${activeStats.bondCritBonusPct}% CRIT` : ''}
          </span>
        )}
      </div>
    </div>
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (cleanView && dragRef.current.active && zoom > 1) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      const maxOffset = (zoom - 1) * 160;
      setPan({
        x: Math.max(-maxOffset, Math.min(maxOffset, dragRef.current.origX + dx)),
        y: Math.max(-maxOffset, Math.min(maxOffset, dragRef.current.origY + dy)),
      });
      return;
    }

    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({ x: nx, y: ny });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
    if (!cleanView || zoom <= 1) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const spawnTapParticles = (clientX: number, clientY: number, zone: TouchZone) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const now = Date.now() + Math.random();
    const kinds: TapParticle['kind'][] =
      zone === 'head'
        ? ['heart', 'sparkle', 'heart', 'blush']
        : zone === 'torso'
        ? ['heart', 'blush', 'heart', 'sparkle']
        : ['sparkle', 'blush', 'heart', 'sparkle'];

    const spawned: TapParticle[] = kinds.map((kind, idx) => ({
      id: now + idx,
      x: x + (Math.random() - 0.5) * 24,
      y: y + (Math.random() - 0.5) * 16,
      kind,
      dx: (Math.random() - 0.5) * 52,
      dy: -36 - Math.random() * 44,
    }));

    setParticles((prev) => [...prev.slice(-16), ...spawned]);
    window.setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !spawned.some((s) => s.id === p.id)));
    }, 900);
  };

  const handleZoneTap = (zone: TouchZone, e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (cleanView) {
      const travel = Math.hypot(
        e.clientX - pointerDownPosRef.current.x,
        e.clientY - pointerDownPosRef.current.y
      );
      if (travel >= 6) return;
    }

    setBounceKey((k) => k + 1);
    spawnTapParticles(e.clientX, e.clientY, zone);

    if (!displayOwnedChar) {
      sfx.playTap();
      const line = previewSkin
        ? `Previewing ${displaySkin.name}. Recruit ${displayChar.name} in the Recruit tab to unlock full bond interactions!`
        : 'Locked — Recruit in the Summon banner to unlock interactions.';
      setDialogue({
        line,
        leveledUp: false,
        newLevel: 1,
      });
      if (cleanView) {
        setCleanSubtitle(line);
        if (cleanSubtitleTimerRef.current) window.clearTimeout(cleanSubtitleTimerRef.current);
        cleanSubtitleTimerRef.current = window.setTimeout(() => setCleanSubtitle(null), 2400);
      }
      return;
    }

    const res = interactLounge(displayChar.id, zone);
    sfx.playHeart();
    setDialogue(res);
    if (res.leveledUp) {
      sfx.playGemClaim();
      setBondToast({
        level: res.newLevel,
        gems: res.gemsAwarded,
        cores: res.coresAwarded,
        isMilestone: res.hitMilestone,
      });
      if (bondToastTimerRef.current) window.clearTimeout(bondToastTimerRef.current);
      bondToastTimerRef.current = window.setTimeout(() => setBondToast(null), 3400);
    }
    if (cleanView) {
      setCleanSubtitle(res.line);
      if (cleanSubtitleTimerRef.current) window.clearTimeout(cleanSubtitleTimerRef.current);
      cleanSubtitleTimerRef.current = window.setTimeout(() => setCleanSubtitle(null), 2400);
    }
  };

  const toggleDrawer = (tab: Exclude<LoungeDrawerTab, null>) => {
    sfx.playTap();
    setDrawerTab((curr) => (curr === tab ? null : tab));
  };

  const handleCycleCharacter = (dir: -1 | 1) => {
    if (sortedCharacters.length === 0) return;
    const currentIdx = sortedCharacters.findIndex((c) => c.id === displayChar.id);
    const safeIdx = currentIdx >= 0 ? currentIdx : 0;
    const next = sortedCharacters[(safeIdx + dir + sortedCharacters.length) % sortedCharacters.length];
    sfx.playTap();
    setPreviewSkinId(null);
    setDialogue(null);
    if (ownedCharacters[next.id]) {
      setLockedPreviewCharId(null);
      setActiveCharacter(next.id);
    } else {
      setLockedPreviewCharId(next.id);
    }
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        handlePointerUp();
        setParallax({ x: 0, y: 0 });
      }}
      className={`relative w-full h-full overflow-hidden select-none ${
        cleanView && zoom > 1 ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
    >
      {/* Zoomable / Pannable Scene Layer */}
      <motion.div
        animate={{
          scale: cleanView ? zoom : 1,
          x: cleanView ? pan.x : 0,
          y: cleanView ? pan.y : 0,
        }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
        className="absolute inset-0 origin-center"
      >
        {/* Full-bleed Background with Opposite Parallax */}
        <motion.img
          key={activeBg.id}
          src={activeBg.image}
          alt={activeBg.name}
          initial={{ opacity: 0.4 }}
          animate={{
            opacity: 1,
            x: parallax.x * -12,
            y: parallax.y * -8,
            scale: 1.07,
          }}
          transition={{
            opacity: { duration: 0.35 },
            x: { type: 'spring', stiffness: 120, damping: 24 },
            y: { type: 'spring', stiffness: 120, damping: 24 },
          }}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          draggable={false}
        />

        {/* Airy bright Blue Archive ambient veil */}
        <div className="absolute inset-0 bg-gradient-to-b from-sky-100/20 via-transparent to-slate-900/25 dark:from-slate-950/30 dark:via-transparent dark:to-slate-950/55 pointer-events-none" />

        {/* Soft Floating Light Motes */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {MOTES.map((m) => (
            <motion.span
              key={m.id}
              style={{ left: m.left, top: m.top, width: m.size, height: m.size }}
              animate={{
                y: [0, -24, 0],
                opacity: [0.25, 0.75, 0.25],
              }}
              transition={{
                duration: m.duration,
                delay: m.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="absolute rounded-full bg-white/80 dark:bg-sky-200/80 blur-[1px] shadow-[0_0_10px_rgba(255,255,255,0.9)]"
            />
          ))}
        </div>

        {/* Lv. 5+ Heart-Halo Aura Behind Character */}
        {affectionLevel >= 5 && !previewSkin && (
          <motion.div
            animate={{ scale: [1, 1.06, 1], opacity: [0.45, 0.72, 0.45] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-1/2 bottom-[14%] -translate-x-1/2 w-[300px] h-[300px] rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(244,114,182,0.34) 0%, rgba(56,189,248,0.22) 48%, transparent 72%)',
            }}
          />
        )}

        {/* 88%-height Transparent Character Cutout */}
        <motion.div
          animate={{
            x: parallax.x * 14,
            y: parallax.y * 8,
          }}
          transition={{ type: 'spring', stiffness: 150, damping: 22 }}
          className="absolute inset-x-0 bottom-0 h-[88%] flex items-end justify-center pointer-events-none"
        >
          <motion.div
            key={`${displaySkin.id}-${bounceKey}`}
            initial={bounceKey > 0 ? { scaleY: 0.96, scaleX: 1.03, y: 6 } : { opacity: 0, y: 12 }}
            animate={{ scaleY: 1, scaleX: 1, y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 380, damping: 18 }}
            className="relative h-full w-full flex items-end justify-center"
          >
            <img
              src={displaySkin.image}
              alt={`${displayChar.name} - ${displaySkin.name}`}
              className={`h-full w-auto max-w-none object-contain object-bottom animate-breathe drop-shadow-[0_12px_28px_rgba(15,23,42,0.28)] transition-[filter,opacity] duration-300 ${
                isLockedDisplay ? 'grayscale brightness-90 opacity-85' : ''
              }`}
              draggable={false}
            />

            {/* 3 Invisible Touch Zones (Head, Torso, Lower) */}
            <div className="pointer-events-auto absolute inset-y-0 left-1/2 -translate-x-1/2 w-[62%] flex flex-col">
              <button
                type="button"
                aria-label="Touch head"
                onClick={(e) => handleZoneTap('head', e)}
                className="h-[28%] w-full bg-transparent focus:outline-none cursor-pointer"
              />
              <button
                type="button"
                aria-label="Touch torso"
                onClick={(e) => handleZoneTap('torso', e)}
                className="h-[34%] w-full bg-transparent focus:outline-none cursor-pointer"
              />
              <button
                type="button"
                aria-label="Touch lower"
                onClick={(e) => handleZoneTap('lower', e)}
                className="h-[38%] w-full bg-transparent focus:outline-none cursor-pointer"
              />
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Tap Particles (Heart / Blush / Sparkle) */}
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ x: p.x, y: p.y, scale: 0.5, opacity: 1 }}
            animate={{ x: p.x + p.dx, y: p.y + p.dy, scale: 1.15, opacity: 0 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
          >
            {p.kind === 'heart' && (
              <Heart className="w-5 h-5 text-rose-400 fill-rose-400 drop-shadow-[0_2px_6px_rgba(244,63,94,0.45)]" />
            )}
            {p.kind === 'sparkle' && (
              <Sparkles className="w-4 h-4 text-sky-400 drop-shadow-[0_2px_6px_rgba(56,189,248,0.5)]" />
            )}
            {p.kind === 'blush' && (
              <span className="block w-5 h-2.5 rounded-full bg-rose-300/80 blur-[2px]" />
            )}
          </motion.div>
        ))}
      </div>

      {/* Left / Right Edge Character Cycle Arrows */}
      {!cleanView && (
        <>
          <button
            type="button"
            aria-label="Previous character"
            onClick={() => handleCycleCharacter(-1)}
            className="absolute left-2 top-[44%] -translate-y-1/2 z-30 w-9 h-14 rounded-full glass-pill flex items-center justify-center text-slate-700 hover:text-slate-950 active:scale-90 transition opacity-85 hover:opacity-100"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            aria-label="Next character"
            onClick={() => handleCycleCharacter(1)}
            className="absolute right-2 top-[44%] -translate-y-1/2 z-30 w-9 h-14 rounded-full glass-pill flex items-center justify-center text-slate-700 hover:text-slate-950 active:scale-90 transition opacity-85 hover:opacity-100"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Preview Mode Banner (when previewSkinId is set) */}
      <AnimatePresence>
        {!cleanView && previewSkin && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute top-3 left-3 z-30 glass-pill rounded-full pl-3 pr-1.5 py-1 flex items-center gap-2 max-w-[235px]"
          >
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
            <span className="text-[11px] font-bold text-slate-800 truncate">
              Preview: {previewSkin.name}
            </span>
            <button
              type="button"
              onClick={() => {
                sfx.playTap();
                setPreviewSkinId(null);
              }}
              className="px-2 py-0.5 rounded-full bg-slate-900 dark:bg-sky-500 text-white text-[10px] font-bold hover:bg-slate-800 dark:hover:bg-sky-400 transition shrink-0"
            >
              Exit
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bond Level-Up Reward Toast */}
      <AnimatePresence>
        {!cleanView && bondToast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.94 }}
            className={`pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-40 rounded-2xl px-3.5 py-2 glass-panel-strong border flex flex-col items-center text-center shadow-lg max-w-[290px] ${
              bondToast.isMilestone
                ? 'border-amber-400/80 ring-1 ring-amber-400/50'
                : 'border-rose-300/80'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.16em] uppercase text-rose-600">
              <Heart className="w-3 h-3 fill-rose-500 text-rose-500" />
              <span>
                {bondToast.isMilestone
                  ? `MILESTONE BOND LV.${bondToast.level}!`
                  : `BOND LV.${bondToast.level} REACHED!`}
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-[11px] font-mono-num font-bold text-slate-800 whitespace-nowrap">
              <span className="text-sky-600">+{bondToast.gems} Gems</span>
              <span>·</span>
              <span className="text-violet-600">+{bondToast.cores} Cores</span>
              <span>·</span>
              <span className="text-emerald-600">
                +3% ATK/HP{bondToast.isMilestone ? ' +1% CRIT' : ''}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top-Right HUD: Clean View Toggle Only */}
      {!cleanView && (
        <div className="absolute top-3 right-3 z-30 flex flex-col items-end gap-2">
          <button
            type="button"
            aria-label="Clean View"
            onClick={() => {
              sfx.playTap();
              setDrawerTab(null);
              setCleanView(true);
            }}
            className="glass-pill rounded-full px-3.5 py-2 flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-950 active:scale-95 transition"
          >
            <Eye className="w-4 h-4 text-sky-500" />
            <span>Clean</span>
          </button>
        </div>
      )}

      {/* Clean View Auto-Fading Subtitle Pill */}
      <AnimatePresence>
        {cleanView && cleanSubtitle && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.22 }}
            className="pointer-events-none absolute bottom-[68px] inset-x-4 z-40 flex justify-center"
          >
            <div className="glass-panel-strong rounded-2xl px-3.5 py-2 max-w-[360px] text-center shadow-lg">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400 mr-1.5">
                {displayChar.name}
              </span>
              <span className="text-xs font-medium text-slate-800">{cleanSubtitle}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clean View Minimal Zoom + Restore Bar */}
      <AnimatePresence>
        {cleanView && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="absolute bottom-5 left-1/2 -translate-x-1/2 z-40 glass-pill rounded-full px-2 py-1.5 flex items-center gap-1.5"
          >
            <ZoomIn className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 ml-1.5 mr-0.5" />
            {([1, 1.35, 1.75] as const).map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => {
                  sfx.playTap();
                  setZoom(z);
                  if (z === 1) setPan({ x: 0, y: 0 });
                }}
                className={`px-2.5 py-1 rounded-full font-mono-num text-[11px] font-bold transition ${
                  zoom === z
                    ? 'bg-slate-900 dark:bg-sky-500 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-white/60 dark:text-slate-300 dark:hover:bg-slate-800/80'
                }`}
              >
                {z.toFixed(z === 1 ? 1 : 2)}x
              </button>
            ))}
            <div className="w-px h-4 bg-slate-300/80 dark:bg-slate-700 mx-0.5" />
            <button
              type="button"
              aria-label="Exit Clean View"
              onClick={() => {
                sfx.playTap();
                setCleanView(false);
              }}
              className="px-2.5 py-1 rounded-full bg-sky-500 text-white text-[11px] font-bold flex items-center gap-1 hover:bg-sky-600 transition"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>HUD</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-Left Vertical Icon-Only Trigger Stack (expands active pill to show text) */}
      {!cleanView && (
        <motion.div
          animate={{ bottom: drawerTab ? '57.5%' : '54px' }}
          transition={{ type: 'spring', stiffness: 340, damping: 32 }}
          className="absolute left-3 z-40 flex flex-col items-start gap-2 pointer-events-none"
        >
          {(
            [
              { id: 'character', label: 'CHARACTER', icon: Users },
              { id: 'skins', label: 'SKINS', icon: Sparkles },
              { id: 'equip', label: 'EQUIP', icon: Swords },
              { id: 'bg', label: 'BG', icon: ImageIcon },
            ] as const
          ).map((btn) => {
            const Icon = btn.icon;
            const active = drawerTab === btn.id;
            return (
              <motion.button
                key={btn.id}
                type="button"
                layout
                aria-label={btn.label}
                onClick={() => toggleDrawer(btn.id)}
                transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                className={`pointer-events-auto h-11 rounded-full flex items-center justify-center transition-colors active:scale-95 ${
                  active
                    ? 'px-3.5 gap-2 bg-slate-900 text-white shadow-md'
                    : 'w-11 glass-pill text-slate-700 hover:text-slate-950'
                }`}
              >
                <Icon
                  className={`w-5 h-5 shrink-0 ${
                    active ? 'text-sky-400' : 'text-sky-600'
                  }`}
                />
                {active && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    className="text-[11px] font-extrabold tracking-wider whitespace-nowrap overflow-hidden"
                  >
                    {btn.label}
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </motion.div>
      )}

      {/* Ultra-Translucent Dialogue Box (tucked beside vertical icon stack above nav bar) */}
      {!cleanView && (
        <div className="absolute left-[66px] right-3 bottom-[54px] z-30 pointer-events-none">
          <AnimatePresence>
            {!drawerTab && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="pointer-events-auto glass-dialogue rounded-2xl p-2.5"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-display text-sm font-extrabold text-slate-900 truncate drop-shadow-[0_1px_1px_rgba(255,255,255,0.6)] dark:drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                      {displayChar.name}
                    </span>
                    <span
                      className={`text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-md border ${
                        ELEMENT_PILL_STYLE[displayChar.element]
                      }`}
                    >
                      {displayChar.element}
                    </span>
                    {dialogue?.leveledUp && (
                      <span className="text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-rose-500 text-white animate-bounce">
                        BOND UP!
                      </span>
                    )}
                  </div>

                  {/* Bond Level + Progress Bar or Locked Badge */}
                  {isLockedDisplay ? (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-900/15 dark:bg-slate-800/90 text-[9px] font-extrabold tracking-wider uppercase text-slate-700 dark:text-slate-200">
                        <Lock className="w-2.5 h-2.5" />
                        LOCKED
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playTap();
                          setActiveTab('recruit');
                        }}
                        className="px-2 py-0.5 rounded-full bg-sky-500 text-white text-[9px] font-extrabold tracking-wider uppercase hover:bg-sky-400 active:scale-95 transition"
                      >
                        Recruit
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                      <span className="font-mono-num text-[10px] font-extrabold text-slate-800">
                        LV.{displayOwnedChar?.affectionLevel ?? 1}
                      </span>
                      <div className="w-10 h-1.5 rounded-full bg-slate-200/80 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-sky-400 to-rose-400 transition-all duration-300"
                          style={{ width: `${displayOwnedChar ? affectionPct : 0}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <p className="text-xs leading-relaxed text-slate-800 font-medium drop-shadow-[0_1px_1px_rgba(255,255,255,0.55)] dark:drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                  {dialogue?.line ??
                    (isLockedDisplay
                      ? 'Unowned Heroine — Summon in Recruit to unlock outfits, voice lines, and battle deployment.'
                      : `Tap ${displayChar.name} to interact, or customize her outfit, weapon, and lounge backdrop.`)}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ~36% Height Slide-Up Frosted Drawer */}
      <AnimatePresence>
        {!cleanView && drawerTab && (
          <motion.div
            initial={{ y: '100%', opacity: 0.6 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.6 }}
            transition={{ type: 'spring', stiffness: 340, damping: 32 }}
            className="absolute inset-x-0 bottom-0 h-[56%] z-40 glass-panel-strong rounded-t-3xl border-t border-white dark:border-slate-700/80 flex flex-col overflow-hidden pb-[54px]"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200/70 shrink-0 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-1.5 h-4 rounded-full bg-sky-500 shrink-0" />
                <span className="font-display text-xs font-extrabold tracking-widest uppercase text-slate-800 truncate">
                  {drawerTab === 'character' && 'Select & Level Up'}
                  {drawerTab === 'skins' && `Wardrobe · ${displayChar.name}`}
                  {drawerTab === 'equip' && 'Armory & Upgrade'}
                  {drawerTab === 'bg' && 'Lounge Backdrop'}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {(drawerTab === 'character' || drawerTab === 'equip') && (
                  <div className="glass-pill rounded-full px-2.5 py-1 flex items-center gap-1 border border-violet-300/60">
                    <Cpu className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                    <span className="font-mono-num text-[11px] font-extrabold text-slate-900">
                      {aetherCores.toLocaleString()}
                    </span>
                    <span className="text-[9px] font-bold text-slate-500 uppercase">CORES</span>
                  </div>
                )}
                <button
                  type="button"
                  aria-label="Close drawer"
                  onClick={() => {
                    sfx.playTap();
                    setDrawerTab(null);
                  }}
                  className="w-7 h-7 rounded-full bg-slate-200/70 hover:bg-slate-300/70 flex items-center justify-center text-slate-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto no-scrollbar p-2.5 space-y-1.5">
              {drawerTab === 'character' && (
                <>
                  {statSummaryBar}

                  {CHARACTERS.map((char) => {
                    const owned = ownedCharacters[char.id];
                    const isSelected = displayChar.id === char.id;
                    const thumbSkin = owned
                      ? getSkinById(owned.equippedSkinId)
                      : getSkinsForCharacter(char.id)[0];
                    const charLvl = owned?.level ?? 1;
                    const lvlCost = getCharacterLevelUpCost(charLvl);
                    const useGemsFallback = aetherCores < lvlCost.cores;

                    return (
                      <div
                        key={char.id}
                        onClick={() => {
                          sfx.playTap();
                          setPreviewSkinId(null);
                          if (owned) {
                            setLockedPreviewCharId(null);
                            setActiveCharacter(char.id);
                          } else {
                            setLockedPreviewCharId(char.id);
                          }
                        }}
                        className={`rounded-2xl p-2 border flex items-center justify-between gap-2 transition cursor-pointer ${
                          isSelected
                            ? 'bg-sky-50/90 border-sky-400/70 shadow-sm'
                            : owned
                            ? 'bg-white/75 border-white hover:bg-white'
                            : 'bg-slate-100/70 border-slate-200/80 opacity-85'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-11 h-11 rounded-xl bg-slate-200/70 overflow-hidden shrink-0 flex items-end justify-center">
                            {thumbSkin ? (
                              <img
                                src={thumbSkin.image}
                                alt={char.name}
                                className="h-full w-auto object-contain"
                              />
                            ) : (
                              <User className="w-5 h-5 text-slate-400 m-auto" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-display text-sm font-extrabold text-slate-900 truncate">
                                {char.name}
                              </span>
                              {owned && (
                                <span className="font-mono-num text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-slate-900 text-white">
                                  LV.{charLvl}
                                </span>
                              )}
                              <span
                                className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded border ${
                                  ELEMENT_PILL_STYLE[char.element]
                                }`}
                              >
                                {char.element}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {owned
                                ? `Bond Lv.${owned.affectionLevel} · R${owned.resonance}`
                                : `${char.title} · Locked`}
                            </div>
                          </div>
                        </div>

                        {owned ? (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                const res = levelUpCharacter(char.id);
                                if (res.ok) {
                                  sfx.playGemClaim();
                                } else {
                                  sfx.playTap();
                                  setShopOpen(true);
                                }
                              }}
                              className={`px-2 py-1 rounded-full text-[10px] font-extrabold flex items-center gap-1 active:scale-95 transition border ${
                                useGemsFallback
                                  ? 'bg-sky-500/15 text-sky-700 border-sky-400/50 hover:bg-sky-500/25'
                                  : 'bg-violet-500/15 text-violet-700 border-violet-400/50 hover:bg-violet-500/25'
                              }`}
                            >
                              <ArrowUp className="w-3 h-3" />
                              {useGemsFallback ? (
                                <Gem className="w-3 h-3 text-sky-500" />
                              ) : (
                                <Cpu className="w-3 h-3 text-violet-600" />
                              )}
                              <span className="font-mono-num">
                                {useGemsFallback ? lvlCost.gemFallback : lvlCost.cores}
                              </span>
                            </button>

                            {isSelected ? (
                              <span className="px-2 py-1 rounded-full bg-sky-500 text-white text-[10px] font-bold flex items-center gap-1">
                                <Check className="w-3 h-3" />
                              </span>
                            ) : (
                              <span className="px-2 py-1 rounded-full bg-slate-900/10 text-slate-700 text-[10px] font-bold">
                                Select
                              </span>
                            )}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              sfx.playTap();
                              setDrawerTab(null);
                              setActiveTab('recruit');
                            }}
                            className="px-2.5 py-1 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center gap-1 shrink-0"
                          >
                            <Lock className="w-3 h-3" /> Recruit
                          </button>
                        )}
                      </div>
                    );
                  })}
                </>
              )}

              {drawerTab === 'skins' && (
                <>
                  {getSkinsForCharacter(displayChar.id).map((skin) => {
                    const isSkinOwned = ownedSkins.includes(skin.id);
                    const isCharOwned = Boolean(displayOwnedChar);
                    const isEquipped =
                      isCharOwned && displayOwnedChar!.equippedSkinId === skin.id && !previewSkinId;
                    const isPreviewing = displaySkin.id === skin.id && !isEquipped;

                    return (
                      <div
                        key={skin.id}
                        onClick={() => {
                          sfx.playTap();
                          if (isCharOwned && isSkinOwned) {
                            setPreviewSkinId(null);
                            equipSkin(displayChar.id, skin.id);
                          } else if (!isCharOwned && skin.isDefault) {
                            setLockedPreviewCharId(displayChar.id);
                            setPreviewSkinId(null);
                          } else {
                            if (!isCharOwned) {
                              setLockedPreviewCharId(displayChar.id);
                            }
                            setPreviewSkinId(previewSkinId === skin.id ? null : skin.id);
                          }
                        }}
                        className={`rounded-2xl p-2.5 border flex items-center justify-between gap-2.5 cursor-pointer transition ${
                          isEquipped || isPreviewing
                            ? 'bg-sky-50/90 dark:bg-sky-950/75 border-sky-400/70 dark:border-sky-400/60'
                            : 'bg-white/75 border-white hover:bg-white dark:bg-slate-900/75 dark:border-slate-700/75 dark:hover:bg-slate-800/90'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800/90 overflow-hidden shrink-0 flex items-end justify-center">
                            <img
                              src={skin.image}
                              alt={skin.name}
                              className="h-full w-auto object-contain"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-display text-sm font-bold text-slate-900 truncate">
                                {skin.name}
                              </span>
                              <span
                                className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded border ${
                                  RARITY_BADGE_STYLE[skin.rarity]
                                }`}
                              >
                                {skin.rarity}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {skin.subtitle}
                            </div>
                          </div>
                        </div>

                        {isCharOwned && isSkinOwned ? (
                          isEquipped ? (
                            <span className="px-2.5 py-1 rounded-full bg-sky-500 text-white text-[10px] font-bold shrink-0">
                              Equipped
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full bg-slate-900 dark:bg-slate-700 text-white text-[10px] font-bold shrink-0">
                              Equip
                            </span>
                          )
                        ) : (
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                              isPreviewing
                                ? 'bg-amber-500 text-white'
                                : isSkinOwned && !isCharOwned
                                ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-400/40'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {isPreviewing
                              ? 'Previewing'
                              : isSkinOwned && !isCharOwned
                              ? 'Owned · Preview'
                              : 'Preview'}
                          </span>
                        )}
                      </div>
                    );
                  })}

                  {unownedHeroineOwnedSkins.filter((s) => s.characterId !== displayChar.id).length >
                    0 && (
                    <div className="pt-2">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 px-1 mb-1.5">
                        Owned Skins (Unowned Heroines · Preview)
                      </div>
                      <div className="space-y-1.5">
                        {unownedHeroineOwnedSkins
                          .filter((s) => s.characterId !== displayChar.id)
                          .map((skin) => {
                            const owner = getCharacterById(skin.characterId);
                            const isPreviewing = previewSkinId === skin.id;
                            return (
                              <div
                                key={skin.id}
                                onClick={() => {
                                  sfx.playTap();
                                  setLockedPreviewCharId(skin.characterId);
                                  setPreviewSkinId(isPreviewing ? null : skin.id);
                                }}
                                className={`rounded-2xl p-2.5 border flex items-center justify-between gap-2.5 cursor-pointer transition ${
                                  isPreviewing
                                    ? 'bg-amber-50/90 dark:bg-amber-950/60 border-amber-400/70 dark:border-amber-400/60'
                                    : 'bg-white/75 border-white hover:bg-white dark:bg-slate-900/75 dark:border-slate-700/75 dark:hover:bg-slate-800/90'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800/90 overflow-hidden shrink-0 flex items-end justify-center">
                                    <img
                                      src={skin.image}
                                      alt={skin.name}
                                      className="h-full w-auto object-contain"
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-slate-900 truncate">
                                      {owner?.name}: {skin.name}
                                    </div>
                                    <div className="text-[10px] text-amber-700 dark:text-amber-300 font-semibold">
                                      Owned Skin · Recruit {owner?.name} to equip
                                    </div>
                                  </div>
                                </div>
                                <span
                                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                                    isPreviewing
                                      ? 'bg-amber-500 text-white'
                                      : 'bg-slate-900 dark:bg-slate-700 text-white'
                                  }`}
                                >
                                  {isPreviewing ? 'Clear' : 'Preview'}
                                </span>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}
                </>
              )}

              {drawerTab === 'equip' && (
                <>
                  {statSummaryBar}

                  {WEAPONS.filter((w) => ownedWeapons[w.id]).map((w) => {
                    const wState = ownedWeapons[w.id];
                    const wLevel = wState.level ?? 1;
                    const effectiveAtk = getEffectiveWeaponAtk(w, wState.overclock, wLevel);
                    const wCost = getWeaponLevelUpCost(wLevel, w.rarity);
                    const useGemsFallback = aetherCores < wCost.cores;
                    const isEquipped = ownedChar?.equippedWeaponId === w.id;
                    const isSync = w.syncCharacterId === activeChar.id;

                    return (
                      <div
                        key={w.id}
                        onClick={() => {
                          sfx.playTap();
                          equipWeapon(activeChar.id, w.id);
                        }}
                        className={`rounded-2xl p-2 border flex items-center justify-between gap-2 cursor-pointer transition ${
                          isEquipped
                            ? 'bg-sky-50/90 border-sky-400/70'
                            : 'bg-white/75 border-white hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-11 h-11 rounded-xl bg-slate-900 p-1.5 shrink-0 flex items-center justify-center">
                            <WeaponArt id={w.id} className="w-full h-full" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
                              <span className="font-display text-xs font-extrabold text-slate-900 truncate">
                                {w.name}
                              </span>
                              <span className="font-mono-num text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-slate-900 text-white shrink-0">
                                LV.{wLevel}
                              </span>
                              <span
                                className={`text-[9px] font-extrabold px-1 py-0.2 rounded border shrink-0 ${
                                  RARITY_BADGE_STYLE[w.rarity]
                                }`}
                              >
                                {w.rarity}
                              </span>
                              {isSync && (
                                <span className="text-[8px] font-extrabold uppercase px-1 py-0.2 rounded bg-sky-500 text-white shrink-0">
                                  SYNC
                                </span>
                              )}
                            </div>
                            <div className="font-mono-num text-[10px] text-slate-500">
                              O{wState.overclock} · ATK +{effectiveAtk} · CRIT +{Math.round(w.critBonus * 100)}%
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const res = levelUpWeapon(w.id);
                              if (res.ok) {
                                sfx.playGemClaim();
                              } else {
                                sfx.playTap();
                                setShopOpen(true);
                              }
                            }}
                            className={`px-2 py-1 rounded-full text-[10px] font-extrabold flex items-center gap-1 active:scale-95 transition border ${
                              useGemsFallback
                                ? 'bg-sky-500/15 text-sky-700 border-sky-400/50 hover:bg-sky-500/25'
                                : 'bg-violet-500/15 text-violet-700 border-violet-400/50 hover:bg-violet-500/25'
                            }`}
                          >
                            <ArrowUp className="w-3 h-3" />
                            {useGemsFallback ? (
                              <Gem className="w-3 h-3 text-sky-500" />
                            ) : (
                              <Cpu className="w-3 h-3 text-violet-600" />
                            )}
                            <span className="font-mono-num">
                              {useGemsFallback ? wCost.gemFallback : wCost.cores}
                            </span>
                          </button>

                          {isEquipped ? (
                            <span className="px-2 py-1 rounded-full bg-sky-500 text-white text-[10px] font-bold">
                              Equipped
                            </span>
                          ) : (
                            <span className="px-2 py-1 rounded-full bg-slate-900 text-white text-[10px] font-bold">
                              Equip
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </>
              )}

              {drawerTab === 'bg' &&
                BACKGROUNDS.map((bg) => {
                  const isActive = activeBg.id === bg.id;
                  return (
                    <div
                      key={bg.id}
                      onClick={() => {
                        sfx.playTap();
                        setActiveBackground(bg.id);
                      }}
                      className={`rounded-2xl p-2 border flex items-center justify-between gap-2.5 cursor-pointer transition ${
                        isActive
                          ? 'bg-sky-50/90 dark:bg-sky-950/75 border-sky-400/70 dark:border-sky-400/60'
                          : 'bg-white/75 border-white hover:bg-white dark:bg-slate-900/75 dark:border-slate-700/75 dark:hover:bg-slate-800/90'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={bg.image}
                          alt={bg.name}
                          className="w-16 h-10 rounded-xl object-cover shrink-0 border border-white dark:border-slate-700"
                        />
                        <div className="min-w-0">
                          <div className="font-display text-xs font-extrabold text-slate-900 truncate">
                            {bg.name}
                          </div>
                          <div className="text-[10px] text-slate-500 truncate">{bg.tag}</div>
                        </div>
                      </div>

                      {isActive ? (
                        <span className="px-2.5 py-1 rounded-full bg-sky-500 text-white text-[10px] font-bold shrink-0">
                          Active
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-slate-900/10 dark:bg-slate-800 text-slate-700 dark:text-slate-200 dark:border dark:border-slate-700 text-[10px] font-bold shrink-0">
                          Apply
                        </span>
                      )}
                    </div>
                  );
                })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Lounge;
