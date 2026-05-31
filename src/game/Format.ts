// Shared number, time and date formatting helpers.
//
// Lives here (not inside QoLHelpers/Polish) so any module — UI or data —
// can import without pulling React or settings state.

/** Compact representation of large numbers: 1_234_567 -> "1.23M". */
export function formatCompactNumber(n: number, fractionDigits: number = 2): string {
  if (!isFinite(n)) return '0';
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1_000_000_000_000) return `${sign}${(abs / 1_000_000_000_000).toFixed(fractionDigits)}T`;
  if (abs >= 1_000_000_000) return `${sign}${(abs / 1_000_000_000).toFixed(fractionDigits)}B`;
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(fractionDigits)}M`;
  if (abs >= 10_000) return `${sign}${(abs / 1000).toFixed(1)}k`;
  return sign + Math.floor(abs).toLocaleString();
}

/** Full grouped representation: 1234567 -> "1,234,567". */
export function formatFullNumber(n: number): string {
  if (!isFinite(n)) return '0';
  return Math.floor(n).toLocaleString();
}

/** Render a duration in seconds as the most useful unit. */
export function formatDuration(sec: number): string {
  if (sec < 60) return `${Math.max(0, Math.floor(sec))}s`;
  if (sec < 3600) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return s > 0 ? `${m}m ${s}s` : `${m}m`;
  }
  if (sec < 86_400) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  const d = Math.floor(sec / 86_400);
  const h = Math.floor((sec % 86_400) / 3600);
  return h > 0 ? `${d}d ${h}h` : `${d}d`;
}

/** Compact countdown for reset timers: 90061s -> "1d 01:01". */
export function formatCountdown(sec: number): string {
  if (sec <= 0) return 'ready';
  const total = Math.floor(sec);
  const days = Math.floor(total / 86_400);
  const hours = Math.floor((total % 86_400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  if (days > 0) return `${days}d ${pad(hours)}:${pad(minutes)}`;
  if (hours > 0) return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  return `${pad(minutes)}:${pad(seconds)}`;
}

/** Milliseconds-since-epoch until the next UTC midnight. */
export function msUntilNextUtcMidnight(now: number = Date.now()): number {
  const d = new Date(now);
  const next = Date.UTC(
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate() + 1,
    0, 0, 0, 0,
  );
  return Math.max(0, next - now);
}

/** Seconds remaining until the next UTC midnight (rounded down). */
export function secondsUntilNextUtcMidnight(now: number = Date.now()): number {
  return Math.floor(msUntilNextUtcMidnight(now) / 1000);
}
