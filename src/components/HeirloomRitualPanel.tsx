import React, { useState } from 'react';
import { effectiveHeirloomStats, HEIRLOOM_BONUS_PER_PRESTIGE, MAX_HEIRLOOMS } from '../game/Heirlooms';
import type { Heirloom } from '../game/Heirlooms';
import type { EquipmentItem } from '../game/types';

interface HeirloomRitualPanelProps {
  prestige: number;
  heirlooms: Heirloom[];
  equipped: Record<string, EquipmentItem | null>;
  onImbue: (slot: string, item: EquipmentItem) => void;
  onClose: () => void;
}

export const HeirloomRitualPanel: React.FC<HeirloomRitualPanelProps> = ({ prestige, heirlooms, equipped, onImbue, onClose }) => {
  const [pickedSlot, setPickedSlot] = useState<string>('');

  const slotsWithItems = Object.entries(equipped)
    .filter(([_, item]) => item !== null) as [string, EquipmentItem][];

  return (
    <div role="dialog" style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000,
    }} onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{
        background: '#0f172a', color: '#e2e8f0', padding: 24, borderRadius: 12,
        width: 540, maxWidth: '92vw', maxHeight: '88vh', overflowY: 'auto',
        border: '1px solid #fbbf24',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h2 style={{ margin: 0 }}>🌟 Heirloom Ritual</h2>
          <button onClick={onClose} style={btnSecondary}>✕</button>
        </div>

        <p style={{ fontSize: 13, opacity: 0.85 }}>
          Imbue an equipped item into a Heirloom. Heirlooms keep their stats through prestige and gain {Math.round(HEIRLOOM_BONUS_PER_PRESTIGE * 100)}% per prestige they survive.
          You can hold up to {MAX_HEIRLOOMS} heirloom{MAX_HEIRLOOMS > 1 ? 's' : ''}.
        </p>

        <h3 style={{ fontSize: 14, opacity: 0.7 }}>Existing Heirlooms</h3>
        {heirlooms.length === 0 && <div style={{ opacity: 0.6, marginBottom: 16 }}>No heirlooms yet.</div>}
        {heirlooms.map(h => (
          <div key={h.slot} style={{
            background: '#1e293b', border: '1px solid #fbbf24', borderRadius: 6, padding: 10, marginBottom: 8,
          }}>
            <div style={{ fontWeight: 'bold', marginBottom: 4 }}>
              {(h.baseItem as any).icon} {h.baseItem.name} ({h.slot})
            </div>
            <div style={{ fontSize: 12, opacity: 0.85 }}>
              Survived {h.prestigesSurvived} prestige{h.prestigesSurvived === 1 ? '' : 's'} · imbued at P{h.imbuedAtPrestige}
            </div>
            <div style={{ fontSize: 11, opacity: 0.7, marginTop: 4 }}>
              Effective stats: {Object.entries(effectiveHeirloomStats(h))
                .filter(([_, v]) => typeof v === 'number' && v !== 0)
                .map(([k, v]) => `+${v} ${k}`).join(', ') || '—'}
            </div>
          </div>
        ))}

        <h3 style={{ fontSize: 14, opacity: 0.7, marginTop: 16 }}>Imbue an item</h3>
        <select value={pickedSlot} onChange={e => setPickedSlot(e.target.value)} style={inputStyle}>
          <option value="">Select equipped slot...</option>
          {slotsWithItems.map(([slot, item]) => (
            <option key={slot} value={slot}>{slot}: {item.name}</option>
          ))}
        </select>

        <div style={{ marginTop: 12, display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button
            disabled={!pickedSlot || heirlooms.length >= MAX_HEIRLOOMS}
            onClick={() => {
              const item = equipped[pickedSlot];
              if (item) onImbue(pickedSlot, item);
            }}
            style={btnPrimary}
          >
            🌟 Imbue Heirloom (P{prestige})
          </button>
        </div>
      </div>
    </div>
  );
};

const inputStyle: React.CSSProperties = {
  background: '#1e293b', color: '#e2e8f0', border: '1px solid #475569',
  borderRadius: 4, padding: '6px 8px', width: '100%',
};
const btnPrimary: React.CSSProperties = {
  background: '#fbbf24', color: '#0f172a', border: 'none', borderRadius: 4, padding: '8px 16px', fontSize: 13, fontWeight: 'bold', cursor: 'pointer',
};
const btnSecondary: React.CSSProperties = {
  background: 'transparent', color: '#cbd5e1', border: '1px solid #475569', borderRadius: 4, padding: '6px 10px', cursor: 'pointer',
};

export default HeirloomRitualPanel;
