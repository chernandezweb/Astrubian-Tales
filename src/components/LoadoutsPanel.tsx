import React, { useMemo, useState } from 'react';
import type { Loadout } from '../game/Loadouts';
import { MAX_LOADOUTS, SUGGEST_STAT_KEYS, type SuggestStatKey } from '../game/Loadouts';

interface LoadoutsPanelProps {
  loadouts: Loadout[];
  onClose: () => void;
  onSaveCurrent: (name: string, emoji?: string) => void;
  onOverwrite: (id: string) => void;
  onApply: (id: string) => void;
  onRename: (id: string, newName: string) => void;
  onDelete: (id: string) => void;
  /** Optional: when present, renders the "Suggest best loadout" row. */
  onSuggest?: (target: SuggestStatKey) => void;
}

const SLOT_LABELS: Record<string, string> = {
  hat: '🎩', cloak: '🧥', weapon: '⚔️', shield: '🛡️', ring: '💍', ring2: '💍', amulet: '📿', boots: '🥾', belt: '🎗️',
  dofus1: '🥚', dofus2: '🥚', dofus3: '🥚', dofus4: '🥚', dofus5: '🥚', dofus6: '🥚',
};

const EMOJI_CHOICES = ['⚔️', '🛡️', '✨', '🌾', '🔥', '💧', '💨', '🪨', '🎯', '💀'];

