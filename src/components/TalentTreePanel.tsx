import React from 'react';
import { TALENT_TREES, totalTalentPointsAt, canUnlockTalent } from '../game/TalentTrees';
import type { ClassId } from '../game/TalentTrees';

interface TalentTreePanelProps {
  classId: ClassId;
  level: number;
  prestige: number;
  unlocked: Set<string>;
  onUnlock: (nodeId: string) => void;
}

export const TalentTreePanel: React.FC<TalentTreePanelProps> = ({ classId, level, prestige, unlocked, onUnlock }) => {
  const tree = TALENT_TREES[classId];
  if (!tree) return <div>Unknown class</div>;

  const total = totalTalentPointsAt(level, prestige);
  const spent = unlocked.size;
  const remaining = Math.max(0, total - spent);
  const overspent = Math.max(0, spent - total);

  const tiers: Record<number, typeof tree> = {};
  for (const node of tree) {
    if (!tiers[node.tier]) tiers[node.tier] = [];
    tiers[node.tier].push(node);
  }

  return (
    <div style={{ padding: 16, color: '#e2e8f0' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>🌟 Talent Tree — {classId.toUpperCase()}</h2>
        <div style={{ fontSize: 14, textAlign: 'right' }}>
          <strong>{remaining}</strong> / {total} points available · Prestige <strong>{prestige}</strong>
          {overspent > 0 && (
            <div style={{ fontSize: 11, color: '#fca5a5', marginTop: 4 }}>
              ⚠️ {spent} unlocked · over your budget by {overspent} (use Respec to refund)
            </div>
          )}
        </div>
      </div>

      {Object.entries(tiers).sort((a, b) => parseInt(a[0]) - parseInt(b[0])).map(([tier, nodes]) => {
        const tierNum = parseInt(tier);
        const tierMinPrestige = nodes[0]?.minPrestige || 0;
        const tierLocked = tierMinPrestige > prestige;
        const tierLabel = tierNum >= 8 ? `Tier ${tier} ✨ MYTHIC` : tierNum >= 6 ? `Tier ${tier} 🔮 PRESTIGE` : `Tier ${tier}`;
        return (
        <div key={tier} style={{ marginBottom: 16, opacity: tierLocked ? 0.55 : 1 }}>
          <h3 style={{ fontSize: 14, opacity: 0.85, margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>{tierLabel}</span>
            {tierMinPrestige > 0 && (
              <span style={{
                fontSize: 11,
                padding: '2px 8px',
                borderRadius: 12,
                background: tierLocked ? 'rgba(239, 68, 68, 0.15)' : 'rgba(168, 85, 247, 0.2)',
                color: tierLocked ? '#fca5a5' : '#c084fc',
                border: `1px solid ${tierLocked ? '#dc2626' : '#a855f7'}`,
                fontWeight: 'bold',
              }}>
                {tierLocked ? `🔒 Requires Prestige ${tierMinPrestige}` : `Prestige ${tierMinPrestige}+`}
              </span>
            )}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 8 }}>
            {nodes.map(node => {
              const isUnlocked = unlocked.has(node.id);
              const prestigeOk = !node.minPrestige || prestige >= node.minPrestige;
              const canUnlock = !isUnlocked && remaining > 0 && prestigeOk && canUnlockTalent(classId, node.id, unlocked, prestige);
              const isPrestigeLocked = !prestigeOk;
              return (
                <button
                  key={node.id}
                  disabled={!canUnlock && !isUnlocked}
                  onClick={() => canUnlock && onUnlock(node.id)}
                  title={isPrestigeLocked ? `Requires Prestige ${node.minPrestige}` : node.description}
                  style={{
                    background: isUnlocked
                      ? '#16a34a'
                      : isPrestigeLocked
                        ? 'rgba(127, 29, 29, 0.4)'
                        : canUnlock
                          ? '#1e40af'
                          : '#1e293b',
                    color: '#e2e8f0',
                    border: `1px solid ${
                      isUnlocked
                        ? '#22c55e'
                        : isPrestigeLocked
                          ? '#dc2626'
                          : canUnlock
                            ? '#3b82f6'
                            : '#334155'
                    }`,
                    borderRadius: 6,
                    padding: 10,
                    cursor: canUnlock ? 'pointer' : isUnlocked ? 'default' : 'not-allowed',
                    opacity: !canUnlock && !isUnlocked ? 0.55 : 1,
                    textAlign: 'left',
                  }}
                >
                  <div style={{ fontWeight: 'bold', fontSize: 13 }}>
                    {isUnlocked ? '✓ ' : isPrestigeLocked ? '🔒 ' : ''}{node.name}
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.85, marginTop: 4 }}>
                    {isPrestigeLocked ? `Requires Prestige ${node.minPrestige}` : node.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        );
      })}
    </div>
  );
};

export default React.memo(TalentTreePanel);
