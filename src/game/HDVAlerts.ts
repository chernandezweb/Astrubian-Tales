// HDV saved searches + price alerts
//
// Tracks per-character "saved searches" — a query string + optional max-price
// threshold. When new HDV listings arrive that match a saved query AND
// undercut the threshold, App.tsx pushes a toast notification.
//
// Storage shape (localStorage):
//   astrubian_hdv_saved_searches_<charId> -> JSON array of SavedSearch

export interface SavedSearch {
  /** Stable id (timestamp-based). */
  id: string;
  /** Display label entered by player. */
  name: string;
  /** Lowercase substring matched against the item name. */
  query: string;
  /** Optional max price-each. Listings ≤ this trigger the alert. */
  maxPriceEach?: number;
}

const STORAGE_PREFIX = 'astrubian_hdv_saved_searches_';
export const MAX_SAVED_SEARCHES = 12;

const keyFor = (charId: string): string => `${STORAGE_PREFIX}${charId}`;

export function loadSavedSearches(charId: string): SavedSearch[] {
  try {
    const raw = localStorage.getItem(keyFor(charId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(s =>
      s && typeof s.id === 'string' && typeof s.name === 'string' && typeof s.query === 'string'
    );
  } catch { return []; }
}

export function saveSavedSearches(charId: string, searches: SavedSearch[]): void {
  try {
    localStorage.setItem(keyFor(charId), JSON.stringify(searches.slice(0, MAX_SAVED_SEARCHES)));
  } catch { /* localStorage unavailable */ }
}

export function addSavedSearch(charId: string, search: SavedSearch): SavedSearch[] {
  const current = loadSavedSearches(charId);
  if (current.some(s => s.id === search.id)) return current;
  const next = [...current, search].slice(0, MAX_SAVED_SEARCHES);
  saveSavedSearches(charId, next);
  return next;
}

export function removeSavedSearch(charId: string, id: string): SavedSearch[] {
  const next = loadSavedSearches(charId).filter(s => s.id !== id);
  saveSavedSearches(charId, next);
  return next;
}

/** Track which listing IDs we've already alerted on (so spamming doesn't
 *  hammer the toast container on every realtime tick). */
const ALERTED_KEY_PREFIX = 'astrubian_hdv_alerted_';

export function loadAlertedListingIds(charId: string): Set<string> {
  try {
    const raw = localStorage.getItem(`${ALERTED_KEY_PREFIX}${charId}`);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((v): v is string => typeof v === 'string'));
  } catch { return new Set(); }
}

export function saveAlertedListingIds(charId: string, ids: Set<string>): void {
  try {
    // Cap to last 200 so the store doesn't grow forever.
    const arr = Array.from(ids).slice(-200);
    localStorage.setItem(`${ALERTED_KEY_PREFIX}${charId}`, JSON.stringify(arr));
  } catch { /* ignore */ }
}

export interface ListingLike {
  id: string;
  item_id: string;
  price_each: number;
  qty: number;
}

export interface AlertMatch {
  search: SavedSearch;
  listing: ListingLike;
  /** Pre-resolved display name for the toast body. */
  itemName: string;
}

/** Find listings that newly match a saved search with a price alert. */
export function findNewMatches(
  listings: ListingLike[],
  searches: SavedSearch[],
  alreadyAlerted: Set<string>,
  resolveItemName: (id: string) => string
): AlertMatch[] {
  const out: AlertMatch[] = [];
  for (const listing of listings) {
    if (alreadyAlerted.has(listing.id)) continue;
    const itemName = resolveItemName(listing.item_id).toLowerCase();
    for (const search of searches) {
      if (search.maxPriceEach == null) continue;
      if (listing.price_each > search.maxPriceEach) continue;
      if (!itemName.includes(search.query.toLowerCase())) continue;
      out.push({ search, listing, itemName: resolveItemName(listing.item_id) });
      break; // one alert per listing is plenty
    }
  }
  return out;
}
