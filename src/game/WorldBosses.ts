// Guild raid boss (N18). Weekly guild boss with shared HP across all guild
// members. Loot scales with damage contributed.
// World boss (N19). Server-wide spawn. First 100 to deal damage get loot.

import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from '../supabaseConfig';

let _client: any = null;
const client = () => {
  if (_client) return _client;
  if (!isSupabaseConfigured()) return null;
  _client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return _client;
};

// ============= GUILD RAID BOSS =============

export interface GuildRaidBoss {
  id: string;            // unique per (guild_id, week)
  guild_id: string;
  weekStart: string;     // ISO date of monday UTC
  bossType: string;
  bossName: string;
  emoji: string;
  totalHp: number;
  remainingHp: number;
  level: number;
  /** Reward kamas per percent damage contributed. */
  rewardKamasPerPct: number;
  rewardItemId: string;  // top-loot id, raffled by damage contribution
}

export interface GuildRaidContribution {
  guild_id: string;
  player_id: string;
  player_name: string;
  damage: number;
  weekStart: string;
}

const GUILD_BOSS_ROSTER: { type: string; name: string; emoji: string; hpPerMember: number; kamasPerPct: number; rewardItemId: string }[] = [
  { type: 'guild_grozilla',   name: 'Grozilla the Eternal',     emoji: '🦖',  hpPerMember: 50000,  kamasPerPct: 1500,  rewardItemId: 'grozilla_dofus' },
  { type: 'guild_kralove',    name: 'Kralove Matriarch',        emoji: '🦑',  hpPerMember: 80000,  kamasPerPct: 2200,  rewardItemId: 'kralove_dofus' },
  { type: 'guild_minotoror',  name: 'Minotoror Ancient',        emoji: '🐂',  hpPerMember: 120000, kamasPerPct: 3000,  rewardItemId: 'powerful_dofus' },
  { type: 'guild_dark_vlad',  name: 'Dark Vlad Eternal',        emoji: '🦇',  hpPerMember: 200000, kamasPerPct: 4500,  rewardItemId: 'shadow_dofus' },
];

const isoMondayUtc = (now: Date = new Date()): string => {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const day = d.getUTCDay() || 7;
  if (day !== 1) d.setUTCDate(d.getUTCDate() - (day - 1));
  return d.toISOString().slice(0, 10);
};

/** Pick the boss for this week (deterministic per week + guild). */
export const pickGuildBoss = (
  guildId: string,
  memberCount: number,
  now: Date = new Date()
): GuildRaidBoss => {
  const week = isoMondayUtc(now);
  const seed = (guildId + week).split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const tpl = GUILD_BOSS_ROSTER[seed % GUILD_BOSS_ROSTER.length];
  const totalHp = Math.max(100000, tpl.hpPerMember * Math.max(1, memberCount));
  return {
    id: `${guildId}_${week}`,
    guild_id: guildId,
    weekStart: week,
    bossType: tpl.type,
    bossName: tpl.name,
    emoji: tpl.emoji,
    totalHp,
    remainingHp: totalHp,
    level: 130,
    rewardKamasPerPct: tpl.kamasPerPct,
    rewardItemId: tpl.rewardItemId,
  };
};

export async function fetchGuildBoss(guildId: string): Promise<GuildRaidBoss | null> {
  const c = client();
  if (!c) return null;
  const week = isoMondayUtc();
  const id = `${guildId}_${week}`;
  const { data } = await c.from('guild_raid_boss').select('*').eq('id', id).maybeSingle();
  return data as GuildRaidBoss | null;
}

export async function applyGuildRaidDamage(
  guildId: string,
  player: { id: string; name: string },
  amount: number
): Promise<boolean> {
  const c = client();
  if (!c) return false;
  const week = isoMondayUtc();
  const { error } = await c.rpc('apply_guild_raid_damage', {
    p_guild_id: guildId,
    p_player_id: player.id,
    p_player_name: player.name,
    p_amount: amount,
    p_week: week,
  });
  return !error;
}

// ============= WORLD BOSS =============

export interface WorldBoss {
  id: string;             // unique per spawn
  spawnAt: string;        // ISO timestamp
  despawnAt: string;
  bossType: string;
  bossName: string;
  emoji: string;
  totalHp: number;
  remainingHp: number;
  /** Top-100 contributors get the unique loot. */
  topRewardItemId: string;
}

const WORLD_BOSS_ROSTER: { type: string; name: string; emoji: string; hp: number; rewardItemId: string }[] = [
  { type: 'world_aurora',          name: 'Aurora the Eternal',     emoji: '🌟',  hp: 5_000_000, rewardItemId: 'light_dofus' },
  { type: 'world_karadek',         name: 'Karadek the Eternal',    emoji: '🌑',  hp: 6_000_000, rewardItemId: 'shadow_dofus' },
  { type: 'world_minotoror_eternal', name: 'Minotoror the Eternal', emoji: '🐂', hp: 7_500_000, rewardItemId: 'powerful_dofus' },
  { type: 'world_grozilla_eternal',  name: 'Grozilla the Eternal', emoji: '🦖', hp: 9_000_000, rewardItemId: 'grozilla_dofus' },
];

/** Spawn frequency: every 6 UTC hours. */
const WORLD_BOSS_INTERVAL_HOURS = 6;
const WORLD_BOSS_DURATION_HOURS = 1;
export const TOP_CONTRIBUTORS_LIMIT = 100;

const currentSpawnSlot = (now: Date = new Date()): number => {
  return Math.floor(now.getTime() / (WORLD_BOSS_INTERVAL_HOURS * 3600 * 1000));
};

/** Build the deterministic world boss for the current spawn slot. */
export const currentWorldBoss = (now: Date = new Date()): WorldBoss => {
  const slot = currentSpawnSlot(now);
  const tpl = WORLD_BOSS_ROSTER[slot % WORLD_BOSS_ROSTER.length];
  const spawnAt = new Date(slot * WORLD_BOSS_INTERVAL_HOURS * 3600 * 1000);
  const despawnAt = new Date(spawnAt.getTime() + WORLD_BOSS_DURATION_HOURS * 3600 * 1000);
  return {
    id: `world_${slot}`,
    spawnAt: spawnAt.toISOString(),
    despawnAt: despawnAt.toISOString(),
    bossType: tpl.type,
    bossName: tpl.name,
    emoji: tpl.emoji,
    totalHp: tpl.hp,
    remainingHp: tpl.hp,
    topRewardItemId: tpl.rewardItemId,
  };
};

/** Is the world boss currently up (spawned but not despawned)? */
export const isWorldBossActive = (now: Date = new Date()): boolean => {
  const wb = currentWorldBoss(now);
  return now.getTime() < new Date(wb.despawnAt).getTime();
};

/** Time until next spawn or despawn. Returns ms. */
export const msUntilNextWorldBossEvent = (now: Date = new Date()): number => {
  const wb = currentWorldBoss(now);
  const despawn = new Date(wb.despawnAt).getTime();
  if (now.getTime() < despawn) return despawn - now.getTime();
  // Otherwise, until next spawn.
  const slot = currentSpawnSlot(now);
  const nextSpawn = (slot + 1) * WORLD_BOSS_INTERVAL_HOURS * 3600 * 1000;
  return nextSpawn - now.getTime();
};
