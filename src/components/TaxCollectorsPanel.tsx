// src/components/TaxCollectorsPanel.tsx
import React, { useState } from 'react';
import {
  TaxCollectorState,
  TaxCollector,
  AVAILABLE_ZONES_FOR_COLLECTORS
} from '../game/TaxCollectors';
import { Shield, Sparkles, Coins, Gift, PlusCircle, ArrowUpCircle } from 'lucide-react';

interface TaxCollectorsPanelProps {
  taxState: TaxCollectorState;
  gold: number;
  onUpdateState: (newState: TaxCollectorState) => void;
  onClaimStash: (collectorId: string) => void;
  onDeployCollector: (zoneId: string, name: string) => void;
}

export const TaxCollectorsPanel: React.FC<TaxCollectorsPanelProps> = ({
  taxState,
  gold,
  onUpdateState,
  onClaimStash,
  onDeployCollector
}) => {
  const [selectedZoneId, setSelectedZoneId] = useState<string>('astrub_forest');
  const [collectorName, setCollectorName] = useState<string>('Astrubian Stallion');

  const activeZones = taxState.collectors.map(c => c.zoneId);
  const availableDeployZones = AVAILABLE_ZONES_FOR_COLLECTORS.filter(z => !activeZones.includes(z.id));
  const canDeployMore = taxState.collectors.length < taxState.maxCollectors;

  const handleDeploy = () => {
    if (!canDeployMore || !selectedZoneId) return;
    onDeployCollector(selectedZoneId, collectorName || 'Valiant Centaur');
  };

  const handleUpgradeStat = (collectorId: string, stat: 'prospecting' | 'wisdom' | 'podsCapacity') => {
    const cost = 500;
    if (gold < cost) return;

    const updated = taxState.collectors.map(c => {
      if (c.id !== collectorId) return c;
      return {
        ...c,
        [stat]: c[stat] + (stat === 'podsCapacity' ? 100 : 15),
        level: c.level + 1
      };
    });

    onUpdateState({
      ...taxState,
      collectors: updated
    });
  };

  const handleRecall = (collectorId: string) => {
    onClaimStash(collectorId);
    onUpdateState({
      ...taxState,
      collectors: taxState.collectors.filter(c => c.id !== collectorId)
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1050px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(22, 101, 52, 0.3) 0%, rgba(15, 23, 42, 0.95) 100%)',
        border: '1px solid rgba(34, 197, 94, 0.4)',
        borderRadius: '12px',
        padding: '24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            fontSize: '2.8rem',
            background: 'rgba(34, 197, 94, 0.15)',
            border: '2px solid #22c55e',
            borderRadius: '50%',
            width: '70px',
            height: '70px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            🐴
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.8rem', color: '#dcfce7', display: 'flex', alignItems: 'center', gap: '10px' }}>
              Tax Collectors (*Percepteurs*)
            </h2>
            <p style={{ margin: '4px 0 0 0', color: '#94a3b8', fontSize: '0.9rem' }}>
              Station centaur guardians in combat zones to passively siphon Kamas, XP, and regional monster drops!
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '20px', background: 'rgba(0,0,0,0.4)', padding: '12px 20px', borderRadius: '10px', border: '1px solid #334155' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Active Percepteurs</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#22c55e' }}>
              {taxState.collectors.length} / {taxState.maxCollectors}
            </div>
          </div>
        </div>
      </div>

      {/* Active Collectors Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
        {taxState.collectors.map(c => {
          const totalDropsCount = c.accumulatedDrops.reduce((acc, d) => acc + d.count, 0);

          return (
            <div
              key={c.id}
              style={{
                background: 'rgba(15, 23, 42, 0.85)',
                border: '1px solid #334155',
                borderRadius: '12px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ fontSize: '2.2rem' }}>🐴</div>
                  <div>
                    <div style={{ fontWeight: 'bold', color: '#f8fafc', fontSize: '1.1rem' }}>{c.name}</div>
                    <div style={{ fontSize: '0.8rem', color: '#22c55e' }}>{c.zoneName} (Lv. {c.level})</div>
                  </div>
                </div>
                <button
                  onClick={() => handleRecall(c.id)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '6px',
                    border: '1px solid #64748b',
                    background: 'transparent',
                    color: '#94a3b8',
                    fontSize: '0.75rem',
                    cursor: 'pointer'
                  }}
                >
                  Recall
                </button>
              </div>

              {/* Accumulated Stash */}
              <div style={{
                background: 'rgba(0,0,0,0.3)',
                padding: '14px',
                borderRadius: '8px',
                border: '1px solid #1e293b',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
              }}>
                <div style={{ fontSize: '0.85rem', color: '#cbd5e1', fontWeight: 'bold' }}>Accumulated Stash:</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span style={{ color: '#fbbf24' }}>💰 {c.accumulatedKamas.toLocaleString()} Kamas</span>
                  <span style={{ color: '#38bdf8' }}>✨ {c.accumulatedXp.toLocaleString()} XP</span>
                  <span style={{ color: '#10b981' }}>📦 {totalDropsCount} Drops</span>
                </div>

                {c.accumulatedDrops.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '4px' }}>
                    {c.accumulatedDrops.map((d, i) => (
                      <span
                        key={i}
                        style={{
                          background: 'rgba(30, 41, 59, 0.7)',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          color: '#e2e8f0'
                        }}
                      >
                        {d.name} x{d.count}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Stats & Upgrade */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem' }}>
                <div style={{ background: '#0f172a', padding: '8px', borderRadius: '6px' }}>
                  <div style={{ color: '#94a3b8' }}>Prospecting</div>
                  <div style={{ fontWeight: 'bold', color: '#38bdf8' }}>💎 {c.prospecting} PP</div>
                </div>
                <div style={{ background: '#0f172a', padding: '8px', borderRadius: '6px' }}>
                  <div style={{ color: '#94a3b8' }}>Wisdom</div>
                  <div style={{ fontWeight: 'bold', color: '#a855f7' }}>🔮 {c.wisdom} Wis</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => onClaimStash(c.id)}
                  style={{
                    flex: 1,
                    padding: '10px',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                    color: '#fff',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <Coins size={16} /> Collect Stash
                </button>
                <button
                  disabled={gold < 500}
                  onClick={() => handleUpgradeStat(c.id, 'prospecting')}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #334155',
                    background: gold >= 500 ? '#1e293b' : '#0f172a',
                    color: gold >= 500 ? '#38bdf8' : '#64748b',
                    fontWeight: 'bold',
                    fontSize: '0.8rem',
                    cursor: gold >= 500 ? 'pointer' : 'not-allowed'
                  }}
                >
                  +15 PP (500k)
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Deploy New Collector */}
      {canDeployMore && availableDeployZones.length > 0 && (
        <div style={{
          background: 'rgba(15, 23, 42, 0.8)',
          border: '1px solid #334155',
          borderRadius: '10px',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px'
        }}>
          <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <PlusCircle size={18} color="#22c55e" /> Deploy New Percepteur
          </h3>

          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '220px' }}>
              <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>
                Select Territory:
              </label>
              <select
                value={selectedZoneId}
                onChange={e => setSelectedZoneId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '6px',
                  border: '1px solid #334155',
                  background: '#1e293b',
                  color: '#fff'
                }}
              >
                {availableDeployZones.map(z => (
                  <option key={z.id} value={z.id}>{z.icon} {z.name}</option>
                ))}
              </select>
            </div>

            <div style={{ flex: 1, minWidth: '220px' }}>
              <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>
                Percepteur Name:
              </label>
              <input
                type="text"
                value={collectorName}
                onChange={e => setCollectorName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '6px',
                  border: '1px solid #334155',
                  background: '#1e293b',
                  color: '#fff'
                }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button
                onClick={handleDeploy}
                style={{
                  padding: '10px 24px',
                  borderRadius: '6px',
                  border: 'none',
                  background: '#22c55e',
                  color: '#000',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                Place Percepteur 🚩
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
