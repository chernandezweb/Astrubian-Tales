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
  const remaining = total - spent;

  const tiers: Record<number, typeof tree> = {};
  for (const node of tree) {
    if (!tiers[node.tier]) tiers[node.tier] = [];
    tiers[node.tier].push(node);
  }

  return (
    <div style={{ padding: 16, color: '#e2e8f0' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>🌟 Talent Tree — {classId.toUpperCase()}</h2>
        <div style={{ fontSize: 14 }}>
          <strong>{remaining}</strong> / {total} points available
        </div>
      </div>

      {Object.entries(tiers).sort((a, b) => parseInt(a[0]) - parseInt(b[0])).map(([tier, nodes]) => (
        <div key={tier} style={{ marginBottom: 16 }}>
          <h3 style={{ fontSize: 14, opacity: 0.7, margin: '0 0 8px 0' }}>Tier {tier}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 8 }}>
            {nodes.map(node => {
              const isUnlocked = unlocked.has(node.id);
              const canUnlock = !isUnlocked && remaining > 0 && canUnlockTalent(classId, node.id, unlocked);
              return (
                <button
                  key={node.id}
                  disabled={!canUnlock && !isUnlocked}
                  onClick={() => canUnlock && onUnlock(node.id)}
                  title={node.description}
                  style={{
                    background: isUnlocked ? '#16a34a' : canUnlock ? '#1e40af' : '#1e293b',
                    color: '#e2e8f0',
                    border: `1px solid ${isUnlocked ? '#22c55e' : canUnlock ? '#3b82f6' : '#334155'}`,
                    borderRadius: 6,
                    padding: 10,
                    cursor: canUnlock ? 'pointer' : isUnlocked ? 'default' : 'not-allowed',
                    opacity: !canUnlock && !isUnlocked ? 0.55 : 1,
                    textAlign: 'left',
                  }}
                >
                  <div style={{ fontWeight: 'bold', fontSize: 13 }}>
                    {isUnlocked ? '✓ ' : ''}{node.name}
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.85, marginTop: 4 }}>
                    {node.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default TalentTreePanel;
