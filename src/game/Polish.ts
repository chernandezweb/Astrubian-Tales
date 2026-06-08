// Polish batch helpers - settings, auto-sell, bulk craft, stat breakdown,
// equipment compare, toast notifications, cloud-save indicator.
//
// Self-contained pure functions + types. App.tsx imports what it needs.

import type { EquipmentItem } from './types';
import { ITEMS_DATABASE } from './Items';

/** Loose stat-bag matching the inline shape of EquipmentItem.stats. */
type ItemStatsBag = NonNullable<EquipmentItem['stats']>;

// ============= Q1. SETTINGS =============

export type KeybindAction =
  | 'openLoadouts'
  | 'openShoppingList'
  | 'openSettings'
  | 'forceSave'
  | 'togglePause';

export const KEYBIND_LABELS: Record<KeybindAction, string> = {
  openLoadouts: 'Open gear loadouts',
  openShoppingList: 'Open shopping list',
  openSettings: 'Open settings',
  forceSave: 'Force save now',
  togglePause: 'Toggle pause / resume',
};

export type Keybinds = Record<KeybindAction, string>;

export const DEFAULT_KEYBINDS: Keybinds = {
  openLoadouts: 'l',
  openShoppingList: 'b',
  openSettings: ',',
  forceSave: 's',
  togglePause: 'p',
};

export interface GameSettings {
  soundEnabled: boolean;
  musicVolume: number;          // 0..1
  sfxVolume: number;            // 0..1
  showAnimations: boolean;
  showCombatNumbers: boolean;
  autoSaveSec: number;          // how often to autosave; default 30
  notificationsEnabled: boolean;
  toastDurationMs: number;      // default 3500
  combatTooltipDelayMs: number;
  reducedMotion: boolean;
  preferredChannel: 'world' | 'trade' | 'recruitment' | 'guild';
  /** Per-rarity auto-sell threshold. 'off' disables auto-sell. */
  autoSellRarity: 'off' | 'common' | 'rare' | 'epic';
  /** Custom keybinds (single character or special name). */
  keybinds: Keybinds;
  /** When true, surface debug/info-level console logs. Default false in prod. */
  devLogsEnabled: boolean;
  /** Accessibility: high-contrast theme overrides. */
  highContrast: boolean;
  /** Accessibility: base font scale. 'normal' = 16px, 'large' = 18px, 'xlarge' = 20px. */
  fontScale: 'normal' | 'large' | 'xlarge';
  /** Visual theme. 'dark' is the original slate/navy; 'dofus-day' is the warm
   *  sunlit parchment-on-wood Dofus look. */
  themeMode: 'dark' | 'dofus-day';
}

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  musicVolume: 0.3,
  sfxVolume: 0.7,
  showAnimations: true,
  showCombatNumbers: true,
  autoSaveSec: 30,
  notificationsEnabled: true,
  toastDurationMs: 3500,
  combatTooltipDelayMs: 350,
  reducedMotion: false,
  preferredChannel: 'world',
  autoSellRarity: 'off',
  keybinds: { ...DEFAULT_KEYBINDS },
  devLogsEnabled: false,
  highContrast: false,
  fontScale: 'normal',
  themeMode: 'dark',
};

/** Normalise a KeyboardEvent.key into the form we store in settings. Single
 *  printable characters are lowercased; named keys (e.g. 'Escape', 'F5') are
 *  kept as-is. Returns null if the key should be ignored (modifier keys). */
export function normaliseKeybindKey(key: string): string | null {
  if (!key) return null;
  if (key === 'Shift' || key === 'Control' || key === 'Alt' || key === 'Meta') return null;
  if (key.length === 1) return key.toLowerCase();
  return key;
}

const SETTINGS_KEY = 'astrubian_settings_v1';

