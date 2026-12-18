import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  type BannerType,
  type Rarity,
  type TouchZone,
  BOSSES,
  BACKGROUNDS,
  CHARACTERS,
  GACHA_ITEMS,
  SKINS,
  WEAPONS,
  getAffectionRequiredXp,
  getBondLevelUpReward,
  getCharacterById,
  getCharacterLevelUpCost,
  getLoungeDialogue,
  getSkinById,
  getWeaponById,
  getWeaponLevelUpCost,
} from '../data/roster';
import { sfx } from '../utils/sfx';

export type TabId = 'lounge' | 'recruit' | 'battle';
export type LoungeDrawerTab = 'character' | 'skins' | 'equip' | 'bg' | null;

export interface OwnedCharacterState {
  level: number;
  resonance: number;
  affectionXp: number;
  affectionLevel: number;
  equippedSkinId: string;
  equippedWeaponId: string;
}

export interface OwnedWeaponState {
  level: number;
  overclock: number;
}

export interface PullResult {
  id: string;
  kind: 'character' | 'skin' | 'weapon' | 'gift' | 'shard';
  name: string;
  subtitle: string;
  rarity: Rarity;
  isNew: boolean;
  dupeNote?: string;
  image?: string;
  artId?: string;
  characterId?: string;
  unownedCharacterName?: string;
}

export interface GameState {
  gems: number;
  aetherCores: number;
  activeTab: TabId;
  shopOpen: boolean;
  cleanView: boolean;
  cinematicActive: boolean;
  soundMuted: boolean;
  darkMode: boolean;
  activeCharacterId: string;
  activeBackgroundId: string;
  ownedCharacters: Record<string, OwnedCharacterState>;
  ownedSkins: string[];
  ownedWeapons: Record<string, OwnedWeaponState>;
  pity: Record<BannerType, number>;
  srPity: Record<BannerType, number>;
  combatShardBonus: number;
  battleBossIndex: number;
  bossLevels: Record<string, number>;
  previewSkinId: string | null;
  requestedLoungeDrawer: LoungeDrawerTab;

  setActiveTab: (tab: TabId) => void;
  setShopOpen: (open: boolean) => void;
  setCleanView: (clean: boolean) => void;
  setCinematicActive: (active: boolean) => void;
  toggleMute: () => void;
  toggleDarkMode: () => void;
  claimFreeGems: (amount: number) => void;
  pullGacha: (banner: BannerType, count: 1 | 10) => PullResult[];
  interactLounge: (
    charId: string,
    zone: TouchZone
  ) => {
    line: string;
    leveledUp: boolean;
    newLevel: number;
    gemsAwarded: number;
    coresAwarded: number;
    hitMilestone: boolean;
  };
  setActiveCharacter: (charId: string) => void;
  equipSkin: (charId: string, skinId: string) => void;
  setPreviewSkinId: (skinId: string | null) => void;
  equipWeapon: (charId: string, weaponId: string) => void;
  levelUpCharacter: (charId: string) => {
    ok: boolean;
    usedGems: boolean;
    newLevel?: number;
  };
  levelUpWeapon: (weaponId: string) => {
    ok: boolean;
    usedGems: boolean;
    newLevel?: number;
  };
  setActiveBackground: (bgId: string) => void;
  setBattleBoss: (index: number) => void;
  incrementBossLevel: (bossId: string) => void;
  grantBattleReward: (gems: number, affectionXp: number, cores?: number) => void;
  openLoungeDrawer: (tab: LoungeDrawerTab) => void;
  clearRequestedLoungeDrawer: () => void;
  exportSaveData: () => string;
  importSaveData: (raw: string) => { ok: boolean; error?: string };
  resetSave: () => void;
}

const PULL_COST = 160;
const HARD_PITY = 50;
const SOFT_PITY_START = 36;
const BASE_SSR_RATE = 0.07;
const BASE_SR_RATE = 0.18;

