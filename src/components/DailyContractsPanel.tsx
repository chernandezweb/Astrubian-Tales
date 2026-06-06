import React, { useMemo } from 'react';
import { getTodaysDailyContracts, getDailyContractRefreshIn } from '../game/DailyContracts';
import type { DailyContract } from '../game/DailyContracts';

interface DailyContractsPanelProps {
  acceptedContracts: string[];          // contract ids the player has accepted today
  completedContracts: string[];         // contract ids the player has completed today
  contractProgress: Record<string, number>; // contractId -> current progress (0..goal)
  onAccept: (contract: DailyContract) => void;
  onTurnIn: (contract: DailyContract) => void;
}

export const DailyContractsPanel: React.FC<DailyContractsPanelProps> = ({
  acceptedContracts,
  completedContracts,
  contractProgress,
  onAccept,
  onTurnIn,
}) => {
  const contracts = useMemo(() => getTodaysDailyContracts(), []);
  const refreshIn = useMemo(() => getDailyContractRefreshIn(), []);

  return (
    <div style={{ padding: 16, color: '#e2e8f0' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>📋 Daily Contracts</h2>
        <div style={{ fontSize: 12, opacity: 0.7 }}>Refreshes in {refreshIn}</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
        {contracts.map(c => {
          const accepted = acceptedContracts.includes(c.id);
          const completed = completedContracts.includes(c.id);
          const progress = contractProgress[c.id] || 0;
          const goal = c.qtyRequired || 1;
          const ratio = Math.min(1, progress / goal);
          return (
            <div key={c.id} style={{
              background: completed ? '#064e3b' : '#0f172a',
              border: `1px solid ${completed ? '#10b981' : '#334155'}`,
              borderRadius: 8,
              padding: 12,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 24 }}>{c.npcEmoji}</span>
                <strong>{c.title}</strong>
              </div>
              <div style={{ fontSize: 12, opacity: 0.85, marginBottom: 8 }}>
                <em>{c.npcName}:</em> Defeat {c.qtyRequired} {c.monsterType}.
              </div>
              <div style={{ background: '#1e293b', height: 8, borderRadius: 4, marginBottom: 8 }}>
                <div style={{
                  background: completed ? '#10b981' : '#3b82f6',
                  height: '100%',
                  width: `${ratio * 100}%`,
                  borderRadius: 4,
                  transition: 'width 0.3s',
                }} />
              </div>
              <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 8 }}>
                Progress: {progress} / {goal}
                {' · '}Reward: {c.rewardKamas} G, {c.rewardXp} XP
              </div>
              {!accepted && !completed && (
                <button onClick={() => onAccept(c)} style={btnPrimary}>Accept</button>
              )}
              {accepted && !completed && ratio < 1 && (
                <button disabled style={{ ...btnSecondary, cursor: 'not-allowed', opacity: 0.7 }}>
                  In progress
                </button>
              )}
              {accepted && !completed && ratio >= 1 && (
                <button onClick={() => onTurnIn(c)} style={btnSuccess}>Turn In</button>
              )}
              {completed && (
                <div style={{ color: '#10b981', fontSize: 12, fontWeight: 'bold' }}>✓ Completed</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const btnPrimary: React.CSSProperties = {
  background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 4, padding: '6px 12px', cursor: 'pointer', fontSize: 13, fontWeight: 'bold',
};
const btnSecondary: React.CSSProperties = {
  background: '#475569', color: '#e2e8f0', border: 'none', borderRadius: 4, padding: '6px 12px', cursor: 'pointer', fontSize: 13,
};
const btnSuccess: React.CSSProperties = {
  background: '#10b981', color: '#fff', border: 'none', borderRadius: 4, padding: '6px 12px', cursor: 'pointer', fontSize: 13, fontWeight: 'bold',
};

export default React.memo(DailyContractsPanel);