/** Clamp a number into [min, max], coercing NaN to `fallback`. */
const clampRange = (
  v: unknown,
  min: number,
  max: number,
  fallback: number,
): number => {
  const n = typeof v === 'number' && isFinite(v) ? v : fallback;
  return Math.max(min, Math.min(max, n));
};

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    const merged = { ...DEFAULT_SETTINGS, ...parsed } as GameSettings;
    // Clamp numeric ranges so a corrupted save can't blow past the slider bounds.
    merged.musicVolume = clampRange(merged.musicVolume, 0, 1, DEFAULT_SETTINGS.musicVolume);
    merged.sfxVolume = clampRange(merged.sfxVolume, 0, 1, DEFAULT_SETTINGS.sfxVolume);
    merged.autoSaveSec = clampRange(merged.autoSaveSec, 10, 120, DEFAULT_SETTINGS.autoSaveSec);
    merged.toastDurationMs = clampRange(merged.toastDurationMs, 1000, 8000, DEFAULT_SETTINGS.toastDurationMs);
    merged.combatTooltipDelayMs = clampRange(merged.combatTooltipDelayMs, 0, 1500, DEFAULT_SETTINGS.combatTooltipDelayMs);
    return merged;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(s: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    // ignore quota errors
  }
}

// ============= Q3. AUTO-SELL JUNK =============

const RARITY_RANK: Record<string, number> = {
  common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4, mythic: 5
};

/** Should we auto-sell this item given the user's threshold? */
export function shouldAutoSell(
  itemId: string,
  threshold: GameSettings['autoSellRarity'],
  lockedIds?: ReadonlySet<string> | null
): boolean {
  if (threshold === 'off') return false;
  if (lockedIds && lockedIds.has(itemId)) return false;
  const item = ITEMS_DATABASE[itemId];
  if (!item) return false;
  // Don't auto-sell mounts, dofus, keys, or quest items. The Item.type enum
  // doesn't model "dofus" or "key" today (they live in EquipmentItem.slot),
  // so we fall back to id-prefix checks for those — tightened to prefix in
  // the bug-sweep pass to avoid false positives on substrings.
  if (item.type === 'mount') return false;
  if (item.id.startsWith('dofus_') || item.id.startsWith('key_')) return false;
  const itemRank = RARITY_RANK[item.rarity] ?? 99;
  const thresholdRank = RARITY_RANK[threshold];
  return itemRank <= thresholdRank;
}

/** Sweep an inventory once: returns { remaining, sold, kamasGained } so the
 *  caller can update state and credit kamas in a single pass. */
export function autoSellSweep(
  inventory: Record<string, number>,
  settings: GameSettings,
  lockedIds?: ReadonlySet<string> | null
): {
  remaining: Record<string, number>;
  sold: Record<string, number>;
  kamasGained: number;
} {
  const remaining: Record<string, number> = { ...inventory };
  const sold: Record<string, number> = {};
  let kamasGained = 0;
  for (const itemId of Object.keys(inventory)) {
    if (!shouldAutoSell(itemId, settings.autoSellRarity, lockedIds)) continue;
    const qty = inventory[itemId];
    if (!qty || qty <= 0) continue;
    const item = ITEMS_DATABASE[itemId];
    const sellPrice = Math.floor((item?.price || 0) / 2);
    if (sellPrice <= 0) continue;
    sold[itemId] = qty;
    kamasGained += sellPrice * qty;
    delete remaining[itemId];
  }
  return { remaining, sold, kamasGained };
}

// ============= ITEM LOCK / FAVORITE =============

const LOCKED_ITEMS_KEY_PREFIX = 'astrubian_locked_items_';

/** Per-character locked-items storage. Lock items by base id (e.g. 'wood',
 *  'leather') so auto-sell skips them and the inventory UI can mark them. */
export function loadLockedItems(charKey: string): Set<string> {
  try {
    const raw = localStorage.getItem(`${LOCKED_ITEMS_KEY_PREFIX}${charKey || 'guest'}`);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((s): s is string => typeof s === 'string'));
  } catch {
    return new Set();
  }
}

export function saveLockedItems(charKey: string, lockedIds: ReadonlySet<string>): void {
  try {
    localStorage.setItem(
      `${LOCKED_ITEMS_KEY_PREFIX}${charKey || 'guest'}`,
      JSON.stringify(Array.from(lockedIds)),
    );
  } catch {
    // ignore quota errors
  }
}

// ============= Q4. BULK CRAFT =============

export interface CraftRecipe {
  outputId: string;
  outputQty: number;
  ingredients: Record<string, number>;
  costKamas?: number;
}

