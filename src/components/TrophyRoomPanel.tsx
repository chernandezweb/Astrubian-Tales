import React, { useMemo } from 'react';
import { computeTrophies, computeTrophyScore, trophyRankFor, trophyRankLabel } from '../game/TrophyRoom';
import type { TrophyRank } from '../game/TrophyRoom';

interface TrophyRoomPanelProps {
  monstersKilled: Record<string, number>;
}

export const TrophyRoomPanel: React.FC<TrophyRoomPanelProps> = ({ monstersKilled }) => {
  const trophies = useMemo(() => computeTrophies(monstersKilled), [monstersKilled]);
  const score = useMemo(() => computeTrophyScore(trophies), [trophies]);

  const grouped: Record<TrophyRank, typeof trophies> = {
    none: [], bronze: [], silver: [], gold: [], platinum: [], diamond: [],
  };
  for (const t of trophies) {
    const rank = trophyRankFor(t.killCount);
    grouped[rank].push(t);
  }

  return (
    <div style={{ padding: 16, color: '#e2e8f0' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>🏆 Trophy Room</h2>
        <div>Score: <strong>{score}</strong></div>
      </div>

      {(['diamond', 'platinum', 'gold', 'silver', 'bronze', 'none'] as TrophyRank[]).map(rank => {
        const list = grouped[rank];
        if (list.length === 0) return null;
        return (
          <section key={rank} style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 14, opacity: 0.8, margin: '0 0 8px 0', textTransform: 'capitalize' }}>
              {trophyRankLabel(rank)} {rank} ({list.length})
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 8 }}>
              {list.map(t => (
                <div key={t.monsterType} style={{
                  background: '#0f172a', border: '1px solid #334155',
                  borderRadius: 6, padding: 10,
                }}>
                  <div style={{ fontSize: 24, marginBottom: 4 }}>{t.monster.avatar || '👹'}</div>
                  <div style={{ fontWeight: 'bold', fontSize: 13 }}>{t.monster.name}</div>
                  <div style={{ fontSize: 12, opacity: 0.7 }}>Kills: {t.killCount}</div>
                </div>
              ))}
            </div>
          </section>
        );
      })}

      {trophies.length === 0 && (
        <p style={{ opacity: 0.6 }}>No trophies yet — defeat bosses to earn them.</p>
      )}
    </div>
  );
};

export default React.memo(TrophyRoomPanel);
