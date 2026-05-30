// Guild Wars - territory control across the world map.
// Foundation: zone definitions, weekly war cycle math, and the realtime
// table contract. UI panels and the perceptor combat resolver live in
// App.tsx (the existing perceptor system).

// SUPABASE TABLE:
// create table public.zone_control (
//   zone_id text primary key,
//   owning_guild_id text,
//   defender_strength int default 0,
//   contested_until timestamptz,
//   updated_at timestamptz default now()
// );
// create table public.guild_war_attacks (
//   id uuid primary key default gen_random_uuid(),
//   zone_id text not null,
//   attacker_guild_id text not null,
//   damage int not null,
//   created_at timestamptz default now()
// );

import { getSupabase } from './Multiplayer';

export interface WarZone {
  id: string;
  name: string;
  emoji: string;
  level: number;       // approximate combat level required
  bonus: ZoneBonus;
  baseDefenderStrength: number;
}

export interface ZoneBonus {
  description: string;
  xpBonus?: number;       // 0.05 = +5%
  goldBonus?: number;
  dropBonus?: number;
  guildBankIncome?: number; // kamas/day to guild bank
}

export const WAR_ZONES: WarZone[] = [
  { id: 'astrub_outskirts', name: 'Astrub Outskirts', emoji: '🌾', level: 5,
    bonus: { description: '+5% Combat XP for guild members', xpBonus: 0.05, guildBankIncome: 1000 },
    baseDefenderStrength: 50 },
  { id: 'frozen_peaks_war', name: 'Frozen Peaks', emoji: '🏔️', level: 25,
    bonus: { description: '+10% Drop chance for guild members', dropBonus: 0.10, guildBankIncome: 5000 },
    baseDefenderStrength: 200 },
  { id: 'jelly_isle_war', name: 'Jelly Isle', emoji: '🟦', level: 40,
    bonus: { description: '+10% Gold for guild members', goldBonus: 0.10, guildBankIncome: 8000 },
    baseDefenderStrength: 500 },
  { id: 'pandala_war', name: 'Pandala Pagoda', emoji: '🏯', level: 80,
    bonus: { description: '+15% Combat XP for guild members', xpBonus: 0.15, guildBankIncome: 25000 },
    baseDefenderStrength: 2000 },
  { id: 'frigost_war', name: 'Frigost', emoji: '❄️', level: 130,
    bonus: { description: '+20% Drop chance for guild members', dropBonus: 0.20, guildBankIncome: 50000 },
    baseDefenderStrength: 6000 },
  { id: 'sufokia_war', name: 'Sufokia', emoji: '🌊', level: 110,
    bonus: { description: '+15% Gold for guild members', goldBonus: 0.15, guildBankIncome: 35000 },
    baseDefenderStrength: 4000 },
  { id: 'zinit_war', name: 'Mount Zinit Foothills', emoji: '⛰️', level: 100,
    bonus: { description: '+10% XP and +10% Gold', xpBonus: 0.10, goldBonus: 0.10, guildBankIncome: 30000 },
    baseDefenderStrength: 5000 },
];

export interface ZoneControlRow {
  zone_id: string;
  owning_guild_id: string | null;
  defender_strength: number;
  contested_until: string | null;
  updated_at: string;
}

/** Fetch the current ownership of all war zones. */
export async function fetchAllZoneControl(): Promise<ZoneControlRow[]> {
  const supa = getSupabase();
  if (!supa) return [];
  try {
    const { data, error } = await supa.from('zone_control').select('*');
    if (error || !data) return [];
    return data as ZoneControlRow[];
  } catch {
    return [];
  }
}

/** Submit an attack from a guild against a zone. */
export async function attackZone(
  zoneId: string,
  attackerGuildId: string,
  damage: number
): Promise<boolean> {
  const supa = getSupabase();
  if (!supa) return false;
  try {
    const { error } = await supa.from('guild_war_attacks').insert({
      zone_id: zoneId,
      attacker_guild_id: attackerGuildId,
      damage,
    });
    return !error;
  } catch {
    return false;
  }
}

/** Reset all zones at the start of a new war week. Should be called by a
 *  scheduled Supabase Edge Function once per week. */
export async function resetWeeklyWar(): Promise<void> {
  const supa = getSupabase();
  if (!supa) return;
  await supa.from('zone_control').delete().neq('zone_id', '');
}

/** Returns ms until next Sunday 00:00 UTC. */
export function msUntilNextWarWeek(now: Date = new Date()): number {
  const next = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + ((7 - now.getUTCDay()) % 7 || 7),
    0, 0, 0, 0
  ));
  return next.getTime() - now.getTime();
}
