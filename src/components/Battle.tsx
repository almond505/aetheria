import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion';
import {
  Cpu,
  Flame,
  Gem,
  Heart,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Swords,
  Wind,
  Zap,
} from 'lucide-react';
import {
  BOSSES,
  ELEMENT_META,
  getCharacterById,
  getCharacterStats,
  getKoLine,
  getScaledBoss,
  getSkinById,
  getWeaponById,
  type ElementType,
} from '../data/roster';
import { useGameStore } from '../store/gameStore';
import { sfx } from '../utils/sfx';
import { BattleArenaBg } from './BattleArenaBg';
import { WeaponArt } from './WeaponArt';

type BattlePhase = 'fighting' | 'ultimate' | 'victory' | 'ko';
type HeroAction = 'idle' | 'attack' | 'skill' | 'dodge-left' | 'dodge-right' | 'ult';
type BossAction = 'idle' | 'attack';

interface FloatingNumber {
  id: number;
  text: string;
  subLabel?: string;
  x: number;
  y: number;
  color: string;
  isCrit?: boolean;
  isPlayer?: boolean;
}

interface ElementalVfx {
  id: number;
  element: ElementType;
  kind: 'basic' | 'skill' | 'ult';
  angle: number;
}

interface BossAttackVfx {
  id: number;
  element: ElementType;
}

interface KoPetal {
  id: number;
  leftPct: number;
  delay: number;
  duration: number;
  size: number;
  isHeart: boolean;
}

const BASIC_GCD_MS = 350;
const SKILL_CD_MS = 5000;
const EVADE_CD_MS = 1400;
const COUNTER_BUFF_MS = 2500;
const WARNING_THRESHOLD = 75;
const TICK_MS = 50;

const KO_PETALS: KoPetal[] = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  leftPct: 12 + ((i * 6.3) % 76),
  delay: (i * 0.28) % 2.4,
  duration: 3.4 + (i % 4) * 0.7,
  size: 10 + (i % 3) * 4,
  isHeart: i % 3 === 0,
}));

const SHARD_POLYGONS = [
  'polygon(50% 0%, 95% 38%, 62% 100%, 10% 72%)',
  'polygon(20% 5%, 100% 25%, 75% 95%, 5% 60%)',
  'polygon(40% 0%, 100% 55%, 50% 100%, 0% 45%)',
  'polygon(15% 10%, 88% 0%, 95% 78%, 22% 92%)',
  'polygon(55% 8%, 98% 48%, 48% 96%, 4% 52%)',
  'polygon(30% 0%, 90% 30%, 70% 100%, 10% 70%)',
];

