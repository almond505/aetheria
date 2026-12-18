import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gem, Sparkles, X } from 'lucide-react';
import { SHOP_PACKS, ShopPackDef } from '../data/roster';
import { useGameStore } from '../store/gameStore';
import { sfx } from '../utils/sfx';

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  angle: number;
  distance: number;
  size: number;
  color: string;
}

interface FloatingToast {
  id: number;
  amount: number;
  x: number;
  y: number;
}

const PARTICLE_COLORS = ['#0EA5E9', '#38BDF8', '#7DD3FC', '#F59E0B', '#FFFFFF'];

export const FreeShopModal: React.FC = () => {
  const shopOpen = useGameStore((s) => s.shopOpen);
  const setShopOpen = useGameStore((s) => s.setShopOpen);
  const claimFreeGems = useGameStore((s) => s.claimFreeGems);
  const gems = useGameStore((s) => s.gems);

  const [bursts, setBursts] = useState<BurstParticle[]>([]);
  const [toasts, setToasts] = useState<FloatingToast[]>([]);

  const handleClaim = (pack: ShopPackDef, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const parentRect = e.currentTarget.offsetParent?.getBoundingClientRect();
    const originX = parentRect ? rect.left - parentRect.left + rect.width / 2 : rect.width / 2;
    const originY = parentRect ? rect.top - parentRect.top + rect.height / 2 : rect.height / 2;

    claimFreeGems(pack.gems);
    sfx.playGemClaim();

    const now = Date.now() + Math.random();
    const newParticles: BurstParticle[] = Array.from({ length: 14 }, (_, i) => ({
      id: now + i,
      x: originX,
      y: originY,
      angle: (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.3,
      distance: 36 + Math.random() * 44,
      size: 4 + Math.random() * 4,
      color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
    }));

    const newToast: FloatingToast = {
      id: now + 100,
      amount: pack.gems,
      x: originX,
      y: originY - 12,
    };

    setBursts((prev) => [...prev.slice(-28), ...newParticles]);
    setToasts((prev) => [...prev.slice(-5), newToast]);

    window.setTimeout(() => {
      setBursts((prev) => prev.filter((p) => !newParticles.some((np) => np.id === p.id)));
      setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
    }, 850);
  };

  return (
    <AnimatePresence>
      {shopOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-sm p-3.5"
          onClick={() => {
            sfx.playTap();
            setShopOpen(false);
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[396px] rounded-3xl glass-panel-strong overflow-hidden p-4 text-slate-900"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200/80">
              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] text-sky-600 dark:text-sky-400 uppercase">
                  <Sparkles className="w-3 h-3" />
                  <span>AETHERIA SUPPLY // FREE TOP-UP</span>
                </div>
                <h2 className="font-display text-lg font-extrabold tracking-tight text-slate-900 mt-0.5">
                  Aether Shard Depot
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <div className="glass-pill rounded-full px-2.5 py-1 flex items-center gap-1.5">
                  <Gem className="w-3.5 h-3.5 text-sky-500" />
                  <span className="font-mono-num text-xs font-bold text-slate-900">
                    {gems.toLocaleString()}
                  </span>
                </div>
                <button
                  type="button"
                  aria-label="Close Supply Modal"
                  onClick={() => {
                    sfx.playTap();
                    setShopOpen(false);
                  }}
                  className="w-8 h-8 rounded-full glass-pill flex items-center justify-center text-slate-600 hover:text-slate-900 active:scale-95 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 2-col Grid of 6 Packs */}
            <div className="relative grid grid-cols-2 gap-2.5 mt-3.5">
              {SHOP_PACKS.map((pack) => {
                const isBest = pack.highlight || pack.badge?.toUpperCase().includes('BEST');
                return (
                  <motion.button
                    key={pack.id}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={(e) => handleClaim(pack, e)}
                    className={`group relative text-left rounded-2xl p-3 transition-all overflow-hidden border ${
                      isBest
                        ? 'bg-gradient-to-br from-sky-50/95 via-white/90 to-cyan-50/90 dark:from-sky-950/90 dark:via-slate-900/95 dark:to-cyan-950/85 border-sky-400/70 dark:border-sky-400/60 shadow-[0_6px_22px_rgba(14,165,233,0.18)]'
                        : 'bg-white/75 hover:bg-white/90 border-white/95 dark:bg-slate-900/80 dark:hover:bg-slate-800/90 dark:border-slate-700/75 shadow-[0_4px_14px_rgba(15,23,42,0.06)]'
                    }`}
                  >
                    {/* Top badge row */}
                    <div className="flex items-center justify-between gap-1 min-h-[18px]">
                      {pack.badge ? (
                        <span
                          className={`text-[9px] font-extrabold tracking-wider uppercase px-1.5 py-0.5 rounded-md ${
                            isBest
                              ? 'bg-sky-500 text-white shadow-sm'
                              : 'bg-amber-400/20 text-amber-700 dark:text-amber-300 border border-amber-400/40'
                          }`}
                        >
                          {pack.badge}
                        </span>
                      ) : pack.bonusLabel ? (
                        <span className="text-[9px] font-extrabold tracking-wider uppercase px-1.5 py-0.5 rounded-md bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-400/30">
                          {pack.bonusLabel}
                        </span>
                      ) : (
                        <span />
                      )}

                      <span className="text-[9px] font-extrabold tracking-wider uppercase px-1.5 py-0.5 rounded-full bg-emerald-500 text-white shadow-[0_0_10px_rgba(16,185,129,0.55)]">
                        FREE
                      </span>
                    </div>

                    {/* Gem amount */}
                    <div className="mt-2.5 flex items-center gap-2">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isBest
                            ? 'bg-sky-500/15 text-sky-500 dark:text-sky-400 ring-1 ring-sky-400/40'
                            : 'bg-sky-100/80 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400'
                        }`}
                      >
                        <Gem className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-mono-num text-base font-extrabold text-slate-900 leading-none">
                          {pack.gems.toLocaleString()}
                        </div>
                        <div className="text-[10px] font-semibold text-slate-500 mt-1">
                          Aether Gems
                        </div>
                      </div>
                    </div>

                    {/* Crossed-out fake price */}
                    <div className="mt-2.5 pt-2 border-t border-slate-200/70 flex items-center justify-between">
                      <span className="font-mono-num text-[11px] font-semibold text-slate-400 line-through decoration-rose-400/80 decoration-2">
                        {pack.fakePrice}
                      </span>
                      <span className="text-[10px] font-bold text-sky-600 dark:text-sky-400 group-hover:translate-x-0.5 transition-transform">
                        CLAIM +
                      </span>
                    </div>
                  </motion.button>
                );
              })}

              {/* Radial particle burst overlay */}
              <div className="pointer-events-none absolute inset-0 overflow-visible">
                {bursts.map((p) => (
                  <motion.span
                    key={p.id}
                    initial={{ x: p.x, y: p.y, scale: 1, opacity: 1 }}
                    animate={{
                      x: p.x + Math.cos(p.angle) * p.distance,
                      y: p.y + Math.sin(p.angle) * p.distance,
                      scale: 0,
                      opacity: 0,
                    }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    style={{
                      width: p.size,
                      height: p.size,
                      backgroundColor: p.color,
                    }}
                    className="absolute rounded-full -translate-x-1/2 -translate-y-1/2 shadow-[0_0_8px_rgba(14,165,233,0.7)]"
                  />
                ))}

                {toasts.map((t) => (
                  <motion.div
                    key={t.id}
                    initial={{ x: t.x, y: t.y, opacity: 0, scale: 0.8 }}
                    animate={{ x: t.x, y: t.y - 38, opacity: [0, 1, 1, 0], scale: 1 }}
                    transition={{ duration: 0.82, ease: 'easeOut' }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full bg-slate-900/90 text-sky-300 font-mono-num text-xs font-extrabold shadow-lg whitespace-nowrap border border-sky-400/40"
                  >
                    +{t.amount.toLocaleString()} GEMS
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FreeShopModal;
