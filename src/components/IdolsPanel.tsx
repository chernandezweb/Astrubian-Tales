import React from 'react';
import { IDOLS_DATABASE, MAX_ACTIVE_IDOLS, computeIdolModifiers, type Idol } from '../game/Idols';

interface IdolsPanelProps {
  unlockedIdols: string[];
  activeIdols: string[];
  gold: number;
  onToggleIdol: (id: string) => void;
  onUnlockIdol: (idol: Idol) => void;
  onClearAll: () => void;
}

export const IdolsPanel: React.FC<IdolsPanelProps> = ({
  unlockedIdols,
  activeIdols,
  gold,
  onToggleIdol,
  onUnlockIdol,
  onClearAll,
}) => {
  const mods = computeIdolModifiers(activeIdols);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', color: '#e2e8f0' }}>
      {/* Header Summary Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.95))',
          border: '1px solid rgba(234, 179, 8, 0.4)',
          borderRadius: '12px',
          padding: '18px 24px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.8rem' }}>🗿</span>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.4rem', color: '#fef08a', fontWeight: 'bold' }}>
                The Idol System
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>
                Equip idols to amplify monster strength in exchange for massive XP & Drop bonuses!
              </p>
            </div>
          </div>
        </div>

        {/* Live Multipliers Stats */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
          <div style={{ textAlign: 'center', background: 'rgba(0,0,0,0.3)', padding: '8px 16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>Idol Score</div>
            <div style={{ fontSize: '1.4rem', color: '#fbbf24', fontWeight: 'bold' }}>{mods.totalScore}</div>
          </div>
          <div style={{ textAlign: 'center', background: 'rgba(0,0,0,0.3)', padding: '8px 16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>Bonus XP</div>
            <div style={{ fontSize: '1.4rem', color: '#4ade80', fontWeight: 'bold' }}>+{mods.xpBonusPct}%</div>
          </div>
          <div style={{ textAlign: 'center', background: 'rgba(0,0,0,0.3)', padding: '8px 16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>Bonus Drops</div>
            <div style={{ fontSize: '1.4rem', color: '#60a5fa', fontWeight: 'bold' }}>+{mods.dropBonusPct}%</div>
          </div>
          <div style={{ textAlign: 'center', background: 'rgba(0,0,0,0.3)', padding: '8px 16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>Monster Power</div>
            <div style={{ fontSize: '1.4rem', color: '#f87171', fontWeight: 'bold' }}>+{mods.monsterDamageBoostPct}%</div>
          </div>
          {activeIdols.length > 0 && (
            <button
              onClick={onClearAll}
              style={{
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                color: '#fca5a5',
                padding: '8px 14px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '0.82rem',
                fontWeight: 600,
              }}
            >
              Clear All ({activeIdols.length}/{MAX_ACTIVE_IDOLS})
            </button>
          )}
        </div>
      </div>

      {/* Grid of Idols */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '16px' }}>
        {IDOLS_DATABASE.map(idol => {
          const isUnlocked = unlockedIdols.includes(idol.id);
          const isActive = activeIdols.includes(idol.id);
          const canAfford = gold >= idol.priceKamas;
          const slotsFull = activeIdols.length >= MAX_ACTIVE_IDOLS && !isActive;

          return (
            <div
              key={idol.id}
              style={{
                background: isActive
                  ? 'linear-gradient(135deg, rgba(234, 179, 8, 0.15), rgba(15, 23, 42, 0.95))'
                  : 'rgba(30, 41, 59, 0.7)',
                border: isActive
                  ? '2px solid #eab308'
                  : isUnlocked
                  ? '1px solid rgba(255,255,255,0.1)'
                  : '1px dashed rgba(255,255,255,0.08)',
                borderRadius: '10px',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '12px',
                transition: 'all 0.2s',
                opacity: isUnlocked ? 1 : 0.75,
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '1.6rem' }}>{idol.icon}</span>
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '1.05rem', color: isActive ? '#fef08a' : '#f1f5f9' }}>
                        {idol.name}
                      </div>
                      <span
                        style={{
                          fontSize: '0.7rem',
                          textTransform: 'uppercase',
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: '4px',
                          background:
                            idol.tier === 'legendary'
                              ? 'rgba(236, 72, 153, 0.2)'
                              : idol.tier === 'major'
                              ? 'rgba(168, 85, 247, 0.2)'
                              : idol.tier === 'standard'
                              ? 'rgba(59, 130, 246, 0.2)'
                              : 'rgba(100, 116, 139, 0.2)',
                          color:
                            idol.tier === 'legendary'
                              ? '#f472b6'
                              : idol.tier === 'major'
                              ? '#c084fc'
                              : idol.tier === 'standard'
                              ? '#60a5fa'
                              : '#94a3b8',
                        }}
                      >
                        {idol.tier}
                      </span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Score</div>
                    <div style={{ fontWeight: 'bold', color: '#fbbf24', fontSize: '1.1rem' }}>+{idol.score}</div>
                  </div>
                </div>

                <p style={{ fontSize: '0.8rem', color: '#cbd5e1', margin: '0 0 10px', minHeight: '36px' }}>
                  {idol.description}
                </p>

                {/* Risk vs Reward Badges */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.78rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171' }}>
                    <span>⚠️</span>
                    <strong>{idol.monsterBuffText}</strong>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#4ade80' }}>
                    <span>🎁</span>
                    <span>+{Math.round(idol.xpMultiplier * 100)}% XP</span>
                    <span>•</span>
                    <span>+{Math.round(idol.dropMultiplier * 100)}% Drops</span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div style={{ paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                {isUnlocked ? (
                  <button
                    onClick={() => onToggleIdol(idol.id)}
                    disabled={slotsFull}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      border: 'none',
                      cursor: slotsFull ? 'not-allowed' : 'pointer',
                      fontWeight: 'bold',
                      fontSize: '0.85rem',
                      background: isActive ? '#eab308' : slotsFull ? 'rgba(255,255,255,0.05)' : 'rgba(59, 130, 246, 0.2)',
                      color: isActive ? '#0f172a' : slotsFull ? '#64748b' : '#93c5fd',
                      transition: 'all 0.15s',
                    }}
                  >
                    {isActive ? '✓ Active in Battle' : slotsFull ? 'Max Active Slots Reached' : '+ Equip Idol'}
                  </button>
                ) : (
                  <button
                    onClick={() => onUnlockIdol(idol)}
                    disabled={!canAfford}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      border: 'none',
                      cursor: canAfford ? 'pointer' : 'not-allowed',
                      fontWeight: 'bold',
                      fontSize: '0.85rem',
                      background: canAfford ? 'linear-gradient(135deg, #10b981, #059669)' : 'rgba(255,255,255,0.05)',
                      color: canAfford ? '#ffffff' : '#64748b',
                      transition: 'all 0.15s',
                    }}
                  >
                    🪙 Unlock for {idol.priceKamas.toLocaleString()} Kamas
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
