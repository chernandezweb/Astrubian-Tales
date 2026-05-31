import React, { useEffect, useState } from 'react';
import { fetchGuildBank, depositToGuildBank, withdrawFromGuildBank, subscribeGuildBank } from '../game/Social';
import { ITEMS_DATABASE } from '../game/Items';

interface GuildBankPanelProps {
  guildId: string | null;
  selfPlayerId: string;
  inventory: Record<string, number>;
  onWithdraw: (itemId: string, qty: number) => void;
  onDeposit: (itemId: string, qty: number) => void;
}

export const GuildBankPanel: React.FC<GuildBankPanelProps> = ({ guildId, selfPlayerId, inventory, onWithdraw, onDeposit }) => {
  const [contents, setContents] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!guildId) return;
    fetchGuildBank(guildId).then(setContents);
    const unsub = subscribeGuildBank(guildId, setContents);
    return unsub;
  }, [guildId]);

  if (!guildId) {
    return (
      <div style={{ padding: 16, color: '#e2e8f0' }}>
        <h2 style={{ marginTop: 0 }}>🏛️ Guild Bank</h2>
        <p style={{ opacity: 0.7 }}>Join a guild to access the guild bank.</p>
      </div>
    );
  }

  const handleDeposit = async (itemId: string) => {
    if (busy) return;
    setBusy(true);
    const ok = await depositToGuildBank(guildId, itemId, 1);
    if (ok) onDeposit(itemId, 1);
    setBusy(false);
  };

  const handleWithdraw = async (itemId: string) => {
    if (busy) return;
    setBusy(true);
    const ok = await withdrawFromGuildBank(guildId, itemId, 1);
    if (ok) onWithdraw(itemId, 1);
    setBusy(false);
  };

  return (
    <div style={{ padding: 16, color: '#e2e8f0' }}>
      <h2 style={{ marginTop: 0 }}>🏛️ Guild Bank</h2>

      <section style={{ marginBottom: 16 }}>
        <h3 style={{ fontSize: 14, opacity: 0.7 }}>Bank contents</h3>
        {Object.keys(contents).length === 0 ? (
          <div style={{ opacity: 0.6 }}>The bank is empty.</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 8 }}>
            {Object.entries(contents).map(([itemId, qty]) => {
              const item = ITEMS_DATABASE[itemId];
              return (
                <div key={itemId} style={{
                  background: '#0f172a', border: '1px solid #334155', borderRadius: 6, padding: 8,
                }}>
                  <div style={{ fontWeight: 'bold', fontSize: 13 }}>{item?.icon || ''} {item?.name || itemId}</div>
                  <div style={{ fontSize: 12, opacity: 0.7 }}>Qty: {qty}</div>
                  <button disabled={busy || qty < 1} onClick={() => handleWithdraw(itemId)} style={btnSecondary}>Withdraw 1</button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h3 style={{ fontSize: 14, opacity: 0.7 }}>Deposit from inventory</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 8 }}>
          {Object.entries(inventory).filter(([_, qty]) => qty > 0).slice(0, 30).map(([itemId, qty]) => {
            const item = ITEMS_DATABASE[itemId];
            if (!item) return null;
            return (
              <div key={itemId} style={{
                background: '#0f172a', border: '1px solid #334155', borderRadius: 6, padding: 8,
              }}>
                <div style={{ fontWeight: 'bold', fontSize: 13 }}>{item.icon} {item.name}</div>
                <div style={{ fontSize: 12, opacity: 0.7 }}>You have: {qty}</div>
                <button disabled={busy} onClick={() => handleDeposit(itemId)} style={btnPrimary}>Deposit 1</button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

const btnPrimary: React.CSSProperties = {
  background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 4, padding: '4px 10px', fontSize: 12, fontWeight: 'bold', cursor: 'pointer', marginTop: 4, width: '100%',
};
const btnSecondary: React.CSSProperties = {
  background: '#475569', color: '#fff', border: 'none', borderRadius: 4, padding: '4px 10px', fontSize: 12, fontWeight: 'bold', cursor: 'pointer', marginTop: 4, width: '100%',
};

export default React.memo(GuildBankPanel);
