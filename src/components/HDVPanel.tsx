import React, { useEffect, useRef, useState } from 'react';
import { fetchActiveListings, listOnHDV, cancelListing, purchaseListing, suggestPrice, subscribeHDV } from '../game/HDV';
import type { HDVListing } from '../game/HDV';
import { ITEMS_DATABASE } from '../game/Items';
import { VirtualScrollList } from './VirtualScrollList';
import {
  loadSavedSearches,
  addSavedSearch,
  removeSavedSearch,
  loadAlertedListingIds,
  saveAlertedListingIds,
  findNewMatches,
  type SavedSearch,
  MAX_SAVED_SEARCHES,
} from '../game/HDVAlerts';
import { sweepListings } from '../game/PriceHistory';
import Sparkline from './Sparkline';

interface HDVPanelProps {
  selfPlayerId: string;
  selfPlayerName: string;
  inventory: Record<string, number>;
  kamas: number;
  onItemSold: (itemId: string, qty: number, kamasReceived: number) => void;
  onItemBought: (itemId: string, qty: number, kamasSpent: number) => void;
  onItemCancelled: (itemId: string, qty: number) => void;
  /** Notification sink — typically wired to App.tsx's toast/addLog helpers. */
  onPriceAlert?: (msg: string) => void;
  /** Resource item-ids the player still needs (from their crafting wishlist).
   *  Listings whose item_id is in this set get an "On your list" badge. */
  wishlistResourceIds?: ReadonlySet<string>;
}

