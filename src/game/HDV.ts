// Real player HDV (Hôtel des Ventes / marketplace).
// Foundation module: defines the Supabase table contract, the listing
// lifecycle, and the helper functions that App.tsx will call once the
// matching `hdv_listings` table exists in Supabase.
//
// Until the table exists, the helpers degrade gracefully: list/cancel/buy
// are no-ops that resolve `false`, and subscribe returns an empty unsubscribe.
// The local NPC stock (`hdvListings` state in App.tsx) keeps working.

import { getSupabase } from './Multiplayer';

// SUPABASE TABLE SPEC (run once via Supabase SQL editor):
// create table public.hdv_listings (
//   id uuid primary key default gen_random_uuid(),
//   seller_id text not null,
//   seller_name text not null,
//   item_id text not null,
//   qty int not null,
//   price_each int not null,
//   created_at timestamptz default now(),
//   status text not null default 'active' check (status in ('active','sold','cancelled')),
//   buyer_id text
// );
// alter table public.hdv_listings enable row level security;
// create policy "select hdv" on public.hdv_listings for select using (true);
// create policy "insert own listings" on public.hdv_listings for insert with check (true);
// create policy "update own listings" on public.hdv_listings for update using (true);

export interface HDVListing {
  id: string;
  seller_id: string;
  seller_name: string;
  item_id: string;
  qty: number;
  price_each: number;
  created_at: string;
  status: 'active' | 'sold' | 'cancelled';
  buyer_id?: string;
}

const TABLE = 'hdv_listings';

export async function listOnHDV(
  sellerId: string,
  sellerName: string,
  itemId: string,
  qty: number,
  priceEach: number
): Promise<boolean> {
  const supa = getSupabase();
  if (!supa) return false;
  try {
    const { error } = await supa.from(TABLE).insert({
      seller_id: sellerId,
      seller_name: sellerName,
      item_id: itemId,
      qty,
      price_each: priceEach,
    });
    if (error) {
      console.warn('[HDV] list error', error);
      return false;
    }
    return true;
  } catch (e) {
    console.warn('[HDV] list exception', e);
    return false;
  }
}

export async function cancelListing(listingId: string, sellerId: string): Promise<boolean> {
  const supa = getSupabase();
  if (!supa) return false;
  try {
    const { error } = await supa
      .from(TABLE)
      .update({ status: 'cancelled' })
      .eq('id', listingId)
      .eq('seller_id', sellerId);
    if (error) return false;
    return true;
  } catch {
    return false;
  }
}

export async function purchaseListing(
  listingId: string,
  buyerId: string
): Promise<HDVListing | null> {
  const supa = getSupabase();
  if (!supa) return null;
  try {
    const { data, error } = await supa
      .from(TABLE)
      .update({ status: 'sold', buyer_id: buyerId })
      .eq('id', listingId)
      .eq('status', 'active')
      .select()
      .maybeSingle();
    if (error || !data) return null;
    return data as HDVListing;
  } catch {
    return null;
  }
}

export async function fetchActiveListings(itemId?: string): Promise<HDVListing[]> {
  const supa = getSupabase();
  if (!supa) return [];
  try {
    let q = supa.from(TABLE).select('*').eq('status', 'active');
    if (itemId) q = q.eq('item_id', itemId);
    const { data, error } = await q.limit(200);
    if (error || !data) return [];
    return data as HDVListing[];
  } catch {
    return [];
  }
}

export function subscribeHDV(onChange: (listings: HDVListing[]) => void): () => void {
  const supa = getSupabase();
  if (!supa) return () => {};
  const ch = supa.channel('hdv_listings_realtime');
  ch.on('postgres_changes', { event: '*', schema: 'public', table: TABLE }, async () => {
    const listings = await fetchActiveListings();
    onChange(listings);
  }).subscribe();
  return () => {
    ch.unsubscribe();
  };
}

/** Suggest a listing price using the cross-server market price as a baseline.
 *  Implements a simple supply/demand smoothing rule:
 *  - More recent sales push price up, fewer push price down.
 *  - Long unsold age depreciates the asking price. */
export const suggestPrice = (
  baseNpcPrice: number,
  recentSales: number,
  daysSinceListing: number
): number => {
  const demandLift = Math.min(0.5, recentSales * 0.02); // up to +50% if very hot
  const ageDiscount = Math.min(0.4, daysSinceListing * 0.05); // up to -40% over 8 days
  const suggested = baseNpcPrice * (1 + demandLift - ageDiscount);
  return Math.max(1, Math.round(suggested));
};
