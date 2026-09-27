import React, { useState } from 'react';
import {
  type DragoturkeyInstance,
  type BreedingPaddockSlot,
  crossbreed,
  dragoMountStats,
  rollWildDragoturkey,
  PADDOCK_FAST_GESTATION_MS,
} from '../game/Breeding';

interface BreedingPanelProps {
  mounts: DragoturkeyInstance[];
  paddockSlots: BreedingPaddockSlot[];
  gold: number;
  onCatchWildDrago: () => void;
  onStartBreeding: (parentAId: string, parentBId: string) => void;
  onHatchEgg: (slotId: string, child: DragoturkeyInstance) => void;
}

export const BreedingPanel: React.FC<BreedingPanelProps> = ({
  mounts,
  paddockSlots,
  gold,
  onCatchWildDrago,
  onStartBreeding,
  onHatchEgg,
}) => {
  const [parentAId, setParentAId] = useState<string>('');
  const [parentBId, setParentBId] = useState<string>('');

  const now = Date.now();
  const catchCost = 500;

  const handleStartPair = () => {
    if (!parentAId || !parentBId || parentAId === parentBId) return;
    onStartBreeding(parentAId, parentBId);
    setParentAId('');
    setParentBId('');
  };

  const handleHatchSlot = (slot: BreedingPaddockSlot) => {
    const parentA = mounts.find(m => m.id === slot.parentAId);
    const parentB = mounts.find(m => m.id === slot.parentBId);
    const genomeA = parentA ? parentA.genome : rollWildDragoturkey();
    const genomeB = parentB ? parentB.genome : rollWildDragoturkey();
    const childGenome = crossbreed(genomeA, genomeB);

    const child: DragoturkeyInstance = {
      id: 'dt_' + Math.random().toString(36).substring(2, 9),
      name: `${childGenome.color.charAt(0).toUpperCase() + childGenome.color.slice(1)} Colt`,
      genome: childGenome,
      ageMs: 0,
      ridable: true,
      parents: [slot.parentAId, slot.parentBId],
    };

    onHatchEgg(slot.id, child);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', color: '#e2e8f0' }}>
      {/* Header Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.95))',
          border: '1px solid rgba(234, 179, 8, 0.35)',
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
          <span style={{ fontSize: '2.4rem' }}>🥚🌾</span>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.4rem', color: '#fde047', fontWeight: 'bold' }}>
              Dragoturkey Ranch & Paddock Breeding
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>
              Catch wild Dragoturkeys, cross-breed bloodlines in the public paddock, and hatch pure-bred champion mounts!
            </p>
          </div>
        </div>

        <button
          onClick={onCatchWildDrago}
          disabled={gold < catchCost}
          style={{
            background: gold >= catchCost ? 'linear-gradient(135deg, #eab308, #ca8a04)' : 'rgba(255,255,255,0.06)',
            color: gold >= catchCost ? '#0f172a' : '#64748b',
            border: 'none',
            borderRadius: '8px',
            padding: '10px 18px',
            fontWeight: 'bold',
            fontSize: '0.88rem',
            cursor: gold >= catchCost ? 'pointer' : 'not-allowed',
          }}
        >
          🪢 Trap Wild Mount ({catchCost} Kamas)
        </button>
      </div>

      {/* Breeding Mating Pen */}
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
        <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#fff', fontWeight: 'bold' }}>
          🧬 Paddock Mating Corral
        </h3>

        {mounts.length < 2 ? (
          <p style={{ margin: 0, fontSize: '0.85rem', color: '#94a3b8' }}>
            You need at least 2 Dragoturkeys to start breeding. Capture wild mounts or check the stable!
          </p>
        ) : (
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              value={parentAId}
              onChange={e => setParentAId(e.target.value)}
              style={{
                background: 'rgba(15, 23, 42, 0.8)',
                border: '1px solid rgba(255,255,255,0.15)',
                color: '#fff',
                padding: '8px 12px',
                borderRadius: '6px',
                fontSize: '0.85rem',
                flex: 1,
                minWidth: '180px',
              }}
            >
              <option value="">Select Sire (Parent A)...</option>
              {mounts.map(m => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.genome.color} • Spd {m.genome.speed} • Stam {m.genome.stamina})
                </option>
              ))}
            </select>

            <span style={{ fontSize: '1.2rem', color: '#fde047', fontWeight: 'bold' }}>❤️</span>

            <select
              value={parentBId}
              onChange={e => setParentBId(e.target.value)}
              style={{
                background: 'rgba(15, 23, 42, 0.8)',
                border: '1px solid rgba(255,255,255,0.15)',
                color: '#fff',
                padding: '8px 12px',
                borderRadius: '6px',
                fontSize: '0.85rem',
                flex: 1,
                minWidth: '180px',
              }}
            >
              <option value="">Select Dam (Parent B)...</option>
              {mounts.filter(m => m.id !== parentAId).map(m => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.genome.color} • Spd {m.genome.speed} • Stam {m.genome.stamina})
                </option>
              ))}
            </select>

            <button
              onClick={handleStartPair}
              disabled={!parentAId || !parentBId || parentAId === parentBId}
              style={{
                background: parentAId && parentBId ? 'linear-gradient(135deg, #10b981, #059669)' : 'rgba(255,255,255,0.06)',
                color: parentAId && parentBId ? '#fff' : '#64748b',
                border: 'none',
                borderRadius: '6px',
                padding: '8px 18px',
                fontWeight: 'bold',
                fontSize: '0.85rem',
                cursor: parentAId && parentBId ? 'pointer' : 'not-allowed',
              }}
            >
              Begin Gestation
            </button>
          </div>
        )}

        {/* Gestation Slots */}
        {paddockSlots.length > 0 && (
          <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h4 style={{ margin: '8px 0 4px', fontSize: '0.9rem', color: '#93c5fd' }}>Active Incubations</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '10px' }}>
              {paddockSlots.map(slot => {
                const elapsed = now - slot.startedAt;
                const progressPct = Math.min(100, Math.round((elapsed / slot.gestationDurationMs) * 100));
                const isReady = elapsed >= slot.gestationDurationMs;

                return (
                  <div
                    key={slot.id}
                    style={{
                      background: 'rgba(15, 23, 42, 0.7)',
                      border: isReady ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '8px',
                      padding: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '1.2rem' }}>{isReady ? '🐣' : '🥚'}</span>
                      <span style={{ fontSize: '0.78rem', color: isReady ? '#4ade80' : '#fde047', fontWeight: 'bold' }}>
                        {isReady ? 'Ready to Hatch!' : `${Math.ceil((slot.gestationDurationMs - elapsed) / 1000)}s remaining`}
                      </span>
                    </div>

                    <div style={{ height: '6px', background: 'rgba(0,0,0,0.4)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${progressPct}%`,
                          background: isReady ? '#10b981' : 'linear-gradient(90deg, #eab308, #f59e0b)',
                        }}
                      />
                    </div>

                    {isReady && (
                      <button
                        onClick={() => handleHatchSlot(slot)}
                        style={{
                          background: 'linear-gradient(135deg, #10b981, #059669)',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '6px',
                          padding: '6px 12px',
                          fontWeight: 'bold',
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                        }}
                      >
                        🎉 Hatch Dragoturkey Egg
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Stable Collection Grid */}
      <div>
        <h3 style={{ margin: '0 0 12px', fontSize: '1.15rem', color: '#fff', fontWeight: 'bold' }}>
          🐴 Your Dragoturkey Stable ({mounts.length})
        </h3>

        {mounts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px', color: '#64748b', background: 'rgba(30, 41, 59, 0.4)', borderRadius: '10px' }}>
            No Dragoturkeys in your stable yet. Click "Trap Wild Mount" above to begin your ranch!
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '14px' }}>
            {mounts.map(m => {
              const stats = dragoMountStats(m.genome);
              return (
                <div
                  key={m.id}
                  style={{
                    background: 'rgba(30, 41, 59, 0.7)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '10px',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '1.6rem' }}>🦃</span>
                      <div>
                        <div style={{ fontWeight: 'bold', fontSize: '0.95rem', color: '#fff' }}>{m.name}</div>
                        <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: '#fde047', fontWeight: 'bold' }}>
                          {m.genome.color}
                        </span>
                      </div>
                    </div>
                    {m.genome.prestige > 0 && (
                      <span style={{ fontSize: '0.7rem', background: 'rgba(234, 179, 8, 0.2)', color: '#fbbf24', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
                        ★ Gen {m.genome.prestige}
                      </span>
                    )}
                  </div>

                  <div style={{ background: 'rgba(0,0,0,0.25)', borderRadius: '6px', padding: '8px', fontSize: '0.75rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                    <div>⚡ Speed: <strong>{m.genome.speed}/100</strong></div>
                    <div>💪 Stamina: <strong>{m.genome.stamina}/100</strong></div>
                    <div>❤️ Bonus HP: <strong style={{ color: '#4ade80' }}>+{stats.hpBonus}</strong></div>
                    <div>💨 Sprint: <strong style={{ color: '#60a5fa' }}>+{stats.speedBonusPct}%</strong></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