/** Maximum number of crafts possible given current inventory + kamas. */
export function maxCraftableCount(
  recipe: CraftRecipe,
  inventory: Record<string, number>,
  kamas: number
): number {
  let max = Infinity;
  for (const [ing, qty] of Object.entries(recipe.ingredients)) {
    const have = inventory[ing] || 0;
    max = Math.min(max, Math.floor(have / qty));
  }
  if (recipe.costKamas && recipe.costKamas > 0) {
    max = Math.min(max, Math.floor(kamas / recipe.costKamas));
  }
  return Math.max(0, max);
}

// ============= Q6. EQUIPMENT COMPARE =============

export interface StatDelta {
  key: keyof ItemStatsBag;
  newVal: number;
  oldVal: number;
  delta: number;
}

/** Compute stat deltas between a candidate item and the currently equipped
 *  item in the same slot. Use for hover-compare tooltips. */
export function compareEquipment(
  candidate: EquipmentItem,
  current: EquipmentItem | null
): StatDelta[] {
  const deltas: StatDelta[] = [];
  const allKeys = new Set<string>([
    ...Object.keys(candidate.stats || {}),
    ...Object.keys(current?.stats || {}),
  ]);
  for (const k of allKeys) {
    const newVal = (candidate.stats as any)?.[k] || 0;
    const oldVal = (current?.stats as any)?.[k] || 0;
    if (newVal === oldVal) continue;
    if (typeof newVal !== 'number' || typeof oldVal !== 'number') continue;
    deltas.push({
      key: k as keyof ItemStatsBag,
      newVal, oldVal,
      delta: newVal - oldVal,
    });
  }
  return deltas.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
}

// ============= Q7. STAT BREAKDOWN =============

export interface StatBreakdownEntry {
  label: string;
  value: number;
}

export interface StatBreakdown {
  statKey: string;
  total: number;
  parts: StatBreakdownEntry[];
}

/** Compose a stat-breakdown tooltip from labelled parts. Caller passes the
 *  raw numbers per source (base, class, equipment, sets, lore, prestige, etc). */
export function buildStatBreakdown(
  statKey: string,
  parts: StatBreakdownEntry[]
): StatBreakdown {
  const total = parts.reduce((s, p) => s + p.value, 0);
  return {
    statKey,
    total,
    parts: parts.filter(p => p.value !== 0),
  };
}

// ============= Q9. TOAST NOTIFICATIONS =============

export type ToastSeverity = 'info' | 'success' | 'warning' | 'error' | 'rare-drop' | 'level-up';

export interface ToastMessage {
  id: string;
  severity: ToastSeverity;
  title: string;
  body?: string;
  iconEmoji?: string;
  durationMs?: number;
  createdAt: number;
}

// HMR-safe id generator. Module-level counters get wiped on hot-reload and
// can collide across reloads; crypto.randomUUID is globally unique and
// supported in every browser our build targets. We fall back to a
// counter+random suffix for older test environments without crypto.
let toastFallbackCounter = 0;
const newToastId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `toast_${crypto.randomUUID()}`;
  }
  toastFallbackCounter += 1;
  return `toast_${Date.now()}_${toastFallbackCounter}_${Math.random().toString(36).slice(2, 8)}`;
};

export function makeToast(
  severity: ToastSeverity,
  title: string,
  body?: string,
  iconEmoji?: string,
  durationMs?: number
): ToastMessage {
  return {
    id: newToastId(),
    severity,
    title,
    body,
    iconEmoji,
    durationMs,
    createdAt: Date.now(),
  };
}

// ============= Q11. CLOUD SAVE INDICATOR =============

export interface SaveStatus {
  lastSavedAt: number | null;     // ms epoch
  status: 'idle' | 'saving' | 'saved' | 'error';
  error?: string;
}

export function formatSaveAgo(lastSavedAt: number | null, now: number = Date.now()): string {
  if (!lastSavedAt) return 'never saved';
  const ms = now - lastSavedAt;
  if (ms < 5_000) return 'just now';
  if (ms < 60_000) return `${Math.floor(ms / 1000)}s ago`;
  if (ms < 3_600_000) return `${Math.floor(ms / 60_000)}m ago`;
  return `${Math.floor(ms / 3_600_000)}h ago`;
}
