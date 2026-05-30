// Haven Bag - personal home that accrues idle kamas + resources offline.
//
// HavenBag has a level (1..10), an installed decor list (cosmetic), and a
// `lastCollected` timestamp. Each level upgrades the per-hour kama income and
// the resource tick rate. Offline accrual is capped at 24h to limit abuse.

export interface HavenBagState {
  level: number;
  decor: string[];           // ids of installed decor pieces (cosmetic only)
  lastCollected: number;     // ms epoch
  /** Resources that have accrued but not been collected. */
  pendingResources: Record<string, number>;
  pendingKamas: number;
}

export const EMPTY_HAVEN_BAG: HavenBagState = {
  level: 0,
  decor: [],
  lastCollected: Date.now(),
  pendingResources: {},
  pendingKamas: 0,
};

export const MAX_HAVEN_LEVEL = 10;
export const HAVEN_OFFLINE_CAP_HOURS = 24;

export interface HavenBagUpgrade {
  toLevel: number;            // 1..10
  costKamas: number;
  /** Per-hour kamas yield at this level. */
  yieldKamasPerHour: number;
  /** Resource ticks per hour at this level. */
  resourceTicks: { itemId: string; perHour: number }[];
}

export const HAVEN_BAG_UPGRADES: HavenBagUpgrade[] = [
  { toLevel: 1,  costKamas: 5000,    yieldKamasPerHour: 50,    resourceTicks: [{ itemId: 'wheat', perHour: 1 }] },
  { toLevel: 2,  costKamas: 25000,   yieldKamasPerHour: 150,   resourceTicks: [{ itemId: 'wheat', perHour: 2 }, { itemId: 'wood', perHour: 1 }] },
  { toLevel: 3,  costKamas: 80000,   yieldKamasPerHour: 350,   resourceTicks: [{ itemId: 'wheat', perHour: 3 }, { itemId: 'wood', perHour: 2 }, { itemId: 'iron', perHour: 1 }] },
  { toLevel: 4,  costKamas: 250000,  yieldKamasPerHour: 800,   resourceTicks: [{ itemId: 'iron', perHour: 2 }, { itemId: 'sunflower_seed', perHour: 1 }] },
  { toLevel: 5,  costKamas: 750000,  yieldKamasPerHour: 1800,  resourceTicks: [{ itemId: 'iron', perHour: 3 }, { itemId: 'sparkling_pebble', perHour: 1 }] },
  { toLevel: 6,  costKamas: 2000000, yieldKamasPerHour: 3500,  resourceTicks: [{ itemId: 'pandala_silk', perHour: 1 }, { itemId: 'sparkling_pebble', perHour: 2 }] },
  { toLevel: 7,  costKamas: 5000000, yieldKamasPerHour: 6500,  resourceTicks: [{ itemId: 'mangrove_resin', perHour: 1 }, { itemId: 'pandala_silk', perHour: 2 }] },
  { toLevel: 8,  costKamas: 12000000, yieldKamasPerHour: 12000, resourceTicks: [{ itemId: 'venomtail_ivy', perHour: 1 }, { itemId: 'mangrove_resin', perHour: 2 }] },
  { toLevel: 9,  costKamas: 30000000, yieldKamasPerHour: 22000, resourceTicks: [{ itemId: 'frosty_pelt', perHour: 1 }, { itemId: 'venomtail_ivy', perHour: 2 }] },
  { toLevel: 10, costKamas: 80000000, yieldKamasPerHour: 45000, resourceTicks: [{ itemId: 'dimensional_shard', perHour: 1 }, { itemId: 'frosty_pelt', perHour: 2 }] },
];

const upgradeForLevel = (level: number): HavenBagUpgrade | null => {
  if (level <= 0) return null;
  return HAVEN_BAG_UPGRADES.find(u => u.toLevel === level) || null;
};

/** Run the idle accrual from `lastCollected` up to `now`. Returns updated
 *  state with extra kamas/resources rolled into pending. */
export const tickHavenBag = (
  state: HavenBagState,
  now: number = Date.now()
): HavenBagState => {
  if (state.level <= 0) return state;
  const upgrade = upgradeForLevel(state.level);
  if (!upgrade) return state;
  const elapsedHours = Math.min(
    HAVEN_OFFLINE_CAP_HOURS,
    Math.max(0, (now - state.lastCollected) / 3_600_000)
  );
  if (elapsedHours <= 0) return state;
  const accruedKamas = Math.floor(upgrade.yieldKamasPerHour * elapsedHours);
  const newRes = { ...state.pendingResources };
  for (const tick of upgrade.resourceTicks) {
    const got = Math.floor(tick.perHour * elapsedHours);
    if (got > 0) newRes[tick.itemId] = (newRes[tick.itemId] || 0) + got;
  }
  return {
    ...state,
    pendingKamas: state.pendingKamas + accruedKamas,
    pendingResources: newRes,
    lastCollected: now,
  };
};

/** Drain the pending payload and return what should be added to the player.
 *  Caller adds kamas/inventory to actual game state. */
export const collectHavenBag = (
  state: HavenBagState,
  now: number = Date.now()
): { state: HavenBagState; collectedKamas: number; collectedResources: Record<string, number> } => {
  const ticked = tickHavenBag(state, now);
  return {
    state: {
      ...ticked,
      pendingKamas: 0,
      pendingResources: {},
    },
    collectedKamas: ticked.pendingKamas,
    collectedResources: ticked.pendingResources,
  };
};

/** Cost in kamas to upgrade from current level to next. Returns null if maxed. */
export const havenUpgradeCost = (currentLevel: number): number | null => {
  if (currentLevel >= MAX_HAVEN_LEVEL) return null;
  const next = currentLevel + 1;
  const u = upgradeForLevel(next);
  return u ? u.costKamas : null;
};
