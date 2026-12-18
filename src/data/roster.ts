export type ElementType = 'cryo' | 'flame' | 'prism' | 'volt';
export type Rarity = 'R' | 'SR' | 'SSR';
export type TouchZone = 'head' | 'torso' | 'lower';
export type BannerType = 'characters' | 'skins' | 'weapons';

export interface CharacterDef {
  id: string;
  name: string;
  title: string;
  codename: string;
  element: ElementType;
  baseAtk: number;
  baseHp: number;
  critRate: number;
  signatureWeaponId: string;
  ultimateName: string;
  ultimateTagline: string;
  accentColor: string;
  portraitFocusY: string;
}

export interface SkinDef {
  id: string;
  characterId: string;
  name: string;
  subtitle: string;
  rarity: Rarity;
  image: string;
  isDefault: boolean;
}

export interface WeaponDef {
  id: string;
  name: string;
  rarity: Rarity;
  element: ElementType;
  atkBonus: number;
  critBonus: number;
  skillName: string;
  skillDesc: string;
  syncCharacterId?: string;
}

export interface BackgroundDef {
  id: string;
  name: string;
  tag: string;
  image: string;
  ambientTint: string;
}

export interface BossDef {
  id: string;
  name: string;
  code: string;
  tier: number;
  maxHp: number;
  attackDamage: number;
  attackIntervalMs: number;
  element: ElementType;
  gemReward: number;
  affectionReward: number;
  image: string;
  intentName: string;
}

export interface ShopPackDef {
  id: string;
  gems: number;
  bonusLabel?: string;
  fakePrice: string;
  badge?: string;
  highlight?: boolean;
}

export interface CharacterStats {
  atk: number;
  maxHp: number;
  critRate: number;
  isSync: boolean;
  syncBonusPct: number;
  affectionBonusPct: number;
  bondCritBonusPct: number;
}

export interface BondLevelReward {
  gems: number;
  cores: number;
  isMilestone: boolean;
  critBonusPct: number;
}

export interface LevelUpCost {
  cores: number;
  gemFallback: number;
}

export interface GachaItemDef {
  id: string;
  name: string;
  subtitle: string;
  rarity: Rarity;
}

export const ELEMENT_META: Record<
  ElementType,
  {
    label: string;
    color: string;
    badgeBg: string;
    border: string;
    glow: string;
  }
> = {
  cryo: {
    label: 'Cryo',
    color: '#38bdf8',
    badgeBg: 'rgba(56, 189, 248, 0.16)',
    border: 'rgba(125, 211, 252, 0.45)',
    glow: '0 0 20px rgba(56, 189, 248, 0.45)',
  },
  flame: {
    label: 'Flame',
    color: '#fb7185',
    badgeBg: 'rgba(251, 113, 133, 0.16)',
    border: 'rgba(253, 164, 175, 0.45)',
    glow: '0 0 20px rgba(251, 113, 133, 0.45)',
  },
  prism: {
    label: 'Prism',
    color: '#c084fc',
    badgeBg: 'rgba(192, 132, 252, 0.16)',
    border: 'rgba(216, 180, 254, 0.45)',
    glow: '0 0 20px rgba(192, 132, 252, 0.45)',
  },
  volt: {
    label: 'Volt',
    color: '#8b5cf6',
    badgeBg: 'rgba(139, 92, 246, 0.16)',
    border: 'rgba(167, 139, 250, 0.5)',
    glow: '0 0 20px rgba(139, 92, 246, 0.48)',
  },
};

export const RARITY_META: Record<
  Rarity,
  {
    label: string;
    color: string;
    badgeBg: string;
    border: string;
    glow: string;
    stars: number;
  }
> = {
  R: {
    label: 'R',
    color: '#93c5fd',
    badgeBg: 'rgba(59, 130, 246, 0.18)',
    border: 'rgba(147, 197, 253, 0.4)',
    glow: '0 0 14px rgba(59, 130, 246, 0.35)',
    stars: 3,
  },
  SR: {
    label: 'SR',
    color: '#d8b4fe',
    badgeBg: 'rgba(168, 85, 247, 0.22)',
    border: 'rgba(216, 180, 254, 0.55)',
    glow: '0 0 18px rgba(168, 85, 247, 0.45)',
    stars: 4,
  },
  SSR: {
    label: 'SSR',
    color: '#fde047',
    badgeBg: 'rgba(245, 158, 11, 0.24)',
    border: 'rgba(253, 224, 71, 0.72)',
    glow: '0 0 26px rgba(251, 191, 36, 0.58)',
    stars: 5,
  },
};

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'seraphina',
    name: 'Seraphina',
    title: 'Frostwing Valkyrie',
    codename: 'AEGIS-01',
    element: 'cryo',
    baseAtk: 148,
    baseHp: 1250,
    critRate: 0.18,
    signatureWeaponId: 'w_seraphina_ssr',
    ultimateName: 'Absolute Zero Requiem',
    ultimateTagline: 'Freeze the pulse of time—every shard obeys my command.',
    accentColor: '#38bdf8',
    portraitFocusY: '18%',
  },
  {
    id: 'akane',
    name: 'Akane',
    title: 'Crimson Mirage',
    codename: 'KAGURA-07',
    element: 'flame',
    baseAtk: 168,
    baseHp: 1150,
    critRate: 0.22,
    signatureWeaponId: 'w_akane_ssr',
    ultimateName: 'Scarlet Lotus Eclipse',
    ultimateTagline: 'One flash of plasma, and nothing remains except embers.',
    accentColor: '#fb7185',
    portraitFocusY: '18%',
  },
  {
    id: 'celeste',
    name: 'Celeste',
    title: 'Astral Virtuoso',
    codename: 'LUMINA-03',
    element: 'prism',
    baseAtk: 158,
    baseHp: 1200,
    critRate: 0.2,
    signatureWeaponId: 'w_celeste_ssr',
    ultimateName: 'Prismatica Finale',
    ultimateTagline: 'Look closely, Commander—the starlight is singing just for you.',
    accentColor: '#c084fc',
    portraitFocusY: '18%',
  },
  {
    id: 'nyx',
    name: 'Nyx',
    title: 'Phantom Hacker',
    codename: 'NYX-04',
    element: 'volt',
    baseAtk: 162,
    baseHp: 1180,
    critRate: 0.24,
    signatureWeaponId: 'w_nyx_ssr',
    ultimateName: 'Hyperion Rail Overdrive',
    ultimateTagline: 'Target locked—hope you can handle high voltage, Commander~',
    accentColor: '#8b5cf6',
    portraitFocusY: '18%',
  },
  {
    id: 'vespera',
    name: 'Vespera',
    title: 'Crimson Weaver',
    codename: 'DOMINION-09',
    element: 'flame',
    baseAtk: 172,
    baseHp: 1170,
    critRate: 0.25,
    signatureWeaponId: 'w_vespera_ssr',
    ultimateName: 'Velvet Dominion Finale',
    ultimateTagline: 'Listen closely, Commander—every thread in this room already belongs to me.',
    accentColor: '#e11d48',
    portraitFocusY: '18%',
  },
  {
    id: 'jovian',
    name: 'Jovian Jordan',
    title: 'Starlight Sovereign',
    codename: 'STAR-00',
    element: 'prism',
    baseAtk: 176,
    baseHp: 1260,
    critRate: 0.24,
    signatureWeaponId: 'w_jovian_ssr',
    ultimateName: 'Golden Star Overdrive',
    ultimateTagline: 'Witness the resolve of a king—every star in the sky bends to my pose.',
    accentColor: '#a855f7',
    portraitFocusY: '16%',
  },
  {
    id: 'kuroha',
    name: 'Kuroha',
    title: 'Volt Viper',
    codename: 'KAGE-08',
    element: 'volt',
    baseAtk: 170,
    baseHp: 1210,
    critRate: 0.26,
    signatureWeaponId: 'w_kuroha_ssr',
    ultimateName: 'Arc-Fang Blitz',
    ultimateTagline: "Don't blink, Commander—let's see how long you can keep up~",
    accentColor: '#8b5cf6',
    portraitFocusY: '18%',
  },
  {
    id: 'rina',
    name: 'Rina Tachibana',
    title: 'Neon Wildcat',
    codename: 'SPARK-06',
    element: 'volt',
    baseAtk: 166,
    baseHp: 1220,
    critRate: 0.24,
    signatureWeaponId: 'w_rina_ssr',
    ultimateName: 'Starlight Flash Kick',
    ultimateTagline: 'Watch closely, Commander—I’ll light up the whole skyline just for you!',
    accentColor: '#a855f7',
    portraitFocusY: '18%',
  },
];

