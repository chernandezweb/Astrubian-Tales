import React, { useState } from 'react';
import {
  type MerchantStallState,
  type MerchantListing,
} from '../game/MerchantMode';

interface MerchantPanelProps {
  stall: MerchantStallState;
  inventory: Record<string, number>;
  onToggleStall: (active: boolean) => void;
  onAddListing: (listing: Omit<MerchantListing, 'id'>) => void;
  onRemoveListing: (id: string) => void;
  onClaimEarnings: () => void;
}

export const MerchantPanel: React.FC<MerchantPanelProps> = ({
  stall,
  inventory,
  onToggleStall,
  onAddListing,
  onRemoveListing,
  onClaimEarnings,
}) => {
  const [selectedItemKey, setSelectedItemKey] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [unitPrice, setUnitPrice] = useState<number>(50);

  const availableResources = Object.entries(inventory).filter(([_, qty]) => (qty as number) > 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemKey || quantity <= 0 || unitPrice <= 0) return;
    const maxAvail = inventory[selectedItemKey] || 0;
    const finalQty = Math.min(quantity, maxAvail);
    if (finalQty <= 0) return;

    onAddListing({
      itemId: selectedItemKey,
      itemName: selectedItemKey.replace(/_/g, ' ').toUpperCase(),
      itemEmoji: '📦',
      itemType: 'resource',
      quantity: finalQty,
      unitPriceKamas: unitPrice,
    });

    setSelectedItemKey('');
    setQuantity(1);
    setUnitPrice(50);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', color: '#e2e8f0' }}>
      {/* Header Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.95))',
          border: '1px solid rgba(234, 179, 8, 0.4)',
          borderRadius: '12px',
          padding: '18px 24px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <span style={{ fontSize: '2.4rem' }}>🎒🏪</span>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.4rem', color: '#fbbf24', fontWeight: 'bold' }}>
              Astrub Market: Mode Marchand (Merchant Stall)
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>
              Pitch your personal merchant stall in Astrub Center! Sell resources and goods while adventuring or offline.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {stall.unclaimedEarningsKamas > 0 && (
            <button
              onClick={onClaimEarnings}
              style={{
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                padding: '10px 18px',
                fontWeight: 'bold',
                fontSize: '0.88rem',
                cursor: 'pointer',
              }}
            >
              🪙 Collect +{stall.unclaimedEarningsKamas.toLocaleString()} Kamas
            </button>
          )}

          <button
            onClick={() => onToggleStall(!stall.isActive)}
            style={{
              background: stall.isActive ? 'rgba(239, 68, 68, 0.2)' : 'linear-gradient(135deg, #eab308, #ca8a04)',
              color: stall.isActive ? '#fca5a5' : '#0f172a',
              border: stall.isActive ? '1px solid rgba(239, 68, 68, 0.4)' : 'none',
              borderRadius: '8px',
              padding: '10px 18px',
              fontWeight: 'bold',
              fontSize: '0.88rem',
              cursor: 'pointer',
            }}
          >
            {stall.isActive ? '🛑 Close Stall' : '⛺ Open Merchant Stall'}
          </button>
        </div>
      </div>

      {/* Main Grid: Stall Listings & Add Form */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 360px) 1fr', gap: '20px' }}>
        {/* Pitch Item Form */}
        <form
          onSubmit={handleAdd}
          style={{
            background: 'rgba(30, 41, 59, 0.7)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#fff', fontWeight: 'bold' }}>
            🏷️ List an Item for Sale
          </h3>

          <div>
            <label style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>
              Select Resource
            </label>
            <select
              value={selectedItemKey}
              onChange={e => {
                setSelectedItemKey(e.target.value);
                setQuantity(1);
              }}
              style={{
                width: '100%',
                background: 'rgba(15, 23, 42, 0.8)',
                border: '1px solid rgba(255,255,255,0.15)',
                color: '#fff',
                padding: '8px 12px',
                borderRadius: '6px',
                fontSize: '0.85rem',
                marginTop: '4px',
              }}
            >
              <option value="">-- Choose from inventory --</option>
              {availableResources.map(([key, qty]) => (
                <option key={key} value={key}>
                  {key.replace(/_/g, ' ')} (In stock: {qty})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>
                Quantity
              </label>
              <input
                type="number"
                min="1"
                max={selectedItemKey ? inventory[selectedItemKey] || 1 : 1}
                value={quantity}
                onChange={e => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                style={{
                  width: '100%',
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  color: '#fff',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  fontSize: '0.85rem',
                  marginTop: '4px',
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>
                Price / Unit (Kamas)
              </label>
              <input
                type="number"
                min="1"
                value={unitPrice}
                onChange={e => setUnitPrice(Math.max(1, parseInt(e.target.value) || 1))}
                style={{
                  width: '100%',
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  color: '#fff',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  fontSize: '0.85rem',
                  marginTop: '4px',
                }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!selectedItemKey}
            style={{
              marginTop: '8px',
              background: selectedItemKey ? 'linear-gradient(135deg, #eab308, #ca8a04)' : 'rgba(255,255,255,0.06)',
              color: selectedItemKey ? '#0f172a' : '#64748b',
              border: 'none',
              borderRadius: '6px',
              padding: '10px',
              fontWeight: 'bold',
              fontSize: '0.85rem',
              cursor: selectedItemKey ? 'pointer' : 'not-allowed',
            }}
          >
            + Add to Merchant Stall
          </button>
        </form>

        {/* Current Stall Display */}
        <div
          style={{
            background: 'rgba(30, 41, 59, 0.7)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#fff', fontWeight: 'bold' }}>
              🎒 Active Stall Goods ({stall.listings.length})
            </h3>
            <span
              style={{
                fontSize: '0.72rem',
                padding: '3px 8px',
                borderRadius: '4px',
                fontWeight: 'bold',
                background: stall.isActive ? 'rgba(34, 197, 94, 0.2)' : 'rgba(100, 116, 139, 0.2)',
                color: stall.isActive ? '#4ade80' : '#94a3b8',
              }}
            >
              {stall.isActive ? '● OPEN FOR BUSINESS' : '○ CLOSED'}
            </span>
          </div>

          {stall.listings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
              No items currently listed. Select goods from the form on the left to stock your stall!
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '10px' }}>
              {stall.listings.map(item => (
                <div
                  key={item.id}
                  style={{
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '8px',
                    padding: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: '#f1f5f9' }}>{item.itemName}</div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Qty: {item.quantity}</div>
                    </div>
                    <span style={{ fontSize: '1.2rem' }}>{item.itemEmoji}</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                    <strong style={{ color: '#fbbf24', fontSize: '0.85rem' }}>
                      🪙 {item.unitPriceKamas} / unit
                    </strong>
                    <button
                      onClick={() => onRemoveListing(item.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#f87171',
                        cursor: 'pointer',
                        fontSize: '0.75rem',
                        textDecoration: 'underline',
                      }}
                    >
                      Withdraw
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Recent Sales Ledger */}
          {stall.salesLedger.length > 0 && (
            <div style={{ marginTop: '14px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '12px' }}>
              <h4 style={{ margin: '0 0 8px', fontSize: '0.85rem', color: '#94a3b8', textTransform: 'uppercase' }}>
                📜 Recent Sales Ledger
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '140px', overflowY: 'auto' }}>
                {stall.salesLedger.slice(0, 10).map(sale => (
                  <div
                    key={sale.id}
                    style={{
                      background: 'rgba(0,0,0,0.25)',
                      borderRadius: '6px',
                      padding: '6px 10px',
                      fontSize: '0.78rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span>
                      Sold <strong>{sale.quantity}x {sale.itemName}</strong> to <em style={{ color: '#93c5fd' }}>{sale.buyerName}</em>
                    </span>
                    <strong style={{ color: '#4ade80' }}>+{sale.totalKamas} Kamas</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
