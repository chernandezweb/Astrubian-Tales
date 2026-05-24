import React from 'react';
import { Spell } from '../game/Spells';
import { Compass, Swords, User, Briefcase, ShoppingBag, Award, Users } from 'lucide-react';

interface BottomBarProps {
  player: {
    hp: number;
    maxHp: number;
    ap: number;
    mp: number;
    level: number;
    xp: number;
    xpNeeded: number;
    gold: number;
    className: string;
  };
  spells: Spell[];
  selectedSpell: Spell | null;
  onSelectSpell: (spell: Spell | null) => void;
  gameState: 'exploration' | 'placement' | 'combat';
  combatTurn: 'player' | string | null;
  cooldowns: Record<string, number>;
  onReady: () => void;
  onEndTurn: () => void;
  onAbandon: () => void;
  isReady: boolean;
  onToggleStats: () => void;
  onToggleInventory: () => void;
  onToggleShop: () => void;
  onToggleQuests: () => void;
  onToggleSocial: () => void;
  activePanel: 'stats' | 'inventory' | 'shop' | 'quests' | 'social' | null;
  combatTimer?: number;
  placementTimer?: number;
  localPlayerId?: string;
  onGroupInvite?: () => void;
  showGroupInviteButton?: boolean;
}

export const BottomBar: React.FC<BottomBarProps> = ({
  player,
  spells,
  selectedSpell,
  onSelectSpell,
  gameState,
  combatTurn,
  cooldowns,
  onReady,
  onEndTurn,
  onAbandon,
  isReady,
  onToggleStats,
  onToggleInventory,
  onToggleShop,
  onToggleQuests,
  onToggleSocial,
  activePanel,
  combatTimer = 30,
  placementTimer = 30,
  localPlayerId,
  onGroupInvite,
  showGroupInviteButton = false,
}) => {
  const hpPercent = (player.hp / player.maxHp) * 100;
  const xpPercent = (player.xp / player.xpNeeded) * 100;
  const isMyTurn = combatTurn === 'player' || (localPlayerId && combatTurn === localPlayerId);

  return (
    <div className="bottom-bar">
      {/* LEFT: Health Orb & Level Info */}
      <div className="bar-section health-section">
        <div className="health-orb-container">
          <div className="health-orb">
            <div className="liquid" style={{ height: `${hpPercent}%` }} />
            <div className="orb-text">
              <span className="current-hp">{player.hp}</span>
              <span className="divider">/</span>
              <span className="max-hp">{player.maxHp}</span>
            </div>
          </div>
        </div>
        <div className="level-info">
          <div className="class-name">{player.className} (Lvl {player.level})</div>
          <div className="xp-container">
            <div className="xp-label">XP: {player.xp} / {player.xpNeeded}</div>
            <div className="xp-bar-bg">
              <div className="xp-bar-fill" style={{ width: `${xpPercent}%` }} />
            </div>
          </div>
          <div className="gold-indicator">💰 {player.gold} Kamas</div>
        </div>
      </div>

      {/* CENTER: Spell Bar & AP/MP Stat Rings */}
      <div className="bar-section middle-section">
        <div className="combat-stats">
          <div className="stat-circle ap-circle" title="Action Points (AP)">
            <span className="stat-icon">⭐</span>
            <span className="stat-value">{player.ap}</span>
          </div>
          <div className="stat-circle mp-circle" title="Movement Points (MP)">
            <span className="stat-icon">👣</span>
            <span className="stat-value">{player.mp}</span>
          </div>
        </div>

        <div className="spells-belt">
          {spells.map((spell, idx) => {
            const hasCooldown = cooldowns[spell.id] > 0;
            const notEnoughAP = player.ap < spell.apCost;
            const isSelected = selectedSpell?.id === spell.id;
            
            // Level requirements: Spell 1 (lvl 1), Spell 2 (lvl 3), Spell 3 (lvl 6)
            const levelReqs = [1, 3, 6];
            const reqLevel = levelReqs[idx] || 1;
            const isLevelLocked = player.level < reqLevel;
            
            const isSpellDisabled = gameState !== 'combat' || !isMyTurn || hasCooldown || notEnoughAP || isLevelLocked;

            return (
              <button
                key={spell.id}
                className={`spell-slot ${isSelected ? 'selected' : ''} ${isSpellDisabled ? 'disabled' : ''}`}
                onClick={() => {
                  if (gameState === 'combat' && isMyTurn && !hasCooldown && player.ap >= spell.apCost && !isLevelLocked) {
                    onSelectSpell(isSelected ? null : spell);
                  }
                }}
                disabled={gameState !== 'combat' || !isMyTurn || isLevelLocked}
                style={{ '--spell-color': spell.color } as React.CSSProperties}
              >
                <span className="spell-icon">{spell.icon}</span>
                <span className="spell-cost">{spell.apCost} AP</span>
                
                {isLevelLocked && (
                  <div className="cooldown-overlay" style={{ background: 'rgba(15, 23, 42, 0.6)', color: '#64748b', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '2px', justifyContent: 'center', alignItems: 'center' }}>
                    <span>🔒</span>
                    <span style={{ fontSize: '0.55rem', fontWeight: 'bold' }}>Lvl {reqLevel}</span>
                  </div>
                )}
                
                {hasCooldown && !isLevelLocked && (
                  <div className="cooldown-overlay">{cooldowns[spell.id]}</div>
                )}
                {notEnoughAP && !hasCooldown && !isLevelLocked && (
                  <div className="no-ap-overlay">AP</div>
                )}
                <span className="spell-shortcut">{idx + 1}</span>
                
                {/* Spell Tooltip */}
                <div className="spell-tooltip">
                  <div className="tooltip-title">{spell.name} {isLevelLocked && <span style={{ color: '#ef4444' }}>(Unlocks Lvl {reqLevel})</span>}</div>
                  <div className="tooltip-details">
                    <span>AP Cost: {spell.apCost}</span>
                    <span>Range: {spell.minRange}-{spell.maxRange}</span>
                    {spell.needLoS && <span className="tooltip-tag">Needs LoS</span>}
                  </div>
                  <div className="tooltip-desc">{spell.description}</div>
                </div>
              </button>
            );
          })}
          {/* Empty slot placeholders to fill 6 slots */}
          {Array.from({ length: Math.max(0, 6 - spells.length) }).map((_, i) => (
            <div key={`empty-${i}`} className="spell-slot empty" />
          ))}
        </div>
      </div>

      {/* RIGHT: System Buttons & Pass Turn Button */}
      <div className="bar-section action-section">
        <div className="panel-buttons">
          <button 
            className={`panel-toggle-btn ${activePanel === 'stats' ? 'active' : ''}`}
            onClick={onToggleStats}
            title="Character Stats (C)"
          >
            <User size={18} />
            <span>Stats</span>
          </button>
          <button 
            className={`panel-toggle-btn ${activePanel === 'inventory' ? 'active' : ''}`}
            onClick={onToggleInventory}
            title="Inventory (I)"
          >
            <Briefcase size={18} />
            <span>Bag</span>
          </button>
          <button 
            className={`panel-toggle-btn ${activePanel === 'quests' ? 'active' : ''}`}
            onClick={onToggleQuests}
            title="Quest Log (Q)"
          >
            <Award size={18} />
            <span>Quests</span>
          </button>
          <button 
            className={`panel-toggle-btn ${activePanel === 'shop' ? 'active' : ''}`}
            onClick={onToggleShop}
            title="Kamas Merchant shop"
          >
            <ShoppingBag size={18} />
            <span>Merchant</span>
          </button>
          <button 
            className={`panel-toggle-btn ${activePanel === 'social' ? 'active' : ''}`}
            onClick={onToggleSocial}
            title="Social & Friends (O)"
          >
            <Users size={18} />
            <span>Social</span>
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {(gameState === 'combat' || gameState === 'placement') && (
            <button 
              className="action-button abandon-button"
              onClick={onAbandon}
              style={{
                background: '#ef4444',
                color: '#fff',
                borderColor: '#b91c1c',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '10px 14px',
                borderRadius: '4px',
                fontWeight: 'bold',
                fontSize: '0.85rem'
              }}
            >
              <span>🏁 Abandon</span>
            </button>
          )}

          {gameState === 'placement' && showGroupInviteButton && onGroupInvite && (
            <button 
              className="action-button"
              onClick={onGroupInvite}
              style={{
                background: '#9333ea',
                color: '#fff',
                borderColor: '#7e22ce',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '10px 14px',
                borderRadius: '4px',
                fontWeight: 'bold',
                fontSize: '0.85rem'
              }}
            >
              <span>📢 Invite Group</span>
            </button>
          )}

          {gameState === 'placement' && (
            <button 
              className={`action-button ready-button ${isReady ? 'ready-active' : ''}`}
              onClick={onReady}
            >
              <Swords size={18} />
              <span>{isReady ? 'READY!' : `READY UP (${placementTimer}s)`}</span>
            </button>
          )}

          {gameState === 'combat' && (
            <button 
              className="action-button end-turn-button"
              disabled={!isMyTurn}
              onClick={onEndTurn}
              style={{ position: 'relative' }}
            >
              <Compass size={18} />
              <span>END TURN {isMyTurn ? `(${combatTimer}s)` : ''}</span>
            </button>
          )}

          {gameState === 'exploration' && (
            <div className="exploration-status">
              <span>🗺️ Exploration Mode</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default BottomBar;
