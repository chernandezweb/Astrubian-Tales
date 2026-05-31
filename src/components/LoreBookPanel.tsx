import React, { useMemo } from 'react';
import { buildLoreBook, loreBookProgress } from '../game/LoreBook';

interface LoreBookPanelProps {
  monstersKilled: Record<string, number>;
  almanaxCount: number;
  alignmentLevel: number;
  prestige: number;
  completedQuestIds: string[];
}

export const LoreBookPanel: React.FC<LoreBookPanelProps> = ({ monstersKilled, almanaxCount, alignmentLevel, prestige, completedQuestIds }) => {
  const entries = useMemo(
    () => buildLoreBook(monstersKilled, almanaxCount, alignmentLevel, prestige, completedQuestIds),
    [monstersKilled, almanaxCount, alignmentLevel, prestige, completedQuestIds]
  );
  const progress = useMemo(
    () => loreBookProgress(monstersKilled, almanaxCount, alignmentLevel, prestige, completedQuestIds),
    [monstersKilled, almanaxCount, alignmentLevel, prestige, completedQuestIds]
  );

  return (
    <div style={{ padding: 16, color: '#e2e8f0' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>📖 Lore Book</h2>
        <div style={{ fontSize: 14 }}>
          {progress.unlocked} / {progress.total} entries unlocked
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {entries.map(entry => (
          <div key={entry.id} style={{
            background: entry.unlocked ? '#0f172a' : '#1e293b',
            border: `1px solid ${entry.unlocked ? '#475569' : '#334155'}`,
            borderRadius: 6,
            padding: 12,
            opacity: entry.unlocked ? 1 : 0.5,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 22 }}>{entry.unlocked ? entry.emoji : '🔒'}</span>
              <strong>{entry.unlocked ? entry.title : '???'}</strong>
            </div>
            <div style={{ fontSize: 13, opacity: 0.85, fontStyle: 'italic' }}>
              {entry.unlocked ? entry.body : 'Discover this lore by progressing in the world.'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default React.memo(LoreBookPanel);
