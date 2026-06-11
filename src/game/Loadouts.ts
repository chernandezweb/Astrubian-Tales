// Gear loadouts / equipment presets.
//
// Pure data + storage helpers — no React. App.tsx owns the React state for
// the active loadout set, but all the transforms live here so they stay
// testable and don't bloat the main file further.
//
// Loadouts intentionally store *base item ids* (the recipe id, i.e.
// `item.id.split('-')[0]`) rather than the unique crafted-instance id, so a
// preset survives sell/recraft cycles. When applying a loadout we pick the
// highest-rarity instance matching each base id from the player's bag.

import type { EquipmentItem } from './types';

export type LoadoutSlots = Record<string, string | null>; // slot -> base item id

export interface Loadout {
  id: string;
  name: string;
  emoji?: string;
  slots: LoadoutSlots;
  createdAt: number;
  updatedAt: number;
}

export const LOADOUT_SLOT_KEYS = [
  'hat', 'cloak', 'weapon', 'ring', 'ring2', 'shield', 'amulet', 'boots', 'belt',
  'dofus1', 'dofus2', 'dofus3', 'dofus4', 'dofus5', 'dofus6',
] as const;

export type LoadoutSlotKey = typeof LOADOUT_SLOT_KEYS[number];

const RARITY_RANK: Record<string, number> = {
  common: 1, rare: 2, epic: 3, legendary: 4, mythic: 5,
};

/** Strip the unique-instance suffix from an item id so we can match by recipe. */
export const baseItemId = (id: string | undefined | null): string => {
  if (!id) return '';
  return id.split('-')[0];
};

/** Snapshot a player's currently equipped gear into a loadout slot map. */
export const captureLoadoutSlots = (
  equipped: Record<string, EquipmentItem | null | undefined>
): LoadoutSlots => {
  const slots: LoadoutSlots = {};
  for (const key of LOADOUT_SLOT_KEYS) {
    const item = equipped[key];
    slots[key] = item ? baseItemId(item.id) : null;
  }
  return slots;
};

/** Build a new loadout from the player's current gear. */
export const createLoadout = (
  name: string,
  equipped: Record<string, EquipmentItem | null | undefined>,
  emoji?: string
): Loadout => {
  const now = Date.now();
  return {
    id: `loadout_${now}_${Math.random().toString(36).slice(2, 8)}`,
    name: name.trim() || 'Unnamed loadout',
    emoji,
    slots: captureLoadoutSlots(equipped),
    createdAt: now,
    updatedAt: now,
  };
};

/** Refresh an existing loadout from the player's current gear. */
export const updateLoadout = (
  loadout: Loadout,
  equipped: Record<string, EquipmentItem | null | undefined>
): Loadout => ({
  ...loadout,
  slots: captureLoadoutSlots(equipped),
  updatedAt: Date.now(),
});

/** Sort helper: best instance wins (highest rarity, then highest summed stats). */
const scoreInstance = (item: EquipmentItem): number => {
  const r = (RARITY_RANK[item.rarity] || 0) * 10_000;
  let stats = 0;
  for (const v of Object.values(item.stats || {})) {
    if (typeof v === 'number') stats += v;
  }
  return r + stats;
};

export interface ApplyLoadoutResult {
  newEquipped: Record<string, EquipmentItem | null>;
  newInventory: EquipmentItem[];
  missing: { slot: string; baseId: string }[];
  swappedSlots: string[];
}

/**
 * Pure transform: given the target loadout and the player's current state,
 * compute the new equipped slots and the new bag contents.
 *
 * Behavior:
 *  - Items currently equipped in slots that the loadout overwrites are moved
 *    back into the bag.
 *  - For each loadout slot, find the best matching instance (by base id) from
 *    the bag and equip it. If no match exists, the slot is left empty and
 *    reported in `missing`.
 *  - Slots not present in the loadout map are left untouched.
 */
export const applyLoadout = (
  loadout: Loadout,
  equipped: Record<string, EquipmentItem | null | undefined>,
  inventory: EquipmentItem[]
): ApplyLoadoutResult => {
  const newEquipped: Record<string, EquipmentItem | null> = { ...equipped } as Record<string, EquipmentItem | null>;
  // Working pool starts as a copy of the bag.
  const pool: EquipmentItem[] = [...inventory];
  const missing: { slot: string; baseId: string }[] = [];
  const swappedSlots: string[] = [];

  // Step 1: clear every slot the loadout addresses, returning the displaced
  // items to the pool first so they're candidates for re-equipping later.
  for (const slot of Object.keys(loadout.slots)) {
    const current = equipped[slot];
    if (current) {
      pool.push(current);
      newEquipped[slot] = null;
    }
  }

  // Step 2: fill each requested slot with the best matching instance.
  for (const slot of Object.keys(loadout.slots)) {
    const wantBase = loadout.slots[slot];
    if (!wantBase) {
      // Slot is intentionally empty in this preset — leave it cleared.
      continue;
    }
    // Find all candidates whose base id matches and slot matches.
    const candidates = pool
      .map((item, idx) => ({ item, idx }))
      .filter(c => baseItemId(c.item.id) === wantBase);
    if (candidates.length === 0) {
      missing.push({ slot, baseId: wantBase });
      continue;
    }
    candidates.sort((a, b) => scoreInstance(b.item) - scoreInstance(a.item));
    const pick = candidates[0];
    newEquipped[slot] = pick.item;
    pool.splice(pick.idx, 1);
    swappedSlots.push(slot);
  }

  return {
    newEquipped,
    newInventory: pool,
    missing,
    swappedSlots,
  };
};

