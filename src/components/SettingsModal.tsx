import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ClipboardCopy,
  ClipboardPaste,
  Download,
  HardDrive,
  Moon,
  RotateCcw,
  Settings,
  Sun,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { sfx } from '../utils/sfx';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ open, onClose }) => {
  const soundMuted = useGameStore((s) => s.soundMuted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const darkMode = useGameStore((s) => s.darkMode);
  const toggleDarkMode = useGameStore((s) => s.toggleDarkMode);
  const gems = useGameStore((s) => s.gems);
  const ownedCharacters = useGameStore((s) => s.ownedCharacters);
  const ownedSkins = useGameStore((s) => s.ownedSkins);
  const ownedWeapons = useGameStore((s) => s.ownedWeapons);
  const exportSaveData = useGameStore((s) => s.exportSaveData);
  const importSaveData = useGameStore((s) => s.importSaveData);
  const resetSave = useGameStore((s) => s.resetSave);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteValue, setPasteValue] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);

  const showFeedback = (text: string, ok = true) => {
    setFeedback({ text, ok });
    window.setTimeout(() => {
      setFeedback((curr) => (curr?.text === text ? null : curr));
    }, 3200);
  };

  const handleExportDownload = () => {
    sfx.playTap();
    const json = exportSaveData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aetheria-save-${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showFeedback('Save JSON downloaded.', true);
  };

  const handleCopyJson = async () => {
    sfx.playTap();
    const json = exportSaveData();
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      showFeedback('Save JSON copied to clipboard.', true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showFeedback('Clipboard unavailable — use Export File.', false);
    }
  };

  const handleImportRaw = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      showFeedback('Paste save JSON first.', false);
      return;
    }
    const res = importSaveData(trimmed);
    if (res.ok) {
      sfx.playGemClaim();
      setPasteOpen(false);
      setPasteValue('');
      showFeedback('Save data imported successfully.', true);
    } else {
      showFeedback(res.error ?? 'Invalid save JSON.', false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      handleImportRaw(String(reader.result ?? ''));
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-sm p-3.5"
          onClick={() => {
            sfx.playTap();
            onClose();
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
                  <Settings className="w-3 h-3" />
                  <span>AETHERIA SYSTEM // SETTINGS</span>
                </div>
                <h2 className="font-display text-lg font-extrabold tracking-tight text-slate-900 mt-0.5">
                  Save Data & Audio
                </h2>
              </div>

              <button
                type="button"
                aria-label="Close Settings Modal"
                onClick={() => {
                  sfx.playTap();
                  onClose();
                }}
                className="w-8 h-8 rounded-full glass-pill flex items-center justify-center text-slate-600 hover:text-slate-900 active:scale-95 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Audio Toggle Row */}
            <div className="mt-3.5 rounded-2xl bg-white/75 border border-white/95 dark:bg-slate-900/75 dark:border-slate-700/70 px-3 py-2.5 flex items-center justify-between shadow-[0_4px_14px_rgba(15,23,42,0.04)]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-sky-500/12 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                  {soundMuted ? (
                    <VolumeX className="w-4 h-4 text-slate-400" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  )}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">Sound Effects</div>
                  <div className="text-[10px] font-medium text-slate-500">Web Audio API SFX</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  toggleMute();
                }}
                className={`rounded-full px-3 py-1 text-[10px] font-extrabold tracking-wider uppercase transition active:scale-95 ${
                  soundMuted
                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    : 'bg-sky-500 text-white shadow-[0_0_12px_rgba(14,165,233,0.45)]'
                }`}
              >
                {soundMuted ? 'MUTED' : 'ON'}
              </button>
            </div>

            {/* Dark Mode Toggle Row */}
            <div className="mt-2 rounded-2xl bg-white/75 border border-white/95 dark:bg-slate-900/75 dark:border-slate-700/70 px-3 py-2.5 flex items-center justify-between shadow-[0_4px_14px_rgba(15,23,42,0.04)]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-sky-500/12 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                  {darkMode ? (
                    <Moon className="w-4 h-4 text-sky-400" />
                  ) : (
                    <Sun className="w-4 h-4 text-amber-500" />
                  )}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">Midnight Theme</div>
                  <div className="text-[10px] font-medium text-slate-500">Dark obsidian glass UI</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  sfx.playTap();
                  toggleDarkMode();
                }}
                className={`rounded-full px-3 py-1 text-[10px] font-extrabold tracking-wider uppercase transition active:scale-95 ${
                  darkMode
                    ? 'bg-sky-500 text-white shadow-[0_0_12px_rgba(14,165,233,0.45)]'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {darkMode ? 'DARK' : 'LIGHT'}
              </button>
            </div>

            {/* Save Data Section */}
            <div className="mt-3 rounded-2xl bg-white/75 border border-white/95 dark:bg-slate-900/75 dark:border-slate-700/70 p-3 shadow-[0_4px_14px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span className="text-[10px] font-extrabold tracking-[0.16em] uppercase text-slate-700">
                    SAVE DATA
                  </span>
                </div>
                <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-300 bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-400/30 rounded-full px-2 py-0.5">
                  Auto-saved locally
                </span>
              </div>

              {/* Current Progress Summary */}
              <div className="mt-2.5 grid grid-cols-4 gap-1.5 text-center">
                <div className="rounded-xl bg-slate-50/90 border border-slate-200/70 dark:bg-slate-950/75 dark:border-slate-700/70 py-1.5 px-1">
                  <div className="font-mono-num text-xs font-extrabold text-slate-900">
                    {gems.toLocaleString()}
                  </div>
                  <div className="text-[9px] font-semibold text-slate-500">Gems</div>
                </div>
                <div className="rounded-xl bg-slate-50/90 border border-slate-200/70 dark:bg-slate-950/75 dark:border-slate-700/70 py-1.5 px-1">
                  <div className="font-mono-num text-xs font-extrabold text-slate-900">
                    {Object.keys(ownedCharacters).length}
                  </div>
                  <div className="text-[9px] font-semibold text-slate-500">Heroines</div>
                </div>
                <div className="rounded-xl bg-slate-50/90 border border-slate-200/70 dark:bg-slate-950/75 dark:border-slate-700/70 py-1.5 px-1">
                  <div className="font-mono-num text-xs font-extrabold text-slate-900">
                    {ownedSkins.length}
                  </div>
                  <div className="text-[9px] font-semibold text-slate-500">Skins</div>
                </div>
                <div className="rounded-xl bg-slate-50/90 border border-slate-200/70 dark:bg-slate-950/75 dark:border-slate-700/70 py-1.5 px-1">
                  <div className="font-mono-num text-xs font-extrabold text-slate-900">
                    {Object.keys(ownedWeapons).length}
                  </div>
                  <div className="text-[9px] font-semibold text-slate-500">Weapons</div>
                </div>
              </div>

              {/* Export / Import Grid */}
              <div className="mt-3 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={handleExportDownload}
                  className="glass-pill rounded-xl py-2 px-2.5 flex items-center justify-center gap-1.5 text-[11px] font-extrabold text-slate-800 hover:bg-white dark:hover:bg-slate-800/90 active:scale-95 transition"
                >
                  <Download className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span>Export JSON</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="glass-pill rounded-xl py-2 px-2.5 flex items-center justify-center gap-1.5 text-[11px] font-extrabold text-slate-800 hover:bg-white dark:hover:bg-slate-800/90 active:scale-95 transition"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <ClipboardCopy className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  )}
                  <span>{copied ? 'Copied!' : 'Copy JSON'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sfx.playTap();
                    fileInputRef.current?.click();
                  }}
                  className="glass-pill rounded-xl py-2 px-2.5 flex items-center justify-center gap-1.5 text-[11px] font-extrabold text-slate-800 hover:bg-white dark:hover:bg-slate-800/90 active:scale-95 transition"
                >
                  <Upload className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span>Import File</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sfx.playTap();
                    setPasteOpen((v) => !v);
                  }}
                  className={`glass-pill rounded-xl py-2 px-2.5 flex items-center justify-center gap-1.5 text-[11px] font-extrabold active:scale-95 transition ${
                    pasteOpen
                      ? 'ring-1 ring-sky-400 text-sky-700 dark:text-sky-300 bg-sky-50/70 dark:bg-sky-950/70'
                      : 'text-slate-800 hover:bg-white dark:hover:bg-slate-800/90'
                  }`}
                >
                  <ClipboardPaste className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span>Paste JSON</span>
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />

              {/* Inline Paste JSON Box */}
              <AnimatePresence>
                {pasteOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-2.5 flex items-center gap-1.5">
                      <input
                        type="text"
                        value={pasteValue}
                        onChange={(e) => setPasteValue(e.target.value)}
                        placeholder="Paste exported save JSON..."
                        className="flex-1 min-w-0 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-mono text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-sky-400"
                      />
                      <button
                        type="button"
                        onClick={() => handleImportRaw(pasteValue)}
                        className="rounded-xl bg-slate-900 dark:bg-sky-500 text-white px-3 py-1.5 text-[10px] font-extrabold hover:bg-slate-800 dark:hover:bg-sky-400 shrink-0 active:scale-95 transition"
                      >
                        Apply
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Danger Zone: Reset Save */}
              <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold text-slate-500">
                  Erase local progress
                </span>

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playTap();
                      setConfirmReset(true);
                    }}
                    className="rounded-full px-3 py-1 bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 border border-rose-200/80 dark:border-rose-500/40 flex items-center gap-1 text-[10px] font-extrabold hover:bg-rose-100 dark:hover:bg-rose-900/70 active:scale-95 transition"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Save Data</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playTap();
                        resetSave();
                        setConfirmReset(false);
                        showFeedback('Save data reset to fresh state.', true);
                      }}
                      className="rounded-full px-2.5 py-1 bg-rose-500 text-white text-[10px] font-extrabold hover:bg-rose-600 active:scale-95 transition"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playTap();
                        setConfirmReset(false);
                      }}
                      className="glass-pill rounded-full px-2.5 py-1 text-[10px] font-bold text-slate-600 hover:text-slate-900"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              {/* Inline Feedback */}
              {feedback && (
                <div
                  className={`mt-2 text-[10px] font-bold text-right ${
                    feedback.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {feedback.text}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SettingsModal;
