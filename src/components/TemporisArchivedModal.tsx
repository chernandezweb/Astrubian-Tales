import React from 'react';
import { CLASSES } from '../game/Classes';
import { ItemIcon } from './ItemIcon';
import type { IdleCharacterData } from '../game/CharacterPersistence';

interface TemporisArchivedModalProps {
  isOpen: boolean;
  onClose: () => void;
  character: IdleCharacterData | null;
  onDeleteCharacter?: (charId: string) => void;
}

export const TemporisArchivedModal: React.FC<TemporisArchivedModalProps> = ({
  isOpen,
  onClose,
  character,
  onDeleteCharacter
}) => {
  if (!isOpen || !character) return null;

  const cls = CLASSES[character.class_name];
  const seasonNum = character.friends?.temporisSeason || 1;
  const tempotons = character.friends?.tempotons || 0;
  const achievementsCount = character.friends?.completedAchievements?.length || 0;
  const equipment = character.equipment || {};

  return (
    <div className="modal-backdrop" style={{ zIndex: 10000 }}>
      <div
        className="glass-panel"
        style={{
          width: 'calc(100vw - 20px)',
          maxWidth: '520px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          padding: 0,
          borderRadius: '16px',
          border: '1px solid rgba(245, 158, 11, 0.4)',
          overflow: 'hidden',
          boxShadow: '0 20px 50px rgba(0,0,0,0.8)'
        }}
      >
        {/* Header */}
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.25) 0%, rgba(30, 20, 10, 0.95) 100%)',
            padding: '14px 16px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '10px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                border: `2px solid ${cls?.color || '#f59e0b'}`,
                overflow: 'hidden',
                background: '#0f172a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              {cls?.img ? (
                <img src={cls.img} alt={character.class_name} loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontSize: '1.3rem' }}>⚔️</span>
              )}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0, color: '#fff', fontSize: '1.05rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {character.name}
                </h3>
                <span
                  style={{
                    fontSize: '0.65rem',
                    background: 'rgba(245, 158, 11, 0.2)',
                    color: '#f59e0b',
                    padding: '1px 6px',
                    borderRadius: '8px',
                    border: '1px solid #f59e0b',
                    whiteSpace: 'nowrap'
                  }}
                >
                  🏆 HALL OF FAME
                </span>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#cbd5e1', marginTop: '2px' }}>
                Level {character.level} • {cls?.name || character.class_name} • Temporis Season {seasonNum}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              border: 'none',
              color: '#cbd5e1',
              cursor: 'pointer',
              borderRadius: '8px',
              padding: '6px 10px',
              fontSize: '1rem',
              flexShrink: 0
            }}
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '16px 14px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Explanation Box */}
          <div
            style={{
              background: 'rgba(245, 158, 11, 0.1)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
              borderRadius: '10px',
              padding: '10px 14px',
              fontSize: '0.78rem',
              color: '#cbd5e1',
              lineHeight: 1.35
            }}
          >
            🏛️ <strong>Season Concluded:</strong> This character completed their Temporis rush and has been permanently immortalized in the Hall of Fame. They cannot enter the live world, but their stats, gear, and Tempotons are preserved.
          </div>

          {/* Stats Summary */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
            <div style={statBoxStyle}>
              <div style={{ fontSize: '0.68rem', color: '#94a3b8' }}>Final Level</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#38bdf8' }}>{character.level}</div>
            </div>

            <div style={statBoxStyle}>
              <div style={{ fontSize: '0.68rem', color: '#94a3b8' }}>Tempotons Earned</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#f59e0b' }}>{tempotons} ⚡</div>
            </div>

            <div style={statBoxStyle}>
              <div style={{ fontSize: '0.68rem', color: '#94a3b8' }}>Final Kamas</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#fbbf24' }}>🪙 {(character.gold || 0).toLocaleString()}</div>
            </div>
          </div>

          {/* Attributes */}
          <div style={{ background: 'rgba(15, 23, 42, 0.6)', borderRadius: '10px', padding: '12px' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '6px', fontWeight: 'bold' }}>
              Base Attributes At End Of Season
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(75px, 1fr))', gap: '6px', fontSize: '0.78rem' }}>
              <div>❤️ Vit: <strong>{character.base_stats?.vitality || 0}</strong></div>
              <div>💪 Str: <strong>{character.base_stats?.strength || 0}</strong></div>
              <div>🧠 Int: <strong>{character.base_stats?.intelligence || 0}</strong></div>
              <div>💨 Agi: <strong>{character.base_stats?.agility || 0}</strong></div>
              <div>💧 Cha: <strong>{character.base_stats?.chance || 0}</strong></div>
              <div>🦉 Wis: <strong>{character.base_stats?.wisdom || 0}</strong></div>
            </div>
          </div>

          {/* Equipment Showcase */}
          <div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '6px', fontWeight: 'bold' }}>
              Final Gear Loadout
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {['weapon', 'hat', 'cloak', 'amulet', 'ring', 'ring2', 'belt', 'boots', 'shield'].map(slot => {
                const item = equipment[slot];
                const itemId = typeof item === 'string' ? item : item?.id;
                return (
                  <div
                    key={slot}
                    style={{
                      width: '40px',
                      height: '40px',
                      background: 'rgba(15, 23, 42, 0.8)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative'
                    }}
                    title={`${slot}: ${itemId || 'Empty'}`}
                  >
                    {itemId ? (
                      <ItemIcon slot={slot} itemId={itemId.split('-')[0]} size={26} />
                    ) : (
                      <span style={{ fontSize: '0.62rem', color: '#475569', textTransform: 'capitalize' }}>
                        {slot.slice(0, 3)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>


          {/* Delete Option */}
          {onDeleteCharacter && character.id && (
            <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '14px', textAlign: 'right' }}>
              <button
                onClick={() => {
                  if (confirm(`Delete archived character ${character.name}? Their record will be removed from your list.`)) {
                    onDeleteCharacter(character.id!);
                    onClose();
                  }
                }}
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  color: '#ef4444',
                  padding: '6px 14px',
                  borderRadius: '6px',
                  fontSize: '0.78rem',
                  cursor: 'pointer'
                }}
              >
                Delete Archived Record
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const statBoxStyle: React.CSSProperties = {
  background: 'rgba(15, 23, 42, 0.6)',
  border: '1px solid rgba(255, 255, 255, 0.08)',
  borderRadius: '8px',
  padding: '10px',
  textAlign: 'center'
};
