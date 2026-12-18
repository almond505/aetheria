import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gem, HeartHandshake, Moon, Plus, Settings, Sparkles, Sun, Swords, Volume2, VolumeX } from 'lucide-react';
import Battle from './components/Battle';
import FreeShopModal from './components/FreeShopModal';
import Lounge from './components/Lounge';
import Recruit from './components/Recruit';
import SettingsModal from './components/SettingsModal';
import { TabId, useGameStore } from './store/gameStore';
import { sfx } from './utils/sfx';

const NAV_TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'lounge', label: 'LOUNGE', icon: HeartHandshake },
  { id: 'recruit', label: 'RECRUIT', icon: Sparkles },
  { id: 'battle', label: 'BATTLE', icon: Swords },
];

export function App() {
  const activeTab = useGameStore((s) => s.activeTab);
  const gems = useGameStore((s) => s.gems);
  const soundMuted = useGameStore((s) => s.soundMuted);
  const darkMode = useGameStore((s) => s.darkMode);
  const cleanView = useGameStore((s) => s.cleanView);
  const cinematicActive = useGameStore((s) => s.cinematicActive);

  const setActiveTab = useGameStore((s) => s.setActiveTab);
  const setShopOpen = useGameStore((s) => s.setShopOpen);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const toggleDarkMode = useGameStore((s) => s.toggleDarkMode);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    sfx.setMuted(soundMuted);
  }, [soundMuted]);

  const hideChrome = cleanView || cinematicActive;

  return (
    <div className="min-h-[100dvh] w-full bg-[#090B10] flex items-center justify-center overflow-hidden">
      <div
        className={`relative w-full max-w-[430px] h-[100dvh] max-h-[932px] sm:rounded-[28px] sm:border sm:border-white/15 sm:shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col transition-colors duration-300 ${
          darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'
        }`}
      >
        {/* Minimal Top Bar */}
        <AnimatePresence>
          {!hideChrome && (
            <motion.header
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="relative z-40 px-3.5 pt-3 pb-2 flex items-center justify-between bg-white/65 dark:bg-slate-950/75 backdrop-blur-md border-b border-white/80 dark:border-slate-800/80 shrink-0"
            >
              {/* Left: AETHERIA geometric mark */}
              <div className="flex items-center gap-2">
                <div className="relative w-7 h-7 rounded-lg bg-slate-900 dark:bg-slate-800 dark:border dark:border-sky-400/40 flex items-center justify-center shadow-sm">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 text-sky-400"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M12 3L20 19H4L12 3Z" strokeLinejoin="round" />
                    <path d="M12 9L15.5 16H8.5L12 9Z" fill="currentColor" stroke="none" />
                  </svg>
                  <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-sky-400 ring-2 ring-white dark:ring-slate-900" />
                </div>
                <div className="leading-none">
                  <span className="font-display text-sm font-extrabold tracking-[0.14em] text-slate-900">
                    AETHERIA
                  </span>
                  <div className="text-[8px] font-bold tracking-[0.22em] text-sky-600 dark:text-sky-400 uppercase mt-0.5">
                    TACTICAL LOUNGE
                  </div>
                </div>
              </div>

              {/* Right: Theme + Settings + Mute Toggle + Frosted Gem Pill */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                  onClick={() => {
                    sfx.playTap();
                    toggleDarkMode();
                  }}
                  className="w-8 h-8 rounded-full glass-pill flex items-center justify-center text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white active:scale-95 transition"
                >
                  {darkMode ? (
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                  ) : (
                    <Moon className="w-3.5 h-3.5 text-slate-700" />
                  )}
                </button>

                <button
                  type="button"
                  aria-label="Open Settings and Save Data"
                  onClick={() => {
                    sfx.playTap();
                    setSettingsOpen(true);
                  }}
                  className="w-8 h-8 rounded-full glass-pill flex items-center justify-center text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white active:scale-95 transition"
                >
                  <Settings className="w-3.5 h-3.5 text-slate-700 dark:text-slate-200" />
                </button>

                <button
                  type="button"
                  aria-label={soundMuted ? 'Unmute audio' : 'Mute audio'}
                  onClick={() => {
                    toggleMute();
                  }}
                  className="w-8 h-8 rounded-full glass-pill flex items-center justify-center text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white active:scale-95 transition"
                >
                  {soundMuted ? (
                    <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  )}
                </button>

                <div className="glass-pill rounded-full pl-2.5 pr-1 py-1 flex items-center gap-1.5">
                  <Gem className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                  <span className="font-mono-num text-xs font-extrabold text-slate-900 tabular-nums">
                    {gems.toLocaleString()}
                  </span>
                  <button
                    type="button"
                    aria-label="Open Free Gem Supply"
                    onClick={() => {
                      sfx.playTap();
                      setShopOpen(true);
                    }}
                    className="w-5 h-5 rounded-full bg-sky-500 hover:bg-sky-400 text-white flex items-center justify-center shadow-[0_0_12px_rgba(14,165,233,0.65)] active:scale-90 transition"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.6]" />
                  </button>
                </div>
              </div>
            </motion.header>
          )}
        </AnimatePresence>

        {/* Main Stage */}
        <main className="relative flex-1 min-h-0 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="w-full h-full"
            >
              {activeTab === 'lounge' && <Lounge />}
              {activeTab === 'recruit' && <Recruit />}
              {activeTab === 'battle' && <Battle />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Floating 3-Tab Bottom Dock */}
        <AnimatePresence>
          {!hideChrome && (
            <motion.nav
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.2 }}
              aria-label="Primary navigation"
              className="pointer-events-none absolute inset-x-0 bottom-2 z-40 px-3 flex justify-center"
            >
              <div className="pointer-events-auto w-full max-w-[310px] glass-panel-strong rounded-full p-1 grid grid-cols-3 gap-1">
                {NAV_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        sfx.playTap();
                        setActiveTab(tab.id);
                      }}
                      className={`relative rounded-full py-2 px-2 flex items-center justify-center gap-1.5 transition active:scale-95 ${
                        active ? 'text-white' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="active-dock-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-slate-900 dark:bg-sky-500 shadow-[0_3px_10px_rgba(15,23,42,0.26)]"
                        />
                      )}
                      <Icon
                        className={`relative z-10 w-3.5 h-3.5 shrink-0 ${
                          active ? 'text-sky-400 dark:text-white' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      />
                      <span className="relative z-10 text-[10px] font-extrabold tracking-wider">
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>

        {/* Free Gem Supply Modal */}
        <FreeShopModal />

        {/* Settings & Save Data Modal */}
        <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      </div>
    </div>
  );
}

export default App;