export const SKINS: SkinDef[] = [
  {
    id: 'seraphina_base',
    characterId: 'seraphina',
    name: 'Valkyrie Standard',
    subtitle: 'Tactical Cryo Frame',
    rarity: 'R',
    image: '/assets/chars/seraphina_base.png',
    isDefault: true,
  },
  {
    id: 'seraphina_summer',
    characterId: 'seraphina',
    name: 'Azure Horizon',
    subtitle: 'Seaside Resort Edition',
    rarity: 'SR',
    image: '/assets/chars/seraphina_summer.png',
    isDefault: false,
  },
  {
    id: 'seraphina_lounge',
    characterId: 'seraphina',
    name: 'Midnight Silk',
    subtitle: 'Private Penthouse Couture',
    rarity: 'SSR',
    image: '/assets/chars/seraphina_lounge.png',
    isDefault: false,
  },
  {
    id: 'akane_base',
    characterId: 'akane',
    name: 'Kagura Vanguard',
    subtitle: 'Crimson Strike Frame',
    rarity: 'R',
    image: '/assets/chars/akane_base.png',
    isDefault: true,
  },
  {
    id: 'akane_summer',
    characterId: 'akane',
    name: 'Sunflare Tide',
    subtitle: 'Crimson Beachwear',
    rarity: 'SR',
    image: '/assets/chars/akane_summer.png',
    isDefault: false,
  },
  {
    id: 'akane_bunny',
    characterId: 'akane',
    name: 'Velvet Jackpot',
    subtitle: 'VIP Lounge Bunny',
    rarity: 'SSR',
    image: '/assets/chars/akane_bunny.png',
    isDefault: false,
  },
  {
    id: 'celeste_base',
    characterId: 'celeste',
    name: 'Luminary Choir',
    subtitle: 'Resonance Tunic',
    rarity: 'R',
    image: '/assets/chars/celeste_base.png',
    isDefault: true,
  },
  {
    id: 'celeste_summer',
    characterId: 'celeste',
    name: 'Starlight Lagoon',
    subtitle: 'Twilight Swimsuit',
    rarity: 'SR',
    image: '/assets/chars/celeste_summer.png',
    isDefault: false,
  },
  {
    id: 'celeste_idol',
    characterId: 'celeste',
    name: 'Encore Diva',
    subtitle: 'Prism Stage Headliner',
    rarity: 'SSR',
    image: '/assets/chars/celeste_idol.png',
    isDefault: false,
  },
  {
    id: 'nyx_base',
    characterId: 'nyx',
    name: 'Shadow Codec',
    subtitle: 'Tactical Sniper Frame',
    rarity: 'R',
    image: '/assets/chars/nyx_base.png',
    isDefault: true,
  },
  {
    id: 'nyx_summer',
    characterId: 'nyx',
    name: 'Neon Poolside',
    subtitle: 'Holo-Beachwear Edition',
    rarity: 'SR',
    image: '/assets/chars/nyx_summer.png',
    isDefault: false,
  },
  {
    id: 'nyx_lounge',
    characterId: 'nyx',
    name: 'Velvet After-Hours',
    subtitle: 'Oversized Knit Lounge',
    rarity: 'SSR',
    image: '/assets/chars/nyx_lounge.png',
    isDefault: false,
  },
  {
    id: 'vespera_base',
    characterId: 'vespera',
    name: 'Crimson Weaver',
    subtitle: 'Tactical Noir Frame',
    rarity: 'R',
    image: '/assets/chars/vespera_base.png',
    isDefault: true,
  },
  {
    id: 'vespera_summer',
    characterId: 'vespera',
    name: 'Crimson Resort',
    subtitle: 'Wine-Red Cutout Swimwear',
    rarity: 'SR',
    image: '/assets/chars/vespera_summer.png',
    isDefault: false,
  },
  {
    id: 'vespera_lounge',
    characterId: 'vespera',
    name: 'Midnight Velvet',
    subtitle: 'High-Slit Evening Couture',
    rarity: 'SSR',
    image: '/assets/chars/vespera_lounge.png',
    isDefault: false,
  },
  {
    id: 'jovian_base',
    characterId: 'jovian',
    name: 'Imperial Couture',
    subtitle: 'Royal Purple & Gold',
    rarity: 'R',
    image: '/assets/chars/jovian_base.png',
    isDefault: true,
  },
  {
    id: 'jovian_street',
    characterId: 'jovian',
    name: 'Neon Overdrive',
    subtitle: 'Emerald & Magenta Streetwear',
    rarity: 'SR',
    image: '/assets/chars/jovian_street.png',
    isDefault: false,
  },
  {
    id: 'jovian_runway',
    characterId: 'jovian',
    name: 'Solaris Runway',
    subtitle: 'Tangerine & Cobalt Avant-Garde',
    rarity: 'SSR',
    image: '/assets/chars/jovian_runway.png',
    isDefault: false,
  },
  {
    id: 'kuroha_base',
    characterId: 'kuroha',
    name: 'Shadow Conduit',
    subtitle: 'Urban Volt Techwear',
    rarity: 'R',
    image: '/assets/chars/kuroha_base.png',
    isDefault: true,
  },
  {
    id: 'kuroha_summer',
    characterId: 'kuroha',
    name: 'Tidebreaker Dash',
    subtitle: 'Swim Club Sprint',
    rarity: 'SR',
    image: '/assets/chars/kuroha_summer.png',
    isDefault: false,
  },
  {
    id: 'kuroha_lounge',
    characterId: 'kuroha',
    name: 'Velvet Wildcat',
    subtitle: 'After-Hours Cyber Cat',
    rarity: 'SSR',
    image: '/assets/chars/kuroha_lounge.png',
    isDefault: false,
  },
  {
    id: 'rina_base',
    characterId: 'rina',
    name: 'Campus Overdrive',
    subtitle: 'Cardigan & Volt Pleats',
    rarity: 'R',
    image: '/assets/chars/rina_base.png',
    isDefault: true,
  },
  {
    id: 'rina_summer',
    characterId: 'rina',
    name: 'Azure Breeze',
    subtitle: 'Sheer Resort Pareo',
    rarity: 'SR',
    image: '/assets/chars/rina_summer.png',
    isDefault: false,
  },
  {
    id: 'rina_lounge',
    characterId: 'rina',
    name: 'Midnight Runway',
    subtitle: 'Neon Velvet & Fur Bolero',
    rarity: 'SSR',
    image: '/assets/chars/rina_lounge.png',
    isDefault: false,
  },
];

