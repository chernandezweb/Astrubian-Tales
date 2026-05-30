// Heirloom system - cross-prestige persistence.
// At each prestige, the player can imbue 1 equipped item as an "heirloom".
// The heirloom keeps its level requirement and stats, and gains a +5%
// bonus to all numeric stats per prestige level it has survived.
//
// Heirlooms are stored separately from inventory and are NOT wiped on
// prestige reset. The wipe block in App.tsx (~line 1788) should preserve
// the `heirlooms` array.

import type { EquipmentItem } from './types';

/** Loose stat-bag matching the inline shape of EquipmentItem.stats. */
type ItemStatsBag = NonNullable<EquipmentItem['stats']>;

export interface Heirloom {
  /** The equipped-slot id at the time of imbuement.
   *  Matches App.tsx equipped slots: 'hat', 'cloak', 'weapon', 'ring', 'amulet',
   *  'boots', 'dofus1'..'dofus6'. Kept as string for forward compatibility. */
  slot: string;
  /** Snapshot of the item at imbuement. */
  baseItem: EquipmentItem;
  /** Prestige level at which it was imbued. */
  imbuedAtPrestige: number;
  /** Number of prestiges the heirloom has survived (defaults to 0). */
  prestigesSurvived: number;
}

export const HEIRLOOM_BONUS_PER_PRESTIGE = 0.05;
export const MAX_HEIRLOOMS = 1; // start with 1 slot; later upgrades unlock more

/** Compute the effective stats of a heirloom at the current prestige level. */
export function effectiveHeirloomStats(h: Heirloom): ItemStatsBag {
  const mult = 1 + h.prestigesSurvived * HEIRLOOM_BONUS_PER_PRESTIGE;
  const out: ItemStatsBag = {};
  for (const [k, v] of Object.entries(h.baseItem.stats || {}) as [keyof ItemStatsBag, number | undefined][]) {
    if (typeof v === 'number') {
      (out as any)[k] = Math.round(v * mult);
    } else if (v != null) {
      (out as any)[k] = v;
    }
  }
  return out;
}

/** Increment heirloom prestige tracker. Call this exactly once on prestige. */
export function tickHeirloomsOnPrestige(heirlooms: Heirloom[]): Heirloom[] {
  return heirlooms.map(h => ({ ...h, prestigesSurvived: h.prestigesSurvived + 1 }));
}

/** Imbue a new heirloom from a currently equipped item. Replaces the slot. */
export function imbueHeirloom(
  heirlooms: Heirloom[],
  slot: string,
  baseItem: EquipmentItem,
  currentPrestige: number
): Heirloom[] {
  const next = heirlooms.filter(h => h.slot !== slot);
  next.push({
    slot,
    baseItem,
    imbuedAtPrestige: currentPrestige,
    prestigesSurvived: 0,
  });
  // Cap to MAX_HEIRLOOMS, dropping oldest first.
  while (next.length > MAX_HEIRLOOMS) next.shift();
  return next;
}

/** Compute aggregate stat bonus from all heirlooms (additive across slots). */
export function aggregateHeirloomStats(heirlooms: Heirloom[]): ItemStatsBag {
  const totals: ItemStatsBag = {};
  for (const h of heirlooms) {
    const eff = effectiveHeirloomStats(h);
    for (const [k, v] of Object.entries(eff) as [keyof ItemStatsBag, number | undefined][]) {
      if (typeof v === 'number') {
        (totals as any)[k] = ((totals as any)[k] || 0) + v;
      }
    }
  }
  return totals;
}
