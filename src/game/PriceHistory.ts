// HDV price history — captures the median listing price per item into a small
// circular buffer in localStorage. The HDV panel and ShoppingListPanel render
// a 60x16 inline-SVG sparkline so players can see if a resource is spiking
// before they buy.
//
// Pure data layer; the UI just calls `loadHistory(itemId)` and feeds the
// returned numeric series into <Sparkline />.

export interface PricePoint {
  /** Epoch ms when this sample was recorded. */
  t: number;
  /** Median price-each at that time. */
  p: number;
}

const STORAGE_PREFIX = 'astrubian_price_history_';
export const MAX_HISTORY_POINTS = 48;          // ~2 days at half-hourly sampling
export const MIN_SAMPLE_INTERVAL_MS = 30 * 60 * 1000; // 30 min between samples

const keyFor = (itemId: string): string => `${STORAGE_PREFIX}${itemId}`;

export function loadHistory(itemId: string): PricePoint[] {
  try {
    const raw = localStorage.getItem(keyFor(itemId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (pt): pt is PricePoint => pt && typeof pt.t === 'number' && typeof pt.p === 'number'
    );
  } catch { return []; }
}

export function saveHistory(itemId: string, points: PricePoint[]): void {
  try {
    localStorage.setItem(keyFor(itemId), JSON.stringify(points.slice(-MAX_HISTORY_POINTS)));
  } catch { /* localStorage unavailable */ }
}

/** Record a fresh sample, but only if we haven't sampled this item recently. */
export function recordPriceSample(itemId: string, medianPrice: number, now = Date.now()): void {
  if (!isFinite(medianPrice) || medianPrice <= 0) return;
  const history = loadHistory(itemId);
  const last = history[history.length - 1];
  if (last && now - last.t < MIN_SAMPLE_INTERVAL_MS) return;
  history.push({ t: now, p: Math.round(medianPrice) });
  saveHistory(itemId, history);
}

/** Sweep an array of HDV listings and update per-item history (medians). */
export function sweepListings(listings: Array<{ item_id: string; price_each: number }>): void {
  const byItem = new Map<string, number[]>();
  for (const l of listings) {
    const arr = byItem.get(l.item_id) || [];
    arr.push(l.price_each);
    byItem.set(l.item_id, arr);
  }
  for (const [itemId, prices] of byItem.entries()) {
    prices.sort((a, b) => a - b);
    const median = prices[Math.floor(prices.length / 2)];
    recordPriceSample(itemId, median);
  }
}

/** Trend direction of the last few samples vs the prior block. Useful for a
 *  small color hint on the sparkline. */
export function priceTrend(history: PricePoint[]): 'up' | 'down' | 'flat' {
  if (history.length < 4) return 'flat';
  const tail = history.slice(-4);
  const head = history.slice(-8, -4);
  if (head.length === 0) return 'flat';
  const avg = (xs: PricePoint[]) => xs.reduce((s, x) => s + x.p, 0) / xs.length;
  const recent = avg(tail);
  const prior = avg(head);
  if (recent > prior * 1.05) return 'up';
  if (recent < prior * 0.95) return 'down';
  return 'flat';
}