export const LoadoutsPanel: React.FC<LoadoutsPanelProps> = ({
  loadouts,
  onClose,
  onSaveCurrent,
  onOverwrite,
  onApply,
  onRename,
  onDelete,
  onSuggest,
}) => {
  const [newName, setNewName] = useState('');
  const [newEmoji, setNewEmoji] = useState('⚔️');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [suggestTarget, setSuggestTarget] = useState<SuggestStatKey>('strength');

  const atCap = loadouts.length >= MAX_LOADOUTS;

  const sorted = useMemo(
    () => [...loadouts].sort((a, b) => b.updatedAt - a.updatedAt),
    [loadouts]
  );

  const handleSaveClick = () => {
    if (atCap) return;
    const trimmed = newName.trim();
    if (!trimmed) return;
    onSaveCurrent(trimmed, newEmoji);
    setNewName('');
  };

  return (
    <div
      role="dialog"
      aria-label="Gear loadouts"
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.7)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 9000,
      }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#0f172a',
          color: '#e2e8f0',
          padding: 24,
          borderRadius: 12,
          width: 560,
          maxWidth: '94vw',
          maxHeight: '88vh',
          overflowY: 'auto',
          border: '1px solid #334155',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 22 }}>🎽 Gear Loadouts</h2>
          <button aria-label="Close loadouts" onClick={onClose} style={btnSecondary}>✕</button>
        </div>

        <div style={{ marginBottom: 18, padding: 12, background: '#1e293b', borderRadius: 8, border: '1px solid #334155' }}>
          <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 8 }}>
            Save your current gear as a preset, then one-click swap later.
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              value={newEmoji}
              onChange={e => setNewEmoji(e.target.value)}
              style={{ ...inputStyle, width: 64, fontSize: 18, textAlign: 'center' }}
              aria-label="Loadout icon"
            >
              {EMOJI_CHOICES.map(e => (
                <option key={e} value={e}>{e}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Preset name (e.g. Farming)"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              maxLength={24}
              style={{ ...inputStyle, flex: 1, minWidth: 160 }}
              aria-label="New loadout name"
            />
            <button
              onClick={handleSaveClick}
              disabled={atCap || !newName.trim()}
              style={btnPrimary(atCap || !newName.trim())}
            >
              💾 Save current
            </button>
          </div>
          {atCap && (
            <div style={{ fontSize: 12, color: '#fbbf24', marginTop: 8 }}>
              Cap reached ({MAX_LOADOUTS}). Delete one to add a new preset.
            </div>
          )}
          {onSuggest && (
            <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #334155', display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ fontSize: 12, opacity: 0.8 }}>✨ Auto-build:</div>
              <select
                value={suggestTarget}
                onChange={e => setSuggestTarget(e.target.value as SuggestStatKey)}
                style={{ ...inputStyle, width: 'auto' }}
                aria-label="Target stat for suggestion"
              >
                {SUGGEST_STAT_KEYS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <button
                style={btnSecondary}
                onClick={() => onSuggest(suggestTarget)}
                title="Equip the best item per slot from your bag for the chosen stat. You can still Save afterwards to keep the build."
              >
                🧠 Suggest
              </button>
              <div style={{ fontSize: 11, opacity: 0.6, flexBasis: '100%' }}>
                Equips the best item per slot from your inventory for the chosen stat. Save the result above to keep it.
              </div>
            </div>
          )}
        </div>

        {sorted.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 32, opacity: 0.6 }}>
            No loadouts yet. Equip your gear, then save it above.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {sorted.map(l => {
              const filledSlots = Object.values(l.slots).filter(Boolean).length;
              const isRenaming = renamingId === l.id;
              return (
                <div
                  key={l.id}
                  style={{
                    padding: 12,
                    background: '#1e293b',
                    borderRadius: 8,
                    border: '1px solid #334155',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <span style={{ fontSize: 22 }}>{l.emoji || '🎽'}</span>
                    {isRenaming ? (
                      <>
                        <input
                          type="text"
                          value={renameValue}
                          maxLength={24}
                          autoFocus
                          onChange={e => setRenameValue(e.target.value)}
                          style={{ ...inputStyle, flex: 1 }}
                          aria-label="Rename loadout"
                        />
                        <button
                          style={btnSecondary}
                          onClick={() => {
                            const v = renameValue.trim();
                            if (v) onRename(l.id, v);
                            setRenamingId(null);
                          }}
                        >
                          ✔
                        </button>
                        <button style={btnSecondary} onClick={() => setRenamingId(null)}>✕</button>
                      </>
                    ) : (
                      <>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600 }}>{l.name}</div>
                          <div style={{ fontSize: 11, opacity: 0.6 }}>
                            {filledSlots}/12 slots
                          </div>
                        </div>
                        <button
                          style={btnSecondary}
                          aria-label={`Rename ${l.name}`}
                          onClick={() => {
                            setRenamingId(l.id);
                            setRenameValue(l.name);
                          }}
                        >
                          ✏️
                        </button>
                      </>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 10 }}>
                    {Object.entries(l.slots).map(([slot, baseId]) => (
                      <span
                        key={slot}
                        title={`${slot}: ${baseId || 'empty'}`}
                        style={{
                          fontSize: 14,
                          padding: '2px 6px',
                          borderRadius: 4,
                          background: baseId ? '#334155' : 'transparent',
                          color: baseId ? '#e2e8f0' : '#64748b',
                          border: '1px solid #334155',
                        }}
                      >
                        {SLOT_LABELS[slot] || '•'}
                      </span>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button style={btnPrimary(false)} onClick={() => onApply(l.id)}>
                      ⚡ Equip
                    </button>
                    <button style={btnSecondary} onClick={() => onOverwrite(l.id)}>
                      🔄 Overwrite
                    </button>
                    <button
                      style={{ ...btnSecondary, color: '#f87171', borderColor: '#7f1d1d' }}
                      onClick={() => onDelete(l.id)}
                    >
                      🗑 Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const inputStyle: React.CSSProperties = {
  padding: '6px 10px',
  background: '#0b1220',
  color: '#e2e8f0',
  border: '1px solid #334155',
  borderRadius: 6,
  fontSize: 14,
};

const btnPrimary = (disabled: boolean): React.CSSProperties => ({
  padding: '6px 12px',
  background: disabled ? '#334155' : '#2563eb',
  color: disabled ? '#94a3b8' : '#fff',
  border: 'none',
  borderRadius: 6,
  cursor: disabled ? 'not-allowed' : 'pointer',
  fontWeight: 600,
  fontSize: 13,
});

const btnSecondary: React.CSSProperties = {
  padding: '6px 12px',
  background: '#1e293b',
  color: '#e2e8f0',
  border: '1px solid #334155',
  borderRadius: 6,
  cursor: 'pointer',
  fontSize: 13,
};

export default React.memo(LoadoutsPanel);
