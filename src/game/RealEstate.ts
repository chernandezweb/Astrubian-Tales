// Real-estate sub-bases (N13). Buy a sub-base in different zones; each base
// gives a zone-specific resource passively. Reuses HavenBag tick math.
//
// Pure data + helpers. App.tsx wires this to a Real Estate panel under
// Profile or Adventure.

export interface ZoneBase {
  zoneId: string;
  level: number;
  /** ms epoch of last collection. */
  lastCollected: number;
  pendingResources: Record<string, number>;
  pendingKamas: number;
}

export interface ZoneBaseTemplate {
  zoneId: string;
  zoneName: string;
  emoji: string;
  /** kamas required to buy the base in this zone. */
  buyCostKamas: number;
  /** Min character level to buy. */
  levelReq: number;
  /** Per-hour kamas yield at level 1 (scales linearly with level). */
  baseKamasPerHour: number;
  /** Resource ticks per hour at level 1 (scales linearly with level). */
  resourceTicks: { itemId: string; perHour: number }[];
  maxLevel: number;
  /** Cost in kamas for the next level upgrade (scaled per level). */
  upgradeBaseCost: number;
}

export const ZONE_BASE_TEMPLATES: ZoneBaseTemplate[] = [
  { zoneId: 'astrub_fields',       zoneName: 'Astrub Cottage',        emoji: '🏡',
    buyCostKamas: 40_000,    levelReq: 10,  baseKamasPerHour: 80,    upgradeBaseCost: 25_000,   maxLevel: 5,
    resourceTicks: [{ itemId: 'wheat', perHour: 2 }, { itemId: 'fish', perHour: 1 }] },
  { zoneId: 'amakna_castle',       zoneName: 'Amakna Stone Manor',    emoji: '🏰',
    buyCostKamas: 250_000,   levelReq: 30,  baseKamasPerHour: 350,   upgradeBaseCost: 120_000,  maxLevel: 5,
    resourceTicks: [{ itemId: 'wood', perHour: 3 }, { itemId: 'iron', perHour: 1 }] },
  { zoneId: 'bonta_estate',        zoneName: 'Bonta Solar Estate',    emoji: '☀️',
    buyCostKamas: 1_500_000, levelReq: 60,  baseKamasPerHour: 1500,  upgradeBaseCost: 600_000,  maxLevel: 5,
    resourceTicks: [{ itemId: 'sunflower_seed', perHour: 4 }, { itemId: 'celestial_feather', perHour: 1 }] },
  { zoneId: 'brakmar_estate',      zoneName: 'Brakmar Shadow Manor',  emoji: '🌑',
    buyCostKamas: 2_500_000, levelReq: 80,  baseKamasPerHour: 2500,  upgradeBaseCost: 1_000_000, maxLevel: 5,
    resourceTicks: [{ itemId: 'shadow_essence', perHour: 1 }, { itemId: 'brakmar_silver', perHour: 1 }] },
  { zoneId: 'pandala_pagoda',      zoneName: 'Pandala Pagoda',        emoji: '🎋',
    buyCostKamas: 800_000,   levelReq: 50,  baseKamasPerHour: 900,   upgradeBaseCost: 350_000,  maxLevel: 5,
    resourceTicks: [{ itemId: 'pandala_silk', perHour: 2 }] },
  { zoneId: 'sufokia_reef',        zoneName: 'Sufokia Coral Villa',   emoji: '🐚',
    buyCostKamas: 1_200_000, levelReq: 70,  baseKamasPerHour: 1200,  upgradeBaseCost: 500_000,  maxLevel: 5,
    resourceTicks: [{ itemId: 'coconut', perHour: 3 }, { itemId: 'reef_clam', perHour: 1 }] },
  { zoneId: 'frigost_village',     zoneName: 'Frigost Lodge',         emoji: '❄️',
    buyCostKamas: 5_000_000, levelReq: 100, baseKamasPerHour: 4500,  upgradeBaseCost: 2_000_000, maxLevel: 5,
    resourceTicks: [{ itemId: 'frosty_pelt', perHour: 1 }, { itemId: 'ice_fish', perHour: 1 }] },
];

const REAL_ESTATE_OFFLINE_CAP_HOURS = 48;

/** Compute the upgrade cost for a base at its current level. */
export const realEstateUpgradeCost = (
  template: ZoneBaseTemplate,
  currentLevel: number
): number | null => {
  if (currentLevel >= template.maxLevel) return null;
  // Cost scales by 1.6x per level.
  return Math.round(template.upgradeBaseCost * Math.pow(1.6, currentLevel - 1));
};

/** Apply idle accrual to a single zone base. */
export const tickZoneBase = (
  base: ZoneBase,
  now: number = Date.now()
): ZoneBase => {
  const tpl = ZONE_BASE_TEMPLATES.find(t => t.zoneId === base.zoneId);
  if (!tpl) return base;
  const elapsedHours = Math.min(
    REAL_ESTATE_OFFLINE_CAP_HOURS,
    Math.max(0, (now - base.lastCollected) / 3_600_000)
  );
  if (elapsedHours <= 0) return base;
  const kams = Math.floor(tpl.baseKamasPerHour * base.level * elapsedHours);
  const newRes = { ...base.pendingResources };
  for (const t of tpl.resourceTicks) {
    const got = Math.floor(t.perHour * base.level * elapsedHours);
    if (got > 0) newRes[t.itemId] = (newRes[t.itemId] || 0) + got;
  }
  return {
    ...base,
    pendingKamas: base.pendingKamas + kams,
    pendingResources: newRes,
    lastCollected: now,
  };
};

export const collectZoneBase = (
  base: ZoneBase,
  now: number = Date.now()
): { base: ZoneBase; kamas: number; resources: Record<string, number> } => {
  const ticked = tickZoneBase(base, now);
  return {
    base: { ...ticked, pendingKamas: 0, pendingResources: {} },
    kamas: ticked.pendingKamas,
    resources: ticked.pendingResources,
  };
};