export const HDVPanel: React.FC<HDVPanelProps> = ({
  selfPlayerId,
  selfPlayerName,
  inventory,
  kamas,
  onItemSold,
  onItemBought,
  onItemCancelled,
  onPriceAlert,
  wishlistResourceIds,
}) => {
  const [listings, setListings] = useState<HDVListing[]>([]);
  const [filter, setFilter] = useState('');
  const [postItemId, setPostItemId] = useState('');
  const [postQty, setPostQty] = useState(1);
  const [postPrice, setPostPrice] = useState(0);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>(() => loadSavedSearches(selfPlayerId || 'guest'));
  const [newAlertPrice, setNewAlertPrice] = useState<number | ''>('');
  const alertedRef = useRef<Set<string>>(loadAlertedListingIds(selfPlayerId || 'guest'));

  useEffect(() => {
    fetchActiveListings().then(setListings);
    const unsub = subscribeHDV(setListings);
    return unsub;
  }, []);

  // Capture price history (medians) whenever listings change. Rate-limited
  // internally so this is safe to call on every realtime tick.
  useEffect(() => {
    if (listings.length === 0) return;
    sweepListings(listings);
  }, [listings]);

  // Run price-alert sweep whenever listings change.
  useEffect(() => {
    if (!onPriceAlert || savedSearches.length === 0) return;
    const matches = findNewMatches(
      listings,
      savedSearches,
      alertedRef.current,
      (id) => ITEMS_DATABASE[id]?.name || id
    );
    if (matches.length === 0) return;
    for (const m of matches) {
      alertedRef.current.add(m.listing.id);
      onPriceAlert(
        `💰 Price alert: ${m.itemName} × ${m.listing.qty} for ${m.listing.price_each.toLocaleString()} K each (under your ${m.search.maxPriceEach!.toLocaleString()} K alert on "${m.search.name}")`
      );
    }
    saveAlertedListingIds(selfPlayerId || 'guest', alertedRef.current);
  }, [listings, savedSearches, onPriceAlert, selfPlayerId]);

  const handleAddCurrentAsSavedSearch = () => {
    if (!filter.trim() || savedSearches.length >= MAX_SAVED_SEARCHES) return;
    const search: SavedSearch = {
      id: `s_${Date.now()}`,
      name: filter.trim().slice(0, 32),
      query: filter.trim(),
      maxPriceEach: typeof newAlertPrice === 'number' && newAlertPrice > 0 ? newAlertPrice : undefined,
    };
    const next = addSavedSearch(selfPlayerId || 'guest', search);
    setSavedSearches(next);
    setNewAlertPrice('');
  };

  const handleRemoveSavedSearch = (id: string) => {
    const next = removeSavedSearch(selfPlayerId || 'guest', id);
    setSavedSearches(next);
  };

  const filtered = listings.filter(l => {
    if (!filter) return true;
    const item = ITEMS_DATABASE[l.item_id];
    const name = item ? item.name : l.item_id.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    return name.toLowerCase().includes(filter.toLowerCase());
  });

  const myListings = filtered.filter(l => l.seller_id === selfPlayerId);
  const otherListings = filtered.filter(l => l.seller_id !== selfPlayerId);

  const handlePost = async () => {
    if (!postItemId || postQty < 1 || postPrice < 1) return;
    if ((inventory[postItemId] || 0) < postQty) return;
    const ok = await listOnHDV(selfPlayerId, selfPlayerName, postItemId, postQty, postPrice);
    if (ok) {
      setPostItemId('');
      setPostQty(1);
      setPostPrice(0);
      onItemSold(postItemId, 0, 0); // notify caller to deduct from inventory
    }
  };

  const handleBuy = async (l: HDVListing) => {
    const total = l.price_each * l.qty;
    if (kamas < total) return;
    const result = await purchaseListing(l.id, selfPlayerId);
    if (result) onItemBought(l.item_id, l.qty, total);
  };

  const handleCancel = async (l: HDVListing) => {
    const ok = await cancelListing(l.id, selfPlayerId);
    if (ok) onItemCancelled(l.item_id, l.qty);
  };

  return (
    <div style={{ padding: 16, color: '#e2e8f0' }}>
      <h2 style={{ marginTop: 0 }}>🏪 Hôtel des Ventes</h2>

      <section style={{ background: '#1e293b', padding: 12, borderRadius: 8, marginBottom: 16 }}>
        <h3 style={{ marginTop: 0, fontSize: 14 }}>📤 Post a listing</h3>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <select value={postItemId} onChange={e => {
            setPostItemId(e.target.value);
            const npc = ITEMS_DATABASE[e.target.value]?.price || 10;
            setPostPrice(suggestPrice(npc, 0, 0));
          }} style={inputStyle}>
            <option value="">Pick item...</option>
            {Object.entries(inventory).filter(([_, qty]) => qty > 0).map(([id, qty]) => {
              const item = ITEMS_DATABASE[id];
              const name = item ? item.name : id.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
              return <option key={id} value={id}>{name} ({qty})</option>;
            })}
          </select>
          <input type="number" min={1} max={inventory[postItemId] || 0} value={postQty}
            onChange={e => setPostQty(parseInt(e.target.value) || 1)} placeholder="Qty" style={{ ...inputStyle, width: 70 }} />
          <input type="number" min={1} value={postPrice}
            onChange={e => setPostPrice(parseInt(e.target.value) || 0)} placeholder="Price each" style={{ ...inputStyle, width: 110 }} />
          <button onClick={handlePost} style={btnPrimary} disabled={!postItemId || postQty < 1 || postPrice < 1}>List</button>
        </div>
      </section>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
        <input
          type="text"
          placeholder="🔎 Search listings..."
          value={filter}
          onChange={e => setFilter(e.target.value)}
          style={{ ...inputStyle, flex: '1 1 200px' }}
        />
        <input
          type="number"
          min={1}
          placeholder="Max price (alert)"
          value={newAlertPrice}
          onChange={e => setNewAlertPrice(e.target.value === '' ? '' : Math.max(1, parseInt(e.target.value) || 1))}
          style={{ ...inputStyle, width: 130 }}
        />
        <button
          onClick={handleAddCurrentAsSavedSearch}
          disabled={!filter.trim() || savedSearches.length >= MAX_SAVED_SEARCHES}
          style={btnPrimary}
          title={savedSearches.length >= MAX_SAVED_SEARCHES ? `Saved-search cap reached (${MAX_SAVED_SEARCHES})` : 'Save this search + alert'}
        >
          ⭐ Save search
        </button>
      </div>
      {savedSearches.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
          {savedSearches.map(s => (
            <span key={s.id} style={{
              background: '#1e293b', border: '1px solid #475569', borderRadius: 14,
              padding: '4px 10px', fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 6,
            }}>
              <button
                onClick={() => setFilter(s.query)}
                style={{ background: 'transparent', border: 'none', color: '#e2e8f0', cursor: 'pointer', padding: 0, fontSize: 11 }}
                title="Apply this search"
              >
                {s.name}
                {s.maxPriceEach != null && (
                  <span style={{ color: '#fbbf24', marginLeft: 4 }}>≤ {s.maxPriceEach.toLocaleString()} K</span>
                )}
              </button>
              <button
                onClick={() => handleRemoveSavedSearch(s.id)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
                title="Remove"
              >✕</button>
            </span>
          ))}
        </div>
      )}

      {myListings.length > 0 && (
        <section style={{ marginBottom: 16 }}>
          <h3 style={{ fontSize: 14 }}>My listings</h3>
          <ListingTable listings={myListings} actionLabel="Cancel" actionStyle={btnDanger} onAction={handleCancel} wishlistResourceIds={wishlistResourceIds} />
        </section>
      )}

      <h3 style={{ fontSize: 14 }}>Browse market</h3>
      <ListingTable listings={otherListings} actionLabel="Buy" actionStyle={btnPrimary} onAction={handleBuy} kamas={kamas} wishlistResourceIds={wishlistResourceIds} />
    </div>
  );
};

