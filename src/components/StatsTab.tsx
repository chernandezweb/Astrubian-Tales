import React from 'react';
import { Coins } from 'lucide-react';
import {
  getCharacteristicPointCost,
  getAffordableCharacteristicGain,
  upgradeCost,
} from '../App';

type CharacterStatKey = 'vitality' | 'strength' | 'intelligence' | 'agility' | 'chance' | 'wisdom';

interface ShopUpgradesState {
  wisdomMultiplier: number;
  prospectingMultiplier: number;
  autoHealBread: boolean;
}

interface EquipStats {
  hp: number;
  strength: number;
  intelligence: number;
  agility: number;
  chance: number;
  wisdom: number;
  ap: number;
  mp: number;
}

interface StatsTabProps {
  gold: number;
  statPoints: number;
  baseStats: Record<CharacterStatKey, number>;
  totalEquipStats: EquipStats;
  statPointCost: number;
  shopUpgrades: ShopUpgradesState;
  handleResetAttributes: () => void;
  handleAssignStat: (stat: CharacterStatKey, amount?: number) => void;
  handleBuyStatPoint: () => void;
  handleBuyUpgrade: (type: 'wisdom' | 'prospecting' | 'autoHeal') => void;
  classChangeScrollCount: number;
  handleBuyClassChangeScroll: () => void;
}

