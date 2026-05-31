// Crafting shopping-list / "missing materials" tracker.
//
// Pure aggregation helpers + localStorage storage. Given a wishlist of
// recipes (recipeId -> qty) and the player's current resource inventory,
// computes the rolled-up material delta and surfaces the best monster
// sources for each missing material.

import type { EquipmentItem, MonsterTemplate } from './types';

export interface WishlistEntry {
  recipeId: string;
  qty: number;
}

export type Wishlist = WishlistEntry[];

const STORAGE_KEY_PREFIX = 'astrubian_wishlist_';

export function loadWishlist(charKey: string): Wishlist {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY_PREFIX}${charKey || 'guest'}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((e): e is WishlistEntry =>
        !!e && typeof e.recipeId === 'string' && typeof e.qty === 'number' && e.qty > 0
      )
      .slice(0, 32);
  } catch {
    return [];
  }
}

export function saveWishlist(charKey: string, wishlist: Wishlist): void {
  try {
    localStorage.setItem(
      `${STORAGE_KEY_PREFIX}${charKey || 'guest'}`,
      JSON.stringify(wishlist),
    );
  } catch {
    // ignore quota errors
  }
}

export const MAX_WISHLIST_ENTRIES = 16;

export interface MaterialRequirement {
  resourceId: string;
  need: number;
  have: number;
  missing: number;
  /** Recipes that requested this resource, with per-recipe contribution. */
  fromRecipes: { recipeId: string; recipeName: string; perCraft: number; crafts: number }[];
}

/** Aggregate material needs across the wishlist, subtracting current inventory. */
export function aggregateMissingMaterials(
  wishlist: Wishlist,
  inventory: Record<string, number>,
  recipes: EquipmentItem[],
): MaterialRequirement[] {
  const byResource: Map<string, MaterialRequirement> = new Map();

  for (const entry of wishlist) {
    if (!entry.qty || entry.qty <= 0) continue;
    const recipe = recipes.find(r => r.id === entry.recipeId);
    if (!recipe || !recipe.cost) continue;
    for (const [resourceId, perCraftRaw] of Object.entries(recipe.cost)) {
      const perCraft = Number(perCraftRaw) || 0;
      if (perCraft <= 0) continue;
      const needed = perCraft * entry.qty;
      const existing = byResource.get(resourceId);
      if (existing) {
        existing.need += needed;
        existing.fromRecipes.push({
          recipeId: recipe.id,
          recipeName: recipe.name,
          perCraft,
          crafts: entry.qty,
        });
      } else {
        byResource.set(resourceId, {
          resourceId,
          need: needed,
          have: 0,
          missing: 0,
          fromRecipes: [{
            recipeId: recipe.id,
            recipeName: recipe.name,
            perCraft,
            crafts: entry.qty,
          }],
        });
      }
    }
  }

  // Now fill in have/missing from inventory.
  const result: MaterialRequirement[] = [];
  for (const req of byResource.values()) {
    req.have = Math.max(0, Math.floor(inventory[req.resourceId] || 0));
    req.missing = Math.max(0, req.need - req.have);
    result.push(req);
  }

  // Sort: missing first (desc), then alphabetical.
  result.sort((a, b) => {
    if (b.missing !== a.missing) return b.missing - a.missing;
    return a.resourceId.localeCompare(b.resourceId);
  });

  return result;
}

export interface MaterialSource {
  monsterType: string;
  monsterName: string;
  monsterLevel: number;
  chance: number;
  avgQty: number;
}

/** Top monster sources for a given resource id, sorted by expected drop value
 *  (chance * average qty), level-ascending tie-break. */
export function findSourcesForResource(
  resourceId: string,
  monsters: MonsterTemplate[],
  limit: number = 3,
): MaterialSource[] {
  const hits: MaterialSource[] = [];
  for (const m of monsters) {
    if (!m.drops) continue;
    for (const drop of m.drops) {
      if (drop.item !== resourceId) continue;
      const avgQty = ((drop.qty?.[0] || 0) + (drop.qty?.[1] || 0)) / 2 || 1;
      hits.push({
        monsterType: m.type,
        monsterName: m.name,
        monsterLevel: m.level,
        chance: drop.chance,
        avgQty,
      });
    }
  }
  hits.sort((a, b) => {
    const aEv = a.chance * a.avgQty;
    const bEv = b.chance * b.avgQty;
    if (bEv !== aEv) return bEv - aEv;
    return a.monsterLevel - b.monsterLevel;
  });
  return hits.slice(0, limit);
}

/** Format a resource id as a friendly display name (e.g. 'gobball_leather' -> 'Gobball Leather'). */
export function prettyResourceName(resourceId: string): string {
  return resourceId
    .split('_')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
