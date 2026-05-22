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

        onPlayersChange(players);
      })
      .on('presence', { event: 'join' }, ({ key: _key, newPresences: _newPresences }) => {
        // Tracked via sync
      })
      .on('presence', { event: 'leave' }, ({ key: _key, leftPresences: _leftPresences }) => {
        // Tracked via sync
      });

    // 2. Register specific broadcast event listeners for each event type
    // Supabase Realtime does NOT support wildcard '*' for broadcast events
    BROADCAST_EVENTS.forEach(eventName => {
      realtimeChannel!.on('broadcast', { event: eventName }, ({ event, payload }) => {
        onEventReceived(event || eventName, payload);
      });
    });

    // Subscribe
    realtimeChannel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        // Share player presence data
        await realtimeChannel!.track(player);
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
  if (realtimeChannel) {
    await realtimeChannel.track(player);
  }
}

export function broadcastEvent(event: string, payload: any) {
  if (realtimeChannel) {
    realtimeChannel.send({
      type: 'broadcast',
      event,
      payload: {
        ...payload,
        senderId: currentLocalPlayerId,
      },
    });
  }
}

export function unsubscribeMultiplayer() {
  if (realtimeChannel) {
    realtimeChannel.unsubscribe();
    realtimeChannel = null;
  }
}
