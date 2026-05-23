import { createClient, SupabaseClient, RealtimeChannel } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from '../supabaseConfig';

export interface NetworkPlayer {
  id: string;
  name: string;
  className: string;
  avatar: string;
  color: string;
  mapX: number;
  mapY: number;
  x: number;
  y: number;
  level: number;
  isCombat: boolean;
  combatId?: string;
  onlineAt?: string;
  party?: string[];
  isReady?: boolean;
}

export interface NetworkBattle {
  battleId: string;
  mapX: number;
  mapY: number;
  x: number;
  y: number;
  creatorId: string;
  creatorName: string;
  mobGroup: any;
  playersList: string[]; // ids of players joined
}

let supabaseClient: SupabaseClient | null = null;
let realtimeChannel: RealtimeChannel | null = null;
let currentLocalPlayerId: string | null = null;
let isSubscribed = false;
let pendingPresenceTrack: NetworkPlayer | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!supabaseClient && isSupabaseConfigured()) {
    supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return supabaseClient;
}

// All broadcast event names used in the game
const BROADCAST_EVENTS = [
  'chat',
  'battle_init',
  'battle_start',
  'battle_turn_end',
  'battle_action',
  'battle_spell',
  'battle_victory',
  'battle_defeat',
  'battle_join',
  'battle_leave',
  'player_move',
  'harvest',
  'group_invite',
  'group_accept',
  'group_leave',
  'group_combat_invite',
  'group_update',
] as const;

export function subscribeMultiplayer(
  player: NetworkPlayer,
  onPlayersChange: (players: NetworkPlayer[]) => void,
  onEventReceived: (event: string, payload: any) => void
): boolean {
  if (!isSupabaseConfigured()) return false;
  
  try {
    currentLocalPlayerId = player.id;
    const client = getSupabase();
    if (!client) return false;

    // Connect to a single global realtime channel for the game world
    const channelName = 'astrub-world';
    
    // Clean up existing subscription
    if (realtimeChannel) {
      realtimeChannel.unsubscribe();
    }

    realtimeChannel = client.channel(channelName, {
      config: {
        broadcast: { self: false }, // Don't receive our own broadcasts
        presence: { key: player.id },
      },
    });

    // 1. Presence Sync
    realtimeChannel
      .on('presence', { event: 'sync' }, () => {
        const state = realtimeChannel!.presenceState();
        const players: NetworkPlayer[] = [];
        
        Object.entries(state).forEach(([_key, presences]) => {
          if (presences && presences[0]) {
            players.push((presences[0] as unknown) as NetworkPlayer);
          }
        });

        console.log('[Multiplayer] Presence sync:', players.length, 'players online', players.map(p => `${p.name}(${p.id})`));
        onPlayersChange(players);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }: any) => {
        console.log('[Multiplayer] Player joined:', key, newPresences);
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }: any) => {
        console.log('[Multiplayer] Player left:', key, leftPresences);
      });

    // 2. Register specific broadcast event listeners for each event type
    // Supabase Realtime does NOT support wildcard '*' for broadcast events
    BROADCAST_EVENTS.forEach(eventName => {
      realtimeChannel!.on('broadcast', { event: eventName }, (message: any) => {
        // Supabase v2 broadcast callback receives { type, event, payload }
        // The payload is the data that was sent via .send()
        const payload = message?.payload || message;
        console.log(`[Multiplayer] Broadcast received: ${eventName}`, payload);
        onEventReceived(eventName, payload);
      });
    });

    // Subscribe
    realtimeChannel.subscribe(async (status) => {
      console.log('[Multiplayer] Channel status:', status);
      if (status === 'SUBSCRIBED') {
        isSubscribed = true;
        const toTrack = pendingPresenceTrack || player;
        await realtimeChannel!.track(toTrack);
        pendingPresenceTrack = null;
        console.log('[Multiplayer] Tracking presence for:', toTrack.name, toTrack.id);
      } else {
        isSubscribed = false;
      }
    });

    return true;
  } catch (err) {
    console.error('Supabase subscription error:', err);
    return false;
  }
}

export function updatePlayerPresence(_data: Partial<NetworkPlayer>) {
  // No-op: presence is tracked via trackPlayerPresence with full object
}

// Track full presence object
export async function trackPlayerPresence(player: NetworkPlayer) {
  if (realtimeChannel && isSubscribed) {
    await realtimeChannel.track(player);
  } else {
    pendingPresenceTrack = player;
  }
}

export function broadcastEvent(event: string, payload: any) {
  if (realtimeChannel) {
    console.log(`[Multiplayer] Broadcasting: ${event}`, payload);
    realtimeChannel.send({
      type: 'broadcast',
      event,
      payload: {
        ...payload,
        senderId: currentLocalPlayerId,
      },
    });
  } else {
    console.warn('[Multiplayer] Cannot broadcast - no channel connected');
  }
}

export function unsubscribeMultiplayer() {
  if (realtimeChannel) {
    realtimeChannel.unsubscribe();
    realtimeChannel = null;
  }
  isSubscribed = false;
  pendingPresenceTrack = null;
}
