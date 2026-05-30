// Co-op dungeon raids - 2-4 players co-attack a dungeon via Supabase Realtime.
// Foundation: realtime channel + party state shape + damage tracking helper.
// UI wiring (Find Party panel, party invitations, loot rolls) lives in App.tsx.

import type { RealtimeChannel } from '@supabase/supabase-js';
import { getSupabase } from './Multiplayer';
import { DUNGEONS } from './Dungeons';

export interface RaidParty {
  partyId: string;
  dungeonId: string;
  hostId: string;
  members: RaidMember[];
  startedAt: number;
  bossHpRemaining: number;
  bossMaxHp: number;
  finished: boolean;
}

export interface RaidMember {
  playerId: string;
  playerName: string;
  damageDealt: number;
  alive: boolean;
}

export interface RaidEvent {
  type: 'join' | 'leave' | 'damage' | 'death' | 'finish' | 'state';
  partyId: string;
  payload: any;
  ts: number;
}

let activeRaidChannel: RealtimeChannel | null = null;

/** Subscribe to a dungeon raid party. Returns unsubscribe fn. */
export function subscribeRaid(
  partyId: string,
  onEvent: (ev: RaidEvent) => void
): () => void {
  const supa = getSupabase();
  if (!supa) return () => {};
  const ch = supa.channel(`raid:${partyId}`, {
    config: { broadcast: { self: false } },
  });
  ch.on('broadcast', { event: '*' }, (msg: any) => {
    onEvent(msg.payload as RaidEvent);
  }).subscribe();
  activeRaidChannel = ch;
  return () => {
    ch.unsubscribe();
    if (activeRaidChannel === ch) activeRaidChannel = null;
  };
}

export function broadcastRaidEvent(ev: RaidEvent): void {
  if (!activeRaidChannel) return;
  activeRaidChannel.send({ type: 'broadcast', event: ev.type, payload: ev });
}

/** Build a fresh RaidParty for a dungeon. The host then broadcasts state. */
export function createRaidParty(
  dungeonId: string,
  hostId: string,
  hostName: string
): RaidParty | null {
  const dungeon = DUNGEONS.find(d => d.id === dungeonId);
  if (!dungeon) return null;
  const partyId = `raid_${dungeonId}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  // Boss HP estimated from chest XP reward as a rough proxy. The host's UI
  // can override this with the real boss HP at runtime.
  const bossMaxHp = Math.max(5000, Math.round(dungeon.chestReward.xp / 4));
  return {
    partyId,
    dungeonId,
    hostId,
    members: [
      { playerId: hostId, playerName: hostName, damageDealt: 0, alive: true },
    ],
    startedAt: Date.now(),
    bossHpRemaining: bossMaxHp,
    bossMaxHp,
    finished: false,
  };
}

export function applyRaidDamage(
  party: RaidParty,
  playerId: string,
  damage: number
): RaidParty {
  const member = party.members.find(m => m.playerId === playerId);
  const next = {
    ...party,
    members: party.members.map(m =>
      m.playerId === playerId ? { ...m, damageDealt: m.damageDealt + damage } : m
    ),
    bossHpRemaining: Math.max(0, party.bossHpRemaining - damage),
  };
  next.finished = next.bossHpRemaining <= 0;
  return next;
}

/** Per-member loot share - proportional to damage dealt. */
export function rollRaidLoot(
  party: RaidParty,
  totalGold: number
): Record<string, number> {
  const totalDmg = party.members.reduce((s, m) => s + m.damageDealt, 0);
  if (totalDmg <= 0) {
    const share = Math.floor(totalGold / Math.max(1, party.members.length));
    const out: Record<string, number> = {};
    party.members.forEach(m => { out[m.playerId] = share; });
    return out;
  }
  const out: Record<string, number> = {};
  party.members.forEach(m => {
    out[m.playerId] = Math.floor((m.damageDealt / totalDmg) * totalGold);
  });
  return out;
}
