import React from 'react';
import {
  COMPANIONS_DATABASE,
  computeCompanionStats,
  getCompanionXpNeeded,
  type Companion,
  type CompanionState,
} from '../game/Companions';

interface CompanionsPanelProps {
  unlockedCompanions: Record<string, CompanionState>;
  activeCompanionId: string | null;
  gold: number;
  onUnlockCompanion: (companion: Companion) => void;
  onSetActiveCompanion: (id: string | null) => void;
}

export const CompanionsPanel: React.FC<CompanionsPanelProps> = ({
  unlockedCompanions,
  activeCompanionId,
  gold,
  onUnlockCompanion,
  onSetActiveCompanion,
}) => {
  const activeCompanion = COMPANIONS_DATABASE.find(c => c.id === activeCompanionId);
  const activeState = activeCompanionId ? unlockedCompanions[activeCompanionId] : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', color: '#e2e8f0' }}>
      {/* Banner / Squad Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.95))',
          border: '1px solid rgba(96, 165, 250, 0.35)',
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '2rem' }}>👥</span>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.4rem', color: '#93c5fd', fontWeight: 'bold' }}>
              Multiman Hero Squad
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>
              Enlist loyal sidekicks to fight alongside you in battle, unleashing unique team skills and passive stat boosts!
            </p>
          </div>
        </div>

        {activeCompanion && activeState ? (
          <div
            style={{
              background: 'rgba(59, 130, 246, 0.15)',
              border: '1px solid rgba(59, 130, 246, 0.4)',
              borderRadius: '8px',
              padding: '10px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <span style={{ fontSize: '1.8rem' }}>{activeCompanion.icon}</span>
            <div>
              <div style={{ fontSize: '0.72rem', color: '#93c5fd', textTransform: 'uppercase', fontWeight: 600 }}>
                Active Companion
              </div>
              <strong style={{ color: '#fff', fontSize: '1rem' }}>
                {activeCompanion.name} (Lvl {activeState.level})
              </strong>
            </div>
            <button
              onClick={() => onSetActiveCompanion(null)}
              style={{
                marginLeft: '8px',
                background: 'rgba(239, 68, 68, 0.2)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                color: '#fca5a5',
                borderRadius: '6px',
                padding: '4px 8px',
                fontSize: '0.75rem',
                cursor: 'pointer',
              }}
            >
              Dismiss
            </button>
          </div>
        ) : (
          <div style={{ fontSize: '0.85rem', color: '#94a3b8', fontStyle: 'italic' }}>
            No companion deployed. Select one below!
          </div>
        )}
      </div>

      {/* Companions Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '16px' }}>
        {COMPANIONS_DATABASE.map(comp => {
          const compState = unlockedCompanions[comp.id];
          const isUnlocked = Boolean(compState);
          const isActive = activeCompanionId === comp.id;
          const level = compState?.level || 1;
          const xp = compState?.xp || 0;
          const xpNeeded = getCompanionXpNeeded(level);
          const stats = computeCompanionStats(comp, level);
          const canAfford = gold >= comp.unlockCostKamas;

          return (
            <div
              key={comp.id}
              style={{
                background: isActive
                  ? 'linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(15, 23, 42, 0.95))'
                  : 'rgba(30, 41, 59, 0.7)',
                border: isActive
                  ? '2px solid #3b82f6'
                  : isUnlocked
                  ? '1px solid rgba(255,255,255,0.1)'
                  : '1px dashed rgba(255,255,255,0.08)',
                borderRadius: '10px',
                padding: '18px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '14px',
              }}
            >
              <div>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '2rem' }}>{comp.icon}</span>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#fff', fontWeight: 'bold' }}>
                        {comp.name}
                      </h3>
                      <div style={{ fontSize: '0.78rem', color: '#93c5fd' }}>{comp.title}</div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 'bold',
                      textTransform: 'uppercase',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      background:
                        comp.role === 'Tank'
                          ? 'rgba(34, 197, 94, 0.2)'
                          : comp.role === 'Healer'
                          ? 'rgba(234, 179, 8, 0.2)'
                          : comp.role === 'Assassin'
                          ? 'rgba(239, 68, 68, 0.2)'
                          : 'rgba(168, 85, 247, 0.2)',
                      color:
                        comp.role === 'Tank'
                          ? '#4ade80'
                          : comp.role === 'Healer'
                          ? '#facc15'
                          : comp.role === 'Assassin'
                          ? '#f87171'
                          : '#c084fc',
                    }}
                  >
                    {comp.role}
                  </span>
                </div>

                <p style={{ fontSize: '0.82rem', color: '#cbd5e1', margin: '10px 0 12px' }}>
                  {comp.description}
                </p>

                {/* Level / XP Progress if unlocked */}
                {isUnlocked && (
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '4px' }}>
                      <span style={{ color: '#93c5fd', fontWeight: 600 }}>Level {level}</span>
                      <span style={{ color: '#94a3b8' }}>{xp} / {xpNeeded} XP</span>
                    </div>
                    <div style={{ height: '6px', background: 'rgba(0,0,0,0.4)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${Math.min(100, Math.round((xp / xpNeeded) * 100))}%`,
                          background: 'linear-gradient(90deg, #3b82f6, #60a5fa)',
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Stat Bonuses */}
                <div
                  style={{
                    background: 'rgba(0,0,0,0.25)',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    fontSize: '0.78rem',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '6px',
                    marginBottom: '10px',
                  }}
                >
                  <div style={{ color: '#f87171' }}>❤️ +{stats.bonusHp} Max HP</div>
                  <div style={{ color: '#fb923c' }}>⚔️ +{stats.bonusDamage} Damage</div>
                  <div style={{ color: '#c084fc' }}>🧠 +{stats.bonusWisdom} Wisdom</div>
                  <div style={{ color: '#60a5fa' }}>🍀 +{stats.bonusProspecting} PP</div>
                </div>

                {/* Signature Skill */}
                <div style={{ fontSize: '0.78rem', background: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.2)', padding: '8px 10px', borderRadius: '6px' }}>
                  <div style={{ fontWeight: 'bold', color: '#93c5fd', marginBottom: '2px' }}>
                    ⚡ {comp.skillName} (Every {comp.skillIntervalTurns} turns)
                  </div>
                  <div style={{ color: '#cbd5e1', fontSize: '0.75rem' }}>{comp.skillDescription}</div>
                </div>
              </div>

              {/* Action Button */}
              <div style={{ paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                {isUnlocked ? (
                  <button
                    onClick={() => onSetActiveCompanion(isActive ? null : comp.id)}
                    style={{
                      width: '100%',
                      padding: '8px 14px',
                      borderRadius: '6px',
                      border: 'none',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      fontSize: '0.85rem',
                      background: isActive ? '#3b82f6' : 'rgba(59, 130, 246, 0.2)',
                      color: isActive ? '#fff' : '#93c5fd',
                    }}
                  >
                    {isActive ? '✓ Assigned to Battle' : '+ Deploy to Squad'}
                  </button>
                ) : (
                  <button
                    onClick={() => onUnlockCompanion(comp)}
                    disabled={!canAfford}
                    style={{
                      width: '100%',
                      padding: '8px 14px',
                      borderRadius: '6px',
                      border: 'none',
                      cursor: canAfford ? 'pointer' : 'not-allowed',
                      fontWeight: 'bold',
                      fontSize: '0.85rem',
                      background: canAfford ? 'linear-gradient(135deg, #3b82f6, #1d4ed8)' : 'rgba(255,255,255,0.05)',
                      color: canAfford ? '#fff' : '#64748b',
                    }}
                  >
                    🪙 Recruit for {comp.unlockCostKamas.toLocaleString()} Kamas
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
