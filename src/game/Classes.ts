// Playable class definitions.
import type { ClassTemplate } from './types';
import iopImg from '../assets/iop.png';
import craImg from '../assets/cra.png';
import eniripsaImg from '../assets/eniripsa.png';
import sacrierImg from '../assets/sacrier.png';

// Enutrof class avatar - reusing a placeholder existing asset until a
// dedicated enutrof.png is commissioned. Replace this import when the
// custom Enutrof portrait is added to src/assets/.
const enutrofImg = sacrierImg;

export const CLASSES: Record<string, ClassTemplate> = {
  iop: {
    id: 'iop',
    name: 'Iop',
    description: 'Close-combat warrior. Specializes in heavy raw strength, dealing critical earth damage and boosting vitality.',
    avatar: '🛡️',
    img: iopImg,
    color: '#ef4444',
    baseHp: 120,
    baseAp: 6,
    baseMp: 3,
    scalingAttribute: 'Strength (Earth Dmg)',
    spells: [
      { name: 'Pressure', emoji: '⚔️', damageMin: 8, damageMax: 14, critChance: 0.15, color: '#f87171', levelRequired: 1, scalingStat: 'strength' },
      { name: 'Divine Sword', emoji: '🗡️', damageMin: 11, damageMax: 18, critChance: 0.20, color: '#fbbf24', levelRequired: 6, scalingStat: 'strength' },
      { name: "Iop's Wrath", emoji: '🔥', damageMin: 22, damageMax: 35, critChance: 0.25, color: '#ef4444', levelRequired: 12, scalingStat: 'intelligence' },
      { name: 'Sword of Iop', emoji: '⚔️', damageMin: 30, damageMax: 48, critChance: 0.30, color: '#b91c1c', levelRequired: 18, scalingStat: 'strength' },
      { name: 'Sword of Fate', emoji: '💥', damageMin: 50, damageMax: 78, critChance: 0.30, color: '#dc2626', levelRequired: 30, scalingStat: 'intelligence' },
      { name: 'Celestial Sword', emoji: '🌪️', damageMin: 65, damageMax: 100, critChance: 0.35, color: '#a78bfa', levelRequired: 60, scalingStat: 'agility' },
      { name: 'Concentration', emoji: '✊', damageMin: 100, damageMax: 150, critChance: 0.30, color: '#b45309', levelRequired: 100, scalingStat: 'strength' },
      { name: 'Destructive Sword', emoji: '⚡', damageMin: 140, damageMax: 215, critChance: 0.35, color: '#ef4444', levelRequired: 140, scalingStat: 'intelligence' },
      { name: 'Wrath of the Gods', emoji: '👑', damageMin: 240, damageMax: 360, critChance: 0.40, color: '#fbbf24', levelRequired: 200, scalingStat: 'strength' }
    ],
    statBonuses: { vitality: 15, strength: 5 }
  },
  cra: {
    id: 'cra',
    name: 'Cra',
    description: 'Long-range archer. Masters high speed, rapid attacks, agility, and a very high critical strike chance.',
    avatar: '🏹',
    img: craImg,
    color: '#3b82f6',
    baseHp: 95,
    baseAp: 6,
    baseMp: 4,
    scalingAttribute: 'Agility (Air Dmg)',
    spells: [
      { name: 'Magic Arrow', emoji: '🏹', damageMin: 7, damageMax: 12, critChance: 0.30, color: '#60a5fa', levelRequired: 1, scalingStat: 'agility' },
      { name: 'Retreat Arrow', emoji: '💨', damageMin: 10, damageMax: 16, critChance: 0.35, color: '#a78bfa', levelRequired: 6, scalingStat: 'agility' },
      { name: 'Explosive Arrow', emoji: '💥', damageMin: 15, damageMax: 26, critChance: 0.40, color: '#ef4444', levelRequired: 12, scalingStat: 'intelligence' },
      { name: 'Destructive Arrow', emoji: '🎯', damageMin: 25, damageMax: 42, critChance: 0.45, color: '#b45309', levelRequired: 18, scalingStat: 'strength' },
      { name: 'Punitive Arrow', emoji: '🏹', damageMin: 40, damageMax: 62, critChance: 0.50, color: '#2563eb', levelRequired: 30, scalingStat: 'agility' },
      { name: 'Burning Arrow', emoji: '🔥', damageMin: 55, damageMax: 82, critChance: 0.40, color: '#f97316', levelRequired: 60, scalingStat: 'intelligence' },
      { name: 'Lashing Arrow', emoji: '🏹', damageMin: 75, damageMax: 115, critChance: 0.45, color: '#78350f', levelRequired: 100, scalingStat: 'strength' },
      { name: 'Absorptive Arrow', emoji: '🍃', damageMin: 110, damageMax: 160, healMin: 25, healMax: 45, critChance: 0.50, color: '#10b981', levelRequired: 140, scalingStat: 'agility' },
      { name: 'Atonement Arrow', emoji: '🌀', damageMin: 190, damageMax: 290, critChance: 0.55, color: '#0284c7', levelRequired: 200, scalingStat: 'agility' }
    ],
    statBonuses: { agility: 8, wisdom: 2 }
  },
  eniripsa: {
    id: 'eniripsa',
    name: 'Eniripsa',
    description: 'Alchemist and healer. Sacrifices raw damage to constantly auto-heal during combat and gains wisdom faster.',
    avatar: '🧚',
    img: eniripsaImg,
    color: '#10b981',
    baseHp: 105,
    baseAp: 6,
    baseMp: 3,
    scalingAttribute: 'Intelligence (Fire Dmg & Heals)',
    spells: [
      { name: 'Forbidden Word', emoji: '✨', damageMin: 6, damageMax: 10, critChance: 0.10, color: '#34d399', levelRequired: 1, scalingStat: 'intelligence' },
      { name: 'Revitalizing Word', emoji: '💖', damageMin: 4, damageMax: 8, healMin: 6, healMax: 12, critChance: 0.15, color: '#10b981', levelRequired: 6, scalingStat: 'intelligence' },
      { name: 'Wounding Word', emoji: '🔮', damageMin: 12, damageMax: 20, critChance: 0.20, color: '#a78bfa', levelRequired: 12, scalingStat: 'agility' },
      { name: 'Word of Youth', emoji: '🌟', damageMin: 8, damageMax: 15, healMin: 15, healMax: 25, critChance: 0.25, color: '#047857', levelRequired: 18, scalingStat: 'intelligence' },
      { name: 'Vampiric Word', emoji: '🩸', damageMin: 20, damageMax: 32, healMin: 8, healMax: 15, critChance: 0.20, color: '#3b82f6', levelRequired: 30, scalingStat: 'chance' },
      { name: 'Regenerating Word', emoji: '🌺', damageMin: 15, damageMax: 25, healMin: 30, healMax: 50, critChance: 0.25, color: '#059669', levelRequired: 60, scalingStat: 'intelligence' },
      { name: 'Draining Word', emoji: '💧', damageMin: 60, damageMax: 95, healMin: 20, healMax: 40, critChance: 0.20, color: '#2563eb', levelRequired: 100, scalingStat: 'chance' },
      { name: 'Turbulent Word', emoji: '💨', damageMin: 90, damageMax: 145, critChance: 0.25, color: '#8b5cf6', levelRequired: 140, scalingStat: 'agility' },
      { name: 'Healing Word', emoji: '🌈', damageMin: 130, damageMax: 200, healMin: 90, healMax: 150, critChance: 0.30, color: '#3b82f6', levelRequired: 200, scalingStat: 'intelligence' }
    ],
    statBonuses: { intelligence: 6, wisdom: 6, chance: 8 }
  },
  sacrier: {
    id: 'sacrier',
    name: 'Sacrier',
    description: 'Berserker tank. Becomes extremely powerful as health drops, using life-steal and punishment spells.',
    avatar: '🩸',
    img: sacrierImg,
    color: '#f43f5e',
    baseHp: 160,
    baseAp: 6,
    baseMp: 3,
    scalingAttribute: 'Strength (Earth Dmg)',
    spells: [
      { name: "Sacrier's Foot", emoji: '🦶', damageMin: 8, damageMax: 13, critChance: 0.15, color: '#fb7185', levelRequired: 1, scalingStat: 'strength' },
      { name: 'Attraction', emoji: '🧲', damageMin: 11, damageMax: 17, critChance: 0.20, color: '#fda4af', levelRequired: 6, scalingStat: 'strength' },
      { name: 'Assault', emoji: '💨', damageMin: 14, damageMax: 22, critChance: 0.25, color: '#a78bfa', levelRequired: 12, scalingStat: 'agility' },
      { name: 'Punishment', emoji: '💥', damageMin: 18, damageMax: 30, critChance: 0.25, color: '#f43f5e', levelRequired: 18, scalingStat: 'strength' },
      { name: 'Fury', emoji: '😡', damageMin: 28, damageMax: 45, critChance: 0.30, color: '#e11d48', levelRequired: 30, scalingStat: 'strength' },
      { name: 'Blood Bath', emoji: '🔥', damageMin: 55, damageMax: 85, critChance: 0.30, color: '#ef4444', levelRequired: 60, scalingStat: 'intelligence' },
      { name: 'Decimation', emoji: '⚔️', damageMin: 95, damageMax: 150, critChance: 0.30, color: '#9f1239', levelRequired: 100, scalingStat: 'strength' },
      { name: 'Sacrifice Punishment', emoji: '💀', damageMin: 150, damageMax: 230, critChance: 0.35, color: '#be123c', levelRequired: 140, scalingStat: 'strength' },
      { name: 'Bloodlust Fury', emoji: '🌪️', damageMin: 200, damageMax: 305, critChance: 0.35, color: '#ec4899', levelRequired: 200, scalingStat: 'agility' }
    ],
    statBonuses: { vitality: 15, strength: 5 }
  },
  enutrof: {
    id: 'enutrof',
    name: 'Enutrof',
    description: 'Treasure hunter. Every spell scales prospecting and kamas, not raw damage. Critical hits stack Greed (+1% kamas drop, max 100), decaying out of combat.',
    avatar: '⛏️',
    img: enutrofImg,
    color: '#facc15',
    baseHp: 110,
    baseAp: 6,
    baseMp: 3,
    scalingAttribute: 'Chance (Water Dmg & Prospecting)',
    spells: [
      { name: 'Pickaxe Throw', emoji: '⛏️', damageMin: 7, damageMax: 11, critChance: 0.20, color: '#facc15', levelRequired: 1, scalingStat: 'chance' },
      { name: 'Coin Toss', emoji: '🪙', damageMin: 9, damageMax: 14, critChance: 0.30, color: '#fbbf24', levelRequired: 6, scalingStat: 'chance' },
      { name: 'Living Shovel', emoji: '🪏', damageMin: 13, damageMax: 22, critChance: 0.25, color: '#a16207', levelRequired: 12, scalingStat: 'strength' },
      { name: 'Wealth Aura', emoji: '✨', damageMin: 18, damageMax: 28, critChance: 0.35, color: '#fde047', levelRequired: 18, scalingStat: 'chance' },
      { name: 'Avalanche of Coins', emoji: '💰', damageMin: 32, damageMax: 50, critChance: 0.40, color: '#eab308', levelRequired: 30, scalingStat: 'chance' },
      { name: 'Exhausting Slap', emoji: '👋', damageMin: 50, damageMax: 75, critChance: 0.35, color: '#ca8a04', levelRequired: 60, scalingStat: 'wisdom' },
      { name: 'Greed', emoji: '💎', damageMin: 70, damageMax: 110, critChance: 0.45, color: '#fbbf24', levelRequired: 100, scalingStat: 'chance' },
      { name: 'Mass Mining', emoji: '⛰️', damageMin: 100, damageMax: 155, critChance: 0.40, color: '#b45309', levelRequired: 140, scalingStat: 'strength' },
      { name: 'Wealth of Enutrof', emoji: '👑', damageMin: 175, damageMax: 270, critChance: 0.50, color: '#fde047', levelRequired: 200, scalingStat: 'chance' }
    ],
    statBonuses: { chance: 8, wisdom: 6, vitality: 2 }
  }
};
