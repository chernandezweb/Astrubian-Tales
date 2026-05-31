import React, { useMemo } from 'react';
import { EXPEDITIONS } from '../game/Expeditions';
import type { ExpeditionInstance, ExpeditionTemplate } from '../game/Expeditions';

interface ExpeditionsPanelProps {
  level: number;
  active: ExpeditionInstance[];
  onStart: (template: ExpeditionTemplate) => void;
  onResolve: (instance: ExpeditionInstance) => void;
}

export const ExpeditionsPanel: React.FC<ExpeditionsPanelProps> = ({ level, active, onStart, onResolve }) => {
  const now = Date.now();
  const formatTime = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  };

  const eligible = useMemo(() => EXPEDITIONS.filter(e => level >= e.minLevel), [level]);

  return (
    <div style={{ padding: 16, color: '#e2e8f0' }}>
      <h2 style={{ marginTop: 0 }}>🗺️ Expeditions</h2>

      {active.length > 0 && (
        <section style={{ marginBottom: 16 }}>
          <h3 style={{ fontSize: 14, opacity: 0.7, marginTop: 0 }}>Active</h3>
          {active.map(inst => {
            const tpl = EXPEDITIONS.find(t => t.id === inst.templateId);
            if (!tpl) return null;
            const remaining = Math.max(0, Math.floor((inst.finishesAt - now) / 1000));
            const ready = remaining === 0 && !inst.resolved;
            return (
              <div key={inst.startedAt} style={{
                background: ready ? '#064e3b' : '#0f172a',
                border: `1px solid ${ready ? '#10b981' : '#334155'}`,
                borderRadius: 6, padding: 10, marginBottom: 8,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <div>
                  <strong>{tpl.emoji} {tpl.name}</strong>
                  <div style={{ fontSize: 12, opacity: 0.85 }}>
                    {ready ? 'Ready to resolve!' : `Returns in ${formatTime(remaining)}`}
                  </div>
                </div>
                {ready && (
                  <button onClick={() => onResolve(inst)} style={btnPrimary}>Resolve</button>
                )}
              </div>
            );
          })}
        </section>
      )}

      <h3 style={{ fontSize: 14, opacity: 0.7 }}>Available</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
        {eligible.map(t => (
          <div key={t.id} style={{
            background: '#0f172a', border: '1px solid #334155',
            borderRadius: 8, padding: 12,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 24 }}>{t.emoji}</span>
              <strong>{t.name}</strong>
            </div>
            <div style={{ fontSize: 12, opacity: 0.85, marginBottom: 6 }}>{t.description}</div>
            <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 8 }}>
              Duration: {formatTime(t.durationSec)}
              {' · '}Success: {Math.round(t.successChance * 100)}%
              {' · '}Min Lv {t.minLevel}
            </div>
            <button onClick={() => onStart(t)} style={btnPrimary}>Send</button>
          </div>
        ))}
      </div>
    </div>
  );
};

const btnPrimary: React.CSSProperties = {
  background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 4, padding: '6px 12px', fontSize: 13, fontWeight: 'bold', cursor: 'pointer',
};

export default React.memo(ExpeditionsPanel);
