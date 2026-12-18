import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ELEMENT_META, type ElementType } from '../data/roster';

export interface BattleArenaBgProps {
  bossElement: ElementType;
  charElement: ElementType;
  isWarning: boolean;
  evadeFlash: boolean;
  isUltimate: boolean;
  ultReady: boolean;
  isKo: boolean;
  bossHpPct: number;
  hitPulse: number;
  cameraPunch: boolean;
}

const WEATHER_PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${5 + ((i * 5.4) % 90)}%`,
  top: `${10 + ((i * 9.7) % 72)}%`,
  size: 4 + (i % 4) * 2,
  duration: 2.8 + (i % 5) * 0.75,
  delay: (i * 0.27) % 2.4,
  driftX: (i % 2 === 0 ? 1 : -1) * (10 + (i % 3) * 8),
}));

const OVERDRIVE_STREAKS = Array.from({ length: 8 }, (_, i) => ({
  id: i,
  left: `${10 + i * 11}%`,
  height: 55 + (i % 3) * 30,
  duration: 1.1 + (i % 4) * 0.25,
  delay: i * 0.16,
}));

export const BattleArenaBg: React.FC<BattleArenaBgProps> = ({
  bossElement,
  charElement,
  isWarning,
  evadeFlash,
  isUltimate,
  ultReady,
  isKo,
  bossHpPct,
  hitPulse,
  cameraPunch,
}) => {
  const isPrismBoss = bossElement === 'prism';
  const isCryoBoss = bossElement === 'cryo';
  const isOverdrive = bossHpPct < 50 && !isKo;
  const charMeta = ELEMENT_META[charElement];
  const bossMeta = ELEMENT_META[bossElement];
  const arenaImage = isPrismBoss
    ? '/assets/bgs/arena_sovereign.jpg'
    : '/assets/bgs/arena_valkyrie.jpg';

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-0 bg-slate-950">
      {/* LAYER A: Living Camera & Volumetric Lighting */}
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
          initial={{ opacity: 0.45, scale: 1.04 }}
          animate={
            cameraPunch
              ? { opacity: 1, scale: 1.09, x: 0, y: -4 }
              : {
                  opacity: 1,
                  scale: [1.03, 1.065, 1.03],
                  x: [-4, 4, -4],
                  y: [0, -5, 0],
                }
          }
          exit={{ opacity: 0.4 }}
          transition={
            cameraPunch
              ? { duration: 0.14, ease: 'easeOut' }
              : {
                  opacity: { duration: 0.45, ease: 'easeOut' },
                  scale: { duration: 11, repeat: Infinity, ease: 'easeInOut' },
                  x: { duration: 14, repeat: Infinity, ease: 'easeInOut' },
                  y: { duration: 9, repeat: Infinity, ease: 'easeInOut' },
                }
          }
          className="absolute inset-0 w-full h-full object-cover object-center will-change-transform"
          draggable={false}
        />
      </AnimatePresence>

      {/* Subtle Frosted Legibility & Atmospheric Veil */}
      <div
        className="absolute inset-0 transition-colors duration-500"
        style={{
          background: isPrismBoss
            ? 'linear-gradient(180deg, rgba(240,249,255,0.2) 0%, rgba(15,23,42,0.08) 45%, rgba(15,23,42,0.32) 100%)'
            : isCryoBoss
            ? 'linear-gradient(180deg, rgba(224,242,254,0.32) 0%, rgba(186,230,253,0.1) 45%, rgba(15,23,42,0.22) 100%)'
            : 'linear-gradient(180deg, rgba(248,250,252,0.25) 0%, rgba(255,255,255,0.06) 45%, rgba(15,23,42,0.26) 100%)',
        }}
      />

      {/* Volumetric Sweeping Light Beams */}
      <motion.div
        animate={{ x: ['-18%', '18%', '-18%'], opacity: [0.35, 0.65, 0.35] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-12 -left-16 w-[65%] h-[78%] -skew-x-[22deg] blur-xl"
        style={{
          background: `linear-gradient(180deg, ${bossMeta.badgeBg} 0%, rgba(255,255,255,0.18) 45%, transparent 100%)`,
        }}
      />
      <motion.div
        animate={{ x: ['14%', '-14%', '14%'], opacity: [0.25, 0.55, 0.25] }}
        transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-10 right-[-10%] w-[48%] h-[70%] -skew-x-[22deg] blur-xl"
        style={{
          background: `linear-gradient(180deg, ${charMeta.badgeBg} 0%, rgba(255,255,255,0.14) 50%, transparent 100%)`,
        }}
      />

      {/* Perspective Horizon Glow Band */}
      <div
        className="absolute inset-x-0 top-[44%] h-24 blur-2xl opacity-45"
        style={{
          background: `radial-gradient(ellipse at 50% 50%, ${isOverdrive ? '#F43F5E55' : charMeta.badgeBg} 0%, transparent 72%)`,
        }}
      />

      {/* LAYER B: 3D Spinning Ground Sigils */}
      {/* Boss 3D Ground Sigil */}
      <div
        className="absolute top-[33%] left-1/2 -translate-x-1/2 w-[260px] h-[260px] flex items-center justify-center"
        style={{ transform: 'translateX(-50%) perspective(420px) rotateX(68deg)' }}
      >
        <motion.svg
          viewBox="0 0 200 200"
          animate={{ rotate: 360 }}
          transition={{
            duration: isWarning ? 4.5 : isOverdrive ? 6.5 : 14,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="w-full h-full will-change-transform"
          style={{
            filter: `drop-shadow(0 0 12px ${isWarning ? '#F43F5E' : bossMeta.color})`,
          }}
        >
          <circle
            cx="100"
            cy="100"
            r="90"
            fill="none"
            stroke={isWarning ? '#F43F5E' : bossMeta.color}
            strokeWidth="2.5"
            strokeDasharray="18 10 6 10"
            opacity={isWarning ? 0.95 : 0.65}
          />
          <circle
            cx="100"
            cy="100"
            r="68"
            fill="none"
            stroke={isWarning ? '#F59E0B' : '#FFFFFF'}
            strokeWidth="1.8"
            strokeDasharray="8 8"
            opacity="0.7"
          />
          <polygon
            points="100,20 169,140 31,140"
            fill="none"
            stroke={isWarning ? '#FB7185' : bossMeta.color}
            strokeWidth="1.6"
            opacity="0.55"
          />
        </motion.svg>
      </div>

      {/* Heroine 3D Ground Sigil */}
      <div
        className="absolute bottom-[6%] left-1/2 -translate-x-1/2 w-[290px] h-[290px] flex items-center justify-center"
        style={{ transform: 'translateX(-50%) perspective(420px) rotateX(68deg)' }}
      >
        <motion.svg
          viewBox="0 0 200 200"
          animate={{ rotate: -360 }}
          transition={{
            duration: ultReady ? 7 : 16,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="w-full h-full will-change-transform"
          style={{
            filter: `drop-shadow(0 0 14px ${charMeta.color})`,
          }}
        >
          <circle
            cx="100"
            cy="100"
            r="92"
            fill="none"
            stroke={charMeta.color}
            strokeWidth={ultReady ? '3.2' : '2.2'}
            strokeDasharray="24 10 4 10"
            opacity={ultReady ? 0.95 : 0.7}
          />
          <circle
            cx="100"
            cy="100"
            r="72"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeDasharray="6 10"
            opacity="0.75"
          />
          <rect
            x="52"
            y="52"
            width="96"
            height="96"
            fill="none"
            stroke={charMeta.color}
            strokeWidth="1.5"
            opacity="0.5"
          />
        </motion.svg>
      </div>

      {/* Elemental Weather Particles (18 tailored to heroine/boss elements) */}
      {WEATHER_PARTICLES.map((p) => {
        const useChar = p.id % 3 !== 0;
        const activeElem = useChar ? charElement : bossElement;
        const elemColor = ELEMENT_META[activeElem].color;

        return (
          <motion.div
            key={p.id}
            animate={
              activeElem === 'flame'
                ? { y: [18, -36], x: [0, p.driftX, 0], opacity: [0, 0.9, 0], scale: [0.7, 1.1, 0.4] }
                : activeElem === 'cryo'
                ? { y: [-18, 28], x: [0, -Math.abs(p.driftX)], opacity: [0.15, 0.85, 0.15], rotate: [0, 180] }
                : activeElem === 'volt'
                ? { y: [0, -14, 6, 0], x: [0, p.driftX * 0.6, 0], opacity: [0.1, 0.95, 0.2, 0.9, 0.1] }
                : { y: [0, -22, 0], rotate: [0, 180, 360], opacity: [0.25, 0.85, 0.25] }
            }
            transition={{
              duration: isOverdrive ? p.duration * 0.65 : p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: activeElem === 'volt' ? p.size * 1.8 : p.size,
              backgroundColor: activeElem === 'cryo' ? '#E0F2FE' : elemColor,
              borderRadius:
                activeElem === 'cryo' || activeElem === 'prism'
                  ? '2px'
                  : activeElem === 'volt'
                  ? '1px'
                  : '9999px',
              transform: activeElem === 'cryo' || activeElem === 'prism' ? 'rotate(45deg)' : undefined,
              boxShadow: `0 0 10px ${elemColor}`,
            }}
          />
        );
      })}

      {/* LAYER D: Boss Overdrive (< 50% HP) */}
      <AnimatePresence>
        {isOverdrive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="absolute inset-0"
          >
            {/* Pulsing Crimson / Boss-Element Rim Vignette */}
            <motion.div
              animate={{ opacity: [0.35, 0.72, 0.35] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0"
              style={{
                boxShadow: `inset 0 0 70px ${bossMeta.color}66, inset 0 0 28px rgba(244,63,94,0.45)`,
              }}
            />

            {/* Glowing Horizon Energy Cracks */}
            <svg
              viewBox="0 0 400 120"
              preserveAspectRatio="none"
              className="absolute inset-x-0 top-[42%] w-full h-20 opacity-65"
            >
              <polyline
                points="0,68 58,52 104,76 168,42 224,72 288,46 346,66 400,50"
                fill="none"
                stroke="#FB7185"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <polyline
                points="20,86 92,62 148,84 212,56 276,82 352,58 395,74"
                fill="none"
                stroke={bossMeta.color}
                strokeWidth="1.4"
                strokeDasharray="8 6"
                opacity="0.8"
              />
            </svg>

            {/* Faster Rising Overdrive Streaks */}
            {OVERDRIVE_STREAKS.map((s) => (
              <motion.div
                key={s.id}
                animate={{ y: [60, -140], opacity: [0, 0.85, 0] }}
                transition={{
                  duration: s.duration,
                  delay: s.delay,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className="absolute bottom-[28%] w-[2px] rounded-full"
                style={{
                  left: s.left,
                  height: s.height,
                  background: `linear-gradient(180deg, transparent, ${bossMeta.color}, #FFF1F2)`,
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* LAYER C: Combat-Reactive ArenaFX */}
      {/* Impact Shockwave on Hit */}
      <AnimatePresence>
        {hitPulse > 0 && (
          <motion.div
            key={`hit-wave-${hitPulse}`}
            initial={{ scale: 0.25, opacity: 0.9 }}
            animate={{ scale: 1.85, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.36, ease: 'easeOut' }}
            className="absolute top-[19%] left-1/2 -translate-x-1/2 w-44 h-44 rounded-full border-2"
            style={{
              borderColor: charMeta.color,
              boxShadow: `0 0 28px ${charMeta.color}`,
            }}
          />
        )}
      </AnimatePresence>

      {/* Warning State: Diagonal Crimson-Gold Hazard Beams */}
      <AnimatePresence>
        {isWarning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.24, 0.58, 0.24] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, repeat: Infinity }}
            className="absolute inset-0"
            style={{
              background:
                'repeating-linear-gradient(-28deg, transparent, transparent 28px, rgba(244,63,94,0.16) 29px, rgba(245,158,11,0.12) 34px, transparent 36px)',
            }}
          />
        )}
      </AnimatePresence>

      {/* Matrix Perfect Evade: Cyan-Indigo Perspective Grid + Double Sonar Ripples */}
      <AnimatePresence>
        {evadeFlash && (
          <>
            <motion.div
              initial={{ opacity: 0.85 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="absolute inset-0"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(56,189,248,0.28) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.24) 1px, transparent 1px)',
                backgroundSize: '28px 28px',
              }}
            />
            <motion.div
              initial={{ scale: 0.3, opacity: 0.95 }}
              animate={{ scale: 2.2, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="absolute bottom-[24%] left-1/2 -translate-x-1/2 w-56 h-56 rounded-full border-2 border-sky-400 shadow-[0_0_40px_rgba(56,189,248,0.65)]"
            />
            <motion.div
              initial={{ scale: 0.2, opacity: 0.8 }}
              animate={{ scale: 1.75, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.42, delay: 0.08, ease: 'easeOut' }}
              className="absolute bottom-[24%] left-1/2 -translate-x-1/2 w-56 h-56 rounded-full border border-indigo-300"
            />
          </>
        )}
      </AnimatePresence>

      {/* Ultimate Ready Sky-Crest Halo */}
      <AnimatePresence>
        {ultReady && !isUltimate && !isKo && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: [0.35, 0.7, 0.35], scale: [0.96, 1.05, 0.96] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-[18%] left-1/2 -translate-x-1/2 w-72 h-72 rounded-full blur-xl"
            style={{
              background: `radial-gradient(circle, ${charMeta.badgeBg} 0%, rgba(56,189,248,0.18) 48%, transparent 72%)`,
            }}
          />
        )}
      </AnimatePresence>

      {/* Ultimate Active: Converging Rotating Elemental Speedlines */}
      <AnimatePresence>
        {isUltimate && (
          <motion.div
            initial={{ opacity: 0, scale: 1.15, rotate: 0 }}
            animate={{ opacity: 0.85, scale: 1, rotate: 24 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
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
                'radial-gradient(circle at 50% 62%, rgba(251, 113, 133, 0.34) 0%, rgba(15, 23, 42, 0.48) 72%)',
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default BattleArenaBg;
