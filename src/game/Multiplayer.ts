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
  isFarming: boolean;
  onlineAt?: string;
  party?: string[];
  isReady?: boolean;
  sessionId?: string;
}

export const clientSessionId = Math.random().toString(36).substring(2, 15) + '-' + Date.now();
export const sessionStartTimestamp = new Date().toISOString();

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

// All broadcast event names used in the idle game
const BROADCAST_EVENTS = [
  'chat',
  'player_move',
  'harvest',
  'group_invite',
  'group_accept',
  'group_leave',
  'group_update',
] as const;

export type BroadcastEventName = typeof BROADCAST_EVENTS[number] | 'duplicate_login_kick';

// Discriminated payload shapes per broadcast event. Code that calls
// broadcastEvent / onEventReceived can narrow on `event` to get a typed payload.
export interface ChatPayload {
  senderId?: string;
  senderName: string;
  senderAvatar?: string;
  message: string;
  channel?: 'world' | 'trade' | 'recruitment' | 'guild';
  timestamp: number;
}

export interface PlayerMovePayload {
  senderId?: string;
  playerId: string;
  mapX: number;
  mapY: number;
  x: number;
  y: number;
}

export interface HarvestPayload {
  senderId?: string;
  resourceId: string;
  mapX: number;
  mapY: number;
  finishesAt: number;
}

export interface GroupInvitePayload {
  senderId?: string;
  fromName: string;
  toPlayerId: string;
  groupId: string;
}

export interface GroupAcceptPayload {
  senderId?: string;
  playerId: string;
  groupId: string;
}

export interface GroupLeavePayload {
  senderId?: string;
  playerId: string;
  groupId: string;
}

export interface GroupUpdatePayload {
  senderId?: string;
  groupId: string;
  members: string[];
  leaderId: string;
}

export type BroadcastPayload =
  | ({ kind: 'chat' } & ChatPayload)
  | ({ kind: 'player_move' } & PlayerMovePayload)
  | ({ kind: 'harvest' } & HarvestPayload)
  | ({ kind: 'group_invite' } & GroupInvitePayload)
  | ({ kind: 'group_accept' } & GroupAcceptPayload)
  | ({ kind: 'group_leave' } & GroupLeavePayload)
  | ({ kind: 'group_update' } & GroupUpdatePayload);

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
          if (presences && presences.length > 0) {
            // Sort presences by onlineAt descending (latest first) to avoid stale states
            const sorted = [...presences].sort((a: any, b: any) => {
              const tA = a.onlineAt ? new Date(a.onlineAt).getTime() : 0;
              const tB = b.onlineAt ? new Date(b.onlineAt).getTime() : 0;
              return tB - tA;
            });
            players.push((sorted[0] as unknown) as NetworkPlayer);
          }
        });

        // Check for duplicate logins under the same character ID
        const myPresences = state[player.id] as any[] | undefined;
        if (myPresences && myPresences.length > 1) {
          const myCurrentPresence = myPresences.find((p: any) => p.sessionId === clientSessionId);
          if (myCurrentPresence) {
            const newerPresence = myPresences.find((p: any) => 
              p.sessionId !== clientSessionId && 
              new Date(p.onlineAt || 0).getTime() > new Date(myCurrentPresence.onlineAt || 0).getTime()
            );
            if (newerPresence) {
              console.log('[Multiplayer] Kicked by newer session:', newerPresence);
              onEventReceived('duplicate_login_kick', {});
              return;
            }
          }
        }

        console.log('[Multiplayer] Presence sync:', players.length, 'players online', players.map(p => `${p.name}(${p.id})`));
        onPlayersChange(players);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }: any) => {
        console.log('[Multiplayer] Player joined:', key, newPresences);
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }: any) => {
        console.log('[Multiplayer] Player left:', key, leftPresences);
      });

    // 2. Register wildcard broadcast event listener
    realtimeChannel!.on('broadcast', { event: '*' }, (message: any) => {
      console.log(`[Multiplayer] Broadcast received: ${message.event}`, message.payload);
      onEventReceived(message.event, message.payload);
    });

    // Subscribe
    realtimeChannel.subscribe(async (status) => {
      console.log('[Multiplayer] Channel status:', status);
      if (status === 'SUBSCRIBED') {
        isSubscribed = true;
        const toTrack = pendingPresenceTrack || player;
        try {
          const cleanPlayer = JSON.parse(JSON.stringify(toTrack));
          cleanPlayer.sessionId = clientSessionId;
          cleanPlayer.onlineAt = sessionStartTimestamp;
          await realtimeChannel!.track(cleanPlayer);
        } catch (e) {
          console.error('Supabase initial track error:', e);
        }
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
    try {
      const cleanPlayer = JSON.parse(JSON.stringify(player));
      cleanPlayer.sessionId = clientSessionId;
      cleanPlayer.onlineAt = sessionStartTimestamp;
      await realtimeChannel.track(cleanPlayer);
    } catch (e) {
      console.error('Supabase track error:', e);
    }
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

let userSessionChannel: RealtimeChannel | null = null;

export function subscribeUserSession(
  userId: string,
  onKick: () => void
): () => void {
  if (!isSupabaseConfigured()) return () => {};
  
  try {
    const client = getSupabase();
    if (!client) return () => {};

    const channelName = `user-session-${userId}`;
    
    if (userSessionChannel) {
      userSessionChannel.unsubscribe();
    }

    userSessionChannel = client.channel(channelName, {
      config: {
        presence: { key: userId },
      },
    });

    const sessionStart = new Date().toISOString();
    const sessionToken = Math.random().toString(36).substring(2, 15);

    userSessionChannel
      .on('presence', { event: 'sync' }, () => {
        const state = userSessionChannel!.presenceState();
        const myPresences = state[userId] as any[] | undefined;
        if (myPresences && myPresences.length > 1) {
          const myCurrentPresence = myPresences.find((p: any) => p.sessionToken === sessionToken);
          if (myCurrentPresence) {
            const newerPresence = myPresences.find((p: any) => 
              p.sessionToken !== sessionToken && 
              new Date(p.onlineAt || 0).getTime() > new Date(myCurrentPresence.onlineAt || 0).getTime()
            );
            if (newerPresence) {
              console.log('[UserSession] Kicked by newer session:', newerPresence);
              onKick();
            }
          }
        }
      });

    userSessionChannel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        try {
          await userSessionChannel!.track({
            sessionToken,
            onlineAt: sessionStart
          });
        } catch (e) {
          console.error('[UserSession] Track error:', e);
        }
      }
    });

    return () => {
      if (userSessionChannel) {
        userSessionChannel.unsubscribe();
        userSessionChannel = null;
      }
    };
  } catch (err) {
    console.error('[UserSession] Subscription error:', err);
    return () => {};
  }
}