export const StatsTab: React.FC<StatsTabProps> = React.memo(({
  gold,
  statPoints,
  baseStats,
  totalEquipStats,
  statPointCost,
  shopUpgrades,
  handleResetAttributes,
  handleAssignStat,
  handleBuyStatPoint,
  handleBuyUpgrade,
  classChangeScrollCount,
  handleBuyClassChangeScroll,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Stats Point Allocator with embedded Buy Attributes footer */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase' }}>Allocate Attribute Points</h3>
              <button
                onClick={handleResetAttributes}
                style={{
                  padding: '4px 10px',
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  borderRadius: '4px',
                  color: 'var(--c-red)',
                  fontSize: '0.7rem',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
                onMouseOver={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.3)'}
                onMouseOut={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)'}
              >
                Reset Stats 🔄
              </button>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '6px', textAlign: 'center', marginBottom: '16px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)' }}>Unallocated Points:</span>
              <h4 style={{ fontSize: '1.5rem', margin: '4px 0 0 0', fontWeight: 'bold', color: '#60a5fa' }}>{statPoints}</h4>
              <div style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', marginTop: '6px' }}>
                Soft caps: 1:1 to 100, 2:1 to 200, 3:1 to 300, 4:1 to 400, then 5:1.
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                { key: 'vitality', name: 'Vitality (+5 HP)', color: 'var(--c-green)' },
                { key: 'strength', name: 'Strength (Earth Dmg)', color: '#a16207' },
                { key: 'intelligence', name: 'Intelligence (Fire Dmg)', color: 'var(--c-red)' },
                { key: 'agility', name: 'Agility (Air Dmg & Crit)', color: 'var(--c-blue)' },
                { key: 'chance', name: 'Chance (Water Dmg)', color: '#38bdf8' },
                { key: 'wisdom', name: 'Wisdom (+2% XP)', color: '#c084fc' }
              ].map(stat => {
                const statKey = stat.key as CharacterStatKey;
                const currentStat = baseStats[statKey];
                const nextCost = getCharacteristicPointCost(currentStat);
                const canAddOne = statPoints >= nextCost;
                const canAddTen = getAffordableCharacteristicGain(currentStat, statPoints, 10).gain >= 10;
                const canAddAny = getAffordableCharacteristicGain(currentStat, statPoints, Number.MAX_SAFE_INTEGER).gain > 0;

                return (
                  <div key={stat.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'rgba(0,0,0,0.1)', borderRadius: '6px', border: '1px solid var(--c-border)' }}>
                    <div>
                      <span style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>{stat.name}</span>
                      <div style={{ fontSize: '0.62rem', color: 'var(--c-text-muted)', marginTop: '2px' }}>
                        Next +1 costs {nextCost} point{nextCost > 1 ? 's' : ''}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <strong style={{ fontSize: '0.9rem', color: stat.color }}>{currentStat}</strong>
                        {stat.key === 'vitality' ? (
                          <>
                            {totalEquipStats.hp > 0 && (
                              <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 'bold' }}>+{totalEquipStats.hp} HP</span>
                            )}
                            <span style={{ fontSize: '0.75rem', color: '#fff', opacity: 0.8, marginLeft: '4px', fontWeight: 'bold' }}>
                              (= {currentStat * 5 + totalEquipStats.hp} HP)
                            </span>
                          </>
                        ) : (() => {
                          const equipBonus = totalEquipStats[stat.key as keyof typeof totalEquipStats] || 0;
                          const total = currentStat + equipBonus;
                          return (
                            <>
                              {equipBonus > 0 && (
                                <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 'bold' }}>+{equipBonus}</span>
                              )}
                              <span style={{ fontSize: '0.75rem', color: '#fff', opacity: 0.8, marginLeft: '4px', fontWeight: 'bold' }}>
                                (= {total})
                              </span>
                            </>
                          );
                        })()}
                      </div>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button
                          disabled={!canAddOne}
                          onClick={() => handleAssignStat(statKey, 1)}
                          title={`Add 1 stat for ${nextCost} point${nextCost > 1 ? 's' : ''}`}
                          style={{
                            background: canAddOne ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                            border: 'none',
                            borderRadius: '4px',
                            padding: '4px 8px',
                            cursor: canAddOne ? 'pointer' : 'not-allowed',
                            color: canAddOne ? '#000' : 'var(--c-text-muted)',
                            fontWeight: 'bold',
                            fontSize: '0.7rem'
                          }}
                        >
                          +1
                        </button>
                        <button
                          disabled={!canAddTen}
                          onClick={() => handleAssignStat(statKey, 10)}
                          title="Add 10 stat points at the current soft-cap costs"
                          style={{
                            background: canAddTen ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                            border: 'none',
                            borderRadius: '4px',
                            padding: '4px 8px',
                            cursor: canAddTen ? 'pointer' : 'not-allowed',
                            color: canAddTen ? '#000' : 'var(--c-text-muted)',
                            fontWeight: 'bold',
                            fontSize: '0.7rem'
                          }}
                        >
                          +10
                        </button>
                        <button
                          disabled={!canAddAny}
                          onClick={() => handleAssignStat(statKey, Number.MAX_SAFE_INTEGER)}
                          title="Allocate all remaining points"
                          style={{
                            background: canAddAny ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                            border: 'none',
                            borderRadius: '4px',
                            padding: '4px 8px',
                            cursor: canAddAny ? 'pointer' : 'not-allowed',
                            color: canAddAny ? '#000' : 'var(--c-text-muted)',
                            fontWeight: 'bold',
                            fontSize: '0.7rem'
                          }}
                        >
                          +MAX
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Embedded Spend gold to buy stat points */}
            <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(0,0,0,0.15)', padding: '10px 14px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.03)' }}>
                <Coins size={28} color="var(--c-gold)" style={{ flexShrink: 0 }} />
                <div style={{ textAlign: 'left' }}>
                  <h4 style={{ fontSize: '0.85rem', margin: 0, fontWeight: 'bold' }}>Tavern Attribute Training</h4>
                  <p style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', margin: '2px 0 0 0', lineHeight: 1.3 }}>Hire an academy trainer to earn an extra stat point permanently.</p>
                </div>
              </div>
              <button
                disabled={gold < statPointCost}
                onClick={handleBuyStatPoint}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '6px',
                  border: 'none',
                  background: gold >= statPointCost ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                  color: gold >= statPointCost ? '#020617' : 'var(--c-text-muted)',
                  fontWeight: 'bold',
                  cursor: gold >= statPointCost ? 'pointer' : 'not-allowed',
                  fontSize: '0.8rem'
                }}
              >
                Buy Stat Point ({statPointCost} Gold)
              </button>
            </div>
          </div>


          

          {/* Tavern Shop Items */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase' }}>🪙 Academy Permanent Upgrades</h3>

            <div className="upgrades-grid">
              {/* Wisdom scroll */}
              <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--c-border)', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
                <div>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '0.9rem', fontWeight: 'bold', color: '#c084fc' }}>Wisdom Scroll</h4>
                  <p style={{ margin: '0', fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>Permanently increases all combat XP rewards by +20%.</p>
                  <div style={{ fontSize: '0.75rem', fontWeight: 'bold', marginTop: '8px' }}>Current Level: {shopUpgrades.wisdomMultiplier}</div>
                </div>
                <button
                  disabled={gold < upgradeCost(shopUpgrades.wisdomMultiplier, 1.7)}
                  onClick={() => handleBuyUpgrade('wisdom')}
                  style={{
                    padding: '8px',
                    borderRadius: '4px',
                    border: 'none',
                    background: 'rgba(255,255,255,0.05)',
                    color: gold >= upgradeCost(shopUpgrades.wisdomMultiplier, 1.7) ? 'var(--c-gold)' : 'var(--c-text-muted)',
                    fontWeight: 'bold',
                    fontSize: '0.75rem',
                    cursor: gold >= upgradeCost(shopUpgrades.wisdomMultiplier, 1.7) ? 'pointer' : 'not-allowed'
                  }}
                >
                  Buy ({upgradeCost(shopUpgrades.wisdomMultiplier, 1.7)}g)
                </button>
              </div>

              {/* Prospecting charm */}
              <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--c-border)', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
                <div>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '0.9rem', fontWeight: 'bold', color: '#60a5fa' }}>Prospecting Charm</h4>
                  <p style={{ margin: '0', fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>Permanently increases the drop rate of monster loot by +15%.</p>
                  <div style={{ fontSize: '0.75rem', fontWeight: 'bold', marginTop: '8px' }}>Current Level: {shopUpgrades.prospectingMultiplier}</div>
                </div>
                <button
                  disabled={gold < upgradeCost(shopUpgrades.prospectingMultiplier, 1.8)}
                  onClick={() => handleBuyUpgrade('prospecting')}
                  style={{
                    padding: '8px',
                    borderRadius: '4px',
                    border: 'none',
                    background: 'rgba(255,255,255,0.05)',
                    color: gold >= upgradeCost(shopUpgrades.prospectingMultiplier, 1.8) ? 'var(--c-gold)' : 'var(--c-text-muted)',
                    fontWeight: 'bold',
                    fontSize: '0.75rem',
                    cursor: gold >= upgradeCost(shopUpgrades.prospectingMultiplier, 1.8) ? 'pointer' : 'not-allowed'
                  }}
                >
                  Buy ({upgradeCost(shopUpgrades.prospectingMultiplier, 1.8)}g)
                </button>
              </div>

              {/* Auto-bread healing */}
              <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--c-border)', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
                <div>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--c-green)' }}>Auto-Heal Upgrade</h4>
                  <p style={{ margin: '0', fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>Consumes 1 food item to heal when your health falls below 30% (automatically uses bread, fish, omelette, or soup from your inventory).</p>
                  <div style={{ fontSize: '0.75rem', fontWeight: 'bold', marginTop: '8px', color: shopUpgrades.autoHealBread ? 'var(--c-green)' : 'var(--c-red)' }}>
                    {shopUpgrades.autoHealBread ? '✓ Unlocked' : '✕ Locked'}
                  </div>
                </div>
                <button
                  disabled={shopUpgrades.autoHealBread || gold < 400}
                  onClick={() => handleBuyUpgrade('autoHeal')}
                  style={{
                    padding: '8px',
                    borderRadius: '4px',
                    border: 'none',
                    background: 'rgba(255,255,255,0.05)',
                    color: !shopUpgrades.autoHealBread && gold >= 400 ? 'var(--c-gold)' : 'var(--c-text-muted)',
                    fontWeight: 'bold',
                    fontSize: '0.75rem',
                    cursor: shopUpgrades.autoHealBread || gold < 400 ? 'not-allowed' : 'pointer'
                  }}
                >
                  {shopUpgrades.autoHealBread ? 'Unlocked' : 'Unlock (400g)'}
                </button>
              </div>
            </div>
          </div>

          {/* Tavern Class Services */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase' }}>🔄 Tavern Class Services</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(0,0,0,0.15)', padding: '10px 14px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.03)', marginBottom: '12px' }}>
              <span style={{ fontSize: '2.5rem', flexShrink: 0 }}>📜</span>
              <div style={{ textAlign: 'left' }}>
                <h4 style={{ fontSize: '0.85rem', margin: 0, fontWeight: 'bold', color: '#f59e0b' }}>Class Change Scroll</h4>
                <p style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', margin: '2px 0 0 0', lineHeight: 1.3 }}>
                  Swap your character's class while retaining your level! Resets all stats and talents, and refunds your spell upgrades/variants.
                </p>
                <div style={{ fontSize: '0.75rem', fontWeight: 'bold', marginTop: '6px', color: '#22c55e' }}>
                  Owned: {classChangeScrollCount}
                </div>
              </div>
            </div>
            <button
              disabled={gold < 250000}
              onClick={handleBuyClassChangeScroll}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '6px',
                border: 'none',
                background: gold >= 250000 ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                color: gold >= 250000 ? '#020617' : 'var(--c-text-muted)',
                fontWeight: 'bold',
                cursor: gold >= 250000 ? 'pointer' : 'not-allowed',
                fontSize: '0.8rem'
              }}
            >
              Buy Class Change Scroll (250,000 Gold)
            </button>
          </div>
        </div>

    </div>
  );
});

StatsTab.displayName = 'StatsTab';
