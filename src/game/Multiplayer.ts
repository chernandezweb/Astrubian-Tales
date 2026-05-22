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
        broadcast: { self: true },
        presence: { key: player.id },
      },
    });

    // 1. Presence Sync
    realtimeChannel
      .on('presence', { event: 'sync' }, () => {
        const state = realtimeChannel!.presenceState();
        const players: NetworkPlayer[] = [];
        
        Object.entries(state).forEach(([key, presences]) => {
          if (presences && presences[0]) {
            players.push((presences[0] as unknown) as NetworkPlayer);
          }
        });

        onPlayersChange(players);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        // Option to track individual joins
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        // Option to track individual leaves
      });

    // 2. Broadcast Events (Chat, Moves, Battles)
    realtimeChannel.on('broadcast', { event: '*' }, ({ event, payload }) => {
      onEventReceived(event, payload);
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

export function updatePlayerPresence(data: Partial<NetworkPlayer>) {
  if (realtimeChannel && realtimeChannel.state === 'joined') {
    // Merge updates with existing presence
    // In Supabase realtime, tracking again will overwrite/update the presence state
    const currentPresence = realtimeChannel.presenceState();
    // Get the first presence under this client's keys or just let App coordinate it
    // To make it safe, we pass the full updated object from App
  }
}

// Track full presence object
export async function trackPlayerPresence(player: NetworkPlayer) {
  if (realtimeChannel && realtimeChannel.state === 'joined') {
    await realtimeChannel.track(player);
  }
}

export function broadcastEvent(event: string, payload: any) {
  if (realtimeChannel && realtimeChannel.state === 'joined') {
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
