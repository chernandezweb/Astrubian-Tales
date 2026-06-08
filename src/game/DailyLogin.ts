// Daily Login Rewards - 7-day rolling streak. Streak resets if a UTC day is
// missed. Day 7 is the rare reward; day 1 is a small consolation.

export interface DailyLoginReward {
  day: number; // 1..7
  emoji: string;
  description: string;
  payload: { kamas?: number; xp?: number; item?: string; qty?: number };
}

export const DAILY_LOGIN_LADDER: DailyLoginReward[] = [
  { day: 1, emoji: '💰', description: '500 Gold', payload: { kamas: 500 } },
  { day: 2, emoji: '⚡', description: '1500 XP', payload: { xp: 1500 } },
  { day: 3, emoji: '🍞', description: '5x Bread', payload: { item: 'bread', qty: 5 } },
  { day: 4, emoji: '🎓', description: '+10 Wisdom Rune', payload: { item: 'rune_wisdom', qty: 1 } },
  { day: 5, emoji: '💎', description: '5000 Gold', payload: { kamas: 5000 } },
  { day: 6, emoji: '🌟', description: '15000 XP', payload: { xp: 15000 } },
  { day: 7, emoji: '🏆', description: 'Dimensional Shard or Almatoken', payload: { item: 'dimensional_shard', qty: 1 } }
];

export interface DailyLoginState {
  streak: number;            // 1..7, resets to 0 on miss
  lastClaimedDayKey: string; // UTC YYYY-MM-DD
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const todayKey = (now: Date = new Date()): string => {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const dayKeyToUtcMs = (key: string): number => {
  const y = Number(key.slice(0, 4));
  const m = Number(key.slice(5, 7));
  const d = Number(key.slice(8, 10));
  if (!y || !m || !d) return NaN;
  return Date.UTC(y, m - 1, d);
};

/** Returns null if the player has already claimed today's reward, else the
 *  reward they should claim now plus the new state.
 *
 *  Streak progression uses a 2-day UTC grace window rather than a strict
 *  "yesterday in UTC" match. Players in non-UTC timezones can otherwise
 *  log in on two consecutive local days but land in UTC day keys that are
 *  2 apart (e.g. a 10 AM EDT claim lands on UTC day N, then a 10 PM EDT
 *  claim the next local day lands on UTC day N+2 because UTC midnight is
 *  20:00 EDT). The strict check would reset their streak even though they
 *  haven't actually missed a day on their own clock. */
export const tickDailyLogin = (
  state: DailyLoginState | null,
  now: Date = new Date()
): { reward: DailyLoginReward; newState: DailyLoginState } | null => {
  const today = todayKey(now);
  if (state && state.lastClaimedDayKey === today) return null;
  let nextStreak = 1;
  if (state) {
    const lastMs = dayKeyToUtcMs(state.lastClaimedDayKey);
    const todayMs = dayKeyToUtcMs(today);
    const dayDiff = Number.isFinite(lastMs) && Number.isFinite(todayMs)
      ? Math.round((todayMs - lastMs) / MS_PER_DAY)
      : Infinity;
    if (dayDiff === 1 || dayDiff === 2) {
      nextStreak = Math.min(7, state.streak + 1);
    } else {
      nextStreak = 1; // streak broken
    }
  }
  const reward = DAILY_LOGIN_LADDER[nextStreak - 1];
  return {
    reward,
    newState: { streak: nextStreak, lastClaimedDayKey: today }
  };
};

export const isDailyLoginAvailable = (
  state: DailyLoginState | null,
  now: Date = new Date()
): boolean => {
  if (!state) return true;
  return state.lastClaimedDayKey !== todayKey(now);
};