export const WEAPONS: WeaponDef[] = [
  {
    id: 'w_seraphina_ssr',
    name: 'Aegis Rail-Blade',
    rarity: 'SSR',
    element: 'cryo',
    atkBonus: 165,
    critBonus: 0.14,
    skillName: 'Glacial Rail-Sync',
    skillDesc: 'Syncs with Seraphina to amplify Cryo resonance and crit output by +20%.',
    syncCharacterId: 'seraphina',
  },
  {
    id: 'w_akane_ssr',
    name: 'Kagura Plasma Katana',
    rarity: 'SSR',
    element: 'flame',
    atkBonus: 185,
    critBonus: 0.16,
    skillName: 'Crimson Overdrive',
    skillDesc: 'Syncs with Akane to ignite plasma arcs and boost combat stats by +20%.',
    syncCharacterId: 'akane',
  },
  {
    id: 'w_celeste_ssr',
    name: 'Luminary Prism Staff',
    rarity: 'SSR',
    element: 'prism',
    atkBonus: 175,
    critBonus: 0.15,
    skillName: 'Harmonic Refraction',
    skillDesc: 'Syncs with Celeste to refract starlight bursts and grant +20% sync power.',
    syncCharacterId: 'celeste',
  },
  {
    id: 'w_vespera_ssr',
    name: 'Sovereign Threadblades',
    rarity: 'SSR',
    element: 'flame',
    atkBonus: 192,
    critBonus: 0.17,
    skillName: 'Scarlet Marionette',
    skillDesc: 'Syncs with Vespera to weave crimson dominion threads and boost combat stats by +20%.',
    syncCharacterId: 'vespera',
  },
  {
    id: 'w_jovian_ssr',
    name: 'Star Sovereign Gauntlets',
    rarity: 'SSR',
    element: 'prism',
    atkBonus: 190,
    critBonus: 0.16,
    skillName: 'Phantom Star Barrage',
    skillDesc: 'Syncs with Jovian Jordan to unleash astral punches and boost combat stats by +20%.',
    syncCharacterId: 'jovian',
  },
  {
    id: 'w_kuroha_ssr',
    name: 'Tempest Fang Knuckles',
    rarity: 'SSR',
    element: 'volt',
    atkBonus: 188,
    critBonus: 0.17,
    skillName: 'Arc-Fang Surge',
    skillDesc: 'Syncs with Kuroha to discharge high-voltage claws and boost combat stats by +20%.',
    syncCharacterId: 'kuroha',
  },
  {
    id: 'w_rina_ssr',
    name: 'Neon Pulse Tonfas',
    rarity: 'SSR',
    element: 'volt',
    atkBonus: 184,
    critBonus: 0.16,
    skillName: 'Flash-Step Resonance',
    skillDesc: 'Syncs with Rina Tachibana to chain neon arc bursts and boost combat stats by +20%.',
    syncCharacterId: 'rina',
  },
  {
    id: 'w_cryo_sr',
    name: 'Frostbite Halberd',
    rarity: 'SR',
    element: 'cryo',
    atkBonus: 105,
    critBonus: 0.08,
    skillName: 'Rime Edge',
    skillDesc: 'Channels condensed cryo vapor along the blade edge for steady strikes.',
  },
  {
    id: 'w_flame_sr',
    name: 'Emberfang Greatsword',
    rarity: 'SR',
    element: 'flame',
    atkBonus: 115,
    critBonus: 0.09,
    skillName: 'Thermal Cleave',
    skillDesc: 'Superheats on consecutive hits to sear armored targets.',
  },
  {
    id: 'w_prism_sr',
    name: 'Astral Chakram',
    rarity: 'SR',
    element: 'prism',
    atkBonus: 110,
    critBonus: 0.09,
    skillName: 'Refractive Orbit',
    skillDesc: 'Spins harmonic light rings that sharpen critical precision.',
  },
  {
    id: 'w_cryo_r',
    name: 'Glacier Service Saber',
    rarity: 'R',
    element: 'cryo',
    atkBonus: 58,
    critBonus: 0.04,
    skillName: 'Standard Issue',
    skillDesc: 'Reliable orbital-grade cryo saber issued to Aetheria operatives.',
  },
  {
    id: 'w_flame_r',
    name: 'Ignis Tactical Edge',
    rarity: 'R',
    element: 'flame',
    atkBonus: 62,
    critBonus: 0.04,
    skillName: 'Spark Ignition',
    skillDesc: 'Lightweight thermal blade tuned for close-quarters skirmishes.',
  },
  {
    id: 'w_prism_r',
    name: 'Lumen Resonance Rod',
    rarity: 'R',
    element: 'prism',
    atkBonus: 60,
    critBonus: 0.04,
    skillName: 'Pulse Focus',
    skillDesc: 'Compact prism catalyst designed for clean Aether channeling.',
  },
  {
    id: 'w_nyx_ssr',
    name: 'Valkyrie Pulse Railgun',
    rarity: 'SSR',
    element: 'volt',
    atkBonus: 180,
    critBonus: 0.16,
    skillName: 'Hyper-Volt Snipe',
    skillDesc: 'Syncs with Nyx to fire hyper-velocity volt rounds and boost stats by +20%.',
    syncCharacterId: 'nyx',
  },
  {
    id: 'w_volt_sr',
    name: 'Arc Striker Carbine',
    rarity: 'SR',
    element: 'volt',
    atkBonus: 112,
    critBonus: 0.09,
    skillName: 'Chain Discharge',
    skillDesc: 'Fires arcing plasma bolts that overload enemy shields.',
  },
  {
    id: 'w_volt_r',
    name: 'Pulse Sidearm Mk.II',
    rarity: 'R',
    element: 'volt',
    atkBonus: 61,
    critBonus: 0.04,
    skillName: 'Static Burst',
    skillDesc: 'Compact high-frequency volt pistol built for agile operatives.',
  },
];