interface ListingTableProps {
  listings: HDVListing[];
  actionLabel: string;
  actionStyle: React.CSSProperties;
  onAction: (l: HDVListing) => void;
  kamas?: number;
  wishlistResourceIds?: ReadonlySet<string>;
}

const VIRTUAL_THRESHOLD = 24; // switch to windowed view above this row count
const ROW_HEIGHT = 92;        // px, must match the card height below
const VIEWPORT_HEIGHT = 560;  // px scrollable area

const ListingTable: React.FC<ListingTableProps> = ({ listings, actionLabel, actionStyle, onAction, kamas, wishlistResourceIds }) => {
  if (listings.length === 0) {
    return <div style={{ opacity: 0.6, fontSize: 13, padding: 12 }}>No listings.</div>;
  }
  const renderCard = (l: HDVListing) => {
    const item = ITEMS_DATABASE[l.item_id];
    const total = l.price_each * l.qty;
    const canAfford = kamas === undefined || kamas >= total;
    const onWishlist = wishlistResourceIds?.has(l.item_id) ?? false;
    return (
      <div style={{
        background: '#0f172a',
        border: `1px solid ${onWishlist ? '#fbbf24' : '#334155'}`,
        borderRadius: 6, padding: 10,
        margin: '0 4px 8px 4px',
        height: ROW_HEIGHT - 12, boxSizing: 'border-box',
        boxShadow: onWishlist ? '0 0 8px rgba(251,191,36,0.25)' : 'none',
      }}>
        <div style={{ fontSize: 13, fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 4 }}>
          <span>
            {item?.icon || (l.item_id.includes('key') ? '🔑' : '📦')}{' '}
            {item?.name || l.item_id.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')} × {l.qty}
          </span>
          {onWishlist && (
            <span
              style={{
                fontSize: 10,
                padding: '1px 6px',
                background: 'rgba(251, 191, 36, 0.18)',
                border: '1px solid #fbbf24',
                color: '#fbbf24',
                borderRadius: 999,
                fontWeight: 'bold',
              }}
              title="This item is on your crafting shopping list"
            >
              ⭐ On your list
            </span>
          )}
        </div>
        <div style={{ fontSize: 11, opacity: 0.7 }}>by {l.seller_name}</div>
        <div style={{ fontSize: 13, marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
          <strong>{l.price_each.toLocaleString()}</strong> K each ({total.toLocaleString()} K total)
          <Sparkline itemId={l.item_id} />
        </div>
        <button onClick={() => onAction(l)} disabled={!canAfford} style={{ ...actionStyle, marginTop: 4, opacity: canAfford ? 1 : 0.5, cursor: canAfford ? 'pointer' : 'not-allowed' }}>
          {actionLabel}
        </button>
      </div>
    );
  };

  if (listings.length > VIRTUAL_THRESHOLD) {
    return (
      <VirtualScrollList
        items={listings}
        rowHeight={ROW_HEIGHT}
        height={VIEWPORT_HEIGHT}
        overscan={3}
        getKey={l => l.id}
        renderRow={renderCard}
      />
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 8 }}>
      {listings.map(l => (
        <React.Fragment key={l.id}>{renderCard(l)}</React.Fragment>
      ))}
    </div>
  );
};

const inputStyle: React.CSSProperties = {
  background: '#0f172a', color: '#e2e8f0', border: '1px solid #475569', borderRadius: 4, padding: '6px 8px',
};
const btnPrimary: React.CSSProperties = {
  background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 4, padding: '6px 12px', fontSize: 12, fontWeight: 'bold', cursor: 'pointer',
};
const btnDanger: React.CSSProperties = {
  background: '#dc2626', color: '#fff', border: 'none', borderRadius: 4, padding: '6px 12px', fontSize: 12, fontWeight: 'bold', cursor: 'pointer',
};

export default React.memo(HDVPanel);
