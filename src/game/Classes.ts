// Playable class definitions.
import type { ClassTemplate } from './types';
import iopImg from '../assets/iop.png';
import craImg from '../assets/cra.png';
import eniripsaImg from '../assets/eniripsa.png';
import sacrierImg from '../assets/sacrier.png';
import enutrofImg from '../assets/enutrof.png';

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
      { name: 'Pressure', emoji: '⚔️', damageMin: 10, damageMax: 16, critChance: 0.15, color: '#f87171', levelRequired: 1, scalingStat: 'strength' },
      { name: 'Divine Sword', emoji: '🗡️', damageMin: 14, damageMax: 22, critChance: 0.20, color: '#fbbf24', levelRequired: 6, scalingStat: 'strength' },
      { name: "Iop's Wrath", emoji: '🔥', damageMin: 28, damageMax: 44, critChance: 0.25, color: '#ef4444', levelRequired: 12, scalingStat: 'intelligence' },
      { name: 'Sword of Iop', emoji: '⚔️', damageMin: 38, damageMax: 58, critChance: 0.30, color: '#b91c1c', levelRequired: 18, scalingStat: 'strength' },
      { name: 'Sword of Fate', emoji: '💥', damageMin: 60, damageMax: 90, critChance: 0.30, color: '#dc2626', levelRequired: 30, scalingStat: 'intelligence' },
      { name: 'Celestial Sword', emoji: '🌪️', damageMin: 75, damageMax: 115, critChance: 0.35, color: '#a78bfa', levelRequired: 60, scalingStat: 'agility' },
      { name: 'Concentration', emoji: '✊', damageMin: 115, damageMax: 170, critChance: 0.30, color: '#b45309', levelRequired: 100, scalingStat: 'strength' },
      { name: 'Destructive Sword', emoji: '⚡', damageMin: 160, damageMax: 240, critChance: 0.35, color: '#ef4444', levelRequired: 140, scalingStat: 'intelligence' },
      { name: 'Wrath of the Gods', emoji: '👑', damageMin: 270, damageMax: 400, critChance: 0.40, color: '#fbbf24', levelRequired: 200, scalingStat: 'strength' }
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
    baseHp: 105,
    baseAp: 6,
    baseMp: 4,
    scalingAttribute: 'Agility (Air Dmg)',
    spells: [
      { name: 'Magic Arrow', emoji: '🏹', damageMin: 9, damageMax: 15, critChance: 0.30, color: '#60a5fa', levelRequired: 1, scalingStat: 'agility' },
      { name: 'Retreat Arrow', emoji: '💨', damageMin: 12, damageMax: 19, critChance: 0.35, color: '#a78bfa', levelRequired: 6, scalingStat: 'agility' },
      { name: 'Explosive Arrow', emoji: '💥', damageMin: 18, damageMax: 30, critChance: 0.40, color: '#ef4444', levelRequired: 12, scalingStat: 'intelligence' },
      { name: 'Destructive Arrow', emoji: '🎯', damageMin: 30, damageMax: 50, critChance: 0.45, color: '#b45309', levelRequired: 18, scalingStat: 'strength' },
      { name: 'Punitive Arrow', emoji: '🏹', damageMin: 48, damageMax: 75, critChance: 0.50, color: '#2563eb', levelRequired: 30, scalingStat: 'agility' },
      { name: 'Burning Arrow', emoji: '🔥', damageMin: 65, damageMax: 98, critChance: 0.40, color: '#f97316', levelRequired: 60, scalingStat: 'intelligence' },
      { name: 'Lashing Arrow', emoji: '🏹', damageMin: 85, damageMax: 130, critChance: 0.45, color: '#78350f', levelRequired: 100, scalingStat: 'strength' },
      { name: 'Absorptive Arrow', emoji: '🍃', damageMin: 120, damageMax: 175, healMin: 25, healMax: 45, critChance: 0.50, color: '#10b981', levelRequired: 140, scalingStat: 'agility' },
      { name: 'Atonement Arrow', emoji: '🌀', damageMin: 210, damageMax: 315, critChance: 0.55, color: '#0284c7', levelRequired: 200, scalingStat: 'agility' }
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
    baseHp: 115,
    baseAp: 6,
    baseMp: 3,
    scalingAttribute: 'Intelligence (Fire Dmg & Heals)',
    spells: [
      { name: 'Forbidden Word', emoji: '✨', damageMin: 7, damageMax: 12, critChance: 0.10, color: '#34d399', levelRequired: 1, scalingStat: 'intelligence' },
      { name: 'Revitalizing Word', emoji: '💖', damageMin: 5, damageMax: 10, healMin: 6, healMax: 12, critChance: 0.15, color: '#10b981', levelRequired: 6, scalingStat: 'intelligence' },
      { name: 'Wounding Word', emoji: '🔮', damageMin: 14, damageMax: 24, critChance: 0.20, color: '#a78bfa', levelRequired: 12, scalingStat: 'agility' },
      { name: 'Word of Youth', emoji: '🌟', damageMin: 10, damageMax: 18, healMin: 15, healMax: 25, critChance: 0.25, color: '#047857', levelRequired: 18, scalingStat: 'intelligence' },
      { name: 'Vampiric Word', emoji: '🩸', damageMin: 24, damageMax: 38, healMin: 8, healMax: 15, critChance: 0.20, color: '#3b82f6', levelRequired: 30, scalingStat: 'chance' },
      { name: 'Regenerating Word', emoji: '🌺', damageMin: 18, damageMax: 30, healMin: 30, healMax: 50, critChance: 0.25, color: '#059669', levelRequired: 60, scalingStat: 'intelligence' },
      { name: 'Draining Word', emoji: '💧', damageMin: 70, damageMax: 110, healMin: 20, healMax: 40, critChance: 0.20, color: '#2563eb', levelRequired: 100, scalingStat: 'chance' },
      { name: 'Turbulent Word', emoji: '💨', damageMin: 105, damageMax: 165, critChance: 0.25, color: '#8b5cf6', levelRequired: 140, scalingStat: 'agility' },
      { name: 'Healing Word', emoji: '🌈', damageMin: 150, damageMax: 230, healMin: 90, healMax: 150, critChance: 0.30, color: '#3b82f6', levelRequired: 200, scalingStat: 'intelligence' }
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
    baseHp: 140,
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
    baseHp: 120,
    baseAp: 6,
    baseMp: 3,
    scalingAttribute: 'Chance (Water Dmg & Prospecting)',
    spells: [
      { name: 'Pickaxe Throw', emoji: '⛏️', damageMin: 8, damageMax: 13, critChance: 0.20, color: '#facc15', levelRequired: 1, scalingStat: 'chance' },
      { name: 'Coin Toss', emoji: '🪙', damageMin: 10, damageMax: 16, critChance: 0.30, color: '#fbbf24', levelRequired: 6, scalingStat: 'chance' },
      { name: 'Living Shovel', emoji: '🪏', damageMin: 15, damageMax: 25, critChance: 0.25, color: '#a16207', levelRequired: 12, scalingStat: 'strength' },
      { name: 'Wealth Aura', emoji: '✨', damageMin: 21, damageMax: 32, critChance: 0.35, color: '#fde047', levelRequired: 18, scalingStat: 'chance' },
      { name: 'Avalanche of Coins', emoji: '💰', damageMin: 38, damageMax: 58, critChance: 0.40, color: '#eab308', levelRequired: 30, scalingStat: 'chance' },
      { name: 'Exhausting Slap', emoji: '👋', damageMin: 58, damageMax: 85, critChance: 0.35, color: '#ca8a04', levelRequired: 60, scalingStat: 'wisdom' },
      { name: 'Greed', emoji: '💎', damageMin: 80, damageMax: 125, critChance: 0.45, color: '#fbbf24', levelRequired: 100, scalingStat: 'chance' },
      { name: 'Mass Mining', emoji: '⛰️', damageMin: 115, damageMax: 175, critChance: 0.40, color: '#b45309', levelRequired: 140, scalingStat: 'strength' },
      { name: 'Wealth of Enutrof', emoji: '👑', damageMin: 200, damageMax: 305, critChance: 0.50, color: '#fde047', levelRequired: 200, scalingStat: 'chance' }
    ],
    statBonuses: { chance: 8, wisdom: 6, vitality: 2 }
  }
};
