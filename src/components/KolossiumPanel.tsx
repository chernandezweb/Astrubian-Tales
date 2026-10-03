// src/components/KolossiumPanel.tsx
import React, { useState } from 'react';
import {
  KolossiumState,
  GladiatorOpponent,
  generateGladiatorOpponents,
  getKolossiumBracket
} from '../game/Kolossium';
import { Swords, Trophy, Shield, Zap, Sparkles, Award } from 'lucide-react';

interface KolossiumPanelProps {
  kolossium: KolossiumState;
  playerLevel: number;
  playerStats: any;
  onFightGladiator: (opponent: GladiatorOpponent) => void;
  onBuyTrophy: (trophyId: string) => void;
}

export const KolossiumPanel: React.FC<KolossiumPanelProps> = ({
  kolossium,
  playerLevel,
  onFightGladiator,
  onBuyTrophy
}) => {
  const [activeTab, setActiveTab] = useState<'arena' | 'shop' | 'history'>('arena');
  const [opponents, setOpponents] = useState<GladiatorOpponent[]>(() =>
    generateGladiatorOpponents(kolossium.rating, playerLevel)
  );

  const bracket = getKolossiumBracket(kolossium.rating);

  const bracketColors: Record<string, string> = {
    Bronze: '#cd7f32',
    Silver: '#94a3b8',
    Gold: '#f59e0b',
    Platinum: '#38bdf8',
    Diamond: '#818cf8',
    Legend: '#ec4899'
  };

  const refreshOpponents = () => {
    setOpponents(generateGladiatorOpponents(kolossium.rating, playerLevel));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1100px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(217, 119, 6, 0.2) 0%, rgba(20, 20, 25, 0.95) 100%)',
        border: '1px solid rgba(245, 158, 11, 0.4)',
        borderRadius: '12px',
        padding: '24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            fontSize: '2.8rem',
            background: 'rgba(245, 158, 11, 0.15)',
            border: '2px solid #f59e0b',
            borderRadius: '50%',
            width: '70px',
            height: '70px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            🏟️
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.8rem', color: '#fef3c7', display: 'flex', alignItems: 'center', gap: '10px' }}>
              The Kolossium
              <span style={{
                fontSize: '0.8rem',
                background: bracketColors[bracket] || '#f59e0b',
                color: '#000',
                fontWeight: 'bold',
                padding: '3px 10px',
                borderRadius: '12px',
                textTransform: 'uppercase'
              }}>
                {bracket} Bracket
              </span>
            </h2>
            <p style={{ margin: '4px 0 0 0', color: '#94a3b8', fontSize: '0.9rem' }}>
              Engage in asynchronous gladiatorial duels, earn Kolizetons, and equip legendary trophies!
            </p>
          </div>
        </div>

        {/* Player Kolossium Stats */}
        <div style={{ display: 'flex', gap: '20px', background: 'rgba(0,0,0,0.4)', padding: '12px 20px', borderRadius: '10px', border: '1px solid #334155' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Rating</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#fbbf24' }}>{kolossium.rating}</div>
          </div>
          <div style={{ width: '1px', background: '#334155' }} />
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Kolizetons</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#38bdf8' }}>💎 {kolossium.kolizetons}</div>
          </div>
          <div style={{ width: '1px', background: '#334155' }} />
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Record</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#10b981' }}>{kolossium.wins}W / {kolossium.losses}L</div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid #334155', paddingBottom: '10px' }}>
        <button
          onClick={() => setActiveTab('arena')}
          style={{
            padding: '8px 18px',
            borderRadius: '8px',
            border: 'none',
            background: activeTab === 'arena' ? '#f59e0b' : 'rgba(30, 41, 59, 0.6)',
            color: activeTab === 'arena' ? '#000' : '#cbd5e1',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Swords size={18} /> Gladiator Matches
        </button>
        <button
          onClick={() => setActiveTab('shop')}
          style={{
            padding: '8px 18px',
            borderRadius: '8px',
            border: 'none',
            background: activeTab === 'shop' ? '#f59e0b' : 'rgba(30, 41, 59, 0.6)',
            color: activeTab === 'shop' ? '#000' : '#cbd5e1',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Trophy size={18} /> Trophy Shop
        </button>
        <button
          onClick={() => setActiveTab('history')}
          style={{
            padding: '8px 18px',
            borderRadius: '8px',
            border: 'none',
            background: activeTab === 'history' ? '#f59e0b' : 'rgba(30, 41, 59, 0.6)',
            color: activeTab === 'history' ? '#000' : '#cbd5e1',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Award size={18} /> Duel History
        </button>
      </div>

      {/* Tab: Matchmaking Arena */}
      {activeTab === 'arena' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '1rem', color: '#cbd5e1' }}>Available Arena Challengers:</span>
            <button
              onClick={refreshOpponents}
              style={{
                padding: '6px 14px',
                borderRadius: '6px',
                border: '1px solid #475569',
                background: '#1e293b',
                color: '#94a3b8',
                cursor: 'pointer',
                fontSize: '0.85rem'
              }}
            >
              🔄 Refresh Opponents
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '16px' }}>
            {opponents.map((opp) => (
              <div
                key={opp.id}
                style={{
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid #334155',
                  borderRadius: '10px',
                  padding: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ fontSize: '2rem' }}>{opp.avatar}</div>
                    <div>
                      <div style={{ fontWeight: 'bold', color: '#f8fafc', fontSize: '1.05rem' }}>{opp.name}</div>
                      <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                        Lv. {opp.level} • {opp.bracket} Bracket ({opp.rating} pts)
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{
                  fontStyle: 'italic',
                  fontSize: '0.85rem',
                  color: '#fbbf24',
                  background: 'rgba(0,0,0,0.3)',
                  padding: '8px 12px',
                  borderRadius: '6px'
                }}>
                  "{opp.quote}"
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr 1fr',
                  gap: '8px',
                  fontSize: '0.8rem',
                  textAlign: 'center',
                  background: '#0f172a',
                  padding: '10px',
                  borderRadius: '8px',
                  border: '1px solid #1e293b'
                }}>
                  <div>
                    <div style={{ color: '#94a3b8' }}>HP</div>
                    <div style={{ fontWeight: 'bold', color: '#ef4444' }}>{opp.hp}</div>
                  </div>
                  <div>
                    <div style={{ color: '#94a3b8' }}>Damage</div>
                    <div style={{ fontWeight: 'bold', color: '#f59e0b' }}>{opp.damage}</div>
                  </div>
                  <div>
                    <div style={{ color: '#94a3b8' }}>Armor</div>
                    <div style={{ fontWeight: 'bold', color: '#38bdf8' }}>{opp.armor}</div>
                  </div>
                </div>

                <button
                  onClick={() => onFightGladiator(opp)}
                  style={{
                    padding: '10px',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)',
                    color: '#fff',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 12px rgba(217, 119, 6, 0.3)'
                  }}
                >
                  <Swords size={18} /> Duel Gladiator
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Trophy Shop */}
      {activeTab === 'shop' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
          {kolossium.trophies.map((trophy) => (
            <div
              key={trophy.id}
              style={{
                background: trophy.unlocked ? 'rgba(16, 185, 129, 0.08)' : 'rgba(15, 23, 42, 0.8)',
                border: trophy.unlocked ? '1px solid #10b981' : '1px solid #334155',
                borderRadius: '10px',
                padding: '18px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '14px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  fontSize: '2rem',
                  background: 'rgba(0,0,0,0.4)',
                  padding: '8px',
                  borderRadius: '10px',
                  border: '1px solid #475569'
                }}>
                  {trophy.icon}
                </div>
                <div>
                  <div style={{ fontWeight: 'bold', color: '#f8fafc', fontSize: '1.05rem' }}>{trophy.name}</div>
                  <div style={{
                    fontSize: '0.75rem',
                    color: trophy.rarity === 'legendary' ? '#f59e0b' : '#38bdf8',
                    textTransform: 'uppercase',
                    fontWeight: 'bold'
                  }}>
                    {trophy.rarity} Trophy
                  </div>
                </div>
              </div>

              <div style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>
                {trophy.description}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ color: '#38bdf8', fontWeight: 'bold', fontSize: '0.95rem' }}>
                  💎 {trophy.cost} Kolizetons
                </div>
                {trophy.unlocked ? (
                  <span style={{ color: '#10b981', fontWeight: 'bold', fontSize: '0.9rem' }}>✓ Unlocked</span>
                ) : (
                  <button
                    disabled={kolossium.kolizetons < trophy.cost}
                    onClick={() => onBuyTrophy(trophy.id)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '6px',
                      border: 'none',
                      background: kolossium.kolizetons >= trophy.cost ? '#f59e0b' : '#475569',
                      color: kolossium.kolizetons >= trophy.cost ? '#000' : '#94a3b8',
                      fontWeight: 'bold',
                      cursor: kolossium.kolizetons >= trophy.cost ? 'pointer' : 'not-allowed'
                    }}
                  >
                    Purchase Trophy
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab: History */}
      {activeTab === 'history' && (
        <div style={{ background: 'rgba(15, 23, 42, 0.8)', borderRadius: '10px', border: '1px solid #334155', padding: '16px' }}>
          {kolossium.matchHistory.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
              No matches recorded yet. Step into the arena and fight your first gladiator!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {kolossium.matchHistory.map((h, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    background: h.result === 'win' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    border: `1px solid ${h.result === 'win' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{
                      fontWeight: 'bold',
                      color: h.result === 'win' ? '#10b981' : '#ef4444',
                      textTransform: 'uppercase',
                      fontSize: '0.85rem'
                    }}>
                      {h.result}
                    </span>
                    <span style={{ color: '#f8fafc', fontWeight: 'bold' }}>vs {h.opponentName}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '16px', fontSize: '0.9rem' }}>
                    <span style={{ color: h.ratingDelta >= 0 ? '#10b981' : '#ef4444' }}>
                      {h.ratingDelta >= 0 ? `+${h.ratingDelta}` : h.ratingDelta} Rating
                    </span>
                    <span style={{ color: '#38bdf8' }}>+{h.kolizetonsEarned} Kolizetons</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
