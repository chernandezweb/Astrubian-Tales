import React from 'react';
import { DAILY_LOGIN_LADDER, isDailyLoginAvailable, tickDailyLogin, type DailyLoginState } from '../game/DailyLogin';

interface LoginStreakPanelProps {
  open: boolean;
  onClose: () => void;
  state: DailyLoginState | null;
  onClaim: (reward: { kamas?: number; xp?: number; item?: string; qty?: number }, newState: DailyLoginState) => void;
}

/**
 * Stamp-card UI for the 7-day login streak. The state itself lives in
 * App.tsx via localStorage (keyed per character); this component just
 * renders the ladder and emits onClaim when the player claims today.
 */
const LoginStreakPanel: React.FC<LoginStreakPanelProps> = ({ open, onClose, state, onClaim }) => {
  if (!open) return null;
  const available = isDailyLoginAvailable(state);
  const currentStreak = state?.streak ?? 0;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Daily login streak"
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
        zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="glass-panel"
        style={{ maxWidth: 720, width: '100%', padding: 24, borderRadius: 12, color: '#e2e8f0' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>🎁 Daily Login Streak</h2>
          <button onClick={onClose} style={closeBtnStyle} aria-label="Close">✕</button>
        </div>
        <p style={{ marginTop: 0, fontSize: 13, opacity: 0.8 }}>
          Log in each day to walk the ladder. Miss a day and your streak resets to day 1.
          Current streak: <strong>{currentStreak}</strong> / 7.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, marginBottom: 16 }}>
          {DAILY_LOGIN_LADDER.map(reward => {
            const isClaimed = reward.day <= currentStreak;
            const isToday = available && reward.day === Math.min(7, currentStreak + 1);
            const isPending = !isClaimed && !isToday;
            return (
              <div
                key={reward.day}
                style={{
                  padding: '10px 6px',
                  borderRadius: 8,
                  textAlign: 'center',
                  background: isClaimed ? 'rgba(34, 197, 94, 0.12)' : isToday ? 'rgba(251, 191, 36, 0.15)' : 'rgba(30, 41, 59, 0.5)',
                  border: `1px solid ${isClaimed ? '#22c55e' : isToday ? '#fbbf24' : '#334155'}`,
                  opacity: isPending ? 0.6 : 1,
                  position: 'relative',
                }}
              >
                <div style={{ fontSize: 10, color: isClaimed ? '#22c55e' : isToday ? '#fbbf24' : '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase' }}>
                  Day {reward.day}
                </div>
                <div style={{ fontSize: 26, margin: '4px 0' }}>{reward.emoji}</div>
                <div style={{ fontSize: 10, opacity: 0.8, lineHeight: 1.2 }}>{reward.description}</div>
                {isClaimed && (
                  <div style={{ position: 'absolute', top: 4, right: 6, fontSize: 12 }}>✅</div>
                )}
              </div>
            );
          })}
        </div>
        {available ? (
          <button
            onClick={() => {
              const result = tickDailyLogin(state);
              if (!result) return;
              onClaim(result.reward.payload, result.newState);
            }}
            style={primaryBtnStyle}
          >
            Claim today's reward
          </button>
        ) : (
          <div style={{ padding: 12, background: 'rgba(34, 197, 94, 0.08)', border: '1px solid #166534', borderRadius: 6, fontSize: 13, textAlign: 'center' }}>
            ✅ Already claimed today. Come back tomorrow to continue the streak!
          </div>
        )}
      </div>
    </div>
  );
};

const closeBtnStyle: React.CSSProperties = {
  background: 'transparent', border: '1px solid #475569', color: '#cbd5e1',
  borderRadius: 4, padding: '4px 10px', cursor: 'pointer', fontSize: 14,
};
const primaryBtnStyle: React.CSSProperties = {
  background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 6,
  padding: '10px 16px', fontWeight: 'bold', cursor: 'pointer', width: '100%', fontSize: 14,
};

export default React.memo(LoginStreakPanel);
