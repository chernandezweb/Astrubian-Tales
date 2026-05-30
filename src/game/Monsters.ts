// Monster templates and bestiary helpers.
import type { MonsterTemplate } from './types';
import tofuImg from '../assets/tofu.png';
import sunflowerImg from '../assets/sunflower.png';
import gobballImg from '../assets/gobball.png';
import wildPrespicImg from '../assets/wild_prespic.png';
import alphaPrespicImg from '../assets/alpha_prespic.png';
import royalGobballImg from '../assets/royal-gobball.png';
import cracklerImg from '../assets/crackler.png';
import royalCracklerImg from '../assets/royal_crackler.png';
import blopImg from '../assets/blop.png';
import kanigerImg from '../assets/kaniger.png';
import kokokoImg from '../assets/kokoko.png';
import moonImg from '../assets/moon.png';
import darkVladImg from '../assets/dark_vlad.png';
import grozillaImg from '../assets/grozilla.png';
import kraloveImg from '../assets/kralove.png';
import softOakImg from '../assets/soft_oak.png';
import kimboImg from '../assets/kimbo.png';

// Bouftou & Bwork families currently reuse the closest-themed art until
// dedicated assets are commissioned (woolly mob -> gobball art, orc-like -> kralove art).
const bouftouImg = gobballImg;
const blackBouftouImg = royalGobballImg;
const royalBouftouImg = royalGobballImg;
const bworkImg = kanigerImg;
const bworkWarriorImg = kraloveImg;
const bworkMageImg = blopImg;
const bworkChiefImg = grozillaImg;

