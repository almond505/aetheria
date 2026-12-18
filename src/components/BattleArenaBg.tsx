import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ELEMENT_META, type ElementType } from '../data/roster';

interface BattleArenaBgProps {
  bossElement: ElementType;
  charElement: ElementType;
  isWarning: boolean;
  evadeFlash: boolean;
  isUltimate: boolean;
  isKo: boolean;
}

const AMBIENT_MOTES = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  left: `${8 + ((i * 8.1) % 84)}%`,
  top: `${12 + ((i * 11.3) % 62)}%`,
  size: 3 + (i % 3) * 2,
  duration: 3.6 + (i % 4) * 0.8,
  delay: (i * 0.35) % 2.5,
}));

export const BattleArenaBg: React.FC<BattleArenaBgProps> = ({
  bossElement,
  charElement,
  isWarning,
  evadeFlash,
  isUltimate,
  isKo,
}) => {
  const isPrismBoss = bossElement === 'prism';
  const isCryoBoss = bossElement === 'cryo';
  const charMeta = ELEMENT_META[charElement];
  const bossMeta = ELEMENT_META[bossElement];
  const arenaImage = isPrismBoss
    ? '/assets/bgs/arena_sovereign.jpg'
    : '/assets/bgs/arena_valkyrie.jpg';

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-0 bg-slate-900">
      {/* Generated Anime Battle Arena Background */}
      <AnimatePresence mode="wait">
        <motion.img
          key={`${arenaImage}-${bossElement}`}
          src={arenaImage}
          alt={
            isPrismBoss
              ? 'Celestial Sanctum Battle Arena'
              : isCryoBoss
              ? 'Frost Sky-Citadel Battle Arena'
              : 'Sky-Citadel Battle Arena'
          }
          initial={{ opacity: 0.4, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0.4 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="absolute inset-0 w-full h-full object-cover object-center"
          draggable={false}
        />
      </AnimatePresence>

      {/* Subtle Frosted Legibility & Atmospheric Veil */}
      <div
        className="absolute inset-0 transition-colors duration-500"
        style={{
          background: isPrismBoss
            ? 'linear-gradient(180deg, rgba(240,249,255,0.22) 0%, rgba(15,23,42,0.08) 45%, rgba(15,23,42,0.28) 100%)'
            : isCryoBoss
            ? 'linear-gradient(180deg, rgba(224,242,254,0.34) 0%, rgba(186,230,253,0.12) 45%, rgba(15,23,42,0.18) 100%)'
            : 'linear-gradient(180deg, rgba(248,250,252,0.28) 0%, rgba(255,255,255,0.08) 45%, rgba(15,23,42,0.22) 100%)',
        }}
      />

      {/* Boss & Heroine Reactive Ground Rings */}
      <div className="absolute inset-x-0 bottom-0 h-[56%] pointer-events-none">
        {isWarning && (
          <div
            className="absolute top-[14%] left-1/2 -translate-x-1/2 w-[230px] h-[72px] rounded-full border-2 border-rose-500 animate-pulse"
            style={{
              boxShadow: '0 0 32px rgba(244,63,94,0.55), inset 0 0 18px rgba(245,158,11,0.35)',
            }}
          />
        )}
        <div
          className="absolute bottom-[22%] left-1/2 -translate-x-1/2 w-[250px] h-[76px] rounded-full border transition-all duration-300 opacity-75"
          style={{
            borderColor: charMeta.border,
            boxShadow: `0 0 26px ${charMeta.badgeBg}`,
          }}
        />
      </div>

      {/* Ambient Floating Motes */}
      {AMBIENT_MOTES.map((m) => (
        <motion.div
          key={m.id}
          animate={{
            y: [0, -18, 0],
            opacity: [0.25, 0.75, 0.25],
          }}
          transition={{
            duration: m.duration,
            delay: m.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute rounded-full"
          style={{
            left: m.left,
            top: m.top,
            width: m.size,
            height: m.size,
            backgroundColor: m.id % 2 === 0 ? bossMeta.color : charMeta.color,
            boxShadow: `0 0 8px ${m.id % 2 === 0 ? bossMeta.color : charMeta.color}`,
          }}
        />
      ))}

      {/* Warning State: Diagonal Crimson-Gold Hazard Beams */}
      <AnimatePresence>
        {isWarning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.22, 0.55, 0.22] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, repeat: Infinity }}
            className="absolute inset-0"
            style={{
              background:
                'repeating-linear-gradient(-28deg, transparent, transparent 28px, rgba(244,63,94,0.14) 29px, rgba(245,158,11,0.1) 34px, transparent 36px)',
            }}
          />
        )}
      </AnimatePresence>

      {/* Evade Flash: Expanding Icy-Cyan Matrix Ripple */}
      <AnimatePresence>
        {evadeFlash && (
          <motion.div
            initial={{ scale: 0.3, opacity: 0.9 }}
            animate={{ scale: 2.1, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="absolute bottom-[24%] left-1/2 -translate-x-1/2 w-56 h-56 rounded-full border-2 border-sky-400 shadow-[0_0_40px_rgba(56,189,248,0.6)]"
          />
        )}
      </AnimatePresence>

      {/* Ultimate State: Converging Elemental Speedlines */}
      <AnimatePresence>
        {isUltimate && (
          <motion.div
            initial={{ opacity: 0, scale: 1.15 }}
            animate={{ opacity: 0.75, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0"
            style={{
              background: `repeating-conic-gradient(from 0deg at 50% 45%, transparent 0deg 8deg, ${charMeta.badgeBg} 9deg 11deg, transparent 12deg 18deg)`,
            }}
          />
        )}
      </AnimatePresence>

      {/* KO State: Soft Velvety Rose-Twilight Spotlight Behind Heroine */}
      <AnimatePresence>
        {isKo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 62%, rgba(251, 113, 133, 0.32) 0%, rgba(15, 23, 42, 0.42) 72%)',
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default BattleArenaBg;
