import React from 'react';
import { X, Shield, Star, Footprints, Eye } from 'lucide-react';

interface BaseStats {
  vitality: number;
  strength: number;
  intelligence: number;
  agility: number;
  chance: number;
  wisdom: number;
}

interface CharacterSheetProps {
  player: {
    className: string;
    level: number;
    xp: number;
    xpNeeded: number;
    hp: number;
    maxHp: number;
    ap: number;
    mp: number;
    gold: number;
    avatar: string;
    baseStats: BaseStats;
    gearStats: BaseStats; // stats gained from worn items
    statPoints: number;
  };
  onClose: () => void;
  onAllocateStat: (statName: keyof BaseStats) => void;
  onResetStats?: () => void;
}

export const CharacterSheet: React.FC<CharacterSheetProps> = ({
  player,
  onClose,
  onAllocateStat,
  onResetStats,
}) => {
  const statsKeys: { key: keyof BaseStats; label: string; desc: string; icon: string }[] = [
    { key: 'vitality', label: 'Vitality', desc: 'Increases Maximum HP (+2 HP per point)', icon: '❤️' },
    { key: 'strength', label: 'Strength', desc: 'Boosts Earth & Neutral damage (+1% per point)', icon: '🪨' },
    { key: 'intelligence', label: 'Intelligence', desc: 'Boosts Fire damage & Healing (+1% per point)', icon: '🔥' },
    { key: 'agility', label: 'Agility', desc: 'Boosts Air damage (+1% per point)', icon: '💨' },
    { key: 'chance', label: 'Chance', desc: 'Boosts Water damage (+1% per point)', icon: '💧' },
    { key: 'wisdom', label: 'Wisdom', desc: 'Boosts experience gained from combat (+1% per point)', icon: '🦉' },
  ];

  let spriteKey = player.className.toLowerCase();
  if (spriteKey !== 'iop' && spriteKey !== 'cra' && spriteKey !== 'eniripsa') {
    if (player.avatar === '🛡️') spriteKey = 'iop';
    else if (player.avatar === '🏹') spriteKey = 'cra';
    else if (player.avatar === '🧚') spriteKey = 'eniripsa';
  }

  return (
    <div className="game-panel character-sheet">
      <div className="panel-header">
        <div className="panel-title">👤 Character Sheet</div>
        <button className="panel-close-btn" onClick={onClose}><X size={18} /></button>
      </div>

      <div className="panel-body">
        {/* Class details */}
        <div className="sheet-class-header">
          <div className="sheet-avatar" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#1e293b', border: '2px solid var(--c-gold)', width: '56px', height: '56px', borderRadius: '8px' }}>
            {spriteKey ? (
              <img src={`/assets/${spriteKey}.png`} alt={player.className} loading="lazy" decoding="async" style={{ width: '44px', height: '44px', objectFit: 'contain' }} />
            ) : (
              player.avatar
            )}
          </div>
          <div className="sheet-meta">
            <h2>{player.className}</h2>
            <div className="sheet-level">Level {player.level}</div>
            <div className="sheet-gold">💰 {player.gold} Gold</div>
          </div>
        </div>

        {/* Combat Stats Grid */}
        <div className="sheet-combat-stats">
          <h3>Combat stats</h3>
          <div className="combat-stats-grid">
            <div className="c-stat-card">
              <Shield size={16} color="#ef4444" />
              <div className="stat-lbl">Health</div>
              <div className="stat-val">{player.hp} / {player.maxHp}</div>
            </div>
            <div className="c-stat-card">
              <Star size={16} color="#3b82f6" />
              <div className="stat-lbl">Action Points</div>
              <div className="stat-val">{player.ap} AP</div>
            </div>
            <div className="c-stat-card">
              <Footprints size={16} color="#22c55e" />
              <div className="stat-lbl">Movement Points</div>
              <div className="stat-val">{player.mp} MP</div>
            </div>
            <div className="c-stat-card">
              <Eye size={16} color="#ca8a04" />
              <div className="stat-lbl">Wisdom Bonus</div>
              <div className="stat-val">+{player.baseStats.wisdom + player.gearStats.wisdom}% XP</div>
            </div>
          </div>
        </div>

        {/* Characteristics (Base & Gear) */}
        <div className="sheet-characteristics">
          <div className="char-header-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <h3>Characteristics</h3>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              {onResetStats && (
                <button
                  onClick={onResetStats}
                  style={{
                    background: 'rgba(239, 68, 68, 0.15)',
                    border: '1px solid rgba(239, 68, 68, 0.35)',
                    color: '#f87171',
                    padding: '3px 8px',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = '#ef4444';
                    e.currentTarget.style.color = '#fff';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)';
                    e.currentTarget.style.color = '#f87171';
                  }}
                >
                  Reset Stats
                </button>
              )}
              {player.statPoints > 0 && (
                <span className="points-indicator" style={{ margin: 0 }}>
                  ✨ {player.statPoints} Points Available
                </span>
              )}
            </div>
          </div>

          <div className="stats-list">
            {statsKeys.map(({ key, label, desc, icon }) => {
              const base = player.baseStats[key];
              const gear = player.gearStats[key] || 0;
              const total = base + gear;

              return (
                <div key={key} className="stat-row" title={desc}>
                  <div className="stat-name-label">
                    <span className="stat-icon-emoji">{icon}</span>
                    <span className="stat-label-text">{label}</span>
                  </div>
                  
                  <div className="stat-number-display">
                    <span className="stat-total">{total}</span>
                    <span className="stat-breakdown">
                      ({base} base {gear > 0 ? `+ ${gear} gear` : ''})
                    </span>
                  </div>

                  {player.statPoints > 0 && (
                    <button
                      className="allocate-btn"
                      onClick={() => onAllocateStat(key)}
                      title={`Add 1 point to ${label}`}
                    >
                      +
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
export default CharacterSheet;
