// Pity timers - guaranteed legendary drop after N consecutive failed kills,
// guaranteed Almanax shard after 30-day streak, guaranteed dimensional dofus
// after 100 boss kills without one.
//
// Pure functions; the App.tsx loot handler calls these to override RNG.

export interface PityCounters {
  /** kills of each boss type since last legendary drop */
  legendary: Record<string, number>;
  /** consecutive almanax offerings */
  almanax: number;
  /** kills of each dimensional boss since last dofus */
  dimensional: Record<string, number>;
}

export const EMPTY_PITY: PityCounters = {
  legendary: {},
  almanax: 0,
  dimensional: {},
};

export const LEGENDARY_PITY_THRESHOLD = 60;          // 60 kills guarantees a legendary
export const ALMANAX_DOFUS_PITY_THRESHOLD = 30;       // 30-day streak grants a shard
export const DIMENSIONAL_DOFUS_PITY_THRESHOLD = 100;  // 100 dim-boss kills guarantee dofus

/** Increment the legendary pity for a boss; returns whether a legendary
 *  should be force-dropped on this kill. */
export const tickLegendaryPity = (
  counters: PityCounters,
  bossType: string,
  rolledLegendaryNaturally: boolean
): { counters: PityCounters; forceDrop: boolean } => {
  const current = (counters.legendary[bossType] || 0) + 1;
  const force = !rolledLegendaryNaturally && current >= LEGENDARY_PITY_THRESHOLD;
  const nextLegendary = { ...counters.legendary };
  if (rolledLegendaryNaturally || force) {
    nextLegendary[bossType] = 0;
  } else {
    nextLegendary[bossType] = current;
  }
  return {
    counters: { ...counters, legendary: nextLegendary },
    forceDrop: force,
  };
};

export const tickAlmanaxPity = (
  counters: PityCounters,
  offeringMadeToday: boolean,
  shardAwardedNaturally: boolean
): { counters: PityCounters; forceShard: boolean } => {
  if (!offeringMadeToday) {
    return { counters: { ...counters, almanax: 0 }, forceShard: false };
  }
  const next = counters.almanax + 1;
  const force = !shardAwardedNaturally && next >= ALMANAX_DOFUS_PITY_THRESHOLD;
  return {
    counters: { ...counters, almanax: force ? 0 : next },
    forceShard: force,
  };
};

export const tickDimensionalPity = (
  counters: PityCounters,
  bossType: string,
  rolledDofusNaturally: boolean
): { counters: PityCounters; forceDofus: boolean } => {
  const current = (counters.dimensional[bossType] || 0) + 1;
  const force = !rolledDofusNaturally && current >= DIMENSIONAL_DOFUS_PITY_THRESHOLD;
  const next = { ...counters.dimensional };
  if (rolledDofusNaturally || force) {
    next[bossType] = 0;
  } else {
    next[bossType] = current;
  }
  return {
    counters: { ...counters, dimensional: next },
    forceDofus: force,
  };
};

/** UI helper: how close are we to a pity guarantee? Returns 0..1. */
export const legendaryPityProgress = (counters: PityCounters, bossType: string): number => {
  const c = counters.legendary[bossType] || 0;
  return Math.min(1, c / LEGENDARY_PITY_THRESHOLD);
};

export const dimensionalPityProgress = (counters: PityCounters, bossType: string): number => {
  const c = counters.dimensional[bossType] || 0;
  return Math.min(1, c / DIMENSIONAL_DOFUS_PITY_THRESHOLD);
};
