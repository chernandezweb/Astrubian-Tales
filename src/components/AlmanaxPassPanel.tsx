import React, { useMemo } from 'react';
import {
  ALMANAX_PASS_REWARDS,
  almanaxPassLevel,
  getTodaysAlmanaxMissions,
  PREMIUM_PASS_COST_KAMAS,
  PREMIUM_PASS_COST_ALMATOKENS,
} from '../game/AlmanaxPass';
import type { AlmanaxMission } from '../game/AlmanaxPass';

interface AlmanaxPassPanelProps {
  almapointsTotal: number;
  premiumUnlocked: boolean;
  missionProgress: Record<string, number>; // missionId -> progress
  claimedRewards: number[];                 // levels claimed in free track
  claimedPremiumRewards: number[];
  kamas: number;
  almatokens: number;
  onClaimMission: (mission: AlmanaxMission) => void;
  onClaimReward: (level: number, premium: boolean) => void;
  onUpgradePremiumWithKamas: () => void;
  onUpgradePremiumWithAlmatokens: () => void;
}

export const AlmanaxPassPanel: React.FC<AlmanaxPassPanelProps> = ({
  almapointsTotal,
  premiumUnlocked,
  missionProgress,
  claimedRewards,
  claimedPremiumRewards,
  kamas,
  almatokens,
  onClaimMission,
  onClaimReward,
  onUpgradePremiumWithKamas,
  onUpgradePremiumWithAlmatokens,
}) => {
  const missions = useMemo(() => getTodaysAlmanaxMissions(), []);
  const currentLevel = almanaxPassLevel(almapointsTotal);

  return (
    <div style={{ padding: 16, color: '#e2e8f0' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <h2 style={{ margin: 0 }}>📅 Almanax Pass — Level {currentLevel} / 30</h2>
          <div style={{ fontSize: 13, opacity: 0.7 }}>{almapointsTotal} Almapoints earned</div>
        </div>
        {!premiumUnlocked && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              disabled={kamas < PREMIUM_PASS_COST_KAMAS}
              onClick={onUpgradePremiumWithKamas}
              style={btnUpgrade}
            >
              💎 Premium ({PREMIUM_PASS_COST_KAMAS.toLocaleString()} G)
            </button>
            <button
              disabled={almatokens < PREMIUM_PASS_COST_ALMATOKENS}
              onClick={onUpgradePremiumWithAlmatokens}
              style={btnUpgrade}
            >
              💎 Premium ({PREMIUM_PASS_COST_ALMATOKENS} 🪙)
            </button>
          </div>
        )}
      </div>

      <h3 style={{ marginTop: 0 }}>📜 Today's Missions</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 8, marginBottom: 16 }}>
        {missions.map(m => {
          const progress = missionProgress[m.id] || 0;
          const ratio = Math.min(1, progress / m.qty);
          const completed = ratio >= 1;
          return (
            <div key={m.id} style={{
              background: completed ? '#064e3b' : '#0f172a',
              border: `1px solid ${completed ? '#10b981' : '#334155'}`,
              borderRadius: 6, padding: 10,
            }}>
              <div style={{ fontSize: 13, fontWeight: 'bold', marginBottom: 4 }}>{m.description}</div>
              <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 6 }}>
                +{m.almapointsReward} Almapoints
              </div>
              <div style={{ background: '#1e293b', height: 6, borderRadius: 3, marginBottom: 6 }}>
                <div style={{
                  background: completed ? '#10b981' : '#3b82f6',
                  height: '100%', width: `${ratio * 100}%`, borderRadius: 3,
                }} />
              </div>
              <div style={{ fontSize: 11, opacity: 0.7 }}>
                {progress} / {m.qty}
              </div>
              {completed && (
                <button onClick={() => onClaimMission(m)} style={btnClaim}>Claim</button>
              )}
            </div>
          );
        })}
      </div>

      <h3>🏆 Reward Track</h3>
      <div style={{ overflowX: 'auto', display: 'flex', gap: 8, paddingBottom: 8 }}>
        {ALMANAX_PASS_REWARDS.map(r => {
          const reached = currentLevel >= r.level;
          const claimedFree = claimedRewards.includes(r.level);
          const claimedPrem = claimedPremiumRewards.includes(r.level);
          return (
            <div key={r.level} style={{
              minWidth: 130,
              background: reached ? '#0f172a' : '#1e293b',
              border: `1px solid ${reached ? '#475569' : '#334155'}`,
              borderRadius: 6, padding: 8,
              opacity: reached ? 1 : 0.5,
            }}>
              <div style={{ fontWeight: 'bold', fontSize: 12, marginBottom: 6, textAlign: 'center' }}>
                Level {r.level}
              </div>
              <div style={{ fontSize: 11, marginBottom: 4 }}>
                Free: {r.freeReward?.gold ? `${r.freeReward.gold} G ` : ''}
                {r.freeReward?.xp ? `+${r.freeReward.xp} XP ` : ''}
                {r.freeReward?.item ? `${r.freeReward.qty}× ${r.freeReward.item}` : ''}
              </div>
              {reached && !claimedFree && (
                <button onClick={() => onClaimReward(r.level, false)} style={btnClaimSm}>Claim</button>
              )}
              {claimedFree && <div style={{ fontSize: 10, color: '#10b981' }}>✓ Free claimed</div>}
              {premiumUnlocked && (
                <>
                  <div style={{ fontSize: 11, marginTop: 6, color: '#fbbf24' }}>
                    💎 Premium: {r.premiumReward?.gold ? `${r.premiumReward.gold} G ` : ''}
                    {r.premiumReward?.xp ? `+${r.premiumReward.xp} XP ` : ''}
                    {r.premiumReward?.item ? `${r.premiumReward.qty}× ${r.premiumReward.item}` : ''}
                  </div>
                  {reached && !claimedPrem && (
                    <button onClick={() => onClaimReward(r.level, true)} style={btnClaimGold}>Claim 💎</button>
                  )}
                  {claimedPrem && <div style={{ fontSize: 10, color: '#fbbf24' }}>✓ Premium claimed</div>}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const btnUpgrade: React.CSSProperties = {
  background: '#7c3aed', color: '#fff', border: 'none', borderRadius: 4, padding: '6px 12px', fontSize: 13, fontWeight: 'bold', cursor: 'pointer',
};
const btnClaim: React.CSSProperties = {
  background: '#10b981', color: '#fff', border: 'none', borderRadius: 4, padding: '4px 10px', fontSize: 12, fontWeight: 'bold', cursor: 'pointer', marginTop: 4, width: '100%',
};
const btnClaimSm: React.CSSProperties = {
  background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 4, padding: '4px 8px', fontSize: 11, fontWeight: 'bold', cursor: 'pointer', width: '100%',
};
const btnClaimGold: React.CSSProperties = {
  background: '#fbbf24', color: '#0f172a', border: 'none', borderRadius: 4, padding: '4px 8px', fontSize: 11, fontWeight: 'bold', cursor: 'pointer', width: '100%', marginTop: 4,
};

export default React.memo(AlmanaxPassPanel);