export const MONSTERS: MonsterTemplate[] = [
  {
    type: 'tofu',
    name: 'Astrub Tofu',
    level: 2,
    maxHp: 20,
    img: tofuImg,
    avatar: '🐤',
    color: '#fbbf24',
    damageMin: 2,
    damageMax: 4,
    xpReward: 15,
    goldReward: 3,
    drops: [
      { item: 'tofu_feather', chance: 0.70, qty: [1, 3] },
      { item: 'wheat', chance: 0.15, qty: [1, 2] }
    ]
  },
  {
    type: 'sunflower',
    name: 'Wild Sunflower',
    level: 5,
    maxHp: 45,
    img: sunflowerImg,
    avatar: '🌻',
    color: '#4caf50',
    damageMin: 4,
    damageMax: 8,
    xpReward: 30,
    goldReward: 6,
    drops: [
      { item: 'sunflower_seed', chance: 0.65, qty: [1, 2] },
      { item: 'wood', chance: 0.15, qty: [1, 2] },
      { item: 'cawwot_dofus', chance: 0.001, qty: [1, 1] }
    ]
  },
  {
    type: 'gobball',
    name: 'Meadow Gobball',
    level: 10,
    maxHp: 90,
    img: gobballImg,
    avatar: '🐑',
    color: '#f8fafc',
    damageMin: 8,
    damageMax: 14,
    xpReward: 70,
    goldReward: 12,
    drops: [
      { item: 'gobball_leather', chance: 0.60, qty: [1, 2] },
      { item: 'iron', chance: 0.10, qty: [1, 1] }
    ]
  },
  {
    type: 'prespic',
    name: 'Wild Prespic',
    level: 12,
    maxHp: 140,
    img: wildPrespicImg,
    avatar: '🦔',
    color: '#a78bfa',
    damageMin: 10,
    damageMax: 16,
    xpReward: 95,
    goldReward: 18,
    drops: [
      { item: 'prespic_bristle', chance: 0.65, qty: [1, 2] },
      { item: 'wheat', chance: 0.20, qty: [1, 3] },
      { item: 'tofu_feather', chance: 0.10, qty: [1, 1] }
    ]
  },
  {
    type: 'alpha_prespic',
    name: 'Alpha Prespic (Boss)',
    level: 18,
    maxHp: 280,
    img: alphaPrespicImg,
    avatar: '🦔👑',
    color: '#7c3aed',
    damageMin: 14,
    damageMax: 22,
    xpReward: 220,
    goldReward: 45,
    drops: [
      { item: 'prespic_bristle', chance: 0.90, qty: [2, 4] },
      { item: 'gobball_leather', chance: 0.30, qty: [1, 2] }
    ]
  },
  {
    type: 'royal_gobball',
    name: 'Royal Gobball (Boss)',
    level: 20,
    maxHp: 320,
    img: royalGobballImg,
    avatar: '👑🐑',
    color: '#f59e0b',
    damageMin: 18,
    damageMax: 28,
    xpReward: 250,
    goldReward: 50,
    drops: [
      { item: 'royal_horn', chance: 0.50, qty: [1, 1] },
      { item: 'gobball_leather', chance: 0.80, qty: [2, 4] },
      { item: 'iron', chance: 0.35, qty: [1, 3] },
      { item: 'turquoise_dofus', chance: 0.001, qty: [1, 1] }
    ]
  },
  {
    type: 'crackler',
    name: 'Stone Crackler',
    level: 35,
    maxHp: 550,
    img: cracklerImg,
    avatar: '🗿',
    color: '#94a3b8',
    damageMin: 25,
    damageMax: 35,
    xpReward: 550,
    goldReward: 80,
    drops: [
      { item: 'iron', chance: 0.60, qty: [1, 3] },
      { item: 'wood', chance: 0.20, qty: [1, 2] }
    ]
  },
  {
    type: 'royal_crackler',
    name: 'Royal Crackler (Boss)',
    level: 50,
    maxHp: 1200,
    img: royalCracklerImg,
    avatar: '👑🗿',
    color: '#fbbf24',
    damageMin: 45,
    damageMax: 60,
    xpReward: 1600,
    goldReward: 250,
    drops: [
      { item: 'royal_horn', chance: 0.50, qty: [1, 2] },
      { item: 'iron', chance: 0.80, qty: [2, 5] },
      { item: 'crimson_dofus', chance: 0.001, qty: [1, 1] }
    ]
  },
  {
    type: 'blop',
    name: 'Blop',
    level: 55,
    maxHp: 1500,
    img: blopImg,
    avatar: '🔴',
    color: '#f43f5e',
    damageMin: 65,
    damageMax: 85,
    xpReward: 3200,
    goldReward: 350,
    drops: [
      { item: 'blop_petal', chance: 0.60, qty: [1, 2] },
      { item: 'fish', chance: 0.30, qty: [1, 2] }
    ]
  },
  {
    type: 'kaniger',
    name: 'Kaniger',
    level: 70,
    maxHp: 2800,
    img: kanigerImg,
    avatar: '🐅',
    color: '#ea580c',
    damageMin: 95,
    damageMax: 125,
    xpReward: 6500,
    goldReward: 600,
    drops: [
      { item: 'kaniger_fur', chance: 0.50, qty: [1, 2] },
      { item: 'iron', chance: 0.40, qty: [2, 4] }
    ]
  },
  {
    type: 'kokoko',
    name: 'Kokoko',
    level: 75,
    maxHp: 3200,
    img: kokokoImg,
    avatar: '🌴',
    color: '#84cc16',
    damageMin: 110,
    damageMax: 140,
    xpReward: 8000,
    goldReward: 750,
    drops: [
      { item: 'coconut', chance: 0.55, qty: [1, 2] },
      { item: 'wood', chance: 0.45, qty: [2, 4] }
    ]
  },
  {
    type: 'moon',
    name: 'Moon (Boss)',
    level: 90,
    maxHp: 4500,
    img: moonImg,
    avatar: '👑🐒',
    color: '#eab308',
    damageMin: 130,
    damageMax: 180,
    xpReward: 12000,
    goldReward: 1200,
    drops: [
      { item: 'moon_comb', chance: 0.60, qty: [1, 2] },
      { item: 'moon_dofus', chance: 0.005, qty: [1, 1] }
    ]
  },
  {
    type: 'dark_vlad',
    name: 'Dark Vlad (Ultimate Boss)',
    level: 100,
    maxHp: 5000,
    img: darkVladImg,
    avatar: '🔥💀',
    color: '#ef4444',
    damageMin: 150,
    damageMax: 220,
    xpReward: 15000,
    goldReward: 1500,
    drops: [
      { item: 'royal_horn', chance: 0.80, qty: [3, 6] },
      { item: 'sunflower_seed', chance: 0.90, qty: [5, 10] },
      { item: 'gobball_leather', chance: 0.90, qty: [5, 10] },
      { item: 'emerald_dofus', chance: 0.002, qty: [1, 1] }
    ]
  },
  {
    type: 'grozilla',
    name: 'Grozilla',
    level: 120,
    maxHp: 8000,
    img: grozillaImg,
    avatar: '🦖',
    color: '#059669',
    damageMin: 180,
    damageMax: 260,
    xpReward: 25000,
    goldReward: 2500,
    drops: [
      { item: 'grozilla_scale', chance: 0.50, qty: [1, 2] },
      { item: 'vulbis_dofus', chance: 0.001, qty: [1, 1] }
    ]
  },
  {
    type: 'kralove',
    name: 'Kralove Giant',
    level: 150,
    maxHp: 12000,
    img: kraloveImg,
    avatar: '🦑',
    color: '#7c3aed',
    damageMin: 240,
    damageMax: 340,
    xpReward: 45000,
    goldReward: 4000,
    drops: [
      { item: 'kralove_tentacle', chance: 0.45, qty: [1, 2] },
      { item: 'vulbis_dofus', chance: 0.0015, qty: [1, 1] }
    ]
  },
  {
    type: 'soft_oak',
    name: 'Soft Oak (Boss)',
    level: 180,
    maxHp: 18000,
    img: softOakImg,
    avatar: '🌳',
    color: '#b45309',
    damageMin: 320,
    damageMax: 450,
    xpReward: 60000,
    goldReward: 6000,
    drops: [
      { item: 'soft_oak_bark', chance: 0.40, qty: [1, 2] },
      { item: 'ochre_dofus', chance: 0.002, qty: [1, 1] }
    ]
  },
  {
    type: 'kimbo',
    name: 'Kimbo (Ultimate Boss)',
    level: 200,
    maxHp: 25000,
    img: kimboImg,
    avatar: '🦍',
    color: '#475569',
    damageMin: 400,
    damageMax: 550,
    xpReward: 100000,
    goldReward: 10000,
    drops: [
      { item: 'kimbo_fur', chance: 0.35, qty: [1, 2] },
      { item: 'ochre_dofus', chance: 0.0025, qty: [1, 1] }
    ]
  },

  // ============= BOUFTOU FAMILY (lv 8 - 22) =============
  {
    type: 'bouftou',
    name: 'Bouftou',
    level: 8,
    maxHp: 65,
    img: bouftouImg,
    avatar: '🐏',
    color: '#d4a373',
    damageMin: 6,
    damageMax: 11,
    xpReward: 55,
    goldReward: 10,
    drops: [
      { item: 'bouftou_wool', chance: 0.65, qty: [1, 2] },
      { item: 'wood', chance: 0.20, qty: [1, 2] }
    ]
  },
  {
    type: 'black_bouftou',
    name: 'Black Bouftou',
    level: 14,
    maxHp: 180,
    img: blackBouftouImg,
    avatar: '🐏',
    color: '#1f2937',
    damageMin: 12,
    damageMax: 18,
    xpReward: 130,
    goldReward: 25,
    drops: [
      { item: 'bouftou_wool', chance: 0.55, qty: [1, 2] },
      { item: 'black_bouftou_horn', chance: 0.30, qty: [1, 1] },
      { item: 'iron', chance: 0.15, qty: [1, 2] }
    ]
  },
  {
    type: 'royal_bouftou',
    name: 'Royal Bouftou (Boss)',
    level: 22,
    maxHp: 360,
    img: royalBouftouImg,
    avatar: '👑🐏',
    color: '#fde68a',
    damageMin: 20,
    damageMax: 30,
    xpReward: 280,
    goldReward: 60,
    drops: [
      { item: 'bouftou_wool', chance: 0.85, qty: [2, 4] },
      { item: 'black_bouftou_horn', chance: 0.55, qty: [1, 2] },
      { item: 'royal_horn', chance: 0.40, qty: [1, 1] },
      { item: 'cawwot_dofus', chance: 0.002, qty: [1, 1] }
    ]
  },

  // ============= BWORK CAMP (lv 30 - 50) =============
  {
    type: 'bwork',
    name: 'Bwork Scout',
    level: 30,
    maxHp: 480,
    img: bworkImg,
    avatar: '🪓',
    color: '#65a30d',
    damageMin: 22,
    damageMax: 32,
    xpReward: 480,
    goldReward: 70,
    drops: [
      { item: 'bwork_tooth', chance: 0.60, qty: [1, 2] },
      { item: 'iron', chance: 0.25, qty: [1, 2] }
    ]
  },
  {
    type: 'bwork_warrior',
    name: 'Bwork Warrior',
    level: 38,
    maxHp: 720,
    img: bworkWarriorImg,
    avatar: '⚔️',
    color: '#16a34a',
    damageMin: 32,
    damageMax: 45,
    xpReward: 750,
    goldReward: 110,
    drops: [
      { item: 'bwork_tooth', chance: 0.55, qty: [1, 2] },
      { item: 'bwork_axe', chance: 0.20, qty: [1, 1] },
      { item: 'iron', chance: 0.30, qty: [1, 3] }
    ]
  },
  {
    type: 'bwork_mage',
    name: 'Bwork Mage',
    level: 42,
    maxHp: 850,
    img: bworkMageImg,
    avatar: '🧙‍♂️',
    color: '#7c3aed',
    damageMin: 40,
    damageMax: 55,
    xpReward: 900,
    goldReward: 140,
    drops: [
      { item: 'bwork_tooth', chance: 0.45, qty: [1, 2] },
      { item: 'bwork_grimoire', chance: 0.18, qty: [1, 1] },
      { item: 'sunflower_seed', chance: 0.40, qty: [1, 3] }
    ]
  },
  {
    type: 'bwork_chief',
    name: 'Bwork Chief (Boss)',
    level: 50,
    maxHp: 1400,
    img: bworkChiefImg,
    avatar: '👑🪓',
    color: '#dc2626',
    damageMin: 55,
    damageMax: 75,
    xpReward: 1800,
    goldReward: 320,
    drops: [
      { item: 'bwork_tooth', chance: 0.85, qty: [2, 4] },
      { item: 'bwork_axe', chance: 0.45, qty: [1, 2] },
      { item: 'bwork_chief_skull', chance: 0.35, qty: [1, 1] },
      { item: 'crimson_dofus', chance: 0.0015, qty: [1, 1] }
    ]
  }
];

