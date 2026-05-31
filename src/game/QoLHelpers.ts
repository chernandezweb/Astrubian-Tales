// Quality-of-life helpers for Round 3 (N21..N29).
//
// Pure data + helpers, no React dependencies. App.tsx wires these into the
// inventory grid, spell bar, character select, settings, tooltips, stats tab,
// quest tracker, and combat log.

import type { EquipmentItem } from './types';

// ============= N21. INVENTORY SEARCH & FILTER =============

export type InventorySortKey =
  | 'name' | 'rarity' | 'level' | 'price'
  | 'hp' | 'strength' | 'intelligence' | 'agility' | 'chance' | 'wisdom';

export interface InventoryFilter {
  search: string;
  /** restrict to one item type (e.g. 'weapon', 'hat') or null for all. */
  type: string | null;
  rarities: string[];
  sortBy: InventorySortKey;
  sortDir: 'asc' | 'desc';
}

export const DEFAULT_INVENTORY_FILTER: InventoryFilter = {
  search: '',
  type: null,
  rarities: [],
  sortBy: 'rarity',
  sortDir: 'desc',
};

const RARITY_RANK: Record<string, number> = {
  common: 1, rare: 2, epic: 3, legendary: 4,
};

const itemSortValue = (item: EquipmentItem, key: InventorySortKey): number | string => {
  switch (key) {
    case 'name': return item.name?.toLowerCase() || '';
    case 'rarity': return RARITY_RANK[item.rarity] || 0;
    case 'level': return (item as any).levelRequired || 0;
    case 'price': return (item as any).price || 0;
    default:
      return ((item.stats as any)?.[key] || 0);
  }
};

export const filterAndSortInventory = (
  items: EquipmentItem[],
  filter: InventoryFilter
): EquipmentItem[] => {
  let pool = items;
  if (filter.search) {
    const q = filter.search.toLowerCase();
    pool = pool.filter(i =>
      (i.name?.toLowerCase().includes(q)) ||
      ((i as any).description?.toLowerCase().includes(q))
    );
  }
  if (filter.type) pool = pool.filter(i => (i as any).type === filter.type);
  if (filter.rarities.length > 0) pool = pool.filter(i => filter.rarities.includes(i.rarity));
  const dirMult = filter.sortDir === 'asc' ? 1 : -1;
  return [...pool].sort((a, b) => {
    const av = itemSortValue(a, filter.sortBy);
    const bv = itemSortValue(b, filter.sortBy);
    if (typeof av === 'string') return av.localeCompare(bv as string) * dirMult;
    return ((av as number) - (bv as number)) * dirMult;
  });
};

// ============= N22. SPELL HOTKEYS 1..9 =============

/** Map a Keyboard.key like '1' to a spell index (0-based). Returns -1 if not a hotkey. */
export const keyToSpellIndex = (key: string): number => {
  if (!/^[1-9]$/.test(key)) return -1;
  return parseInt(key, 10) - 1;
};

// ============= N23. SAVE SLOT MANAGEMENT =============

export interface SaveSlotMeta {
  id: string;
  name: string;
  level: number;
  prestige: number;
  classId: string;
  lastPlayedAt: number;
}

/** Export a save object as a JSON download string. */
export const exportSaveAsJson = (save: any): string => {
  return JSON.stringify(save, null, 2);
};

/** Try parsing a save JSON, throw if invalid. */
export const importSaveFromJson = (json: string): any => {
  const parsed = JSON.parse(json);
  if (!parsed || typeof parsed !== 'object' || !parsed.name) {
    throw new Error('Invalid save: missing name');
  }
  return parsed;
};

/** Validate a candidate character rename. Returns null if ok, else error msg. */
export const validateCharacterRename = (
  newName: string,
  existingNames: string[]
): string | null => {
  // Reject leading/trailing whitespace explicitly before trimming so the
  // user is told about it instead of having it silently stripped.
  if (newName !== newName.trim()) return 'Name cannot start or end with whitespace.';
  const trimmed = newName;
  if (trimmed.length < 2) return 'Name must be at least 2 characters.';
  if (trimmed.length > 24) return 'Name must be at most 24 characters.';
  if (!/^[\w\s\-]+$/.test(trimmed)) return 'Letters, numbers, spaces, dashes only.';
  // Disallow runs of whitespace inside the name ("Foo  Bar" -> rejected).
  if (/\s{2,}/.test(trimmed)) return 'Name cannot contain consecutive spaces.';
  if (existingNames.some(n => n.toLowerCase() === trimmed.toLowerCase())) {
    return 'A character with that name already exists.';
  }
  return null;
};

// ============= N25. PER-ZONE AUTO-PAUSE OVERRIDES =============

export type PerZoneAutoPause = Record<string, number>;

/** Resolve the auto-pause threshold for the active zone, falling back to default. */
export const resolveAutoPauseHpThreshold = (
  perZone: PerZoneAutoPause,
  zoneId: string,
  defaultThreshold: number
): number => {
  if (zoneId in perZone) return perZone[zoneId];
  return defaultThreshold;
};

