// Direct player trade (N15) - realtime trade window between two players.
// Both must place items + kamas, both must confirm. Either side can cancel.
//
// Uses Supabase realtime broadcast channels. The game-side wiring lives in
// App.tsx; this file is the trade-state machine + transport helpers.

import { createClient, RealtimeChannel } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from '../supabaseConfig';

export interface TradeOffer {
  /** itemId -> quantity. */
  items: Record<string, number>;
  kamas: number;
  /** Player has clicked "Confirm" and is awaiting the other side. */
  confirmed: boolean;
}

export type TradeStatus =
  | 'pending'        // window opened, both editing
  | 'confirming'     // one side has confirmed
  | 'completed'      // both confirmed, trade resolved
  | 'cancelled';     // either side cancelled

export interface TradeState {
  partyId: string;        // unique trade id
  selfPlayerId: string;
  partnerPlayerId: string;
  selfOffer: TradeOffer;
  partnerOffer: TradeOffer;
  status: TradeStatus;
  /** ms epoch of when this state was last touched, used for stale detection. */
  updatedAt: number;
}

export type TradeEventKind =
  | 'open_window'
  | 'update_offer'
  | 'confirm'
  | 'cancel'
  | 'complete';

export interface TradeEvent {
  kind: TradeEventKind;
  partyId: string;
  fromPlayerId: string;
  payload?: Partial<TradeOffer>;
  ts: number;
}

const tradeChannelName = (partyId: string) => `trade:${partyId}`;

let _tradeClient: any = null;
const tradeClient = () => {
  if (_tradeClient) return _tradeClient;
  if (!isSupabaseConfigured()) return null;
  _tradeClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return _tradeClient;
};

export function subscribeTrade(
  partyId: string,
  onEvent: (ev: TradeEvent) => void
): () => void {
  const c = tradeClient();
  if (!c) return () => {};
  const channel: RealtimeChannel = c.channel(tradeChannelName(partyId));
  channel.on('broadcast', { event: 'trade' }, (msg: any) => {
    if (msg?.payload) onEvent(msg.payload as TradeEvent);
  });
  channel.subscribe();
  return () => {
    try { channel.unsubscribe(); } catch { /* ignore */ }
  };
}

export async function broadcastTradeEvent(ev: TradeEvent): Promise<void> {
  const c = tradeClient();
  if (!c) return;
  const channel: RealtimeChannel = c.channel(tradeChannelName(ev.partyId));
  await channel.send({ type: 'broadcast', event: 'trade', payload: ev });
}

/** Initialize a fresh trade state. */
export const initTradeState = (
  partyId: string,
  selfPlayerId: string,
  partnerPlayerId: string,
  now: number = Date.now()
): TradeState => ({
  partyId,
  selfPlayerId,
  partnerPlayerId,
  selfOffer: { items: {}, kamas: 0, confirmed: false },
  partnerOffer: { items: {}, kamas: 0, confirmed: false },
  status: 'pending',
  updatedAt: now,
});

/** Apply an event from the other side to update the local trade state. */
export const reduceTradeEvent = (
  state: TradeState,
  ev: TradeEvent,
  now: number = Date.now()
): TradeState => {
  if (ev.partyId !== state.partyId) return state;
  const isFromSelf = ev.fromPlayerId === state.selfPlayerId;
  switch (ev.kind) {
    case 'update_offer': {
      const offer = isFromSelf ? state.selfOffer : state.partnerOffer;
      const updated: TradeOffer = {
        items: ev.payload?.items ?? offer.items,
        kamas: ev.payload?.kamas ?? offer.kamas,
        // Updating an offer auto-uncomfirms.
        confirmed: false,
      };
      return {
        ...state,
        ...(isFromSelf ? { selfOffer: updated } : { partnerOffer: updated }),
        status: 'pending',
        updatedAt: now,
      };
    }
    case 'confirm': {
      const updatedOffer = isFromSelf
        ? { ...state.selfOffer, confirmed: true }
        : { ...state.partnerOffer, confirmed: true };
      const next: TradeState = {
        ...state,
        ...(isFromSelf ? { selfOffer: updatedOffer } : { partnerOffer: updatedOffer }),
        status: 'confirming',
        updatedAt: now,
      };
      // If both sides confirmed, complete.
      if (next.selfOffer.confirmed && next.partnerOffer.confirmed) {
        next.status = 'completed';
      }
      return next;
    }
    case 'cancel':
      return { ...state, status: 'cancelled', updatedAt: now };
    case 'complete':
      return { ...state, status: 'completed', updatedAt: now };
    default:
      return state;
  }
};

/** Validate a trade offer locally before broadcasting. */
export const validateOffer = (
  offer: TradeOffer,
  inventory: Record<string, number>,
  kamas: number
): string | null => {
  if (offer.kamas < 0) return 'Negative kamas';
  if (offer.kamas > kamas) return 'Not enough kamas';
  for (const [itemId, qty] of Object.entries(offer.items)) {
    if (qty < 0) return `Invalid quantity for ${itemId}`;
    if ((inventory[itemId] || 0) < qty) return `Not enough ${itemId}`;
  }
  return null;
};
