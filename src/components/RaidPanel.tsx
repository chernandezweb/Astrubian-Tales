import React, { useEffect, useState } from 'react';
import { subscribeRaid, broadcastRaidEvent } from '../game/Raids';
import type { RaidEvent, RaidParty } from '../game/Raids';

interface RaidPanelProps {
  selfPlayerId: string;
  selfPlayerName: string;
  party: RaidParty | null;
  onLeave: () => void;
}

export const RaidPanel: React.FC<RaidPanelProps> = ({ selfPlayerId, selfPlayerName, party, onLeave }) => {
  const [events, setEvents] = useState<RaidEvent[]>([]);

  useEffect(() => {
    if (!party) return;
    const unsub = subscribeRaid(party.partyId, ev => {
      setEvents(prev => [...prev.slice(-24), ev]);
    });
    return unsub;
  }, [party?.partyId]);

  if (!party) {
    return (
      <div style={{ padding: 16, color: '#e2e8f0' }}>
        <h2 style={{ marginTop: 0 }}>🛡️ Co-op Raid</h2>
        <p style={{ opacity: 0.7 }}>You are not in a raid party. Invite friends from the social panel to start one.</p>
      </div>
    );
  }

  const hpPct = (party.bossHpRemaining / Math.max(1, party.bossMaxHp)) * 100;
  const sortedMembers = [...party.members].sort((a, b) => b.damageDealt - a.damageDealt);

  return (
    <div style={{ padding: 16, color: '#e2e8f0' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>🛡️ Raid: {party.dungeonId}</h2>
        <button onClick={onLeave} style={btnDanger}>Leave</button>
      </div>

      <section style={{ marginBottom: 16 }}>
        <h3 style={{ fontSize: 14, opacity: 0.8 }}>Boss</h3>
        <div style={{ background: '#1e293b', height: 22, borderRadius: 4, overflow: 'hidden' }}>
          <div style={{
            background: hpPct > 30 ? '#dc2626' : '#7c2d12',
            height: '100%',
            width: `${hpPct}%`,
            transition: 'width 0.3s',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontSize: 12, fontWeight: 'bold',
          }}>
            {Math.max(0, Math.floor(party.bossHpRemaining))} / {party.bossMaxHp} HP
          </div>
        </div>
      </section>

      <section style={{ marginBottom: 16 }}>
        <h3 style={{ fontSize: 14, opacity: 0.8 }}>Damage Leaderboard</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {sortedMembers.map((m, idx) => {
            const pct = (m.damageDealt / Math.max(1, party.bossMaxHp)) * 100;
            return (
              <div key={m.playerId} style={{ background: m.playerId === selfPlayerId ? '#1e3a8a' : '#0f172a',
                border: '1px solid #334155', borderRadius: 4, padding: '6px 10px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <div>
                  #{idx + 1} {m.playerName}{!m.alive && ' 💀'}
                </div>
                <div style={{ fontSize: 12, opacity: 0.85 }}>
                  {m.damageDealt.toLocaleString()} dmg ({pct.toFixed(1)}%)
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h3 style={{ fontSize: 14, opacity: 0.8 }}>Recent Events</h3>
        <div style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 6, padding: 10, maxHeight: 200, overflowY: 'auto' }}>
          {events.slice(-25).reverse().map((e, idx) => (
            <div key={idx} style={{ fontSize: 12, marginBottom: 2 }}>
              [{new Date(e.ts).toLocaleTimeString()}] {e.type}: {JSON.stringify(e.payload)}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const btnDanger: React.CSSProperties = {
  background: '#dc2626', color: '#fff', border: 'none', borderRadius: 4, padding: '6px 12px', fontSize: 12, fontWeight: 'bold', cursor: 'pointer',
};

export default React.memo(RaidPanel);