export const Battle: React.FC = () => {
  const activeCharacterId = useGameStore((s) => s.activeCharacterId);
  const ownedCharacters = useGameStore((s) => s.ownedCharacters);
  const ownedWeapons = useGameStore((s) => s.ownedWeapons);
  const combatShardBonus = useGameStore((s) => s.combatShardBonus);
  const battleBossIndex = useGameStore((s) => s.battleBossIndex);
  const bossLevels = useGameStore((s) => s.bossLevels);
  const setBattleBoss = useGameStore((s) => s.setBattleBoss);
  const incrementBossLevel = useGameStore((s) => s.incrementBossLevel);
  const grantBattleReward = useGameStore((s) => s.grantBattleReward);
  const setCinematicActive = useGameStore((s) => s.setCinematicActive);
  const openLoungeDrawer = useGameStore((s) => s.openLoungeDrawer);
  const setActiveTab = useGameStore((s) => s.setActiveTab);

  const char = useMemo(
    () => getCharacterById(activeCharacterId) ?? getCharacterById('seraphina')!,
    [activeCharacterId]
  );

  const ownedChar = ownedCharacters[char.id] ?? {
    level: 1,
    resonance: 1,
    affectionXp: 0,
    affectionLevel: 1,
    equippedSkinId: `${char.id}_base`,
    equippedWeaponId: 'w_cryo_r',
  };

  const skin = useMemo(
    () => getSkinById(ownedChar.equippedSkinId) ?? getSkinById(`${char.id}_base`)!,
    [ownedChar.equippedSkinId, char.id]
  );

  const weapon = useMemo(
    () => getWeaponById(ownedChar.equippedWeaponId) ?? getWeaponById('w_cryo_r')!,
    [ownedChar.equippedWeaponId]
  );

  const weaponState = ownedWeapons[weapon.id];
  const weaponOverclock = weaponState?.overclock ?? 1;
  const weaponLevel = weaponState?.level ?? 1;
  const charLevel = ownedChar.level ?? 1;

  const stats = useMemo(
    () =>
      getCharacterStats(
        char.id,
        ownedChar.resonance,
        ownedChar.affectionLevel,
        weapon.id,
        weaponOverclock,
        combatShardBonus,
        charLevel,
        weaponLevel
      ),
    [
      char.id,
      ownedChar.resonance,
      ownedChar.affectionLevel,
      weapon.id,
      weaponOverclock,
      combatShardBonus,
      charLevel,
      weaponLevel,
    ]
  );

  const baseBoss = BOSSES[battleBossIndex] ?? BOSSES[0];
  const [encounterLevel, setEncounterLevel] = useState<number>(
    () => bossLevels[baseBoss.id] ?? 1
  );
  const boss = useMemo(
    () => getScaledBoss(baseBoss, encounterLevel),
    [baseBoss, encounterLevel]
  );
  const nextLevelBoss = useMemo(
    () => getScaledBoss(baseBoss, encounterLevel + 1),
    [baseBoss, encounterLevel]
  );
  const charElem = ELEMENT_META[char.element];
  const weaponElem = ELEMENT_META[weapon.element];
  const bossElem = ELEMENT_META[boss.element];

  // Combat UI state
  const [phase, setPhase] = useState<BattlePhase>('fighting');
  const [bossHp, setBossHp] = useState<number>(boss.maxHp);
  const [bossDelayedHp, setBossDelayedHp] = useState<number>(boss.maxHp);
  const [playerHp, setPlayerHp] = useState<number>(stats.maxHp);
  const [bossGauge, setBossGauge] = useState<number>(0);
  const [ultEnergy, setUltEnergy] = useState<number>(0);
  const [gcdMs, setGcdMs] = useState<number>(0);
  const [skillCdMs, setSkillCdMs] = useState<number>(0);
  const [evadeCdMs, setEvadeCdMs] = useState<number>(0);
  const [counterBuffMs, setCounterBuffMs] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);

  // Choreography & FX state
  const [floatingTexts, setFloatingTexts] = useState<FloatingNumber[]>([]);
  const [elementalVfxs, setElementalVfxs] = useState<ElementalVfx[]>([]);
  const [bossAttackVfxs, setBossAttackVfxs] = useState<BossAttackVfx[]>([]);
  const [bossHitPulse, setBossHitPulse] = useState<number>(0);
  const [bossAction, setBossAction] = useState<BossAction>('idle');
  const [heroAction, setHeroAction] = useState<HeroAction>('idle');
  const [evadeGhosts, setEvadeGhosts] = useState<boolean>(false);
  const [impactFlash, setImpactFlash] = useState<boolean>(false);
  const [cameraPunch, setCameraPunch] = useState<boolean>(false);
  const [playerHitFlash, setPlayerHitFlash] = useState<boolean>(false);
  const [evadeFlash, setEvadeFlash] = useState<boolean>(false);
  const [screenShake, setScreenShake] = useState<number>(0);
  const stageControls = useAnimationControls();
  const [calloutBanner, setCalloutBanner] = useState<{ text: string; tone: 'cyan' | 'amber' } | null>(null);
  const [koImpactPhase, setKoImpactPhase] = useState<boolean>(false);
  const [ultStep, setUltStep] = useState<'cutin' | 'beam' | 'explosion' | null>(null);
  const dodgeDirRef = useRef<1 | -1>(1);

  // Mutable refs for 50ms loop & async callbacks
  const phaseRef = useRef<BattlePhase>(phase);
  const bossHpRef = useRef<number>(bossHp);
  const playerHpRef = useRef<number>(playerHp);
  const bossGaugeRef = useRef<number>(bossGauge);
  const ultEnergyRef = useRef<number>(ultEnergy);
  const gcdMsRef = useRef<number>(gcdMs);
  const skillCdMsRef = useRef<number>(skillCdMs);
  const evadeCdMsRef = useRef<number>(evadeCdMs);
  const counterBuffMsRef = useRef<number>(counterBuffMs);
  const comboTimerRef = useRef<number>(0);
  const warningPlayedRef = useRef<boolean>(false);
  const rewardGrantedRef = useRef<boolean>(false);
  const nextIdRef = useRef<number>(1);
  const timeoutsRef = useRef<number[]>([]);

  phaseRef.current = phase;
  bossHpRef.current = bossHp;
  playerHpRef.current = playerHp;
  bossGaugeRef.current = bossGauge;
  ultEnergyRef.current = ultEnergy;
  gcdMsRef.current = gcdMs;
  skillCdMsRef.current = skillCdMs;
  evadeCdMsRef.current = evadeCdMs;
  counterBuffMsRef.current = counterBuffMs;

  const scheduleTimeout = useCallback((fn: () => void, delay: number) => {
    const id = window.setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter((t) => t !== id);
      fn();
    }, delay);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  const clearAllTimeouts = useCallback(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  }, []);

  const triggerCameraPunch = useCallback(() => {
    setImpactFlash(true);
    setCameraPunch(true);
    scheduleTimeout(() => setImpactFlash(false), 60);
    scheduleTimeout(() => setCameraPunch(false), 160);
  }, [scheduleTimeout]);

  const spawnFloatingText = useCallback(
    (
      text: string,
      color: string,
      opts?: { subLabel?: string; isCrit?: boolean; isPlayer?: boolean }
    ) => {
      const id = nextIdRef.current++;
      const x = opts?.isPlayer ? 46 + (Math.random() * 14 - 7) : 48 + (Math.random() * 26 - 13);
      const y = opts?.isPlayer ? 56 + (Math.random() * 8 - 4) : 22 + (Math.random() * 12 - 6);
      setFloatingTexts((prev) => [
        ...prev.slice(-8),
        {
          id,
          text,
          subLabel: opts?.subLabel,
          x,
          y,
          color,
          isCrit: opts?.isCrit,
          isPlayer: opts?.isPlayer,
        },
      ]);
      scheduleTimeout(() => {
        setFloatingTexts((prev) => prev.filter((item) => item.id !== id));
      }, 850);
    },
    [scheduleTimeout]
  );

  const spawnElementalVfx = useCallback(
    (element: ElementType, kind: ElementalVfx['kind'], angle?: number) => {
      const id = nextIdRef.current++;
      const resolvedAngle = angle ?? Math.random() * 64 - 32;
      setElementalVfxs((prev) => [...prev.slice(-5), { id, element, kind, angle: resolvedAngle }]);
      scheduleTimeout(() => {
        setElementalVfxs((prev) => prev.filter((v) => v.id !== id));
      }, 460);
    },
    [scheduleTimeout]
  );

  const spawnBossAttackVfx = useCallback(
    (element: ElementType) => {
      const id = nextIdRef.current++;
      setBossAttackVfxs((prev) => [...prev.slice(-3), { id, element }]);
      scheduleTimeout(() => {
        setBossAttackVfxs((prev) => prev.filter((v) => v.id !== id));
      }, 440);
    },
    [scheduleTimeout]
  );

  const showCallout = useCallback(
    (text: string, tone: 'cyan' | 'amber') => {
      setCalloutBanner({ text, tone });
      scheduleTimeout(() => {
        setCalloutBanner((curr) => (curr?.text === text ? null : curr));
      }, 1150);
    },
    [scheduleTimeout]
  );

  const resetBattle = useCallback(
    (overrideLevel?: number) => {
      clearAllTimeouts();
      setCinematicActive(false);
      const targetLevel = Math.max(
        1,
        overrideLevel ?? useGameStore.getState().bossLevels[baseBoss.id] ?? 1
      );
      const scaledTarget = getScaledBoss(baseBoss, targetLevel);
      setEncounterLevel(targetLevel);
      setPhase('fighting');
      phaseRef.current = 'fighting';
      setBossHp(scaledTarget.maxHp);
      bossHpRef.current = scaledTarget.maxHp;
      setBossDelayedHp(scaledTarget.maxHp);
      setPlayerHp(stats.maxHp);
      playerHpRef.current = stats.maxHp;
      setBossGauge(0);
      bossGaugeRef.current = 0;
      setUltEnergy(0);
      ultEnergyRef.current = 0;
      setGcdMs(0);
      gcdMsRef.current = 0;
      setSkillCdMs(0);
      skillCdMsRef.current = 0;
      setEvadeCdMs(0);
      evadeCdMsRef.current = 0;
      setCounterBuffMs(0);
      counterBuffMsRef.current = 0;
      setCombo(0);
      comboTimerRef.current = 0;
      warningPlayedRef.current = false;
      rewardGrantedRef.current = false;
      setFloatingTexts([]);
      setElementalVfxs([]);
      setBossAttackVfxs([]);
      setBossAction('idle');
      setHeroAction('idle');
      setEvadeGhosts(false);
      setImpactFlash(false);
      setCameraPunch(false);
      setPlayerHitFlash(false);
      setEvadeFlash(false);
      setCalloutBanner(null);
      setKoImpactPhase(false);
      setUltStep(null);
    },
    [baseBoss, stats.maxHp, clearAllTimeouts, setCinematicActive]
  );

  // Reset when boss or character changes
  useEffect(() => {
    resetBattle();
  }, [resetBattle]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearAllTimeouts();
      setCinematicActive(false);
    };
  }, [clearAllTimeouts, setCinematicActive]);

  // Smooth screen shake without remounting the stage
  useEffect(() => {
    if (screenShake <= 0) return;
    void stageControls.start({
      x: [0, -7, 7, -4, 4, 0],
      y: [0, 3, -3, 2, 0],
      transition: { duration: 0.26, ease: 'easeOut' },
    });
  }, [screenShake, stageControls]);

  // Smooth delayed Boss HP bar
  useEffect(() => {
    const timer = window.setInterval(() => {
      setBossDelayedHp((prev) => {
        if (Math.abs(prev - bossHpRef.current) < 4) return bossHpRef.current;
        return prev + (bossHpRef.current - prev) * 0.22;
      });
    }, 40);
    return () => window.clearInterval(timer);
  }, []);

  const triggerVictory = useCallback(() => {
    if (rewardGrantedRef.current || phaseRef.current === 'victory') return;
    rewardGrantedRef.current = true;
    phaseRef.current = 'victory';
    setPhase('victory');
    setCinematicActive(false);
    sfx.playVictory();
    grantBattleReward(boss.gemReward, boss.affectionReward, boss.coreReward);
    incrementBossLevel(boss.id);
  }, [
    boss.id,
    boss.gemReward,
    boss.affectionReward,
    boss.coreReward,
    grantBattleReward,
    incrementBossLevel,
    setCinematicActive,
  ]);

  const triggerKnockout = useCallback(() => {
    if (rewardGrantedRef.current || phaseRef.current === 'ko') return;
    rewardGrantedRef.current = true;
    phaseRef.current = 'ko';
    setPhase('ko');
    setKoImpactPhase(true);
    setCinematicActive(false);
    sfx.playKnockout();
    grantBattleReward(0, 10);

    scheduleTimeout(() => {
      setKoImpactPhase(false);
    }, 420);
  }, [grantBattleReward, scheduleTimeout, setCinematicActive]);

  const dealDamageToBoss = useCallback(
    (
      multiplier: number,
      element: ElementType,
      label?: string,
      punchOnHit?: boolean,
      suppressAttackSfx?: boolean
    ) => {
      if (phaseRef.current !== 'fighting' && phaseRef.current !== 'ultimate') return;
      const effectiveCrit = Math.min(0.98, stats.critRate + (counterBuffMsRef.current > 0 ? 0.35 : 0));
      const isCrit = Math.random() < effectiveCrit;
      const variance = 0.94 + Math.random() * 0.12;
      const raw = stats.atk * multiplier * variance * (isCrit ? 1.55 : 1);
      const dmg = Math.max(1, Math.round(raw));

      if (!suppressAttackSfx) {
        if (isCrit) {
          sfx.playCrit();
        } else {
          sfx.playAttack(element);
        }
      }

      if (isCrit || punchOnHit) {
        triggerCameraPunch();
      }

      const nextHp = Math.max(0, bossHpRef.current - dmg);
      bossHpRef.current = nextHp;
      setBossHp(nextHp);
      setBossHitPulse((n) => n + 1);
      setCombo((c) => c + 1);
      comboTimerRef.current = 2600;

      spawnFloatingText(`${dmg.toLocaleString()}`, isCrit ? '#F59E0B' : ELEMENT_META[element].color, {
        isCrit,
        subLabel: label ?? (isCrit ? 'CRIT!' : undefined),
      });

      if (nextHp <= 0) {
        triggerVictory();
      }
    },
    [stats.atk, stats.critRate, spawnFloatingText, triggerCameraPunch, triggerVictory]
  );

  // 50ms Real-Time Combat Loop
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (phaseRef.current !== 'fighting') return;

      if (gcdMsRef.current > 0) {
        const nextGcd = Math.max(0, gcdMsRef.current - TICK_MS);
        gcdMsRef.current = nextGcd;
        setGcdMs(nextGcd);
      }
      if (skillCdMsRef.current > 0) {
        const nextSkill = Math.max(0, skillCdMsRef.current - TICK_MS);
        skillCdMsRef.current = nextSkill;
        setSkillCdMs(nextSkill);
      }
      if (evadeCdMsRef.current > 0) {
        const nextEvade = Math.max(0, evadeCdMsRef.current - TICK_MS);
        evadeCdMsRef.current = nextEvade;
        setEvadeCdMs(nextEvade);
      }
      if (counterBuffMsRef.current > 0) {
        const nextBuff = Math.max(0, counterBuffMsRef.current - TICK_MS);
        counterBuffMsRef.current = nextBuff;
        setCounterBuffMs(nextBuff);
      }
      if (comboTimerRef.current > 0) {
        comboTimerRef.current = Math.max(0, comboTimerRef.current - TICK_MS);
        if (comboTimerRef.current === 0) {
          setCombo(0);
        }
      }

      const gaugeDelta = (TICK_MS / boss.attackIntervalMs) * 100;
      const nextGauge = bossGaugeRef.current + gaugeDelta;

      if (nextGauge >= WARNING_THRESHOLD && !warningPlayedRef.current) {
        warningPlayedRef.current = true;
        sfx.playBossWarning();
      }

      if (nextGauge >= 100) {
        bossGaugeRef.current = 0;
        setBossGauge(0);
        warningPlayedRef.current = false;

        spawnBossAttackVfx(boss.element);
        setBossAction('attack');
        scheduleTimeout(() => setBossAction('idle'), 360);
        sfx.playPlayerHit();
        setPlayerHitFlash(true);
        setScreenShake((n) => n + 1);
        scheduleTimeout(() => setPlayerHitFlash(false), 320);

        const nextPlayerHp = Math.max(0, playerHpRef.current - boss.attackDamage);
        playerHpRef.current = nextPlayerHp;
        setPlayerHp(nextPlayerHp);

        spawnFloatingText(`-${boss.attackDamage}`, '#F43F5E', {
          isPlayer: true,
          subLabel: boss.intentName.toUpperCase(),
        });

        if (nextPlayerHp <= 0) {
          triggerKnockout();
        }
      } else {
        bossGaugeRef.current = nextGauge;
        setBossGauge(nextGauge);
      }
    }, TICK_MS);

    return () => window.clearInterval(interval);
  }, [
    boss.attackIntervalMs,
    boss.attackDamage,
    boss.element,
    boss.intentName,
    scheduleTimeout,
    spawnFloatingText,
    spawnBossAttackVfx,
    triggerKnockout,
  ]);

  // Actions
  const handleBasicAttack = () => {
    if (phaseRef.current !== 'fighting' || gcdMsRef.current > 0) return;
    gcdMsRef.current = BASIC_GCD_MS;
    setGcdMs(BASIC_GCD_MS);

    setHeroAction('attack');
    scheduleTimeout(() => {
      setHeroAction((curr) => (curr === 'attack' ? 'idle' : curr));
    }, 210);

    spawnElementalVfx(char.element, 'basic');
    dealDamageToBoss(1.0, char.element);

    const nextUlt = Math.min(100, ultEnergyRef.current + 14);
    ultEnergyRef.current = nextUlt;
    setUltEnergy(nextUlt);
  };

  const handleSkill = () => {
    if (phaseRef.current !== 'fighting' || skillCdMsRef.current > 0) return;
    skillCdMsRef.current = SKILL_CD_MS;
    setSkillCdMs(SKILL_CD_MS);

    setHeroAction('skill');
    scheduleTimeout(() => {
      setHeroAction((curr) => (curr === 'skill' ? 'idle' : curr));
    }, 380);

    sfx.playSkill(weapon.element);

    const isInterrupt = bossGaugeRef.current >= WARNING_THRESHOLD;
    if (isInterrupt) {
      bossGaugeRef.current = 0;
      setBossGauge(0);
      warningPlayedRef.current = false;
      showCallout('INTERRUPT BREAK!', 'amber');
    }

    spawnElementalVfx(weapon.element, 'skill', -18);
    spawnElementalVfx(weapon.element, 'skill', 22);
    dealDamageToBoss(
      isInterrupt ? 2.45 : 1.75,
      weapon.element,
      isInterrupt ? 'INTERRUPT BREAK!' : weapon.skillName.toUpperCase(),
      true,
      true
    );

    const nextUlt = Math.min(100, ultEnergyRef.current + 28);
    ultEnergyRef.current = nextUlt;
    setUltEnergy(nextUlt);
  };

  const handleEvade = () => {
    if (phaseRef.current !== 'fighting' || evadeCdMsRef.current > 0) return;
    evadeCdMsRef.current = EVADE_CD_MS;
    setEvadeCdMs(EVADE_CD_MS);

    dodgeDirRef.current = dodgeDirRef.current === 1 ? -1 : 1;
    const dodgeAction: HeroAction = dodgeDirRef.current === -1 ? 'dodge-left' : 'dodge-right';
    setHeroAction(dodgeAction);
    setEvadeGhosts(true);
    scheduleTimeout(() => {
      setHeroAction((curr) => (curr === dodgeAction ? 'idle' : curr));
    }, 320);
    scheduleTimeout(() => setEvadeGhosts(false), 380);

    const isPerfect = bossGaugeRef.current >= WARNING_THRESHOLD;
    sfx.playDodge(isPerfect);

    if (isPerfect) {
      bossGaugeRef.current = 0;
      setBossGauge(0);
      warningPlayedRef.current = false;
      counterBuffMsRef.current = COUNTER_BUFF_MS;
      setCounterBuffMs(COUNTER_BUFF_MS);

      const nextUlt = Math.min(100, ultEnergyRef.current + 20);
      ultEnergyRef.current = nextUlt;
      setUltEnergy(nextUlt);

      setEvadeFlash(true);
      showCallout('PERFECT EVADE // MATRIX', 'cyan');
      spawnFloatingText('MATRIX EVADE', '#0EA5E9', {
        isPlayer: true,
        subLabel: '+35% CRIT · +20% ULT',
      });
      scheduleTimeout(() => setEvadeFlash(false), 450);
    } else {
      spawnFloatingText('SIDE DASH', '#64748B', { isPlayer: true });
    }
  };

  const handleUltimate = () => {
    if (phaseRef.current !== 'fighting' || ultEnergyRef.current < 100) return;

    ultEnergyRef.current = 0;
    setUltEnergy(0);
    phaseRef.current = 'ultimate';
    setPhase('ultimate');
    setHeroAction('ult');
    setUltStep('cutin');
    setCinematicActive(true);
    sfx.playUltimateCutIn();

    scheduleTimeout(() => {
      setUltStep('beam');
      sfx.playUltimateFinisher(char.element);
      spawnElementalVfx(char.element, 'ult', -32);
      spawnElementalVfx(char.element, 'ult', 28);
      setScreenShake((n) => n + 1);
      triggerCameraPunch();

      dealDamageToBoss(1.8, char.element, char.ultimateName.toUpperCase(), true, true);

      scheduleTimeout(() => {
        setUltStep('explosion');
        setScreenShake((n) => n + 1);
        triggerCameraPunch();

        const healAmount = Math.round(stats.maxHp * 0.25);
        const healedHp = Math.min(stats.maxHp, playerHpRef.current + healAmount);
        playerHpRef.current = healedHp;
        setPlayerHp(healedHp);
        spawnFloatingText(`+${healAmount} HP`, '#10B981', { isPlayer: true, subLabel: 'RESONANCE HEAL' });

        if (bossHpRef.current > 0) {
          dealDamageToBoss(2.4, char.element, 'FINISHER!', true, true);
        }
      }, 450);

      scheduleTimeout(() => {
        setUltStep(null);
        setHeroAction('idle');
        setCinematicActive(false);
        if (bossHpRef.current > 0 && phaseRef.current === 'ultimate') {
          phaseRef.current = 'fighting';
          setPhase('fighting');
        }
      }, 1150);
    }, 1100);
  };

  const handleSelectBoss = (index: number) => {
    if (index === battleBossIndex) return;
    sfx.playTap();
    setBattleBoss(index);
  };

  const handleGearUpLounge = () => {
    sfx.playTap();
    openLoungeDrawer('equip');
    setActiveTab('lounge');
  };

  const handleNextBoss = () => {
    sfx.playTap();
    const nextIdx = (battleBossIndex + 1) % BOSSES.length;
    setBattleBoss(nextIdx);
  };

  // Derived visual percentages
  const bossHpPct = Math.max(0, Math.min(100, (bossHp / boss.maxHp) * 100));
  const bossDelayedPct = Math.max(0, Math.min(100, (bossDelayedHp / boss.maxHp) * 100));
  const playerHpPct = Math.max(0, Math.min(100, (playerHp / stats.maxHp) * 100));
  const isWarning = bossGauge >= WARNING_THRESHOLD && phase === 'fighting';
  const isLowHp = playerHpPct < 25 && phase === 'fighting';
  const isMidHp = playerHpPct >= 25 && playerHpPct < 50;

  const playerBarColor =
    playerHpPct < 25
      ? 'from-rose-500 to-red-500 animate-pulse'
      : isMidHp
      ? 'from-amber-400 to-orange-500'
      : 'from-emerald-400 to-sky-500';

  const comboTierGlow =
    combo >= 20
      ? 'border-amber-400 bg-amber-50/90 dark:bg-amber-950/80 shadow-[0_0_14px_rgba(245,158,11,0.45)]'
      : combo >= 10
      ? 'border-sky-400 bg-sky-50/90 dark:bg-sky-950/80 shadow-[0_0_12px_rgba(14,165,233,0.35)]'
      : 'border-sky-300/80 dark:border-sky-500/50';

  return (
    <motion.div
      animate={stageControls}
      className="relative w-full h-full overflow-hidden flex flex-col justify-between select-none"
    >
      {/* Procedural Sci-Fi Sky-Citadel Arena Background */}
      <BattleArenaBg
        bossElement={boss.element}
        charElement={char.element}
        isWarning={isWarning}
        evadeFlash={evadeFlash}
        isUltimate={phase === 'ultimate'}
        ultReady={ultEnergy >= 100}
        isKo={phase === 'ko'}
        bossHpPct={bossHpPct}
        hitPulse={bossHitPulse}
        cameraPunch={cameraPunch}
      />

      {/* 60ms White/Elemental Impact Flash */}
      <AnimatePresence>
        {impactFlash && (
          <motion.div
            initial={{ opacity: 0.45 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.06 }}
            className="pointer-events-none absolute inset-0 z-30 bg-white/55"
          />
        )}
      </AnimatePresence>

      {/* Low HP Tension Vignette */}
      {isLowHp && (
        <div
          className="pointer-events-none absolute inset-0 z-10 animate-pulse"
          style={{
            boxShadow: 'inset 0 0 65px rgba(244, 63, 94, 0.36)',
          }}
        />
      )}

      {/* Perfect Evade Matrix Flash */}
      <AnimatePresence>
        {evadeFlash && (
          <motion.div
            initial={{ opacity: 0.65 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="pointer-events-none absolute inset-0 z-30 bg-sky-400/20 backdrop-blur-[1px]"
          />
        )}
      </AnimatePresence>

      {/* Player Hit Red Flash */}
      <AnimatePresence>
        {playerHitFlash && (
          <motion.div
            initial={{ opacity: 0.65 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="pointer-events-none absolute inset-0 z-30 bg-rose-500/30"
          />
        )}
      </AnimatePresence>

      {/* TOP SECTION: Compact Boss Selector + Boss HP/Attack Bar */}
      <div className="relative z-10 pt-2 px-3 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 flex-wrap">
            {BOSSES.map((b, idx) => {
              const active = idx === battleBossIndex;
              const lvl = bossLevels[b.id] ?? 1;
              const shortLabel =
                b.id === 'boss_sentinel'
                  ? 'SENTINEL'
                  : b.id === 'boss_valkyrie'
                  ? 'VALKYRIE'
                  : 'SOVEREIGN';
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => handleSelectBoss(idx)}
                  className={`px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase transition-all cursor-pointer ${
                    active
                      ? 'bg-slate-900 dark:bg-sky-500 text-white shadow-sm border border-sky-400/60 dark:border-sky-300/80'
                      : 'glass-pill text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {shortLabel} · LV.{lvl}
                </button>
              );
            })}
          </div>

          {combo > 0 && (
            <motion.div
              key={combo}
              initial={{ scale: 1.25, opacity: 0.85 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`glass-pill px-2.5 py-0.5 rounded-full flex items-center gap-1 border ${comboTierGlow}`}
            >
              <Zap
                className={`w-3 h-3 ${
                  combo >= 20 ? 'text-amber-500 fill-amber-500' : 'text-sky-500 fill-sky-500'
                }`}
              />
              <span className="font-mono-num text-[11px] font-extrabold text-slate-900">
                COMBO x{combo}
              </span>
            </motion.div>
          )}
        </div>

        {/* Tightened Boss HP & Attack Gauge Panel */}
        <div className="glass-panel rounded-xl px-2.5 py-1.5 flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wider"
                style={{
                  backgroundColor: bossElem.badgeBg,
                  color: bossElem.color,
                  border: `1px solid ${bossElem.border}`,
                }}
              >
                {bossElem.label}
              </span>
              <span className="font-display font-bold text-xs text-slate-900 truncate">
                {boss.name}
              </span>
              <span
                className={`px-1.5 py-0.2 rounded text-[9px] font-mono-num font-extrabold uppercase tracking-wider shrink-0 border ${
                  encounterLevel >= 5
                    ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-400/40'
                    : encounterLevel >= 3
                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-400/40'
                    : 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-400/40'
                }`}
              >
                LV.{encounterLevel}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="font-mono-num text-[9px] font-bold text-rose-600 dark:text-rose-400">
                ATK {boss.attackDamage}
              </span>
              <span className="font-mono-num text-[10px] font-bold text-slate-700">
                {bossHp.toLocaleString()} / {boss.maxHp.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="relative h-2 w-full rounded-full bg-slate-200/90 overflow-hidden border border-white/80">
            <div
              className="absolute inset-y-0 left-0 bg-amber-300/80 transition-all duration-150"
              style={{ width: `${bossDelayedPct}%` }}
            />
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-rose-500 via-rose-400 to-amber-400 transition-all duration-100"
              style={{ width: `${bossHpPct}%` }}
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 shrink-0">
              {isWarning ? (
                <span className="text-rose-600 dark:text-rose-400 animate-pulse flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3" />
                  INCOMING! TAP EVADE
                </span>
              ) : (
                boss.intentName
              )}
            </span>
            <div className="relative h-1.5 flex-1 rounded-full bg-slate-200/80 overflow-hidden">
              <div
                className={`h-full transition-all duration-75 ${
                  isWarning
                    ? 'bg-gradient-to-r from-rose-500 via-amber-400 to-rose-500 animate-pulse'
                    : 'bg-gradient-to-r from-sky-400 to-indigo-500'
                }`}
                style={{ width: `${Math.min(100, bossGauge)}%` }}
              />
            </div>
            <span className="font-mono-num text-[9px] font-bold text-slate-500 w-7 text-right">
              {Math.round(bossGauge)}%
            </span>
          </div>
        </div>
      </div>

      {/* ARENA STAGE: Boss + Scaled-Up Heroine + Multi-Layered VFX */}
      <div className="relative flex-1 min-h-0 flex flex-col justify-between px-3">
        {/* Callout Banner */}
        <AnimatePresence>
          {calloutBanner && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.94 }}
              className="pointer-events-none absolute top-1 left-1/2 -translate-x-1/2 z-30"
            >
              <div
                className={`px-3.5 py-1 rounded-full text-[11px] font-extrabold tracking-widest uppercase shadow-lg border backdrop-blur-md ${
                  calloutBanner.tone === 'cyan'
                    ? 'bg-sky-500/90 text-white border-sky-200'
                    : 'bg-amber-500/95 text-slate-950 border-amber-200'
                }`}
              >
                {calloutBanner.text}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Boss Sprite Zone */}
        <div className="relative flex-1 min-h-0 flex items-start justify-center pt-3">
          {isWarning && (
            <motion.div
              initial={{ scale: 0.85, opacity: 0.4 }}
              animate={{ scale: [0.95, 1.08, 0.95], opacity: [0.55, 0.95, 0.55] }}
              transition={{ duration: 0.7, repeat: Infinity }}
              className="pointer-events-none absolute w-40 h-40 rounded-full border-2 border-rose-500/80"
              style={{
                boxShadow: '0 0 28px rgba(244,63,94,0.45), inset 0 0 18px rgba(245,158,11,0.35)',
              }}
            />
          )}

          <motion.div
            animate={
              bossAction === 'attack'
                ? {
                    y: [0, 54, 0],
                    scale: [1, 1.24, 1],
                    rotate: [0, -4, 3, 0],
                    filter: [
                      'brightness(1)',
                      `brightness(1.28) drop-shadow(0 0 24px ${bossElem.color})`,
                      'brightness(1)',
                    ],
                  }
                : isWarning
                ? {
                    y: -8,
                    scale: 0.97,
                    rotate: 0,
                    filter: `drop-shadow(0 0 14px ${bossElem.color})`,
                  }
                : {
                    y: 0,
                    scale: 1,
                    rotate: 0,
                    filter: 'none',
                  }
            }
            transition={
              bossAction === 'attack'
                ? { duration: 0.36, times: [0, 0.35, 1], ease: 'easeOut' }
                : { duration: 0.24, ease: 'easeOut' }
            }
            className="relative z-10 pointer-events-none will-change-transform"
          >
            <motion.img
              src={boss.image}
              alt={boss.name}
              animate={
                bossHitPulse > 0
                  ? { scale: [1, 0.94, 1], filter: ['brightness(1)', 'brightness(1.4)', 'brightness(1)'] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.16 }}
              className="h-[168px] sm:h-[188px] w-auto object-contain animate-boss-float drop-shadow-[0_14px_24px_rgba(15,23,42,0.18)] pointer-events-none"
            />
          </motion.div>
        </div>

        {/* Heroine Sprite Zone (Anchored flush to bottom behind nav bar) */}
        <div className="relative flex items-end justify-center -mb-4">
          {/* Elemental Aura */}
          <div
            className="pointer-events-none absolute bottom-10 w-52 h-24 rounded-full blur-2xl opacity-45"
            style={{ backgroundColor: charElem.color }}
          />

          {/* Slim Equipped WeaponArt Chip (Left Outer Edge, above raised HP strip) */}
          <div className="absolute left-0 bottom-[118px] z-20 flex flex-col items-start gap-1">
            <div
              className={`glass-pill rounded-xl px-1.5 py-1 flex items-center gap-1.5 border ${
                stats.isSync
                  ? 'border-sky-400 shadow-[0_0_14px_rgba(14,165,233,0.35)]'
                  : 'border-white/90 dark:border-slate-700/80'
              }`}
            >
              <WeaponArt id={weapon.id} animated className="w-7 h-7" />
              <div className="pr-0.5 leading-tight">
                <div className="text-[9px] font-bold text-slate-800 max-w-[66px] truncate">
                  {weapon.name}
                </div>
                {stats.isSync ? (
                  <span className="inline-block text-[8px] font-extrabold tracking-wider text-sky-600 dark:text-sky-400 uppercase">
                    SYNC +20%
                  </span>
                ) : (
                  <span className="text-[8px] font-semibold text-slate-400 uppercase">
                    O{weaponOverclock} · {weaponElem.label}
                  </span>
                )}
              </div>
            </div>

            {counterBuffMs > 0 && (
              <motion.div
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                className="px-2 py-0.5 rounded-full bg-sky-500 text-white text-[8px] font-extrabold tracking-wider shadow-sm"
              >
                COUNTER +35% CRIT
              </motion.div>
            )}
          </div>

          {/* Matrix Evade Directional Afterimage Ghosts */}
          <AnimatePresence>
            {evadeGhosts && (
              <>
                <motion.img
                  src={skin.image}
                  alt=""
                  aria-hidden="true"
                  initial={{ opacity: 0.65, x: 0, scale: 1 }}
                  animate={{ opacity: 0, x: dodgeDirRef.current * 44, scale: 0.96 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className="pointer-events-none absolute bottom-0 h-[340px] sm:h-[370px] w-auto object-contain z-0"
                  style={{ filter: 'hue-rotate(175deg) saturate(1.8) brightness(1.3) blur(1px)' }}
                />
                <motion.img
                  src={skin.image}
                  alt=""
                  aria-hidden="true"
                  initial={{ opacity: 0.45, x: 0, scale: 1 }}
                  animate={{ opacity: 0, x: dodgeDirRef.current * 82, scale: 0.94 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.36, ease: 'easeOut' }}
                  className="pointer-events-none absolute bottom-0 h-[340px] sm:h-[370px] w-auto object-contain z-0"
                  style={{ filter: 'hue-rotate(195deg) saturate(2) brightness(1.35) blur(1.5px)' }}
                />
              </>
            )}
          </AnimatePresence>

          {/* Skill Body Aura Pillar & Expanding Ring */}
          <AnimatePresence>
            {heroAction === 'skill' && (
              <>
                <motion.div
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: [0.35, 0.95, 0], scale: [0.85, 1.35, 1.55] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.38, ease: 'easeOut' }}
                  className="pointer-events-none absolute bottom-2 w-60 h-72 rounded-full blur-2xl z-0"
                  style={{
                    background: `radial-gradient(circle, #FFFFFF 0%, ${weaponElem.color} 45%, transparent 74%)`,
                  }}
                />
                <motion.div
                  initial={{ opacity: 0.95, scale: 0.55 }}
                  animate={{ opacity: 0, scale: 1.7 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.36, ease: 'easeOut' }}
                  className="pointer-events-none absolute bottom-16 w-48 h-48 rounded-full border-2 z-0"
                  style={{
                    borderColor: weaponElem.color,
                    boxShadow: `0 0 28px ${weaponElem.color}`,
                  }}
                />
              </>
            )}
          </AnimatePresence>

          {/* Heroine Portrait (Tapping triggers Side-Dash Evade!) */}
          <motion.button
            type="button"
            onClick={handleEvade}
            aria-label="Heroine - Tap to Evade"
            animate={
              phase === 'ko'
                ? {
                    rotate: -14,
                    y: 26,
                    scale: 0.95,
                    filter: 'saturate(1.08)',
                  }
                : heroAction === 'skill'
                ? {
                    y: -86,
                    scale: 1.16,
                    rotate: 2,
                    filter: `brightness(1.25) saturate(1.35) drop-shadow(0 0 24px ${weaponElem.color}) drop-shadow(0 0 10px #FFFFFF)`,
                  }
                : heroAction === 'attack'
                ? {
                    y: -62,
                    scale: 1.12,
                    rotate: -3,
                    filter: `brightness(1.12) drop-shadow(0 12px 24px ${charElem.badgeBg})`,
                  }
                : heroAction === 'dodge-left'
                ? {
                    x: -74,
                    rotate: -11,
                    skewX: 6,
                    scale: 0.96,
                    opacity: 0.88,
                  }
                : heroAction === 'dodge-right'
                ? {
                    x: 74,
                    rotate: 11,
                    skewX: -6,
                    scale: 0.96,
                    opacity: 0.88,
                  }
                : playerHitFlash
                ? { x: [-8, 6, -3, 0], rotate: [-3, 2, 0] }
                : { x: 0, y: 0, rotate: 0, skewX: 0, scale: 1, opacity: 1, filter: 'none' }
            }
            transition={{
              duration:
                phase === 'ko'
                  ? 0.65
                  : heroAction === 'attack'
                  ? 0.16
                  : heroAction === 'skill'
                  ? 0.22
                  : heroAction === 'dodge-left' || heroAction === 'dodge-right'
                  ? 0.18
                  : 0.24,
              type: heroAction !== 'idle' && phase !== 'ko' ? 'spring' : 'tween',
              stiffness: 460,
              damping: 22,
            }}
            className="relative z-10 cursor-pointer focus:outline-none bg-transparent border-0 p-0 will-change-transform"
          >
            {phase === 'ko' && (
              <div
                className="pointer-events-none absolute -inset-4 rounded-full blur-2xl opacity-75"
                style={{
                  background:
                    'radial-gradient(circle, rgba(251, 113, 133, 0.45) 0%, rgba(255, 255, 255, 0.25) 45%, transparent 75%)',
                }}
              />
            )}
            <motion.img
              src={skin.image}
              alt={char.name}
              animate={
                phase === 'ko'
                  ? { scaleY: [1, 1.032, 1], y: [0, -2.5, 0] }
                  : { scaleY: 1, y: 0 }
              }
              transition={
                phase === 'ko'
                  ? { duration: 1.9, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.2 }
              }
              className={`h-[340px] sm:h-[370px] w-auto object-contain drop-shadow-[0_12px_22px_rgba(15,23,42,0.16)] ${
                phase === 'ko' ? '' : 'animate-breathe'
              }`}
            />

            {/* Rosy Cheek Blush Glow during KO */}
            {phase === 'ko' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.45, 0.8, 0.45] }}
                transition={{ duration: 1.8, repeat: Infinity }}
                className="pointer-events-none absolute top-[22%] left-1/2 -translate-x-1/2 w-16 h-6 rounded-full bg-rose-400/55 blur-md"
              />
            )}
          </motion.button>
        </div>

        {/* Element-Specific Multi-Layered VFX & Boss Attack VFX Layer */}
        <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          <AnimatePresence>
            {elementalVfxs.map((v) => {
              const color = ELEMENT_META[v.element].color;
              return (
                <motion.div
                  key={v.id}
                  initial={{ opacity: 0.95, scale: 0.65 }}
                  animate={{ opacity: 0, scale: v.kind === 'ult' ? 1.45 : 1.18 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.42, ease: 'easeOut' }}
                  className="absolute top-[16%] left-1/2 -translate-x-1/2 w-56 h-56 flex items-center justify-center"
                >
                  {v.element === 'cryo' && (
                    <svg viewBox="0 0 200 200" className="w-full h-full">
                      <circle
                        cx="100"
                        cy="100"
                        r="68"
                        fill="none"
                        stroke="#7DD3FC"
                        strokeWidth="2.5"
                        strokeDasharray="10 6"
                      />
                      <line
                        x1="28"
                        y1="38"
                        x2="172"
                        y2="162"
                        stroke="#FFFFFF"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                      <line
                        x1="172"
                        y1="38"
                        x2="28"
                        y2="162"
                        stroke={color}
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                      <polygon
                        points="100,26 112,50 100,74 88,50"
                        fill="#E0F2FE"
                        opacity="0.9"
                      />
                      <polygon
                        points="154,100 132,110 112,100 132,90"
                        fill="#38BDF8"
                        opacity="0.85"
                      />
                    </svg>
                  )}

                  {v.element === 'flame' && (
                    <svg
                      viewBox="0 0 200 200"
                      className="w-full h-full"
                      style={{ transform: `rotate(${v.angle}deg)` }}
                    >
                      <path
                        d="M 24 140 Q 100 18 178 134 Q 104 62 24 140 Z"
                        fill="url(#flameArcGrad)"
                      />
                      <defs>
                        <linearGradient id="flameArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#FB7185" stopOpacity="0.2" />
                          <stop offset="50%" stopColor="#FEF08A" stopOpacity="0.98" />
                          <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.2" />
                        </linearGradient>
                      </defs>
                      <circle cx="62" cy="60" r="4" fill="#FDE047" />
                      <circle cx="138" cy="54" r="5" fill="#FB7185" />
                      <circle cx="100" cy="36" r="3.5" fill="#FFFFFF" />
                    </svg>
                  )}

                  {v.element === 'prism' && (
                    <svg viewBox="0 0 200 200" className="w-full h-full">
                      <polygon
                        points="100,18 172,144 28,144"
                        fill="none"
                        stroke="#E9D5FF"
                        strokeWidth="2.5"
                      />
                      <polygon
                        points="100,182 172,56 28,56"
                        fill="none"
                        stroke={color}
                        strokeWidth="2"
                      />
                      <line
                        x1="100"
                        y1="10"
                        x2="100"
                        y2="190"
                        stroke="#FFFFFF"
                        strokeWidth="5"
                        opacity="0.9"
                      />
                      <circle cx="100" cy="100" r="24" fill="#C084FC" opacity="0.35" />
                    </svg>
                  )}

                  {v.element === 'volt' && (
                    <svg
                      viewBox="0 0 200 200"
                      className="w-full h-full"
                      style={{ transform: `rotate(${v.angle}deg)` }}
                    >
                      <polyline
                        points="18,130 68,88 94,112 140,62 184,38"
                        fill="none"
                        stroke="#8B5CF6"
                        strokeWidth="7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity="0.7"
                      />
                      <polyline
                        points="18,130 68,88 94,112 140,62 184,38"
                        fill="none"
                        stroke="#E0E7FF"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle cx="100" cy="100" r="34" fill="none" stroke="#38BDF8" strokeWidth="2" strokeDasharray="8 6" />
                      <circle cx="140" cy="62" r="5" fill="#F0ABFC" />
                    </svg>
                  )}

                  {/* Directional Impact Sparks */}
                  <div
                    className="absolute w-2.5 h-2.5 rounded-full bg-white"
                    style={{
                      transform: `translate(${v.angle}px, -22px)`,
                      boxShadow: `0 0 12px ${color}`,
                    }}
                  />
                  <div
                    className="absolute w-2 h-2 rounded-full"
                    style={{
                      backgroundColor: color,
                      transform: `translate(${-v.angle}px, 24px)`,
                      boxShadow: `0 0 10px ${color}`,
                    }}
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Boss Incoming Attack VFX */}
          <AnimatePresence>
            {bossAttackVfxs.map((b) => (
              <motion.div
                key={b.id}
                initial={{ opacity: 0.95, y: -60, scale: 0.7 }}
                animate={{ opacity: 0, y: 120, scale: 1.25 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.38, ease: 'easeIn' }}
                className="absolute top-[36%] left-1/2 -translate-x-1/2 w-52 h-52 flex items-center justify-center"
              >
                {b.element === 'flame' ? (
                  /* Solar Lance: Twin Crimson Spears */
                  <svg viewBox="0 0 200 200" className="w-full h-full">
                    <polygon points="65,10 80,160 55,160" fill="#F43F5E" opacity="0.9" />
                    <polygon points="135,10 145,160 120,160" fill="#FB923C" opacity="0.9" />
                    <polygon points="68,15 74,155 61,155" fill="#FFFFFF" opacity="0.8" />
                    <polygon points="133,15 139,155 126,155" fill="#FFFFFF" opacity="0.8" />
                  </svg>
                ) : (
                  /* Singularity Collapse: Imploding Violet Ring */
                  <svg viewBox="0 0 200 200" className="w-full h-full">
                    <circle
                      cx="100"
                      cy="100"
                      r="70"
                      fill="rgba(168,85,247,0.2)"
                      stroke="#C084FC"
                      strokeWidth="5"
                    />
                    <circle
                      cx="100"
                      cy="100"
                      r="34"
                      fill="rgba(15,23,42,0.55)"
                      stroke="#E9D5FF"
                      strokeWidth="3"
                    />
                  </svg>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Floating Damage & Status Numbers */}
          <AnimatePresence>
            {floatingTexts.map((f) => (
              <motion.div
                key={f.id}
                initial={{ opacity: 1, y: 0, scale: f.isCrit ? 1.25 : 0.95 }}
                animate={{ opacity: 0, y: -36, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.78, ease: 'easeOut' }}
                className="absolute flex flex-col items-center pointer-events-none"
                style={{ left: `${f.x}%`, top: `${f.y}%`, transform: 'translateX(-50%)' }}
              >
                {f.subLabel && (
                  <span
                    className="text-[9px] font-extrabold tracking-widest uppercase px-1.5 rounded bg-white/85 dark:bg-slate-950/85 backdrop-blur-xs shadow-xs"
                    style={{ color: f.color }}
                  >
                    {f.subLabel}
                  </span>
                )}
                <span
                  className={`font-mono-num font-black drop-shadow-[0_2px_4px_rgba(255,255,255,0.95)] dark:drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] ${
                    f.isCrit ? 'text-xl' : 'text-base'
                  }`}
                  style={{ color: f.color }}
                >
                  {f.text}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* BOTTOM HUD: Left Player HP Strip + Right Action-RPG Thumb Cluster */}
      <div className="absolute inset-x-0 bottom-0 z-20 px-3 pb-[60px] flex items-end justify-between gap-2 pointer-events-none">
        {/* Bottom-Left: Compact Player HP Strip */}
        <div className="pointer-events-auto flex-1 max-w-[196px] glass-panel rounded-2xl py-1.5 px-2.5 flex flex-col gap-1">
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1 min-w-0">
              <span className="font-display font-bold text-[11px] text-slate-900 truncate">
                {char.name}
              </span>
              <span className="font-mono-num text-[8px] font-extrabold px-1 py-0.2 rounded bg-slate-900 text-white shrink-0">
                LV.{charLevel}
              </span>
            </div>
            <span className="font-mono-num text-[10px] font-bold text-slate-700 shrink-0">
              {playerHp.toLocaleString()}/{stats.maxHp.toLocaleString()}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-200/90 overflow-hidden border border-white/80">
            <div
              className={`h-full bg-gradient-to-r transition-all duration-150 ${playerBarColor}`}
              style={{ width: `${playerHpPct}%` }}
            />
          </div>
        </div>

        {/* Bottom-Right: Action-RPG Thumb Cluster (3 equal 46px buttons arced around 70px ATTACK) */}
        <div className="pointer-events-auto relative w-[154px] h-[126px] shrink-0">
          {/* EVADE (46px circle, bottom-left of ATTACK) */}
          <button
            type="button"
            aria-label="Evade"
            onClick={handleEvade}
            disabled={phase !== 'fighting' || evadeCdMs > 0}
            className={`absolute bottom-0 right-[78px] w-[46px] h-[46px] rounded-full overflow-hidden flex flex-col items-center justify-center transition-all cursor-pointer active:scale-90 ${
              isWarning && evadeCdMs === 0
                ? 'bg-sky-500 text-white shadow-[0_0_20px_rgba(14,165,233,0.7)] ring-2 ring-white animate-bounce'
                : evadeCdMs > 0
                ? 'glass-panel text-slate-400 cursor-not-allowed'
                : 'glass-panel-strong text-slate-800 hover:border-sky-400'
            }`}
          >
            <Wind className="w-3.5 h-3.5 shrink-0" />
            <span className="font-display font-extrabold text-[8px] tracking-wider uppercase leading-none mt-0.5">
              {evadeCdMs > 0 ? `${(evadeCdMs / 1000).toFixed(1)}s` : 'EVADE'}
            </span>
            {evadeCdMs > 0 && (
              <div
                className="absolute inset-x-0 bottom-0 bg-slate-900/15 dark:bg-slate-950/55 pointer-events-none"
                style={{ height: `${(evadeCdMs / EVADE_CD_MS) * 100}%` }}
              />
            )}
          </button>

          {/* SKILL (46px circle, diagonal top-left of ATTACK) */}
          <button
            type="button"
            aria-label="Weapon Skill"
            onClick={handleSkill}
            disabled={phase !== 'fighting' || skillCdMs > 0}
            className={`absolute bottom-[54px] right-[62px] w-[46px] h-[46px] rounded-full overflow-hidden glass-panel-strong flex flex-col items-center justify-center transition-all cursor-pointer active:scale-90 ${
              isWarning && skillCdMs === 0
                ? 'ring-2 ring-amber-400 shadow-[0_0_16px_rgba(245,158,11,0.45)]'
                : ''
            } disabled:opacity-75`}
          >
            <Flame className="w-3.5 h-3.5 shrink-0" style={{ color: weaponElem.color }} />
            <span className="font-display font-extrabold text-[8px] tracking-wider uppercase text-slate-900 leading-none mt-0.5">
              {skillCdMs > 0
                ? `${(skillCdMs / 1000).toFixed(1)}s`
                : isWarning
                ? 'BREAK!'
                : 'SKILL'}
            </span>
            {skillCdMs > 0 && (
              <div
                className="absolute inset-x-0 bottom-0 bg-slate-900/20 dark:bg-slate-950/55 pointer-events-none"
                style={{ height: `${(skillCdMs / SKILL_CD_MS) * 100}%` }}
              />
            )}
          </button>

          {/* ULT (46px circle, directly above ATTACK with circular SVG charge ring) */}
          <button
            type="button"
            aria-label="Ultimate Burst"
            onClick={handleUltimate}
            disabled={phase !== 'fighting' || ultEnergy < 100}
            className={`absolute bottom-[78px] right-[6px] w-[46px] h-[46px] rounded-full overflow-hidden flex flex-col items-center justify-center transition-all cursor-pointer active:scale-90 ${
              ultEnergy >= 100
                ? 'bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-[0_0_22px_rgba(14,165,233,0.65)] ring-2 ring-white animate-pulse'
                : 'glass-panel text-slate-600 cursor-not-allowed'
            }`}
          >
            {ultEnergy < 100 && (
              <svg
                viewBox="0 0 46 46"
                className="pointer-events-none absolute inset-0 w-full h-full -rotate-90"
              >
                <circle
                  cx="23"
                  cy="23"
                  r="20.5"
                  fill="none"
                  stroke="rgba(148,163,184,0.28)"
                  strokeWidth="2.5"
                />
                <circle
                  cx="23"
                  cy="23"
                  r="20.5"
                  fill="none"
                  stroke={charElem.color}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 20.5}
                  strokeDashoffset={2 * Math.PI * 20.5 * (1 - ultEnergy / 100)}
                />
              </svg>
            )}
            <Sparkles className="relative z-10 w-3.5 h-3.5 shrink-0" />
            <span className="relative z-10 font-display font-extrabold text-[8px] tracking-wider uppercase leading-none mt-0.5">
              {ultEnergy >= 100 ? 'ULT!' : `${ultEnergy}%`}
            </span>
          </button>

          {/* ATTACK (Large 70px primary circle anchored bottom-right) */}
          <button
            type="button"
            aria-label="Basic Attack"
            onClick={handleBasicAttack}
            disabled={phase !== 'fighting' || gcdMs > 0}
            className="absolute bottom-0 right-0 w-[70px] h-[70px] rounded-full overflow-hidden glass-panel-strong border-2 flex flex-col items-center justify-center cursor-pointer active:scale-90 transition-transform disabled:opacity-75 shadow-[0_6px_24px_rgba(15,23,42,0.18)]"
            style={{
              borderColor: charElem.border,
              boxShadow: `0 6px 24px ${charElem.badgeBg}`,
            }}
          >
            <Swords className="w-6 h-6 text-slate-900 shrink-0" />
            <span className="font-display font-black text-[10px] tracking-widest text-slate-900 leading-none mt-1">
              ATK
            </span>
            {gcdMs > 0 && (
              <div
                className="absolute inset-x-0 bottom-0 bg-slate-900/15 dark:bg-slate-950/55 pointer-events-none"
                style={{ height: `${(gcdMs / BASIC_GCD_MS) * 100}%` }}
              />
            )}
          </button>
        </div>
      </div>

      {/* ULTIMATE CUT-IN CINEMATIC OVERLAY */}
      <AnimatePresence>
        {phase === 'ultimate' && ultStep && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-slate-950/90 flex items-center justify-center overflow-hidden"
          >
            {ultStep === 'cutin' ? (
              <>
                <motion.div
                  initial={{ opacity: 0.95 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="pointer-events-none absolute inset-0 bg-white z-20"
                />
                <motion.div
                  animate={{ backgroundPosition: ['0% 0%', '40px 40px'] }}
                  transition={{ duration: 0.35, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-0 opacity-45"
                  style={{
                    backgroundImage: `repeating-linear-gradient(-16deg, transparent, transparent 14px, ${charElem.badgeBg} 15px, transparent 17px)`,
                  }}
                />
                <motion.div
                  initial={{ x: '-100%', skewX: -12 }}
                  animate={{ x: '0%', skewX: -12 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="relative w-[115%] h-[240px] overflow-hidden border-y-2 border-white"
                  style={{
                    background: `linear-gradient(110deg, #090D16 0%, ${char.accentColor}55 55%, #090D16 100%)`,
                    boxShadow: `0 0 55px ${charElem.color}`,
                  }}
                >
                  <motion.img
                    src={skin.image}
                    alt={char.name}
                    initial={{ scale: 1.85, x: 36 }}
                    animate={{ scale: 2.3, x: 0 }}
                    transition={{ duration: 1.05, ease: 'easeOut' }}
                    className="w-full h-full object-cover"
                    style={{ objectPosition: `50% ${char.portraitFocusY}` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-transparent to-slate-950/80" />
                  <div className="absolute bottom-4 left-8 right-8 flex flex-col">
                    <span
                      className="text-[10px] font-extrabold tracking-[0.28em] uppercase"
                      style={{ color: charElem.color }}
                    >
                      {char.codename} // ULTIMATE
                    </span>
                    <span className="font-display font-black text-2xl text-white tracking-tight drop-shadow-md">
                      {char.ultimateName}
                    </span>
                    <span className="text-xs text-sky-100/90 italic mt-0.5">
                      “{char.ultimateTagline}”
                    </span>
                  </div>
                </motion.div>
              </>
            ) : ultStep === 'beam' ? (
              <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                {/* Full-screen Vertical Elemental Plasma Beam */}
                <motion.div
                  initial={{ scaleY: 0.1, scaleX: 0.4, opacity: 0.4 }}
                  animate={{ scaleY: 1, scaleX: [1.3, 0.95, 1.15], opacity: 1 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  className="absolute inset-y-0 w-36 rounded-full blur-md"
                  style={{
                    background: `linear-gradient(90deg, transparent 0%, ${charElem.color} 25%, #FFFFFF 50%, ${charElem.color} 75%, transparent 100%)`,
                    boxShadow: `0 0 80px ${charElem.color}`,
                  }}
                />
                <motion.div
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className="absolute inset-y-0 w-10 bg-white shadow-[0_0_40px_#FFFFFF]"
                />
                {[0, 1, 2].map((ringIdx) => (
                  <motion.div
                    key={ringIdx}
                    initial={{ y: 260, scale: 0.5, opacity: 0.95 }}
                    animate={{ y: -280, scale: 1.4, opacity: 0 }}
                    transition={{ duration: 0.42, delay: ringIdx * 0.1, ease: 'easeOut' }}
                    className="absolute w-48 h-16 rounded-full border-2 border-white"
                    style={{ boxShadow: `0 0 24px ${charElem.color}` }}
                  />
                ))}
              </div>
            ) : (
              <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                {/* Blinding 100ms Whiteout Flash */}
                <motion.div
                  initial={{ opacity: 0.95 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="absolute inset-0 bg-white z-20"
                />
                {/* Radial Detonation Core */}
                <motion.div
                  initial={{ scale: 0.3, opacity: 1 }}
                  animate={{ scale: 2.1, opacity: [1, 0.75, 0] }}
                  transition={{ duration: 0.68, ease: 'easeOut' }}
                  className="w-80 h-80 rounded-full"
                  style={{
                    background: `radial-gradient(circle, #FFFFFF 0%, ${charElem.color} 42%, transparent 74%)`,
                  }}
                />
                {/* Double Expanding Shockwave Rings */}
                <motion.div
                  initial={{ scale: 0.25, opacity: 1 }}
                  animate={{ scale: 2.4, opacity: 0 }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                  className="absolute w-64 h-64 rounded-full border-4 border-white"
                  style={{ boxShadow: `0 0 40px ${charElem.color}` }}
                />
                <motion.div
                  initial={{ scale: 0.2, opacity: 0.9 }}
                  animate={{ scale: 2.0, opacity: 0 }}
                  transition={{ duration: 0.65, delay: 0.08, ease: 'easeOut' }}
                  className="absolute w-64 h-64 rounded-full border-2"
                  style={{ borderColor: charElem.color }}
                />
                {/* 12 Radiating Energy Flare Spikes */}
                {Array.from({ length: 12 }, (_, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ scaleY: 0.2, opacity: 1 }}
                    animate={{ scaleY: 2.2, opacity: 0 }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    className="absolute w-1.5 h-36 origin-bottom rounded-full"
                    style={{
                      bottom: '50%',
                      transform: `rotate(${idx * 30}deg)`,
                      background: `linear-gradient(180deg, transparent, ${charElem.color}, #FFFFFF)`,
                    }}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ALLURING ANIME KNOCKOUT ("KO") OVERLAY */}
      <AnimatePresence>
        {phase === 'ko' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 pointer-events-auto flex flex-col justify-between overflow-hidden"
          >
            {/* Warm Flushed Vignette */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 56%, rgba(251, 113, 133, 0.14) 0%, rgba(15, 23, 42, 0.56) 85%)',
              }}
            />

            {/* 0.4s Slow-Mo Impact Shockwave + Frosted Rose-Crystal Glass-Shatter Polygon Burst */}
            {koImpactPhase && (
              <>
                <motion.div
                  initial={{ scale: 0.3, opacity: 0.95 }}
                  animate={{ scale: 2.2, opacity: 0 }}
                  transition={{ duration: 0.42, ease: 'easeOut' }}
                  className="pointer-events-none absolute inset-0 m-auto w-64 h-64 rounded-full border-4 border-rose-300/90 shadow-[0_0_50px_rgba(251,113,133,0.85)]"
                />
                {SHARD_POLYGONS.map((clip, i) => {
                  const angleRad = (i / SHARD_POLYGONS.length) * Math.PI * 2;
                  return (
                    <motion.div
                      key={i}
                      initial={{ x: 0, y: 0, opacity: 0.95, scale: 0.6, rotate: 0 }}
                      animate={{
                        x: Math.cos(angleRad) * 145,
                        y: Math.sin(angleRad) * 145,
                        opacity: 0,
                        scale: 1.3,
                        rotate: i % 2 === 0 ? 95 : -95,
                      }}
                      transition={{ duration: 0.42, ease: 'easeOut' }}
                      className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-gradient-to-br from-white/90 via-rose-200/80 to-rose-400/70 backdrop-blur-xs"
                      style={{ clipPath: clip }}
                    />
                  );
                })}
              </>
            )}

            {/* Drifting Rose Petals & Sparkling Defeated Heart-Crack Particles */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {KO_PETALS.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{ y: -24, opacity: 0, rotate: 0 }}
                  animate={{
                    y: [0, 560],
                    x: [0, p.id % 2 === 0 ? 18 : -18, 0],
                    opacity: [0, 0.9, 0.85, 0],
                    rotate: [0, p.id % 2 === 0 ? 160 : -160],
                  }}
                  transition={{
                    duration: p.duration,
                    delay: p.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute top-0"
                  style={{ left: `${p.leftPct}%` }}
                >
                  {p.isHeart ? (
                    <Heart
                      className="text-rose-300 fill-rose-400/75 drop-shadow-[0_0_6px_rgba(251,113,133,0.7)]"
                      style={{ width: p.size, height: p.size }}
                    />
                  ) : (
                    <div
                      className="rounded-tl-full rounded-br-full bg-gradient-to-br from-rose-200 to-pink-400 opacity-85 shadow-sm"
                      style={{ width: p.size, height: p.size * 0.65 }}
                    />
                  )}
                </motion.div>
              ))}
            </div>

            {/* Top Badge positioned cleanly below Boss HUD */}
            <div className="pt-[122px] px-4 flex justify-center">
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-pill px-3.5 py-1 rounded-full text-[10px] font-extrabold tracking-[0.22em] text-rose-600 dark:text-rose-400 uppercase border border-rose-200 dark:border-rose-500/40"
              >
                DEFEAT // VITALITY DEPLETED
              </motion.div>
            </div>

            {/* Bottom Flustered KO Dialogue + Recovery Card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.35 }}
              className="px-4 pb-[84px] flex flex-col gap-2.5"
            >
              <div className="glass-panel-strong rounded-2xl px-3.5 py-2.5 border border-rose-200/90 dark:border-rose-500/35">
                <div className="flex items-center gap-1.5 mb-1">
                  <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-400" />
                  <span className="font-display font-bold text-xs text-slate-900">
                    {char.name}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-slate-700 italic">
                  “{getKoLine(char.id)}”
                </p>
              </div>

              <div className="glass-panel-strong rounded-2xl p-3.5 flex flex-col gap-2.5 border border-white dark:border-slate-700/80">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-extrabold tracking-widest text-rose-500 dark:text-rose-400 uppercase">
                      KNOCKOUT // {boss.name} LV.{encounterLevel}
                    </div>
                    <div className="font-display font-bold text-sm text-slate-900">
                      Tactical Retreat
                    </div>
                  </div>
                  <div className="glass-pill px-2.5 py-1 rounded-full flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-300">
                    <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-500" />
                    <span>+10 Affection XP</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playTap();
                      resetBattle(encounterLevel);
                    }}
                    className="py-2.5 px-3 rounded-xl bg-slate-900 dark:bg-sky-500 text-white font-display font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>RETRY BATTLE</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleGearUpLounge}
                    className="py-2.5 px-3 rounded-xl glass-pill text-slate-800 font-display font-bold text-xs tracking-wider uppercase border border-sky-300/80 dark:border-sky-500/50 hover:bg-sky-50 dark:hover:bg-slate-800/90 cursor-pointer active:scale-95 transition-transform"
                  >
                    GEAR UP (LOUNGE)
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* VICTORY OVERLAY */}
      <AnimatePresence>
        {phase === 'victory' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 bg-slate-900/35 backdrop-blur-xs flex items-center justify-center px-5"
          >
            <motion.div
              initial={{ scale: 0.9, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              className="glass-panel-strong w-full rounded-3xl p-5 flex flex-col items-center text-center gap-3 border border-white dark:border-slate-700/80"
            >
              <div className="px-3 py-1 rounded-full bg-sky-500/15 border border-sky-300 dark:border-sky-400/50 text-sky-600 dark:text-sky-300 text-[10px] font-extrabold tracking-[0.22em] uppercase">
                OPERATION COMPLETE
              </div>
              <div>
                <h3 className="font-display font-black text-xl text-slate-900">
                  VICTORY
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {boss.name} LV.{encounterLevel} neutralized
                </p>
              </div>

              <div className="w-full rounded-xl bg-amber-500/10 border border-amber-400/35 px-3 py-1.5 flex items-center justify-between text-[10px] font-mono-num font-bold text-amber-700 dark:text-amber-300">
                <span>THREAT LEVEL UP → LV.{encounterLevel + 1}</span>
                <span>
                  HP {nextLevelBoss.maxHp.toLocaleString()} · ATK {nextLevelBoss.attackDamage}
                </span>
              </div>

              <div className="w-full grid grid-cols-3 gap-1.5 my-0.5">
                <div className="glass-pill rounded-2xl py-2 px-2 flex flex-col items-center justify-center">
                  <div className="flex items-center gap-1">
                    <Gem className="w-3.5 h-3.5 text-sky-500" />
                    <span className="font-mono-num font-extrabold text-xs text-slate-900">
                      +{boss.gemReward}
                    </span>
                  </div>
                  <span className="text-[9px] font-bold text-slate-500 mt-0.5">GEMS</span>
                </div>
                <div className="glass-pill rounded-2xl py-2 px-2 flex flex-col items-center justify-center">
                  <div className="flex items-center gap-1">
                    <Cpu className="w-3.5 h-3.5 text-violet-600" />
                    <span className="font-mono-num font-extrabold text-xs text-slate-900">
                      +{boss.coreReward}
                    </span>
                  </div>
                  <span className="text-[9px] font-bold text-slate-500 mt-0.5">CORES</span>
                </div>
                <div className="glass-pill rounded-2xl py-2 px-2 flex flex-col items-center justify-center">
                  <div className="flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-400" />
                    <span className="font-mono-num font-extrabold text-xs text-slate-900">
                      +{boss.affectionReward}
                    </span>
                  </div>
                  <span className="text-[9px] font-bold text-slate-500 mt-0.5">BOND XP</span>
                </div>
              </div>

              <div className="w-full grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sfx.playTap();
                    resetBattle(encounterLevel + 1);
                  }}
                  className="py-2.5 px-3 rounded-xl glass-pill text-slate-800 font-display font-bold text-xs tracking-wider uppercase cursor-pointer active:scale-95 transition-transform"
                >
                  FIGHT LV.{encounterLevel + 1}
                </button>
                <button
                  type="button"
                  onClick={handleNextBoss}
                  className="py-2.5 px-3 rounded-xl bg-sky-500 text-white font-display font-bold text-xs tracking-wider uppercase shadow-md cursor-pointer active:scale-95 transition-transform"
                >
                  NEXT BOSS
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Battle;
