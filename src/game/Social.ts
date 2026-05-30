// Social systems - friends list with presence + global chat channels + guild bank.
// Foundation: Supabase table contracts, helpers, and channel-aware payload type.
// UI lives in App.tsx (Social tab + ChatWindow).
//
// SUPABASE TABLES:
// create table public.friends (
//   user_id text not null,
//   friend_id text not null,
//   accepted_at timestamptz,
//   requested_at timestamptz default now(),
//   primary key (user_id, friend_id)
// );
// create table public.guild_banks (
//   guild_id text primary key,
//   contents jsonb not null default '{}',
//   updated_at timestamptz default now()
// );

import { getSupabase } from './Multiplayer';

// ============= FRIENDS =============

export interface FriendRow {
  user_id: string;
  friend_id: string;
  accepted_at: string | null;
  requested_at: string;
}

export async function fetchFriends(userId: string): Promise<FriendRow[]> {
  const supa = getSupabase();
  if (!supa) return [];
  try {
    const { data, error } = await supa
      .from('friends')
      .select('*')
      .or(`user_id.eq.${userId},friend_id.eq.${userId}`);
    if (error || !data) return [];
    return data as FriendRow[];
  } catch {
    return [];
  }
}

export async function sendFriendRequest(fromId: string, toId: string): Promise<boolean> {
  const supa = getSupabase();
  if (!supa) return false;
  try {
    const { error } = await supa.from('friends').insert({
      user_id: fromId,
      friend_id: toId,
    });
    return !error;
  } catch {
    return false;
  }
}

export async function acceptFriendRequest(userId: string, friendId: string): Promise<boolean> {
  const supa = getSupabase();
  if (!supa) return false;
  try {
    const { error } = await supa
      .from('friends')
      .update({ accepted_at: new Date().toISOString() })
      .eq('user_id', friendId)
      .eq('friend_id', userId);
    return !error;
  } catch {
    return false;
  }
}

export async function removeFriend(userId: string, friendId: string): Promise<boolean> {
  const supa = getSupabase();
  if (!supa) return false;
  try {
    await supa
      .from('friends')
      .delete()
      .or(`and(user_id.eq.${userId},friend_id.eq.${friendId}),and(user_id.eq.${friendId},friend_id.eq.${userId})`);
    return true;
  } catch {
    return false;
  }
}

// ============= CHAT CHANNELS =============

export type ChatChannel = 'world' | 'trade' | 'recruitment' | 'guild';

export const CHAT_CHANNELS: { id: ChatChannel; label: string; emoji: string; color: string }[] = [
  { id: 'world',       label: 'World',       emoji: '🌐', color: '#94a3b8' },
  { id: 'trade',       label: 'Trade',       emoji: '💰', color: '#fbbf24' },
  { id: 'recruitment', label: 'Recruitment', emoji: '🛡️', color: '#a78bfa' },
  { id: 'guild',       label: 'Guild',       emoji: '🏰', color: '#86efac' },
];

/** Returns true if a chat message in a given channel should be visible to a
 *  player. Guild channel is gated by guild membership. */
export function canSeeChannel(channel: ChatChannel, playerGuildId: string | null): boolean {
  if (channel === 'guild') return playerGuildId !== null;
  return true;
}

// ============= GUILD BANK =============

export interface GuildBankRow {
  guild_id: string;
  contents: Record<string, number>;
  updated_at: string;
}

export async function fetchGuildBank(guildId: string): Promise<Record<string, number>> {
  const supa = getSupabase();
  if (!supa) return {};
  try {
    const { data } = await supa.from('guild_banks').select('*').eq('guild_id', guildId).maybeSingle();
    if (!data) return {};
    return ((data as GuildBankRow).contents) || {};
  } catch {
    return {};
  }
}

export async function depositToGuildBank(
  guildId: string,
  itemId: string,
  qty: number
): Promise<boolean> {
  const supa = getSupabase();
  if (!supa) return false;
  try {
    const current = await fetchGuildBank(guildId);
    current[itemId] = (current[itemId] || 0) + qty;
    const { error } = await supa
      .from('guild_banks')
      .upsert({ guild_id: guildId, contents: current, updated_at: new Date().toISOString() });
    return !error;
  } catch {
    return false;
  }
}

export async function withdrawFromGuildBank(
  guildId: string,
  itemId: string,
  qty: number
): Promise<boolean> {
  const supa = getSupabase();
  if (!supa) return false;
  try {
    const current = await fetchGuildBank(guildId);
    if ((current[itemId] || 0) < qty) return false;
    current[itemId] -= qty;
    if (current[itemId] === 0) delete current[itemId];
    const { error } = await supa
      .from('guild_banks')
      .upsert({ guild_id: guildId, contents: current, updated_at: new Date().toISOString() });
    return !error;
  } catch {
    return false;
  }
}

export function subscribeGuildBank(
  guildId: string,
  onChange: (contents: Record<string, number>) => void
): () => void {
  const supa = getSupabase();
  if (!supa) return () => {};
  const ch = supa.channel(`guild_bank:${guildId}`);
  ch.on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'guild_banks',
    filter: `guild_id=eq.${guildId}`,
  }, async () => {
    const next = await fetchGuildBank(guildId);
    onChange(next);
  }).subscribe();
  return () => { ch.unsubscribe(); };
}
