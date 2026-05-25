import React from 'react';
import { MonsterInstance } from '../game/MonsterAI';

interface TimelineParticipant {
  id: string;
  type: 'player' | 'monster';
  name: string;
  avatar: string;
  color: string;
  hp: number;
  maxHp: number;
  ap: number;
  mp: number;
  className?: string;
}

interface TimelineProps {
  player: {
    hp: number;
    maxHp: number;
    ap: number;
    mp: number;
    className: string;
    name?: string;
    avatar: string;
    color: string;
  };
  monsters: MonsterInstance[];
  combatTurn: 'player' | string | null;
  turnOrder: string[]; // List of IDs in order
  otherPlayersInBattle?: {
    id: string;
    name: string;
    className: string;
    avatar: string;
    color: string;
    hp: number;
    maxHp: number;
    ap: number;
    mp: number;
  }[];
  localPlayerId?: string;
}

export const Timeline: React.FC<TimelineProps> = ({
  player,
  monsters,
  combatTurn,
  turnOrder,
  otherPlayersInBattle,
  localPlayerId,
}) => {
  const effectiveTurnOrder = (turnOrder && turnOrder.length > 0)
    ? turnOrder
    : [localPlayerId || 'player', ...(otherPlayersInBattle || []).map(p => p.id), ...monsters.map(m => m.id)];

  // Map effectiveTurnOrder list of IDs to actual participant details
  const participants: TimelineParticipant[] = effectiveTurnOrder
    .map((id): TimelineParticipant | null => {
      if (id === 'player' || id === localPlayerId) {
        return {
          id: 'player', // represented locally as 'player'
          type: 'player',
          name: player.name || player.className,
          avatar: player.avatar,
          color: player.color,
          hp: player.hp,
          maxHp: player.maxHp,
          ap: player.ap,
          mp: player.mp,
          className: player.className,
        };
      }
      
      const otherP = (otherPlayersInBattle || []).find(p => p.id === id);
      if (otherP) {
        return {
          id: otherP.id,
          type: 'player',
          name: otherP.name,
          avatar: otherP.avatar,
          color: otherP.color,
          hp: otherP.hp,
          maxHp: otherP.maxHp,
          ap: otherP.ap,
          mp: otherP.mp,
          className: otherP.className,
        };
      } else if (id !== 'player' && !id.startsWith('mob-inst')) {
        // Fallback for players whose presence hasn't fully propagated yet
        return {
          id: id,
          type: 'player',
          name: 'Connecting...',
          avatar: '👤',
          color: '#94a3b8',
          hp: 100,
          maxHp: 100,
          ap: 6,
          mp: 3,
          className: 'iop',
        };
      }

      const monster = monsters.find(m => m.id === id);
      if (!monster) return null;
      return {
        id: monster.id,
        type: 'monster',
        name: monster.name,
        avatar: monster.avatar,
        color: monster.color,
        hp: monster.hp,
        maxHp: monster.maxHp,
        ap: monster.ap,
        mp: monster.mp,
      };
    })
    .filter((p): p is TimelineParticipant => p !== null);

  return (
    <div className="timeline-container">
      <div className="timeline-title">⚔️ Timeline</div>
      <div className="timeline-list">
        {participants.map((p, idx) => {
          const isActive = combatTurn === p.id || (p.id === 'player' && (combatTurn === 'player' || combatTurn === localPlayerId));
          const isDead = p.hp <= 0;
          const hpPercent = (p.hp / p.maxHp) * 100;

          let spriteKey = '';
          if (p.type === 'player') {
            spriteKey = (p.className || '').toLowerCase();
            if (spriteKey !== 'iop' && spriteKey !== 'cra' && spriteKey !== 'eniripsa') {
              spriteKey = p.name.toLowerCase();
              if (spriteKey !== 'iop' && spriteKey !== 'cra' && spriteKey !== 'eniripsa') {
                if (p.avatar === '🛡️') spriteKey = 'iop';
                else if (p.avatar === '🏹') spriteKey = 'cra';
                else if (p.avatar === '🧚') spriteKey = 'eniripsa';
                else spriteKey = ''; // No valid sprite found
              }
            }
          } else {
            if (p.name.toLowerCase().includes('royal')) spriteKey = 'boss_gobball';
            else if (p.name.toLowerCase().includes('gobball')) spriteKey = 'gobball';
            else if (p.name.toLowerCase().includes('tofu')) spriteKey = 'tofu';
            else if (p.name.toLowerCase().includes('sunflower')) spriteKey = 'sunflower';
          }

          return (
            <div
              key={p.id}
              className={`timeline-card ${isActive ? 'active' : ''} ${isDead ? 'dead' : ''} type-${p.type}`}
              style={{ borderLeftColor: p.color }}
            >
              <div className="timeline-avatar-container">
                <div className="timeline-avatar" style={{ textShadow: `0 0 8px ${p.color}`, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  {spriteKey ? (
                    <img src={`/assets/${spriteKey}.png`} alt={p.name} style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
                  ) : (
                    p.avatar
                  )}
                </div>
                <div className="timeline-index">{idx + 1}</div>
              </div>
              <div className="timeline-details">
                <div className="timeline-name">{p.name}</div>
                {!isDead ? (
                  <>
                    <div className="timeline-hp-bar-bg">
                      <div
                        className="timeline-hp-bar-fill"
                        style={{
                          width: `${hpPercent}%`,
                          backgroundColor: p.type === 'player' ? '#22c55e' : '#ef4444',
                        }}
                      />
                    </div>
                    <div className="timeline-sub-stats">
                      <span>HP: {p.hp}/{p.maxHp}</span>
                      <span>{p.ap}⚔️ {p.mp}👣</span>
                    </div>
                  </>
                ) : (
                  <div className="timeline-dead-tag">DEFEATED</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default Timeline;