export const BACKGROUNDS: BackgroundDef[] = [
  {
    id: 'bg_penthouse',
    name: 'Skyline Penthouse',
    tag: 'COMMAND SUITE',
    image: '/assets/bgs/bg_penthouse.jpg',
    ambientTint: 'rgba(56, 189, 248, 0.16)',
  },
  {
    id: 'bg_sunset',
    name: 'Amber Terrace',
    tag: 'GOLDEN HOUR',
    image: '/assets/bgs/bg_sunset.jpg',
    ambientTint: 'rgba(251, 146, 60, 0.18)',
  },
  {
    id: 'bg_neon',
    name: 'Neon District',
    tag: 'MIDNIGHT LOUNGE',
    image: '/assets/bgs/bg_neon.jpg',
    ambientTint: 'rgba(192, 132, 252, 0.18)',
  },
];

export const BOSSES: BossDef[] = [
  {
    id: 'boss_sentinel',
    name: 'Hollow Seraph',
    code: 'AEGIS-01',
    tier: 1,
    maxHp: 3600,
    attackDamage: 185,
    attackIntervalMs: 3600,
    element: 'cryo',
    gemReward: 240,
    affectionReward: 40,
    image: '/assets/bosses/boss_sentinel.png',
    intentName: 'Cryo Halo Volley',
  },
  {
    id: 'boss_valkyrie',
    name: 'Ashborn Valkyrie',
    code: 'UNIT-V09',
    tier: 2,
    maxHp: 4800,
    attackDamage: 230,
    attackIntervalMs: 3200,
    element: 'flame',
    gemReward: 320,
    affectionReward: 50,
    image: '/assets/bosses/boss_valkyrie.png',
    intentName: 'Solar Lance Barrage',
  },
  {
    id: 'boss_sovereign',
    name: 'Void Sovereign',
    code: 'APEX-S01',
    tier: 3,
    maxHp: 8500,
    attackDamage: 340,
    attackIntervalMs: 2600,
    element: 'prism',
    gemReward: 640,
    affectionReward: 90,
    image: '/assets/bosses/boss_sovereign.png',
    intentName: 'Singularity Collapse',
  },
];

export const SHOP_PACKS: ShopPackDef[] = [
  {
    id: 'pack_600',
    gems: 600,
    bonusLabel: '+60 Bonus',
    fakePrice: '$4.99',
  },
  {
    id: 'pack_1980',
    gems: 1980,
    bonusLabel: '+300 Bonus',
    fakePrice: '$14.99',
  },
  {
    id: 'pack_3280',
    gems: 3280,
    bonusLabel: '+600 Bonus',
    fakePrice: '$29.99',
    badge: 'POPULAR',
  },
  {
    id: 'pack_6480',
    gems: 6480,
    bonusLabel: '+1600 Bonus',
    fakePrice: '$49.99',
  },
  {
    id: 'pack_12960',
    gems: 12960,
    bonusLabel: '+3600 Bonus',
    fakePrice: '$99.99',
    badge: 'VALUE',
  },
  {
    id: 'pack_32800',
    gems: 32800,
    bonusLabel: '+10000 Bonus',
    fakePrice: '$199.99',
    badge: 'FREE SIM',
    highlight: true,
  },
];

export const GACHA_ITEMS: GachaItemDef[] = [
  {
    id: 'gift_prism',
    name: 'Aether Prism Core',
    subtitle: 'Grants +45 Affection XP to active heroine',
    rarity: 'R',
  },
  {
    id: 'shard_aether',
    name: 'Resonance Shard',
    subtitle: 'Permanently boosts squad combat ATK',
    rarity: 'SR',
  },
];

export function getCharacterById(id: string): CharacterDef | undefined {
  return CHARACTERS.find((c) => c.id === id);
}

export function getSkinById(id: string): SkinDef | undefined {
  return SKINS.find((s) => s.id === id);
}

export function getSkinsForCharacter(charId: string): SkinDef[] {
  return SKINS.filter((s) => s.characterId === charId);
}

export function getWeaponById(id: string): WeaponDef | undefined {
  return WEAPONS.find((w) => w.id === id);
}

export function getBackgroundById(id: string): BackgroundDef | undefined {
  return BACKGROUNDS.find((b) => b.id === id);
}

