import React from 'react';
import { ITEMS_DATABASE } from '../game/Items';
import type { Quest } from '../game/types';

interface QuestCardProps {
  quest: Quest;
  isActive: boolean;
  isCompleted: boolean;
  level: number;
  inventory: Record<string, number>;
  /**
   * Per-objective progress counters from `activeQuests[quest.id]`. Pass a
   * shared module-level empty array (not `[]`) when the quest has not been
   * started so React.memo can skip re-renders while the user idles.
   */
  progress: number[];
  onAccept: (questId: string) => void;
  onClaim: (questId: string) => void;
}

export const QuestCard: React.FC<QuestCardProps> = React.memo(({
  quest,
  isActive,
  isCompleted,
  level,
  inventory,
  progress,
  onAccept,
  onClaim,
}) => {
  let objectivesMetCount = 0;

  const renderedObjectives = quest.objectives.map((obj, idx) => {
    let current = 0;
    if (obj.type === 'defeat') {
      current = progress[idx] || 0;
    } else if (obj.type === 'gather') {
      current = inventory[obj.target] || 0;
    } else if (obj.type === 'level') {
      current = level;
    }

    const met = current >= obj.qtyRequired;
    if (met) objectivesMetCount++;

    const displayTarget = obj.target.replace('_', ' ');

    return (
      <div key={idx} style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '0.8rem',
        padding: '6px 8px',
        background: met ? 'rgba(34, 197, 94, 0.05)' : 'rgba(0, 0, 0, 0.2)',
        borderRadius: '4px',
        borderLeft: met ? '3px solid var(--c-green)' : '3px solid rgba(255,255,255,0.1)',
        color: met ? '#fff' : 'var(--c-text-muted)',
      }}>
        <span style={{ textTransform: 'capitalize' }}>
          {obj.type === 'defeat' ? `Defeat ${displayTarget}` : obj.type === 'gather' ? `Gather ${displayTarget}` : `Reach level ${obj.qtyRequired}`}
        </span>
        <span>{Math.min(current, obj.qtyRequired)} / {obj.qtyRequired}</span>
      </div>
    );
  });

  const allObjectivesMet = objectivesMetCount === quest.objectives.length;

  return (
    <div className="glass-panel" style={{
      padding: '20px',
      background: isCompleted ? 'rgba(34,197,94,0.02)' : 'rgba(0,0,0,0.3)',
      border: isCompleted ? '1px solid rgba(34,197,94,0.2)' : '1px solid var(--c-border)',
      borderRadius: '8px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: '0', fontSize: '1rem', fontWeight: 'bold', color: isCompleted ? 'var(--c-green)' : 'var(--c-gold)' }}>
          {quest.title}
        </h3>
        <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>Min Lvl {quest.minLevel}</span>
      </div>

      <p style={{ margin: '0', fontSize: '0.8rem', color: 'var(--c-text-muted)', lineHeight: '1.4' }}>
        {quest.description}
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {renderedObjectives}
      </div>

      <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px', marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', display: 'block' }}>Quest Rewards:</span>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '2px' }}>
            {(quest.rewards.gold || 0) > 0 && <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>+{(quest.rewards.gold || 0)}g</span>}
            {(quest.rewards.xp || 0) > 0 && <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#c084fc' }}>+{(quest.rewards.xp || 0)} XP</span>}
            {Object.entries(quest.rewards.items || {}).map(([iKey, qty]) => (
              <span key={iKey} style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'cyan' }}>
                +{Number(qty)} {ITEMS_DATABASE[iKey]?.name || iKey.replace('_', ' ')}
              </span>
            ))}
          </div>
        </div>

        <div>
          {isCompleted ? (
            <span style={{ fontSize: '0.75rem', color: 'var(--c-green)', fontWeight: 'bold' }}>✓ Completed</span>
          ) : isActive ? (
            allObjectivesMet ? (
              <button
                onClick={() => onClaim(quest.id)}
                className="btn"
                style={{
                  padding: '8px 16px',
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                  background: 'var(--c-green)',
                  color: '#000',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  boxShadow: '0 0 10px rgba(34, 197, 94, 0.4)',
                }}
              >
                Claim Reward 🎁
              </button>
            ) : (
              <button
                disabled
                style={{
                  padding: '8px 16px',
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                  background: 'rgba(255,255,255,0.05)',
                  color: 'var(--c-text-muted)',
                  border: 'none',
                  borderRadius: '4px',
                }}
              >
                In Progress
              </button>
            )
          ) : level >= quest.minLevel ? (
            <button
              onClick={() => onAccept(quest.id)}
              className="btn btn-primary"
              style={{
                padding: '8px 16px',
                fontSize: '0.75rem',
                fontWeight: 'bold',
              }}
            >
              Accept Quest 📜
            </button>
          ) : (
            <button
              disabled
              style={{
                padding: '8px 16px',
                fontSize: '0.75rem',
                fontWeight: 'bold',
                background: 'rgba(255,255,255,0.05)',
                color: 'var(--c-text-muted)',
                border: 'none',
                borderRadius: '4px',
              }}
            >
              Lvl {quest.minLevel} Required
            </button>
          )}
        </div>
      </div>
    </div>
  );
});

QuestCard.displayName = 'QuestCard';
