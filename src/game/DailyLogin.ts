// Daily Login Rewards - 7-day rolling streak. Streak resets if a UTC day is
// missed. Day 7 is the rare reward; day 1 is a small consolation.

export interface DailyLoginReward {
  day: number; // 1..7
  emoji: string;
  description: string;
  payload: { kamas?: number; xp?: number; item?: string; qty?: number };
}

export const DAILY_LOGIN_LADDER: DailyLoginReward[] = [
  { day: 1, emoji: '💰', description: '500 Kamas', payload: { kamas: 500 } },
  { day: 2, emoji: '⚡', description: '1500 XP', payload: { xp: 1500 } },
  { day: 3, emoji: '🍞', description: '5x Bread', payload: { item: 'bread', qty: 5 } },
  { day: 4, emoji: '🎓', description: '+10 Wisdom Rune', payload: { item: 'rune_wisdom', qty: 1 } },
  { day: 5, emoji: '💎', description: '5000 Kamas', payload: { kamas: 5000 } },
  { day: 6, emoji: '🌟', description: '15000 XP', payload: { xp: 15000 } },
  { day: 7, emoji: '🏆', description: 'Dimensional Shard or Almatoken', payload: { item: 'dimensional_shard', qty: 1 } }
];

export interface DailyLoginState {
  streak: number;            // 1..7, resets to 0 on miss
  lastClaimedDayKey: string; // UTC YYYY-MM-DD
}

const todayKey = (now: Date = new Date()): string => {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const yesterdayKey = (now: Date = new Date()): string => {
  const yest = new Date(now);
  yest.setUTCDate(yest.getUTCDate() - 1);
  return todayKey(yest);
};

/** Returns null if the player has already claimed today's reward, else the
 *  reward they should claim now plus the new state. */
export const tickDailyLogin = (
  state: DailyLoginState | null,
  now: Date = new Date()
): { reward: DailyLoginReward; newState: DailyLoginState } | null => {
  const today = todayKey(now);
  if (state && state.lastClaimedDayKey === today) return null;
  let nextStreak = 1;
  if (state) {
    if (state.lastClaimedDayKey === yesterdayKey(now)) {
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
