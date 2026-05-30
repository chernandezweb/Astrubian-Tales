// Smarter shop stock rotation - rotates 3 random items every 6 hours instead
// of static stock. Deterministic per shop id + per UTC 6h block, so all
// players see the same rotation at the same time.

import { ITEMS_DATABASE } from './Items';

const ROTATION_HOURS = 6;
const ITEMS_PER_ROTATION = 3;

/** Hash a string into a 32-bit int. Used as an RNG seed alongside the time block. */
const hashStr = (s: string): number => {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h) ^ s.charCodeAt(i);
  return Math.abs(h);
};

/** Tiny mulberry32 PRNG. Deterministic given a seed. */
const seededRng = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export interface ShopRotationConfig {
  shopId: string;
  /** Pool of item ids the shop will randomly pull from. If empty, all items are eligible. */
  pool?: string[];
  /** Min and max level requirements for items to be considered. */
  minLevel?: number;
  maxLevel?: number;
  /** Optional rarity filter. */
  rarities?: string[];
}

/** Returns the 6h block index since UNIX epoch. */
const currentBlock = (now: Date = new Date()): number => {
  return Math.floor(now.getTime() / (ROTATION_HOURS * 3600 * 1000));
};

/** The 3 items currently rotating in this shop. Deterministic per (shopId, block). */
export const getRotatingStock = (
  cfg: ShopRotationConfig,
  now: Date = new Date()
): string[] => {
  const block = currentBlock(now);
  const seed = hashStr(`${cfg.shopId}|${block}`);
  const rng = seededRng(seed);
  let pool = cfg.pool && cfg.pool.length > 0
    ? cfg.pool
    : Object.keys(ITEMS_DATABASE);
  if (cfg.minLevel !== undefined || cfg.maxLevel !== undefined || cfg.rarities) {
    pool = pool.filter(id => {
      const item = ITEMS_DATABASE[id];
      if (!item) return false;
      if (cfg.minLevel !== undefined && (item.levelRequired || 1) < cfg.minLevel) return false;
      if (cfg.maxLevel !== undefined && (item.levelRequired || 1) > cfg.maxLevel) return false;
      if (cfg.rarities && !cfg.rarities.includes(item.rarity)) return false;
      return true;
    });
  }
  if (pool.length === 0) return [];
  // Reservoir-sample N distinct items.
  const indices = new Set<number>();
  const result: string[] = [];
  let attempts = 0;
  while (result.length < ITEMS_PER_ROTATION && attempts < pool.length * 4) {
    const idx = Math.floor(rng() * pool.length);
    if (!indices.has(idx)) {
      indices.add(idx);
      result.push(pool[idx]);
    }
    attempts++;
  }
  return result;
};

/** Returns ms until the next rotation block. */
export const msUntilNextRotation = (now: Date = new Date()): number => {
  const blockMs = ROTATION_HOURS * 3600 * 1000;
  const cur = currentBlock(now);
  return (cur + 1) * blockMs - now.getTime();
};

/** Helper string for UI countdowns. */
export const formatNextRotationCountdown = (now: Date = new Date()): string => {
  const ms = msUntilNextRotation(now);
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  return `${h}h ${m}m`;
};
