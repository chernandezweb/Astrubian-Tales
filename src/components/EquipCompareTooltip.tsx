import React from 'react';
import { compareEquipment } from '../game/Polish';
import type { EquipmentItem } from '../game/types';

interface EquipCompareTooltipProps {
  candidate: EquipmentItem;
  current: EquipmentItem | null;
  className?: string;
}

const STAT_LABEL: Record<string, string> = {
  hp: 'HP', maxHp: 'Max HP',
  strength: 'Strength', intelligence: 'Intelligence',
  agility: 'Agility', chance: 'Chance', wisdom: 'Wisdom',
  ap: 'AP', mp: 'MP',
  damage: 'Damage', critChance: 'Crit',
  resistFire: 'Fire Res', resistEarth: 'Earth Res', resistAir: 'Air Res', resistWater: 'Water Res',
};

export const EquipCompareTooltip: React.FC<EquipCompareTooltipProps> = ({ candidate, current, className }) => {
  const deltas = compareEquipment(candidate, current);

  return (
    <div className={className} style={{
      background: '#0f172a',
      color: '#e2e8f0',
      border: '1px solid #475569',
      borderRadius: 6,
      padding: 10,
      minWidth: 220,
      fontSize: 12,
      boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
    }}>
      <div style={{ fontWeight: 'bold', marginBottom: 6 }}>{candidate.name}</div>
      <div style={{ opacity: 0.7, fontSize: 10, marginBottom: 8 }}>
        {current ? `vs equipped: ${current.name}` : 'Nothing currently equipped in this slot.'}
      </div>
      {deltas.length === 0 && (
        <div style={{ opacity: 0.7 }}>No stat differences.</div>
      )}
      {deltas.map(d => {
        const positive = d.delta > 0;
        const color = positive ? '#10b981' : d.delta < 0 ? '#dc2626' : '#94a3b8';
        const sign = positive ? '+' : '';
        const label = STAT_LABEL[d.key as string] || (d.key as string);
        const displayDelta = (d.key === 'critChance')
          ? `${sign}${(d.delta * 100).toFixed(1)}%`
          : `${sign}${d.delta}`;
        return (
          <div key={d.key as string} style={{ display: 'flex', justifyContent: 'space-between', color }}>
            <span>{label}</span>
            <span>{displayDelta}</span>
          </div>
        );
      })}
    </div>
  );
};

export default EquipCompareTooltip;