export function getScaledBoss(
  boss: BossDef,
  level: number
): BossDef & { level: number; coreReward: number } {
  const safeLevel = Math.max(1, Math.floor(level));
  const steps = safeLevel - 1;
  const baseCores = boss.tier === 1 ? 30 : boss.tier === 2 ? 45 : 75;
  return {
    ...boss,
    level: safeLevel,
    maxHp: Math.round(boss.maxHp * (1 + steps * 0.35 + steps * steps * 0.04)),
    attackDamage: Math.round(boss.attackDamage * (1 + steps * 0.22)),
    attackIntervalMs: Math.max(
      1500,
      Math.round(boss.attackIntervalMs * Math.pow(0.95, steps))
    ),
    gemReward: Math.round(boss.gemReward * (1 + steps * 0.2)),
    affectionReward: Math.round(boss.affectionReward * (1 + steps * 0.15)),
    coreReward: Math.round(baseCores * (1 + steps * 0.25)),
  };
}

export function getAffectionRequiredXp(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));
  return 100 + (safeLevel - 1) * 50;
}

export function getBondLevelUpReward(newLevel: number): BondLevelReward {
  const lvl = Math.max(2, Math.floor(newLevel));
  const tier = Math.floor((lvl - 1) / 5);
  const isMilestone = lvl % 5 === 0;
  const mult = isMilestone ? 2 : 1;
  return {
    gems: (60 + tier * 20) * mult,
    cores: (25 + tier * 10) * mult,
    isMilestone,
    critBonusPct: isMilestone ? 1 : 0,
  };
}

export function getCharacterLevelUpCost(currentLevel: number): LevelUpCost {
  const lvl = Math.max(1, Math.floor(currentLevel));
  const cores = 20 + (lvl - 1) * 15;
  return { cores, gemFallback: cores * 4 };
}

export function getWeaponLevelUpCost(
  currentLevel: number,
  rarity: Rarity
): LevelUpCost {
  const lvl = Math.max(1, Math.floor(currentLevel));
  const rarityMult = rarity === 'SSR' ? 1.3 : rarity === 'SR' ? 1.1 : 1.0;
  const cores = Math.round((15 + (lvl - 1) * 12) * rarityMult);
  return { cores, gemFallback: cores * 4 };
}

export function getEffectiveWeaponAtk(
  weapon: WeaponDef,
  overclock = 1,
  level = 1
): number {
  const safeOc = Math.max(1, Math.min(5, Math.floor(overclock)));
  const safeLvl = Math.max(1, Math.floor(level));
  const ocMult = 1 + (safeOc - 1) * 0.1;
  const lvlMult = 1 + (safeLvl - 1) * 0.12;
  return Math.round(weapon.atkBonus * ocMult * lvlMult);
}

export function getCharacterStats(
  charId: string,
  resonance: number,
  affectionLevel: number,
  weaponId: string,
  weaponOverclock = 1,
  combatShardBonus = 0,
  charLevel = 1,
  weaponLevel = 1
): CharacterStats {
  const char = getCharacterById(charId) ?? CHARACTERS[0];
  const weapon = getWeaponById(weaponId) ?? WEAPONS[6];

  const safeResonance = Math.max(1, Math.min(5, resonance));
  const safeOverclock = Math.max(1, Math.min(5, weaponOverclock));
  const safeAffection = Math.max(1, Math.floor(affectionLevel));
  const safeCharLevel = Math.max(1, Math.floor(charLevel));

  const charLevelMult = 1 + (safeCharLevel - 1) * 0.08;
  const resonanceMult = 1 + (safeResonance - 1) * 0.1;
  const affectionBonusPct = (safeAffection - 1) * 3;
  const affectionMult = 1 + affectionBonusPct / 100;
  const bondCritBonusPct = Math.floor(safeAffection / 5);

  const isSync = weapon.syncCharacterId === char.id;
  const syncBonusPct = isSync ? 20 : 0;
  const syncMult = 1 + syncBonusPct / 100;

  const weaponAtk = getEffectiveWeaponAtk(weapon, safeOverclock, weaponLevel);
  const shardFlatAtk = Math.max(0, combatShardBonus) * 8;

  const atk = Math.round(
    (char.baseAtk * charLevelMult * resonanceMult + weaponAtk + shardFlatAtk) *
      affectionMult *
      syncMult
  );
  const maxHp = Math.round(
    char.baseHp * charLevelMult * resonanceMult * affectionMult * (isSync ? 1.1 : 1)
  );
  const critRate = Number(
    Math.min(
      0.95,
      char.critRate + weapon.critBonus + (isSync ? 0.08 : 0) + bondCritBonusPct / 100
    ).toFixed(3)
  );

  return {
    atk,
    maxHp,
    critRate,
    isSync,
    syncBonusPct,
    affectionBonusPct,
    bondCritBonusPct,
  };
}

type AffectionTier = 0 | 1 | 2;