// ============= N26. TOOLTIP DAMAGE TRANSPARENCY =============

export interface SpellScalingPreview {
  baseMin: number;
  baseMax: number;
  scaledMin: number;
  scaledMax: number;
  scalingStat: string;
  scalingValue: number;
}

/** Mirror of the in-combat scaling formula in App.tsx so tooltips can show
 *  the post-stat range without invoking combat. */
export const previewSpellScaling = (
  base: { damageMin: number; damageMax: number; scalingStat: string },
  computedStats: Record<string, number>
): SpellScalingPreview => {
  const stat = computedStats[base.scalingStat] || 0;
  // Mirror App.tsx: scaling = +1% per point of the scaling stat, capped at +400%.
  const mult = 1 + Math.min(4, stat * 0.01);
  return {
    baseMin: base.damageMin,
    baseMax: base.damageMax,
    scaledMin: Math.round(base.damageMin * mult),
    scaledMax: Math.round(base.damageMax * mult),
    scalingStat: base.scalingStat,
    scalingValue: stat,
  };
};

// ============= N27. STATISTICS DASHBOARD =============

export interface StatsDashboardInput {
  level: number;
  prestige: number;
  monstersKilled: Record<string, number>;
  goldEarnedLifetime: number;
  timePlayedSec: number;
  dofusOwnedCount: number;
  bestiaryUniqueKilled: number;
  bestiaryTotal: number;
  achievementsUnlocked: number;
  achievementsTotal: number;
  questsCompleted: number;
}

export interface StatsDashboardEntry {
  label: string;
  value: string;
  emoji: string;
}

const formatHours = (sec: number): string => {
  const totalH = sec / 3600;
  if (totalH < 1) return `${Math.floor(sec / 60)}m`;
  if (totalH < 24) return `${totalH.toFixed(1)}h`;
  const days = totalH / 24;
  return `${days.toFixed(1)}d`;
};

const formatNumber = (n: number): string => {
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(2) + 'B';
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(2) + 'M';
  if (n >= 10_000) return (n / 1000).toFixed(1) + 'k';
  return n.toLocaleString();
};

export const buildStatsDashboard = (
  input: StatsDashboardInput
): StatsDashboardEntry[] => {
  const totalKills = Object.values(input.monstersKilled).reduce((a, b) => a + b, 0);
  const bestiaryPct = input.bestiaryTotal === 0 ? 0
    : Math.round((input.bestiaryUniqueKilled / input.bestiaryTotal) * 100);
  return [
    { label: 'Level',                value: `${input.level} (P${input.prestige})`, emoji: '⚡' },
    { label: 'Total Kills',          value: formatNumber(totalKills),               emoji: '⚔️' },
    { label: 'Lifetime Gold',        value: formatNumber(input.goldEarnedLifetime), emoji: '💰' },
    { label: 'Time Played',          value: formatHours(input.timePlayedSec),       emoji: '⏰' },
    { label: 'Dofus Owned',          value: `${input.dofusOwnedCount}`,             emoji: '🥚' },
    { label: 'Bestiary',             value: `${input.bestiaryUniqueKilled}/${input.bestiaryTotal} (${bestiaryPct}%)`, emoji: '📖' },
    { label: 'Achievements',         value: `${input.achievementsUnlocked}/${input.achievementsTotal}`, emoji: '🏆' },
    { label: 'Quests Completed',     value: `${input.questsCompleted}`,             emoji: '📜' },
  ];
};

// ============= N28. AUTO-QUEST TRACKER OVERLAY =============

export interface TrackedQuest {
  id: string;
  title: string;
  emoji: string;
  /** progress 0..1 */
  progress: number;
  /** Sub-goal label e.g. "5/10 Gobballs slain" */
  goalLabel: string;
}

/** Pin up to 3 active quests, sorted by progress (most-complete first). */
export const buildTrackedQuests = (
  active: TrackedQuest[],
  limit: number = 3
): TrackedQuest[] => {
  return [...active]
    .sort((a, b) => b.progress - a.progress)
    .slice(0, limit);
};

// ============= N29. COMBAT LOG FILTERS =============

export type CombatLogEventType =
  | 'damage_dealt' | 'damage_taken' | 'drop' | 'level_up' | 'crit'
  | 'death' | 'heal' | 'system' | 'info';

export interface CombatLogEntry {
  id: string;
  ts: number;
  type: CombatLogEventType;
  message: string;
}

export interface CombatLogFilter {
  enabled: Record<CombatLogEventType, boolean>;
}

export const DEFAULT_LOG_FILTER: CombatLogFilter = {
  enabled: {
    damage_dealt: true,
    damage_taken: true,
    drop: true,
    level_up: true,
    crit: true,
    death: true,
    heal: true,
    system: true,
    info: true,
  },
};

export const filterCombatLog = (
  entries: CombatLogEntry[],
  filter: CombatLogFilter
): CombatLogEntry[] => {
  return entries.filter(e => filter.enabled[e.type]);
};
