// Forge - reroll a single stat on a piece of equipment, or socket a Rune for
// a flat bonus that survives reroll. Forge stones are the gating currency
// (drop only from bosses at 1-3 percent).
//
// Pure functions; the App.tsx Forge panel calls these to mutate inventory
// and equipment state.

import type { EquipmentItem } from './types';

type ItemStatsBag = NonNullable<EquipmentItem['stats']>;
type StatKey = keyof ItemStatsBag;

const REROLL_RANGES: Record<string, [number, number]> = {
  hp: [-15, 25],
  strength: [-3, 7],
  intelligence: [-3, 7],
  agility: [-3, 7],
  chance: [-3, 7],
  wisdom: [-2, 4],
  damage: [-1, 3],
  critChance: [-0.01, 0.03],
  ap: [0, 1], // AP/MP only goes up; safe sockets
  mp: [0, 1],
};

/** Roll a new value for a stat using the existing value as a midpoint. */
const rollDelta = (statKey: string, _currentVal: number, rng: () => number): number => {
  const range = REROLL_RANGES[statKey];
  if (!range) return 0;
  const [lo, hi] = range;
  const r = rng();
  return lo + r * (hi - lo);
};

/** Reroll a single stat on the item. Returns the updated item plus the delta. */
export const rerollItemStat = (
  item: EquipmentItem,
  statKey: StatKey,
  rng: () => number = Math.random
): { item: EquipmentItem; delta: number } => {
  const stats: ItemStatsBag = { ...(item.stats || {}) };
  const current = (stats as any)[statKey] || 0;
  if (typeof current !== 'number') return { item, delta: 0 };
  const delta = rollDelta(String(statKey), current, rng);
  const updated = current + delta;
  const rounded = (statKey as string) === 'critChance' ? Math.round(updated * 1000) / 1000 : Math.round(updated);
  (stats as any)[statKey] = Math.max(0, rounded);
  return { item: { ...item, stats }, delta: rounded - current };
};

/** Cost in forge stones for one reroll. Goes up with item rarity. */
export const rerollCost = (item: EquipmentItem): number => {
  switch (item.rarity) {
    case 'common':    return 1;
    case 'rare':      return 2;
    case 'epic':      return 5;
    case 'legendary': return 12;
    case 'mythic':    return 25;
    default:          return 1;
  }
};

// ============= SOCKETS =============
// A "rune" socketed into an item adds a flat stat bonus that's reapplied on
// top of the item's base stats AND survives stat rerolls.

export interface SocketedItem extends EquipmentItem {
  /** Map of statKey -> rune-grant. Persists with the item. */
  socketedRunes?: Record<string, number>;
}

export const SOCKET_RUNE_GRANTS: Record<string, { statKey: StatKey; magnitude: number }> = {
  rune_hp:           { statKey: 'hp',           magnitude: 8 },
  rune_strength:     { statKey: 'strength',     magnitude: 5 },
  rune_intelligence: { statKey: 'intelligence', magnitude: 5 },
  rune_agility:      { statKey: 'agility',      magnitude: 5 },
  rune_chance:       { statKey: 'chance',       magnitude: 5 },
  rune_wisdom:       { statKey: 'wisdom',       magnitude: 3 },
  rune_damage:       { statKey: 'damage',       magnitude: 2 },
  rune_crit:         { statKey: 'critChance',   magnitude: 0.01 },
};

export const MAX_SOCKETS_BY_RARITY: Record<EquipmentItem['rarity'], number> = {
  common: 1, rare: 2, epic: 3, legendary: 4, mythic: 5,
};

// ============= MYTHIC FORGE =============
// Promote a battle-hardened legendary to mythic rarity. Requires:
//   1. item.rarity === 'legendary'
//   2. item.forgeCount >= MYTHIC_FORGE_REQUIRED_REFORGES (10)
//   3. caller spends MYTHIC_ESSENCE_COST mythic essences (currency)
// Mythic items gain one extra socket (handled by MAX_SOCKETS_BY_RARITY above)
// and a single unique fixed modifier chosen at promotion time.

export const MYTHIC_FORGE_REQUIRED_REFORGES = 10;
export const MYTHIC_ESSENCE_COST = 5;
export const MYTHIC_ESSENCE_ITEM_ID = 'mythic_essence';

export interface MythicModifier {
  id: string;
  name: string;
  emoji: string;
  description: string;
}

/** Fixed library of mythic modifiers a player can choose from at promotion. */
export const MYTHIC_MODIFIERS: MythicModifier[] = [
  { id: 'lifesteal',     name: 'Lifesteal',      emoji: '🩸', description: 'Killing a monster heals you for 5% of its max HP.' },
  { id: 'double_strike', name: 'Double Strike',  emoji: '⚔️', description: '8% chance for a spell to hit twice for half damage.' },
  { id: 'mana_surge',    name: 'Mana Surge',     emoji: '💠', description: '+15% spell damage when above 80% HP.' },
  { id: 'frostward',     name: 'Frostward',      emoji: '🧊', description: '+30 Frost Resist; immune to frostbite tick.' },
  { id: 'goldbound',     name: 'Goldbound',      emoji: '💰', description: '+25% gold from monster kills.' },
  { id: 'swift_kicks',   name: 'Swift Kicks',    emoji: '🦵', description: '+1 MP for 5 seconds after each kill.' },
];

export interface MythicPromoteResult {
  ok: boolean;
  item: EquipmentItem;
  reason?: string;
}

/** Promote a legendary item to mythic with a chosen modifier. Pure helper —
 *  caller is responsible for spending the essence from inventory. */
export const promoteToMythic = (
  item: EquipmentItem,
  modifierId: string
): MythicPromoteResult => {
  if (item.rarity !== 'legendary') {
    return { ok: false, item, reason: 'Item must be legendary to promote' };
  }
  if ((item.forgeCount || 0) < MYTHIC_FORGE_REQUIRED_REFORGES) {
    return { ok: false, item, reason: `Needs ${MYTHIC_FORGE_REQUIRED_REFORGES} forgemagic attempts first` };
  }
  const modifier = MYTHIC_MODIFIERS.find(m => m.id === modifierId);
  if (!modifier) {
    return { ok: false, item, reason: 'Unknown mythic modifier' };
  }
  return {
    ok: true,
    item: {
      ...item,
      rarity: 'mythic',
      mythicModifier: modifierId,
    },
  };
};

/** Socket a rune onto an item. Fails if the item is at its socket limit. */
export const socketRune = (
  item: SocketedItem,
  runeId: string
): { ok: boolean; item: SocketedItem; reason?: string } => {
  const grant = SOCKET_RUNE_GRANTS[runeId];
  if (!grant) return { ok: false, item, reason: 'unknown rune' };
  const current = item.socketedRunes || {};
  const used = Object.values(current).filter(v => v > 0).length;
  const limit = MAX_SOCKETS_BY_RARITY[item.rarity] || 1;
  if (used >= limit) return { ok: false, item, reason: 'no sockets left' };
  return {
    ok: true,
    item: {
      ...item,
      socketedRunes: {
        ...current,
        [grant.statKey]: (current[grant.statKey] || 0) + grant.magnitude,
      },
    },
  };
};

/** Apply socketed stats to an item's effective stats (read-only). */
export const effectiveStatsWithSockets = (item: SocketedItem): ItemStatsBag => {
  const base: ItemStatsBag = { ...(item.stats || {}) };
  const socks = item.socketedRunes || {};
  for (const [k, v] of Object.entries(socks)) {
    (base as any)[k] = ((base as any)[k] || 0) + v;
  }
  return base;
};