const DIALOGUE_TABLE: Record<string, Record<TouchZone, [string, string, string]>> = {
  seraphina_base: {
    head: [
      'Ahem—Commander, my hairpins are calibrated sensors. Gently, please.',
      'You always reach for my head first... Is that an official inspection?',
      'Hmph... If you keep patting me like that, I might actually forget my duty.',
    ],
    torso: [
      'Armor integrity is at 100%. Though my pulse just spiked a little.',
      'Standing this close during briefing is against protocol... not that I mind.',
      'My heart rate only spikes when you look at me like that, Commander.',
    ],
    lower: [
      'Careful around the cryo vents—unless you want frostbite on your fingers.',
      'Checking my greaves again? You really do fuss over every detail.',
      'If you kneel that close, I might just pull you into a proper hug instead.',
    ],
  },
  seraphina_summer: {
    head: [
      'The sunhat stays on, Commander—otherwise I will melt before noon.',
      'Salt breeze in my hair... Want to help me brush it out later?',
      'You keep staring at me instead of the ocean. Should I be flattered?',
    ],
    torso: [
      'Careful! The sunscreen is still fresh—don’t blame me if your hands slip.',
      'Is this swimsuit really that distracting? Your eyes haven’t moved.',
      'Come closer, Commander. The water’s warm, and I saved this spot for you.',
    ],
    lower: [
      'Hey—sand gets everywhere if you poke there!',
      'My ankles are fine, thank you. Though a foot massage sounds tempting...',
      'If you’re trying to sweep me off my feet, you don’t need an excuse.',
    ],
  },
  seraphina_lounge: {
    head: [
      'Off-duty means no salutes, Commander. Just call me Seraphina tonight.',
      'Your hand is warm... Do you have any idea how long I waited for you to come back?',
      'Lean in a little closer. I’ll let you mess up my hair all you want.',
    ],
    torso: [
      'Silk is delicate, Commander... and so is my patience when you tease me.',
      'You’re staring again. Do you like how this looks in the penthouse lights?',
      'My heart’s already yours. You don’t need to check if it’s beating fast.',
    ],
    lower: [
      'Mmm, careful with the hem—it’s shorter than my usual uniform.',
      'Sitting beside you like this feels dangerous... in the best way.',
      'Stay right here with me tonight. Tomorrow’s missions can wait.',
    ],
  },
  akane_base: {
    head: [
      'Hey! Watch the ears—er, hair ornaments! You’ll ruin my fierce image!',
      'Patting me like a stray fox? Bold move, Commander.',
      'Okay, fine... maybe I like it a tiny bit when you do that.',
    ],
    torso: [
      'Whoa, personal space! My plasma core runs hot, you know!',
      'Trying to feel my heartbeat? Spoiler: it’s racing because of you.',
      'Stop smirking! If you’re gonna hold me, do it properly!',
    ],
    lower: [
      'Hey! Eyes up here, Commander—unless you want a shin kick!',
      'Checking my stance? Relax, I never trip when you’re watching.',
      'You’re lucky it’s you... anyone else would’ve been scorched by now.',
    ],
  },
  akane_summer: {
    head: [
      'Sun’s blazing, and you’re still patting my head? You’re hopeless!',
      'My hair’s still damp from the waves—cool, right?',
      'If you keep smiling at me like that, I’m splashing you next!',
    ],
    torso: [
      'H-hey! The ribbon’s barely holding as it is—don’t tug it!',
      'What, never seen a swimsuit before? Your face is redder than mine!',
      'Alright, alright—you can put sunscreen on my shoulders. Just don’t tease!',
    ],
    lower: [
      'Watch out, the sand’s hot! Don’t just stand there—grab my hand!',
      'Is my tan line really that interesting? Sheesh, Commander...',
      'Race you to the shoreline! Loser buys shaved ice—and holds hands all evening.',
    ],
  },
  akane_bunny: {
    head: [
      'Don’t touch the bunny ears! They’re way more sensitive than they look!',
      'Hmph... You dragged me into this outfit, so you’d better appreciate it.',
      'Fine, you can pet the ears... just for five seconds, okay?!',
    ],
    torso: [
      'Eek! This corset is tight enough without you poking my waist!',
      'Every eye in the VIP room is on us, and you’re still flirting with me...',
      'Tonight’s jackpot is already mine—and it’s standing right in front of me.',
    ],
    lower: [
      'A-are you checking the fishnets?! Commander, have some restraint!',
      'These heels are killer... Catch me if I wobble, got it?',
      'Lock the VIP door already. I’m done performing for anyone but you.',
    ],
  },
  celeste_base: {
    head: [
      'Hehe, your hand is so gentle, Commander. Like tuning a harp.',
      'Careful—if you stroke my hair too much, I’ll start purring.',
      'Every note I sing sounds sweeter when you’re right beside me.',
    ],
    torso: [
      'Oh my—listening for my rhythm? It’s a little faster than usual.',
      'You’re such a tease, Commander... my face is getting warm.',
      'If you want to hold me closer, you only had to ask.',
    ],
    lower: [
      'Mind the prism ribbons—they’re woven from pure starlight.',
      'You’re quite attentive down there. Making sure I’m comfortable?',
      'Walk with me under the stars tonight. Just the two of us.',
    ],
  },
  celeste_summer: {
    head: [
      'The ocean breeze feels wonderful... almost as nice as your fingertips.',
      'Did a petal land in my hair, or did you just want an excuse to touch me?',
      'Stay close, Commander. The twilight looks prettier with you here.',
    ],
    torso: [
      'My, my... your eyes are wandering, Commander. Not that I blame you.',
      'A little bold, aren’t we? My heart skipped a whole beat just now.',
      'Come into the shallows with me. I promise I’ll keep you cool.',
    ],
    lower: [
      'Careful, the shells are sharp—let me lean on your shoulder.',
      'Even my anklets sparkle brighter when you’re looking at me.',
      'Hold my hand before the tide rolls in... I don’t want to let go.',
    ],
  },
  celeste_idol: {
    head: [
      'Shh, the stage lights are still hot! Don’t mess up my crown, Producer~',
      'Backstage pats are my favorite reward after an encore.',
      'Forget the crowd—my only real fan is right here with me.',
    ],
    torso: [
      'Hehe, checking if my stage mic is still on? Better whisper then~',
      'This idol outfit was custom-made to keep your eyes glued to me.',
      'Next song is a private encore, Commander. Front-row seat, just for you.',
    ],
    lower: [
      'Careful with the stage boots—I’ve been dancing all night for you!',
      'Ooh, ticklish! Wait until the curtains close before you tease me!',
      'Take me back to the lounge, Commander. My legs could use a gentle rest.',
    ],
  },
  nyx_base: {
    head: [
      'Hehe, carefull~ My twin-tail antennas pick up every little heartbeat!',
      'Patting my head mid-hack? Bold move, Commander—now I lost my firewall password!',
      'Okay fine, keep doing that... my focus is totally yours anyway~',
    ],
    torso: [
      'Whoa! Checking my tactical vest, or just sneaking a closer look?',
      'My pulse just spiked on the HUD—pretty sure you’re the exploit, Commander.',
      'Careful, if you lean in any closer, I’m locking the command room doors~',
    ],
    lower: [
      'Hey! My railgun’s right there—and yes, these thigh-highs are high-tech!',
      'Checking out my leg holster? Smooth, Commander, real smooth~',
      'Wanna test my reflexes up close? Winner gets a late-night arcade date!',
    ],
  },
  nyx_summer: {
    head: [
      'Wink! Sun’s out, firewall’s down—ready for poolside duty, Commander?',
      'Careful with the holo-clips, my hair’s still sparkling from the pool!',
      'Staring at me this hard counts as a critical hit, you know~',
    ],
    torso: [
      'Eek—your hands are cold! Wait, actually that feels kinda nice...',
      'Like the neon bikini? I picked the brightest shade so you couldn’t look away~',
      'Come sit on my towel, Commander. I’ll let you put sunscreen on my back.',
    ],
    lower: [
      'Watch the ankle ribbon—it’s my lucky charm!',
      'Splashing me is against the rules unless you’re ready to get soaked too~',
      'Poolside after-party in an hour? Just you, me, and zero mission alerts.',
    ],
  },
  nyx_lounge: {
    head: [
      'Mmm... off-duty Nyx runs on headpats and late-night snacks~',
      'Your fingers are so warm... keep petting me and I’ll fall asleep right here.',
      'No screens, no hacking tonight—just me leaning on you, Commander.',
    ],
    torso: [
      'H-hey! This oversized knit slips off way too easily when you tug it!',
      'Soft, right? You’ve been eyeing this sweater since I walked in~',
      'Come under the blanket with me. My heart’s beating loud enough for both of us.',
    ],
    lower: [
      'Velvet shorts are top-tier comfort... wanna verify?',
      'If you keep sitting this close, I’m stealing your jacket next~',
      'Stay until morning, Commander. Consider it an unbreakable system lock.',
    ],
  },
  vespera_base: {
    head: [
      'Mmm... reaching for my hair already? You’re either very brave, or completely under my spell.',
      'Careful with the braid, Commander. Pull too gently and I might assume you want my full attention.',
      'Good boy. Keep your hand right there—I rather enjoy watching you lose your composure.',
    ],
    torso: [
      'My heartbeat never races, Commander... though yours just spiked the moment you touched my tie.',
      'Tugging at my collar? How bold. Tell me, are you giving orders—or begging for one?',
      'One step closer and my crimson threads will wrap around your wrists. Shall we test how long you last?',
    ],
    lower: [
      'Eyes lingering on the leather straps? Don’t worry—I never punish honesty.',
      'You’re awfully focused down there. Want me to lean down and whisper what you’re thinking?',
      'Kneel if you’d like, Commander. Everything in this command room already answers to me.',
    ],
  },
  vespera_summer: {
    head: [
      'Careful with the sunglasses—I only took them off so you could see my eyes clearly.',
      'A high ponytail for the heat, and yet you’re still flushed just standing beside me.',
      'Come closer, Commander. Let me trace that smirk while the ocean breeze cools us down.',
    ],
    torso: [
      'Gold chains and crimson silk... you haven’t blinked once since I walked onto the balcony.',
      'Applying sunscreen? Take your time, darling. I’ll know immediately if your hands hesitate.',
      'Stop pretending to be composed. Put your hands on my waist and admit you wanted this.',
    ],
    lower: [
      'The sarong barely stays tied in this wind—careful where your fingers wander.',
      'Tracing the hip clasp already? You really have zero restraint around me, do you?',
      'Wait until sunset, Commander. Once the beach clears, you’re all mine.',
    ],
  },
  vespera_lounge: {
    head: [
      'No braids, no missions tonight—just velvet, wine, and whatever you wish to confess.',
      'Your fingers are trembling a little. Did I look that dangerous in an evening dress?',
      'Brush my hair behind my ear, Commander. Tonight, I’ll let you think you’re in charge.',
    ],
    torso: [
      'Silk clings so easily when you stand this close... can you feel how warm I am?',
      'Staring at the neckline again? A simple “you look stunning” would be polite, darling.',
      'Don’t hold back now. Pull me into your arms—I’ve been waiting for you to make the move.',
    ],
    lower: [
      'Mind the high slit, Commander—unless you were hoping for a better view.',
      'My velvet shawl fell to my elbows, and somehow your eyes fell even lower.',
      'Lock the penthouse door, Commander. We’re not leaving this couch until dawn.',
    ],
  },
  jovian_base: {
    head: [
      'Don’t mess up the braids, Commander—gold clasps take longer to style than a battle plan.',
      'Looking me dead in the eyes? Good. Most people flinch before I even strike a pose.',
      'You’ve got nerve reaching for my crown, Commander. Lucky for you, I respect boldness.',
    ],
    torso: [
      'You’re staring at the cutout again. A physique like this is forged to be admired.',
      'Go ahead and test the armor—solid muscle beats reinforced plating every day of the week.',
      'Stand closer, Commander. Let’s see if your pulse can keep up with my aura.',
    ],
    lower: [
      'Careful with the star chains—this tailoring costs more than an orbital drop pod.',
      'Admiring the silhouette? Every angle of this stance is pure golden-ratio perfection.',
      'Side by side on the front line, Commander—nobody in Aetheria can touch our style or strength.',
    ],
  },
  jovian_street: {
    head: [
      'Tinted shades on the forehead—just in case the spotlight gets too bright for everyone else.',
      'Like the smirk? That’s the look of a man who already won before the bell rang.',
      'Careful, Commander—one flick of these shades and I’m stealing the whole show.',
    ],
    torso: [
      'Neon emerald and magenta—subtlety is for people who don’t have abs like these.',
      'Heart brooch on the chest, gold chains on deck. Flashy? Yeah, that’s the point.',
      'Step into my rhythm, Commander. Together we’re turning the whole city into our runway.',
    ],
    lower: [
      'Turquoise stripes and twin zippers—built to move fast and look untouchable.',
      'Neon-lime platform boots. Hear that stomp? That’s pure main-character energy.',
      'Try keeping up with my stride tonight, Commander—I don’t slow down for anyone.',
    ],
  },
  jovian_runway: {
    head: [
      'Gold feather lapels and a sharp jawline—even high fashion bows to this pose.',
      'Looking at me like I stepped off a Milan catwalk? You’ve got good taste, Commander.',
      'No masks, no holding back—just you, me, and the brightest aura in the room.',
    ],
    torso: [
      'Tangerine, cyan, and layered gemstones—every color hits harder when it’s worn with confidence.',
      'You’re checking out the cutout again. Go ahead, Commander—admire the craftsmanship.',
      'Let the feathers brush your shoulder, Commander. Tonight, we own the entire stage.',
    ],
    lower: [
      'Cobalt flares and golden sun buckles—every step radiates pure starlight.',
      'White-and-gold heeled boots. Not a single speck of dust dares to touch them.',
      'Take my hand, Commander. We’re walking out of here like royalty.',
    ],
  },
  kuroha_base: {
    head: [
      'Hah? Patting my head out of nowhere—trying to mess up my hairpins, Commander?',
      'Hehe, your hand’s kinda warm. Careful or I’ll shock you back~',
      'Alright, alright, you can pet me a little longer. Don’t get smug about it though!',
    ],
    torso: [
      'Whoa there, sneaky fingers! My jacket’s already slipping off as it is!',
      'Checking my pulse? Spoiler: I’m way faster than you think, Commander~',
      'Keep leaning in like that and I’m pinning you to the briefing table!',
    ],
    lower: [
      'Hey! Eyes up here—my greaves are high-voltage, not eye candy!',
      'Ooh, bold move checking my thigh strap. Wanna test my kick speed next?',
      'Tch, you really don’t hold back around me, huh? Fine—race you to the lounge.',
    ],
  },
  kuroha_summer: {
    head: [
      'Don’t knock my shades off! I only wear them so I can stare at you without getting caught~',
      'Poolside sun’s blazing, and you’re still messing with my hair?',
      'C’mere—if you’re gonna pat my head, at least sit under the umbrella with me.',
    ],
    torso: [
      'H-hey! Stop staring at my tan lines—your face is turning red, Commander!',
      'Like the swimsuit? Bet you didn’t expect me to look this good off-duty~',
      'Okay, fine—you can help put sunscreen on my shoulders. Don’t make it weird!',
    ],
    lower: [
      'Careful with the thigh band, it’s still wet from the pool!',
      'Trying to trip me? Nice try—my reflexes are way too sharp for you!',
      'Last one into the water buys shaved ice—and holds my hand on the walk back~',
    ],
  },
  kuroha_lounge: {
    head: [
      'Hehe, like the cyber cat ears? Don’t pull them unless you want a playful bite~',
      'Mmm... keep scratching right behind the headband and I might actually purr.',
      'No teasing tonight—just lean back and let me curl up beside you, Commander.',
    ],
    torso: [
      'Whoa—tugging my cardigan off already? Someone’s impatient tonight~',
      'Hear that little bell? Every time you get close, my heart rings louder.',
      'Stop smirking and pull me closer. You’ve been staring at this corset all night.',
    ],
    lower: [
      'Oho? Checking the garters now? You’ve got zero shame, Commander~',
      'Velvet and thigh-highs—pretty dangerous combo when we’re alone, isn’t it?',
      'Lock the door already. Tonight, you’re not escaping me until morning~',
    ],
  },
  rina_base: {
    head: [
      'Careful with the hairpins, Commander—I spent twenty minutes getting this braid right!',
      'Hehe, patting my head like I’m your favorite kouhai? Not that I’m complaining~',
      'You’ve got such a gentle touch... keep doing that and I’ll never leave your squad.',
    ],
    torso: [
      'Whoa, fixing my ribbon? Smooth excuse to get closer, Commander!',
      'This pink cardigan’s my lucky charm—wanna feel how soft it is?',
      'My heart’s totally racing right now... don’t pretend you didn’t notice!',
    ],
    lower: [
      'Mind the volt straps on my skirt—they glow brighter when I’m excited!',
      'Checking out my uniform? Rate it ten out of ten and I’ll buy you coffee.',
      'Walk me back after patrol tonight, okay? Just the two of us.',
    ],
  },
  rina_summer: {
    head: [
      'The sea breeze is amazing! Wait—did a strand of hair get in my face?',
      'Sunlit water and teal hoops—bet I’m the brightest thing on this beach!',
      'Look at me, Commander! Forget the waves—I’m right here.',
    ],
    torso: [
      'Hehe, like the sheer cover-up? Just enough mystery to keep you guessing~',
      'Applying sunscreen? Careful—my skin’s super ticklish around my ribs!',
      'Come closer into the shade with me. I saved the best spot on the towel for you.',
    ],
    lower: [
      'Watch the pareo knot! One tug and the wind’s taking it!',
      'Sand’s warm, water’s cool—grab my hand and let’s run in!',
      'Stay by my side until the sunset hits the water, Commander.',
    ],
  },
  rina_lounge: {
    head: [
      'Earrings sparkling, hair styled—ready for the VIP after-party, Commander?',
      'A gentle headpat in a dress like this? You really know how to make me blush.',
      'Tonight’s all ours. No alarms, no missions—just you and me.',
    ],
    torso: [
      'The fur bolero’s super plush, right? Go ahead—feel how warm it is.',
      'Neon seams on black velvet... I picked this dress hoping you’d stare.',
      'Hold my waist, Commander. Let’s dance right here in the penthouse.',
    ],
    lower: [
      'Careful with the stockings—the neon trim lights up with every step!',
      'Heels are killing me a little... mind if I lean on your shoulder?',
      'Don’t let go of my hand tonight, okay? I want this evening to last.',
    ],
  },
};