function getSsrProbability(pityCount: number): number {
  if (pityCount >= HARD_PITY - 1) return 1;
  if (pityCount >= SOFT_PITY_START - 1) {
    const progress = (pityCount - (SOFT_PITY_START - 2)) / (HARD_PITY - SOFT_PITY_START + 1);
    return Math.min(0.95, BASE_SSR_RATE + progress * 0.85);
  }
  return BASE_SSR_RATE;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function applyAffectionXp(
  charState: OwnedCharacterState,
  xpGain: number
): {
  nextState: OwnedCharacterState;
  leveledUp: boolean;
  newLevel: number;
  gemsAwarded: number;
  coresAwarded: number;
  hitMilestone: boolean;
} {
  let level = Math.max(1, charState.affectionLevel);
  let xp = charState.affectionXp + Math.max(0, xpGain);
  let leveledUp = false;
  let gemsAwarded = 0;
  let coresAwarded = 0;
  let hitMilestone = false;
  let guard = 0;

  while (guard < 500) {
    const req = getAffectionRequiredXp(level);
    if (xp >= req) {
      xp -= req;
      level += 1;
      leveledUp = true;
      guard += 1;
      const reward = getBondLevelUpReward(level);
      gemsAwarded += reward.gems;
      coresAwarded += reward.cores;
      if (reward.isMilestone) {
        hitMilestone = true;
      }
    } else {
      break;
    }
  }

  return {
    nextState: {
      ...charState,
      affectionXp: xp,
      affectionLevel: level,
    },
    leveledUp,
    newLevel: level,
    gemsAwarded,
    coresAwarded,
    hitMilestone,
  };
}

function getDefaultStarterWeapon(element: 'cryo' | 'flame' | 'prism' | 'volt'): string {
  if (element === 'cryo') return 'w_cryo_r';
  if (element === 'flame') return 'w_flame_r';
  if (element === 'volt') return 'w_volt_r';
  return 'w_prism_r';
}

function getDefaultBossLevels(): Record<string, number> {
  return BOSSES.reduce<Record<string, number>>((acc, boss) => {
    acc[boss.id] = 1;
    return acc;
  }, {});
}

const DEFAULT_PERSISTED_STATE = {
  gems: 1600,
  aetherCores: 60,
  activeTab: 'lounge' as TabId,
  soundMuted: false,
  darkMode: false,
  activeCharacterId: 'seraphina',
  activeBackgroundId: 'bg_penthouse',
  ownedCharacters: {
    seraphina: {
      level: 1,
      resonance: 1,
      affectionXp: 0,
      affectionLevel: 1,
      equippedSkinId: 'seraphina_base',
      equippedWeaponId: 'w_cryo_r',
    },
  } as Record<string, OwnedCharacterState>,
  ownedSkins: ['seraphina_base'],
  ownedWeapons: {
    w_cryo_r: { level: 1, overclock: 1 },
  } as Record<string, OwnedWeaponState>,
  pity: {
    characters: 0,
    skins: 0,
    weapons: 0,
  } as Record<BannerType, number>,
  srPity: {
    characters: 0,
    skins: 0,
    weapons: 0,
  } as Record<BannerType, number>,
  combatShardBonus: 0,
  battleBossIndex: 0,
  bossLevels: getDefaultBossLevels(),
};

function getPersistedSnapshot(state: GameState) {
  return {
    gems: state.gems,
    aetherCores: state.aetherCores,
    activeTab: state.activeTab,
    soundMuted: state.soundMuted,
    darkMode: state.darkMode,
    activeCharacterId: state.activeCharacterId,
    activeBackgroundId: state.activeBackgroundId,
    ownedCharacters: state.ownedCharacters,
    ownedSkins: state.ownedSkins,
    ownedWeapons: state.ownedWeapons,
    pity: state.pity,
    srPity: state.srPity,
    combatShardBonus: state.combatShardBonus,
    battleBossIndex: state.battleBossIndex,
    bossLevels: state.bossLevels,
  };
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      gems: 1600,
      aetherCores: 60,
      activeTab: 'lounge',
      shopOpen: false,
      cleanView: false,
      cinematicActive: false,
      soundMuted: false,
      darkMode: false,
      activeCharacterId: 'seraphina',
      activeBackgroundId: 'bg_penthouse',
      ownedCharacters: {
        seraphina: {
          level: 1,
          resonance: 1,
          affectionXp: 0,
          affectionLevel: 1,
          equippedSkinId: 'seraphina_base',
          equippedWeaponId: 'w_cryo_r',
        },
      },
      ownedSkins: ['seraphina_base'],
      ownedWeapons: {
        w_cryo_r: { level: 1, overclock: 1 },
      },
      pity: { ...DEFAULT_PERSISTED_STATE.pity },
      srPity: { ...DEFAULT_PERSISTED_STATE.srPity },
      combatShardBonus: 0,
      battleBossIndex: 0,
      bossLevels: getDefaultBossLevels(),
      previewSkinId: null,
      requestedLoungeDrawer: null,

      setActiveTab: (tab) => set({ activeTab: tab }),
      setShopOpen: (open) => set({ shopOpen: open }),
      setCleanView: (clean) => set({ cleanView: clean }),
      setCinematicActive: (active) => set({ cinematicActive: active }),

      toggleMute: () => {
        const nextMuted = !get().soundMuted;
        sfx.setMuted(nextMuted);
        set({ soundMuted: nextMuted });
      },

      toggleDarkMode: () => {
        set((state) => ({ darkMode: !state.darkMode }));
      },

      claimFreeGems: (amount) => {
        if (amount <= 0) return;
        set((state) => ({ gems: state.gems + amount }));
      },

      pullGacha: (banner, count) => {
        const state = get();
        const totalCost = PULL_COST * count;
        if (state.gems < totalCost) return [];

        let nextGems = state.gems - totalCost;
        let nextCores = state.aetherCores;
        let nextPity = state.pity[banner] ?? 0;
        let nextSrPity = state.srPity?.[banner] ?? 0;
        let nextCombatShardBonus = state.combatShardBonus;
        const nextOwnedCharacters: Record<string, OwnedCharacterState> = {
          ...state.ownedCharacters,
        };
        const nextOwnedSkins = [...state.ownedSkins];
        const nextOwnedWeapons: Record<string, OwnedWeaponState> = {
          ...state.ownedWeapons,
        };

        const results: PullResult[] = [];
        let gotSrOrHigher = false;

        const nonDefaultSkins = SKINS.filter((s) => !s.isDefault);
        const ssrSkins = nonDefaultSkins.filter((s) => s.rarity === 'SSR');
        const srSkins = nonDefaultSkins.filter((s) => s.rarity === 'SR');

        const ssrWeapons = WEAPONS.filter((w) => w.rarity === 'SSR');
        const srWeapons = WEAPONS.filter((w) => w.rarity === 'SR');
        const rWeapons = WEAPONS.filter((w) => w.rarity === 'R');

        const giftDef = GACHA_ITEMS.find((i) => i.id === 'gift_prism')!;
        const shardDef = GACHA_ITEMS.find((i) => i.id === 'shard_aether')!;

        for (let i = 0; i < count; i++) {
          const ssrRate = getSsrProbability(nextPity);
          const roll = Math.random();
          const isGuaranteedSr = nextSrPity >= 9 || (count === 10 && i === 9 && !gotSrOrHigher);

          let rarity: Rarity;
          if (roll < ssrRate) {
            rarity = 'SSR';
          } else if (isGuaranteedSr || roll < ssrRate + BASE_SR_RATE) {
            rarity = 'SR';
          } else {
            rarity = 'R';
          }

          if (rarity === 'SSR') {
            nextPity = 0;
            nextSrPity = 0;
            gotSrOrHigher = true;
            nextCores += 30;
          } else if (rarity === 'SR') {
            nextPity += 1;
            nextSrPity = 0;
            gotSrOrHigher = true;
            nextCores += 15;
          } else {
            nextPity += 1;
            nextSrPity += 1;
            nextCores += 5;
          }

          if (banner === 'characters') {
            if (rarity === 'SSR') {
              const char = pickRandom(CHARACTERS);
              const baseSkinId = `${char.id}_base`;
              const baseSkin = getSkinById(baseSkinId);
              const existing = nextOwnedCharacters[char.id];

              if (!existing) {
                const starterWeapon = getDefaultStarterWeapon(char.element);
                nextOwnedCharacters[char.id] = {
                  level: 1,
                  resonance: 1,
                  affectionXp: 0,
                  affectionLevel: 1,
                  equippedSkinId: baseSkinId,
                  equippedWeaponId: starterWeapon,
                };
                if (!nextOwnedSkins.includes(baseSkinId)) {
                  nextOwnedSkins.push(baseSkinId);
                }
                if (!nextOwnedWeapons[starterWeapon]) {
                  nextOwnedWeapons[starterWeapon] = { level: 1, overclock: 1 };
                }
                results.push({
                  id: char.id,
                  kind: 'character',
                  name: char.name,
                  subtitle: char.title,
                  rarity: 'SSR',
                  isNew: true,
                  image: baseSkin?.image,
                  characterId: char.id,
                });
              } else {
                let dupeNote: string;
                if (existing.resonance < 5) {
                  const nextRes = existing.resonance + 1;
                  nextOwnedCharacters[char.id] = {
                    ...existing,
                    resonance: nextRes,
                  };
                  dupeNote = `Resonance R${nextRes} (+10% Stats)`;
                } else {
                  nextGems += 320;
                  dupeNote = 'Max Resonance -> +320 Gems';
                }
                results.push({
                  id: char.id,
                  kind: 'character',
                  name: char.name,
                  subtitle: char.title,
                  rarity: 'SSR',
                  isNew: false,
                  dupeNote,
                  image: baseSkin?.image,
                  characterId: char.id,
                });
              }
            } else if (rarity === 'SR') {
              if (Math.random() < 0.55) {
                nextCombatShardBonus += 1;
                results.push({
                  id: shardDef.id,
                  kind: 'shard',
                  name: shardDef.name,
                  subtitle: shardDef.subtitle,
                  rarity: 'SR',
                  isNew: false,
                  dupeNote: `Squad ATK Boost #${nextCombatShardBonus}`,
                  artId: shardDef.id,
                });
              } else {
                const weapon = pickRandom(srWeapons);
                const existingW = nextOwnedWeapons[weapon.id];
                let isNew = false;
                let dupeNote: string | undefined;
                if (!existingW) {
                  nextOwnedWeapons[weapon.id] = { level: 1, overclock: 1 };
                  isNew = true;
                } else if (existingW.overclock < 5) {
                  const nextOc = existingW.overclock + 1;
                  nextOwnedWeapons[weapon.id] = { ...existingW, overclock: nextOc };
                  dupeNote = `Overclock O${nextOc}`;
                } else {
                  nextGems += 120;
                  dupeNote = 'Max Overclock -> +120 Gems';
                }
                results.push({
                  id: weapon.id,
                  kind: 'weapon',
                  name: weapon.name,
                  subtitle: weapon.skillName,
                  rarity: 'SR',
                  isNew,
                  dupeNote,
                  artId: weapon.id,
                });
              }
            } else {
              const targetCharId = nextOwnedCharacters[state.activeCharacterId]
                ? state.activeCharacterId
                : 'seraphina';
              const targetState = nextOwnedCharacters[targetCharId];
              if (targetState) {
                const affRes = applyAffectionXp(targetState, 45);
                nextOwnedCharacters[targetCharId] = affRes.nextState;
                nextGems += affRes.gemsAwarded;
                nextCores += affRes.coresAwarded;
              }
              results.push({
                id: giftDef.id,
                kind: 'gift',
                name: giftDef.name,
                subtitle: giftDef.subtitle,
                rarity: 'R',
                isNew: false,
                dupeNote: '+45 Affection XP',
                artId: giftDef.id,
              });
            }
          } else if (banner === 'skins') {
            if (rarity === 'SSR' || rarity === 'SR') {
              const unownedNonDefault = nonDefaultSkins.filter(
                (s) => !nextOwnedSkins.includes(s.id)
              );

              if (unownedNonDefault.length > 0) {
                const tierPool =
                  rarity === 'SSR'
                    ? ssrSkins.filter((s) => !nextOwnedSkins.includes(s.id))
                    : srSkins.filter((s) => !nextOwnedSkins.includes(s.id));
                const picked =
                  tierPool.length > 0 ? pickRandom(tierPool) : pickRandom(unownedNonDefault);

                nextOwnedSkins.push(picked.id);
                const charDef = getCharacterById(picked.characterId);
                const isCharOwned = Boolean(nextOwnedCharacters[picked.characterId]);

                results.push({
                  id: picked.id,
                  kind: 'skin',
                  name: picked.name,
                  subtitle: `${charDef?.name ?? ''} · ${picked.subtitle}`,
                  rarity: picked.rarity,
                  isNew: true,
                  image: picked.image,
                  characterId: picked.characterId,
                  unownedCharacterName: !isCharOwned ? charDef?.name : undefined,
                });
              } else {
                const picked = pickRandom(rarity === 'SSR' ? ssrSkins : srSkins);
                const charDef = getCharacterById(picked.characterId);
                const targetCharId = nextOwnedCharacters[state.activeCharacterId]
                  ? state.activeCharacterId
                  : 'seraphina';
                const targetState = nextOwnedCharacters[targetCharId];
                if (targetState) {
                  const affRes = applyAffectionXp(targetState, 120);
                  nextOwnedCharacters[targetCharId] = affRes.nextState;
                  nextGems += affRes.gemsAwarded;
                  nextCores += affRes.coresAwarded;
                }
                nextGems += 320;
                results.push({
                  id: picked.id,
                  kind: 'skin',
                  name: picked.name,
                  subtitle: `${charDef?.name ?? ''} · ${picked.subtitle}`,
                  rarity: picked.rarity,
                  isNew: false,
                  dupeNote: 'All Skins Owned -> +120 Affection & +320 Gems',
                  image: picked.image,
                  characterId: picked.characterId,
                });
              }
            } else {
              const targetCharId = nextOwnedCharacters[state.activeCharacterId]
                ? state.activeCharacterId
                : 'seraphina';
              const targetState = nextOwnedCharacters[targetCharId];
              if (targetState) {
                const affRes = applyAffectionXp(targetState, 45);
                nextOwnedCharacters[targetCharId] = affRes.nextState;
                nextGems += affRes.gemsAwarded;
                nextCores += affRes.coresAwarded;
              }
              results.push({
                id: giftDef.id,
                kind: 'gift',
                name: giftDef.name,
                subtitle: giftDef.subtitle,
                rarity: 'R',
                isNew: false,
                dupeNote: '+45 Affection XP',
                artId: giftDef.id,
              });
            }
          } else {
            // weapons banner
            const pool =
              rarity === 'SSR' ? ssrWeapons : rarity === 'SR' ? srWeapons : rWeapons;
            const weapon = pickRandom(pool);
            const existingW = nextOwnedWeapons[weapon.id];
            let isNew = false;
            let dupeNote: string | undefined;

            if (!existingW) {
              nextOwnedWeapons[weapon.id] = { level: 1, overclock: 1 };
              isNew = true;
            } else if (existingW.overclock < 5) {
              const nextOc = existingW.overclock + 1;
              nextOwnedWeapons[weapon.id] = { ...existingW, overclock: nextOc };
              dupeNote = `Overclock O${nextOc} (+10% Weapon ATK)`;
            } else {
              const refund = rarity === 'SSR' ? 320 : rarity === 'SR' ? 120 : 60;
              nextGems += refund;
              dupeNote = `Max Overclock -> +${refund} Gems`;
            }

            results.push({
              id: weapon.id,
              kind: 'weapon',
              name: weapon.name,
              subtitle: weapon.skillName,
              rarity: weapon.rarity,
              isNew,
              dupeNote,
              artId: weapon.id,
              characterId: weapon.syncCharacterId,
            });
          }
        }

        set({
          gems: nextGems,
          aetherCores: nextCores,
          pity: {
            ...state.pity,
            [banner]: nextPity,
          },
          srPity: {
            ...state.srPity,
            [banner]: nextSrPity,
          },
          combatShardBonus: nextCombatShardBonus,
          ownedCharacters: nextOwnedCharacters,
          ownedSkins: nextOwnedSkins,
          ownedWeapons: nextOwnedWeapons,
        });

        return results;
      },

      interactLounge: (charId, zone) => {
        const state = get();
        const charState = state.ownedCharacters[charId];
        if (!charState) {
          return {
            line: getLoungeDialogue(`${charId}_base`, zone, 1),
            leveledUp: false,
            newLevel: 1,
            gemsAwarded: 0,
            coresAwarded: 0,
            hitMilestone: false,
          };
        }

        const xpGain = zone === 'head' ? 20 : zone === 'torso' ? 25 : 18;
        const {
          nextState,
          leveledUp,
          newLevel,
          gemsAwarded,
          coresAwarded,
          hitMilestone,
        } = applyAffectionXp(charState, xpGain);
        const activeSkinId = state.previewSkinId ?? charState.equippedSkinId;
        const line = getLoungeDialogue(activeSkinId, zone, newLevel);

        set({
          gems: state.gems + gemsAwarded,
          aetherCores: state.aetherCores + coresAwarded,
          ownedCharacters: {
            ...state.ownedCharacters,
            [charId]: nextState,
          },
        });

        return { line, leveledUp, newLevel, gemsAwarded, coresAwarded, hitMilestone };
      },

      setActiveCharacter: (charId) => {
        if (!get().ownedCharacters[charId]) return;
        set({ activeCharacterId: charId, previewSkinId: null });
      },

      equipSkin: (charId, skinId) => {
        const state = get();
        const charState = state.ownedCharacters[charId];
        if (!charState || !state.ownedSkins.includes(skinId)) return;
        set({
          previewSkinId: null,
          ownedCharacters: {
            ...state.ownedCharacters,
            [charId]: {
              ...charState,
              equippedSkinId: skinId,
            },
          },
        });
      },

      setPreviewSkinId: (skinId) => set({ previewSkinId: skinId }),

      equipWeapon: (charId, weaponId) => {
        const state = get();
        const charState = state.ownedCharacters[charId];
        if (!charState || !state.ownedWeapons[weaponId]) return;
        set({
          ownedCharacters: {
            ...state.ownedCharacters,
            [charId]: {
              ...charState,
              equippedWeaponId: weaponId,
            },
          },
        });
      },

      levelUpCharacter: (charId) => {
        const state = get();
        const charState = state.ownedCharacters[charId];
        if (!charState) return { ok: false, usedGems: false };

        const currentLevel = Math.max(1, Math.floor(charState.level ?? 1));
        const { cores, gemFallback } = getCharacterLevelUpCost(currentLevel);

        if (state.aetherCores >= cores) {
          const nextLevel = currentLevel + 1;
          set({
            aetherCores: state.aetherCores - cores,
            ownedCharacters: {
              ...state.ownedCharacters,
              [charId]: {
                ...charState,
                level: nextLevel,
              },
            },
          });
          return { ok: true, usedGems: false, newLevel: nextLevel };
        }

        if (state.gems >= gemFallback) {
          const nextLevel = currentLevel + 1;
          set({
            gems: state.gems - gemFallback,
            ownedCharacters: {
              ...state.ownedCharacters,
              [charId]: {
                ...charState,
                level: nextLevel,
              },
            },
          });
          return { ok: true, usedGems: true, newLevel: nextLevel };
        }

        return { ok: false, usedGems: false };
      },

      levelUpWeapon: (weaponId) => {
        const state = get();
        const wState = state.ownedWeapons[weaponId];
        const wDef = getWeaponById(weaponId);
        if (!wState || !wDef) return { ok: false, usedGems: false };

        const currentLevel = Math.max(1, Math.floor(wState.level ?? 1));
        const { cores, gemFallback } = getWeaponLevelUpCost(currentLevel, wDef.rarity);

        if (state.aetherCores >= cores) {
          const nextLevel = currentLevel + 1;
          set({
            aetherCores: state.aetherCores - cores,
            ownedWeapons: {
              ...state.ownedWeapons,
              [weaponId]: {
                ...wState,
                level: nextLevel,
              },
            },
          });
          return { ok: true, usedGems: false, newLevel: nextLevel };
        }

        if (state.gems >= gemFallback) {
          const nextLevel = currentLevel + 1;
          set({
            gems: state.gems - gemFallback,
            ownedWeapons: {
              ...state.ownedWeapons,
              [weaponId]: {
                ...wState,
                level: nextLevel,
              },
            },
          });
          return { ok: true, usedGems: true, newLevel: nextLevel };
        }

        return { ok: false, usedGems: false };
      },

      setActiveBackground: (bgId) => set({ activeBackgroundId: bgId }),

      setBattleBoss: (index) => set({ battleBossIndex: Math.max(0, index) }),

      incrementBossLevel: (bossId) =>
        set((state) => ({
          bossLevels: {
            ...state.bossLevels,
            [bossId]: Math.max(1, (state.bossLevels[bossId] ?? 1) + 1),
          },
        })),

      grantBattleReward: (gems, affectionXp, cores = 0) => {
        const state = get();
        const charId = state.activeCharacterId;
        const charState = state.ownedCharacters[charId];

        let bonusGemsFromBond = 0;
        let bonusCoresFromBond = 0;
        const nextOwnedCharacters = { ...state.ownedCharacters };
        if (charState && affectionXp > 0) {
          const affRes = applyAffectionXp(charState, affectionXp);
          nextOwnedCharacters[charId] = affRes.nextState;
          bonusGemsFromBond = affRes.gemsAwarded;
          bonusCoresFromBond = affRes.coresAwarded;
        }

        set({
          gems: state.gems + Math.max(0, gems) + bonusGemsFromBond,
          aetherCores: state.aetherCores + Math.max(0, cores) + bonusCoresFromBond,
          ownedCharacters: nextOwnedCharacters,
        });
      },

      openLoungeDrawer: (tab) => set({ requestedLoungeDrawer: tab }),

      clearRequestedLoungeDrawer: () => set({ requestedLoungeDrawer: null }),

      exportSaveData: () => {
        const snapshot = getPersistedSnapshot(get());
        return JSON.stringify(
          {
            version: 1,
            exportedAt: new Date().toISOString(),
            state: snapshot,
          },
          null,
          2
        );
      },

      importSaveData: (raw) => {
        try {
          const parsed = JSON.parse(raw) as unknown;
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            return { ok: false, error: 'Invalid save JSON object.' };
          }

          const record = parsed as Record<string, unknown>;
          const candidate =
            record.state && typeof record.state === 'object' && !Array.isArray(record.state)
              ? (record.state as Record<string, unknown>)
              : record;

          const validCharIds = new Set(CHARACTERS.map((c) => c.id));
          const validSkinIds = new Set(SKINS.map((s) => s.id));
          const validWeaponIds = new Set(WEAPONS.map((w) => w.id));
          const validBgIds = new Set(BACKGROUNDS.map((b) => b.id));

          const rawSkins = Array.isArray(candidate.ownedSkins)
            ? candidate.ownedSkins.filter(
                (id): id is string => typeof id === 'string' && validSkinIds.has(id)
              )
            : [];
          const nextOwnedSkinsSet = new Set<string>(rawSkins);

          const nextOwnedWeapons: Record<string, OwnedWeaponState> = {};
          if (
            candidate.ownedWeapons &&
            typeof candidate.ownedWeapons === 'object' &&
            !Array.isArray(candidate.ownedWeapons)
          ) {
            for (const [wId, wVal] of Object.entries(
              candidate.ownedWeapons as Record<string, unknown>
            )) {
              if (!validWeaponIds.has(wId) || !wVal || typeof wVal !== 'object') continue;
              const ocRaw = (wVal as { overclock?: unknown }).overclock;
              const overclock =
                typeof ocRaw === 'number' && Number.isFinite(ocRaw)
                  ? Math.max(1, Math.min(5, Math.floor(ocRaw)))
                  : 1;
              const wLvlRaw = (wVal as { level?: unknown }).level;
              const wLevel =
                typeof wLvlRaw === 'number' && Number.isFinite(wLvlRaw)
                  ? Math.max(1, Math.floor(wLvlRaw))
                  : 1;
              nextOwnedWeapons[wId] = { level: wLevel, overclock };
            }
          }

          const nextOwnedCharacters: Record<string, OwnedCharacterState> = {};
          if (
            candidate.ownedCharacters &&
            typeof candidate.ownedCharacters === 'object' &&
            !Array.isArray(candidate.ownedCharacters)
          ) {
            for (const [cId, cVal] of Object.entries(
              candidate.ownedCharacters as Record<string, unknown>
            )) {
              if (!validCharIds.has(cId) || !cVal || typeof cVal !== 'object') continue;
              const charDef = getCharacterById(cId)!;
              const cObj = cVal as Record<string, unknown>;
              const level =
                typeof cObj.level === 'number' && Number.isFinite(cObj.level)
                  ? Math.max(1, Math.floor(cObj.level))
                  : 1;
              const resonance =
                typeof cObj.resonance === 'number' && Number.isFinite(cObj.resonance)
                  ? Math.max(1, Math.min(5, Math.floor(cObj.resonance)))
                  : 1;
              const affectionLevel =
                typeof cObj.affectionLevel === 'number' && Number.isFinite(cObj.affectionLevel)
                  ? Math.max(1, Math.floor(cObj.affectionLevel))
                  : 1;
              const affectionXp =
                typeof cObj.affectionXp === 'number' && Number.isFinite(cObj.affectionXp)
                  ? Math.max(0, Math.floor(cObj.affectionXp))
                  : 0;

              const baseSkinId = `${cId}_base`;
              const rawSkinId = typeof cObj.equippedSkinId === 'string' ? cObj.equippedSkinId : '';
              const equippedSkinId = validSkinIds.has(rawSkinId) ? rawSkinId : baseSkinId;
              nextOwnedSkinsSet.add(baseSkinId);
              nextOwnedSkinsSet.add(equippedSkinId);

              const starterWeapon = getDefaultStarterWeapon(charDef.element);
              const rawWeaponId =
                typeof cObj.equippedWeaponId === 'string' ? cObj.equippedWeaponId : '';
              const equippedWeaponId = validWeaponIds.has(rawWeaponId)
                ? rawWeaponId
                : starterWeapon;
              if (!nextOwnedWeapons[equippedWeaponId]) {
                nextOwnedWeapons[equippedWeaponId] = { level: 1, overclock: 1 };
              }

              nextOwnedCharacters[cId] = {
                level,
                resonance,
                affectionXp,
                affectionLevel,
                equippedSkinId,
                equippedWeaponId,
              };
            }
          }

          if (Object.keys(nextOwnedCharacters).length === 0) {
            nextOwnedCharacters.seraphina = { ...DEFAULT_PERSISTED_STATE.ownedCharacters.seraphina };
            nextOwnedSkinsSet.add('seraphina_base');
            if (!nextOwnedWeapons.w_cryo_r) {
              nextOwnedWeapons.w_cryo_r = { level: 1, overclock: 1 };
            }
          }

          const rawActiveChar =
            typeof candidate.activeCharacterId === 'string' ? candidate.activeCharacterId : '';
          const activeCharacterId = nextOwnedCharacters[rawActiveChar]
            ? rawActiveChar
            : Object.keys(nextOwnedCharacters)[0];

          const rawBg =
            typeof candidate.activeBackgroundId === 'string' ? candidate.activeBackgroundId : '';
          const activeBackgroundId = validBgIds.has(rawBg) ? rawBg : 'bg_penthouse';

          const rawTab = candidate.activeTab;
          const activeTab: TabId =
            rawTab === 'lounge' || rawTab === 'recruit' || rawTab === 'battle'
              ? rawTab
              : 'lounge';

          const gems =
            typeof candidate.gems === 'number' && Number.isFinite(candidate.gems)
              ? Math.max(0, Math.floor(candidate.gems))
              : DEFAULT_PERSISTED_STATE.gems;

          const aetherCores =
            typeof candidate.aetherCores === 'number' && Number.isFinite(candidate.aetherCores)
              ? Math.max(0, Math.floor(candidate.aetherCores))
              : DEFAULT_PERSISTED_STATE.aetherCores;

          const combatShardBonus =
            typeof candidate.combatShardBonus === 'number' &&
            Number.isFinite(candidate.combatShardBonus)
              ? Math.max(0, Math.floor(candidate.combatShardBonus))
              : 0;

          const battleBossIndex =
            typeof candidate.battleBossIndex === 'number' &&
            Number.isFinite(candidate.battleBossIndex)
              ? Math.max(0, Math.min(BOSSES.length - 1, Math.floor(candidate.battleBossIndex)))
              : 0;

          const soundMuted =
            typeof candidate.soundMuted === 'boolean' ? candidate.soundMuted : false;
          const darkMode =
            typeof candidate.darkMode === 'boolean' ? candidate.darkMode : false;

          const parseBannerPity = (
            rawMap: unknown,
            fallback: Record<BannerType, number>
          ): Record<BannerType, number> => {
            if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) {
              return { ...fallback };
            }
            const m = rawMap as Record<string, unknown>;
            const safeNum = (v: unknown, d: number) =>
              typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : d;
            return {
              characters: safeNum(m.characters, fallback.characters),
              skins: safeNum(m.skins, fallback.skins),
              weapons: safeNum(m.weapons, fallback.weapons),
            };
          };

          const pity = parseBannerPity(candidate.pity, DEFAULT_PERSISTED_STATE.pity);
          const srPity = parseBannerPity(candidate.srPity, DEFAULT_PERSISTED_STATE.srPity);

          const nextBossLevels = getDefaultBossLevels();
          if (
            candidate.bossLevels &&
            typeof candidate.bossLevels === 'object' &&
            !Array.isArray(candidate.bossLevels)
          ) {
            for (const b of BOSSES) {
              const rawLvl = (candidate.bossLevels as Record<string, unknown>)[b.id];
              if (typeof rawLvl === 'number' && Number.isFinite(rawLvl)) {
                nextBossLevels[b.id] = Math.max(1, Math.floor(rawLvl));
              }
            }
          }

          sfx.setMuted(soundMuted);
          set({
            gems,
            aetherCores,
            activeTab,
            soundMuted,
            darkMode,
            activeCharacterId,
            activeBackgroundId,
            ownedCharacters: nextOwnedCharacters,
            ownedSkins: Array.from(nextOwnedSkinsSet),
            ownedWeapons: nextOwnedWeapons,
            pity,
            srPity,
            combatShardBonus,
            battleBossIndex,
            bossLevels: nextBossLevels,
            previewSkinId: null,
            requestedLoungeDrawer: null,
          });

          return { ok: true };
        } catch {
          return { ok: false, error: 'Malformed JSON save data.' };
        }
      },

      resetSave: () => {
        sfx.setMuted(false);
        set({
          gems: DEFAULT_PERSISTED_STATE.gems,
          aetherCores: DEFAULT_PERSISTED_STATE.aetherCores,
          activeTab: DEFAULT_PERSISTED_STATE.activeTab,
          soundMuted: false,
          darkMode: false,
          activeCharacterId: DEFAULT_PERSISTED_STATE.activeCharacterId,
          activeBackgroundId: DEFAULT_PERSISTED_STATE.activeBackgroundId,
          ownedCharacters: {
            seraphina: { ...DEFAULT_PERSISTED_STATE.ownedCharacters.seraphina },
          },
          ownedSkins: [...DEFAULT_PERSISTED_STATE.ownedSkins],
          ownedWeapons: {
            w_cryo_r: { ...DEFAULT_PERSISTED_STATE.ownedWeapons.w_cryo_r },
          },
          pity: { ...DEFAULT_PERSISTED_STATE.pity },
          srPity: { ...DEFAULT_PERSISTED_STATE.srPity },
          combatShardBonus: 0,
          battleBossIndex: 0,
          bossLevels: getDefaultBossLevels(),
          previewSkinId: null,
          requestedLoungeDrawer: null,
        });
      },
    }),
    {
      name: 'aetheria-save-v1',
      partialize: (state) => getPersistedSnapshot(state),
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as Partial<GameState>;
        const rawChars = persisted.ownedCharacters ?? currentState.ownedCharacters;
        const migratedChars: Record<string, OwnedCharacterState> = {};
        for (const [id, charVal] of Object.entries(rawChars)) {
          migratedChars[id] = {
            ...charVal,
            level: Math.max(1, Math.floor(charVal?.level ?? 1)),
          };
        }

        const rawWeapons = persisted.ownedWeapons ?? currentState.ownedWeapons;
        const migratedWeapons: Record<string, OwnedWeaponState> = {};
        for (const [id, wVal] of Object.entries(rawWeapons)) {
          migratedWeapons[id] = {
            ...wVal,
            level: Math.max(1, Math.floor(wVal?.level ?? 1)),
          };
        }

        return {
          ...currentState,
          ...persisted,
          aetherCores:
            typeof persisted.aetherCores === 'number' && Number.isFinite(persisted.aetherCores)
              ? Math.max(0, Math.floor(persisted.aetherCores))
              : DEFAULT_PERSISTED_STATE.aetherCores,
          ownedCharacters: migratedChars,
          ownedWeapons: migratedWeapons,
          pity: {
            ...currentState.pity,
            ...(persisted.pity ?? {}),
          },
          srPity: {
            ...currentState.srPity,
            ...(persisted.srPity ?? {}),
          },
          bossLevels: {
            ...getDefaultBossLevels(),
            ...(persisted.bossLevels ?? {}),
          },
        };
      },
      onRehydrateStorage: () => (state) => {
        if (state) {
          sfx.setMuted(state.soundMuted);
        }
      },
    }
  )
);