// =================== STORAGE ===================

const LOADOUT_KEY_PREFIX = 'astrubian_loadouts_';

const keyFor = (charKey: string): string => `${LOADOUT_KEY_PREFIX}${charKey || 'guest'}`;

export const loadLoadouts = (charKey: string): Loadout[] => {
  try {
    const raw = localStorage.getItem(keyFor(charKey));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (l): l is Loadout =>
        !!l && typeof l.id === 'string' && typeof l.name === 'string' && !!l.slots
    );
  } catch {
    return [];
  }
};

export const saveLoadouts = (charKey: string, loadouts: Loadout[]): void => {
  try {
    localStorage.setItem(keyFor(charKey), JSON.stringify(loadouts));
  } catch {
    // ignore quota errors
  }
};

/** Cap to keep localStorage small and the UI tidy. */
export const MAX_LOADOUTS = 8;

// =================== AUTO-BUILD ===================

/** Stat keys we expose in the "Suggest" feature. Must match EquipmentItem.stats. */
export const SUGGEST_STAT_KEYS = [
  'strength', 'intelligence', 'agility', 'chance',
  'wisdom', 'hp', 'damage', 'critChance', 'frostResist',
] as const;

export type SuggestStatKey = typeof SUGGEST_STAT_KEYS[number];

/** Slots we auto-fill for a suggested loadout (skips dofus slots — leave those
 *  to the player since dofus picks are very personal). */
const SUGGEST_SLOTS: string[] = ['hat', 'cloak', 'weapon', 'ring', 'ring2', 'shield', 'amulet', 'boots', 'belt'];

/** Score an item for a target stat: target counts heavily, secondary stats lightly. */
const scoreForTarget = (item: EquipmentItem, target: SuggestStatKey): number => {
  const stats = item.stats || {};
  const targetVal = (stats as any)[target] || 0;
  const r = RARITY_RANK[item.rarity] || 0;
  let secondary = 0;
  for (const [k, v] of Object.entries(stats)) {
    if (k === target) continue;
    if (typeof v === 'number') secondary += v;
  }
  // Target stat is the dominant signal; rarity is a tiebreaker; secondaries
  // sweeten the deal without overpowering. critChance values are <1 so multiply
  // them up to keep them comparable to flat stats.
  const targetScore = target === 'critChance' ? targetVal * 1000 : targetVal;
  return targetScore * 10 + r * 2 + secondary * 0.05;
};

/**
 * Given the player's bag (and currently-equipped items, which are valid
 * candidates too), pick the best-scoring item per slot for the target stat.
 * Returns a LoadoutSlots map suitable for createLoadout's `slots` field.
 */
export const suggestLoadoutSlots = (
  target: SuggestStatKey,
  equipped: Record<string, EquipmentItem | null | undefined>,
  inventory: EquipmentItem[]
): { slots: LoadoutSlots; picks: Record<string, EquipmentItem> } => {
  const slots: LoadoutSlots = {};
  const picks: Record<string, EquipmentItem> = {};
  // Build a candidate pool combining equipped + bag, dedup by id.
  const seen = new Set<string>();
  const pool: EquipmentItem[] = [];
  for (const slot of SUGGEST_SLOTS) {
    const eq = equipped[slot];
    if (eq && !seen.has(eq.id)) { seen.add(eq.id); pool.push(eq); }
  }
  for (const item of inventory) {
    if (!seen.has(item.id)) { seen.add(item.id); pool.push(item); }
  }
  
  const pickedIds = new Set<string>();
  // Map EquipmentItem.slot ('hat','cloak',...) to our SUGGEST_SLOTS keys.
  for (const slot of SUGGEST_SLOTS) {
    const candidates = pool.filter(p => {
      if (pickedIds.has(p.id)) return false;
      if (slot === 'ring' || slot === 'ring2') return p.slot === 'ring';
      return p.slot === slot;
    });
    if (candidates.length === 0) { slots[slot] = null; continue; }
    candidates.sort((a, b) => scoreForTarget(b, target) - scoreForTarget(a, target));
    const top = candidates[0];
    slots[slot] = baseItemId(top.id);
    picks[slot] = top;
    pickedIds.add(top.id);
  }
  return { slots, picks };
};