const KO_LINES: Record<string, string> = {
  seraphina:
    'Khh—my cryo barrier shattered... C-Commander, don’t look at me like this—carry me back to the lounge...',
  akane:
    'Nghh—out of plasma already?! D-don’t just stare at my torn gear, Commander—help me up!',
  celeste:
    'Ah... the starlight’s fading... Commander, catch me before I fall... I’m all dizzy...',
  nyx:
    'Agh—system overload...! N-no fair, my legs gave out... Commander, carry me back before anyone sees~',
  vespera:
    'Hmph... my coat’s torn and my threads snapped... Catch me, Commander—if I’m falling, I’m pulling you down with me~',
  jovian:
    'Tch... even a king can take a knee. Give me a hand, Commander—next round, I’m shattering their whole horizon!',
  kuroha:
    'N-no way... my battery actually hit zero?! D-don’t laugh, Commander—pick me up before I shock you!',
  rina:
    'Ow... my heels slipped at the worst second! Catch me, Commander—I’m not letting this round end here!',
};

export function getLoungeDialogue(skinId: string, zone: TouchZone, affectionLevel: number): string {
  const tier: AffectionTier = affectionLevel >= 7 ? 2 : affectionLevel >= 4 ? 1 : 0;
  const skinLines = DIALOGUE_TABLE[skinId] ?? DIALOGUE_TABLE.seraphina_base;
  return skinLines[zone][tier];
}

export function getKoLine(charId: string): string {
  return KO_LINES[charId] ?? KO_LINES.seraphina;
}
