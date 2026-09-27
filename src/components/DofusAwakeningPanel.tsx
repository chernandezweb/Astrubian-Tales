import React from 'react';
import {
  PRIMORDIAL_DOFUSES,
  type PrimordialDofusConfig,
  type PrimordialDofusId,
  type DofusAwakeningState,
} from '../game/DofusAwakening';

interface DofusAwakeningPanelProps {
  awakeningState: DofusAwakeningState;
  gold: number;
  onAwakenDofus: (dofus: PrimordialDofusConfig) => void;
  onTogglePerk: (id: PrimordialDofusId) => void;
}

export const DofusAwakeningPanel: React.FC<DofusAwakeningPanelProps> = ({
  awakeningState,
  gold,
  onAwakenDofus,
  onTogglePerk,
}) => {
  const dofusList = Object.values(PRIMORDIAL_DOFUSES);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', color: '#e2e8f0' }}>
      {/* Altar Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.95))',
          border: '1px solid rgba(168, 85, 247, 0.4)',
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
          <span style={{ fontSize: '2.4rem' }}>🐉🥚</span>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.4rem', color: '#c084fc', fontWeight: 'bold' }}>
              The Dragon Altar: Primordial Dofus Awakening
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>
              Commune with the ancient dragons to awaken the true celestial power of the 6 Primordial Dofuses!
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>
            Awakened: <strong style={{ color: '#c084fc' }}>{Object.values(awakeningState.awakenedTiers).filter(t => t > 0).length} / 6</strong>
          </span>
        </div>
      </div>

      {/* Dofus Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
        {dofusList.map(dofus => {
          const tier = awakeningState.awakenedTiers[dofus.id] || 0;
          const isAwakened = tier > 0;
          const isActive = awakeningState.activePerks.includes(dofus.id);
          const canAfford = gold >= dofus.kamaAwakeningCost;

          return (
            <div
              key={dofus.id}
              style={{
                background: isActive
                  ? 'linear-gradient(135deg, rgba(168, 85, 247, 0.15), rgba(15, 23, 42, 0.95))'
                  : 'rgba(30, 41, 59, 0.7)',
                border: isActive
                  ? '2px solid #a855f7'
                  : isAwakened
                  ? '1px solid rgba(255,255,255,0.15)'
                  : '1px dashed rgba(255,255,255,0.08)',
                borderRadius: '12px',
                padding: '18px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '14px',
                boxShadow: isActive ? '0 0 20px rgba(168, 85, 247, 0.2)' : 'none',
              }}
            >
              <div>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '2.2rem' }}>{dofus.icon}</span>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#fff', fontWeight: 'bold' }}>
                        {dofus.name}
                      </h3>
                      <div style={{ fontSize: '0.78rem', color: '#c084fc' }}>{dofus.dragonName}</div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 'bold',
                      textTransform: 'uppercase',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      background: isAwakened ? 'rgba(34, 197, 94, 0.2)' : 'rgba(255,255,255,0.05)',
                      color: isAwakened ? '#4ade80' : '#94a3b8',
                    }}
                  >
                    {isAwakened ? 'Awakened' : 'Dormant'}
                  </span>
                </div>

                <p style={{ fontSize: '0.8rem', color: '#cbd5e1', margin: '10px 0 12px', fontStyle: 'italic' }}>
                  "{dofus.lore}"
                </p>

                {/* Base Stat */}
                <div style={{ background: 'rgba(0,0,0,0.25)', padding: '8px 12px', borderRadius: '6px', fontSize: '0.8rem', marginBottom: '10px' }}>
                  <span style={{ color: '#94a3b8' }}>Base Artifact Blessing: </span>
                  <strong style={{ color: '#fbbf24' }}>{dofus.baseStatSummary}</strong>
                </div>

                {/* Awakening Draconic Perk */}
                <div
                  style={{
                    background: isAwakened ? 'rgba(168, 85, 247, 0.1)' : 'rgba(0,0,0,0.2)',
                    border: `1px solid ${isAwakened ? 'rgba(168, 85, 247, 0.3)' : 'rgba(255,255,255,0.06)'}`,
                    padding: '10px',
                    borderRadius: '8px',
                  }}
                >
                  <div style={{ fontWeight: 'bold', fontSize: '0.82rem', color: isAwakened ? '#c084fc' : '#94a3b8', marginBottom: '2px' }}>
                    ✨ Awakened Perk: {dofus.awakeningPerkName}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>
                    {dofus.awakeningPerkDescription}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                {isAwakened ? (
                  <button
                    onClick={() => onTogglePerk(dofus.id)}
                    style={{
                      width: '100%',
                      padding: '8px 14px',
                      borderRadius: '6px',
                      border: 'none',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      fontSize: '0.85rem',
                      background: isActive ? '#a855f7' : 'rgba(168, 85, 247, 0.2)',
                      color: isActive ? '#fff' : '#c084fc',
                    }}
                  >
                    {isActive ? '✓ Draconic Perk Active' : '+ Activate Draconic Perk'}
                  </button>
                ) : (
                  <button
                    onClick={() => onAwakenDofus(dofus)}
                    disabled={!canAfford}
                    style={{
                      width: '100%',
                      padding: '8px 14px',
                      borderRadius: '6px',
                      border: 'none',
                      cursor: canAfford ? 'pointer' : 'not-allowed',
                      fontWeight: 'bold',
                      fontSize: '0.85rem',
                      background: canAfford ? 'linear-gradient(135deg, #a855f7, #7e22ce)' : 'rgba(255,255,255,0.05)',
                      color: canAfford ? '#fff' : '#64748b',
                    }}
                  >
                    🐉 Perform Awakening Ritual ({dofus.kamaAwakeningCost.toLocaleString()} Kamas)
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