export const getDailyFeaturedMonster = () => {
  const eligible = MONSTERS.filter(m => !m.name.includes('Ultimate') && m.type !== 'alpha_prespic');
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000);
  return eligible[dayOfYear % eligible.length];
};

export const BESTIARY_TIERS = [
  { killsRequired: 10, label: 'Novice', xpBonus: 0.05, goldBonus: 0.03 },
  { killsRequired: 50, label: 'Hunter', xpBonus: 0.10, goldBonus: 0.05 },
  { killsRequired: 100, label: 'Slayer', xpBonus: 0.15, goldBonus: 0.08 },
  { killsRequired: 250, label: 'Exterminator', xpBonus: 0.20, goldBonus: 0.10 },
];

export const getBestiaryTierIndex = (killCount: number) => {
  let tier = -1;
  for (let i = 0; i < BESTIARY_TIERS.length; i++) {
    if (killCount >= BESTIARY_TIERS[i].killsRequired) tier = i;
  }
  return tier;
};

export const getBestiaryBonus = (killCount: number) => {
  const tierIdx = getBestiaryTierIndex(killCount);
  if (tierIdx < 0) return { xpMult: 1, goldMult: 1, tier: null as typeof BESTIARY_TIERS[number] | null };
  const tier = BESTIARY_TIERS[tierIdx];
  return { xpMult: 1 + tier.xpBonus, goldMult: 1 + tier.goldBonus, tier };
};
