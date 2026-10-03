// src/components/InfiniteDreamsPanel.tsx
import React, { useState } from 'react';
import {
  InfiniteDreamsState,
  DreamFloor,
  DreamBoon,
  generateDreamFloor,
  AVAILABLE_BOONS,
  INITIAL_SANCTUM_UPGRADES
} from '../game/InfiniteDreams';
import { Moon, Sparkles, Shield, Flame, Zap, ArrowRight, CheckCircle2 } from 'lucide-react';

interface InfiniteDreamsPanelProps {
  dreamsState: InfiniteDreamsState;
  playerLevel: number;
  playerStats: any;
  onUpdateState: (newState: InfiniteDreamsState) => void;
}

export const InfiniteDreamsPanel: React.FC<InfiniteDreamsPanelProps> = ({
  dreamsState,
  onUpdateState
}) => {
  const [activeTab, setActiveTab] = useState<'run' | 'sanctum'>('run');
  const [currentFloorData, setCurrentFloorData] = useState<DreamFloor>(() =>
    generateDreamFloor(dreamsState.currentFloor)
  );
  const [boonSelection, setBoonSelection] = useState<DreamBoon[] | null>(null);
  const [battleLog, setBattleLog] = useState<string | null>(null);

  const startNewRun = () => {
    const waypointLevel = dreamsState.sanctumUpgrades['dream_waypoint'] || 0;
    const startFloor = Math.max(1, waypointLevel * 5);
    const floor = generateDreamFloor(startFloor);

    setCurrentFloorData(floor);
    setBoonSelection(null);
    setBattleLog(null);
    onUpdateState({
      ...dreamsState,
      currentFloor: startFloor,
      activeBoons: [],
      currentRunActive: true
    });
  };

  const handleFightBoss = () => {
    // Combat simulation
    // Calculate player damage with boons and sanctum upgrades
    const dmgBoonPct = dreamsState.activeBoons.reduce((acc, b) => acc + (b.effect.damagePct || 0), 0);
    const sanctumDmgPct = (dreamsState.sanctumUpgrades['astral_might'] || 0) * 8;
    const totalDmgMult = 1 + (dmgBoonPct + sanctumDmgPct) / 100;

    // Victory check
    const reflectionBonus = 1 + ((dreamsState.sanctumUpgrades['lucid_dreamer'] || 0) * 0.20);
    const reflectionsGained = Math.round(currentFloorData.reflectionsReward * reflectionBonus);

    // Roll 3 distinct boons to choose from
    const shuffled = [...AVAILABLE_BOONS].sort(() => 0.5 - Math.random());
    const offeredBoons = shuffled.slice(0, 3);

    setBattleLog(`Victory over ${currentFloorData.bossName}! Gained +${reflectionsGained} Astral Reflections.`);
    setBoonSelection(offeredBoons);

    const newHighest = Math.max(dreamsState.highestFloorCleared, dreamsState.currentFloor);
    onUpdateState({
      ...dreamsState,
      highestFloorCleared: newHighest,
      astralReflections: dreamsState.astralReflections + reflectionsGained
    });
  };

  const handleSelectBoon = (boon: DreamBoon) => {
    const nextFloorNumber = dreamsState.currentFloor + 1;
    const nextFloor = generateDreamFloor(nextFloorNumber);

    setCurrentFloorData(nextFloor);
    setBoonSelection(null);
    setBattleLog(null);

    onUpdateState({
      ...dreamsState,
      currentFloor: nextFloorNumber,
      activeBoons: [...dreamsState.activeBoons, boon]
    });
  };

  const handleEndRun = () => {
    onUpdateState({
      ...dreamsState,
      currentRunActive: false,
      activeBoons: []
    });
    setBoonSelection(null);
    setBattleLog(null);
  };

  const handleUpgradeSanctum = (upgradeId: string, cost: number) => {
    if (dreamsState.astralReflections < cost) return;

    const currentLvl = dreamsState.sanctumUpgrades[upgradeId] || 0;
    onUpdateState({
      ...dreamsState,
      astralReflections: dreamsState.astralReflections - cost,
      sanctumUpgrades: {
        ...dreamsState.sanctumUpgrades,
        [upgradeId]: currentLvl + 1
      }
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(88, 28, 135, 0.3) 0%, rgba(15, 23, 42, 0.95) 100%)',
        border: '1px solid rgba(168, 85, 247, 0.4)',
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
            background: 'rgba(168, 85, 247, 0.15)',
            border: '2px solid #a855f7',
            borderRadius: '50%',
            width: '70px',
            height: '70px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            🌀
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.8rem', color: '#f3e8ff', display: 'flex', alignItems: 'center', gap: '10px' }}>
              The Infinite Dreams (*Songes Infinis*)
            </h2>
            <p style={{ margin: '4px 0 0 0', color: '#94a3b8', fontSize: '0.9rem' }}>
              Descend into endless dream labyrinths, defeat nightmare bosses, draft boons, and harness Astral Reflections!
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '20px', background: 'rgba(0,0,0,0.4)', padding: '12px 20px', borderRadius: '10px', border: '1px solid #334155' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Astral Reflections</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#c084fc' }}>🔮 {dreamsState.astralReflections}</div>
          </div>
          <div style={{ width: '1px', background: '#334155' }} />
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Highest Floor</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#38bdf8' }}>🏆 {dreamsState.highestFloorCleared}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid #334155', paddingBottom: '10px' }}>
        <button
          onClick={() => setActiveTab('run')}
          style={{
            padding: '8px 18px',
            borderRadius: '8px',
            border: 'none',
            background: activeTab === 'run' ? '#a855f7' : 'rgba(30, 41, 59, 0.6)',
            color: activeTab === 'run' ? '#fff' : '#cbd5e1',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Moon size={18} /> Dream Expedition
        </button>
        <button
          onClick={() => setActiveTab('sanctum')}
          style={{
            padding: '8px 18px',
            borderRadius: '8px',
            border: 'none',
            background: activeTab === 'sanctum' ? '#a855f7' : 'rgba(30, 41, 59, 0.6)',
            color: activeTab === 'sanctum' ? '#fff' : '#cbd5e1',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Sparkles size={18} /> Astral Sanctum (Tree)
        </button>
      </div>

      {/* Tab: Run Expedition */}
      {activeTab === 'run' && (
        <div>
          {!dreamsState.currentRunActive ? (
            <div style={{
              background: 'rgba(15, 23, 42, 0.8)',
              border: '1px solid #334155',
              borderRadius: '10px',
              padding: '40px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '16px'
            }}>
              <div style={{ fontSize: '3.5rem' }}>🌌</div>
              <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.4rem' }}>The Oneiric Gate Awaits</h3>
              <p style={{ margin: 0, color: '#94a3b8', maxWidth: '520px', fontSize: '0.95rem' }}>
                Enter the dream dimensions to confront surreal nightmare bosses. Each victory offers unique blessings that last until your expedition concludes.
              </p>
              <button
                onClick={startNewRun}
                style={{
                  marginTop: '10px',
                  padding: '14px 36px',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #a855f7 0%, #7e22ce 100%)',
                  color: '#fff',
                  fontWeight: 'bold',
                  fontSize: '1.1rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(168, 85, 247, 0.4)'
                }}
              >
                Begin Dream Run (Floor {Math.max(1, (dreamsState.sanctumUpgrades['dream_waypoint'] || 0) * 5)})
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Floor Card */}
              <div style={{
                background: 'rgba(15, 23, 42, 0.85)',
                border: '1px solid #a855f7',
                borderRadius: '12px',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '20px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ fontSize: '2.5rem' }}>{currentFloorData.bossIcon}</div>
                    <div>
                      <h3 style={{ margin: 0, color: '#f3e8ff', fontSize: '1.3rem' }}>
                        {currentFloorData.bossName}
                      </h3>
                      <div style={{ fontSize: '0.85rem', color: '#c084fc', marginTop: '2px' }}>
                        Floor {currentFloorData.floorNumber} Boss Encounter
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleEndRun}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '6px',
                      border: '1px solid #ef4444',
                      background: 'transparent',
                      color: '#ef4444',
                      fontSize: '0.8rem',
                      cursor: 'pointer'
                    }}
                  >
                    Conclude Expedition
                  </button>
                </div>

                {/* Boss Stats */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr 1fr',
                  gap: '12px',
                  background: 'rgba(0,0,0,0.3)',
                  padding: '12px',
                  borderRadius: '8px',
                  textAlign: 'center'
                }}>
                  <div>
                    <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Boss Health</div>
                    <div style={{ color: '#ef4444', fontWeight: 'bold', fontSize: '1.1rem' }}>{currentFloorData.hp.toLocaleString()} HP</div>
                  </div>
                  <div>
                    <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Strike Power</div>
                    <div style={{ color: '#f59e0b', fontWeight: 'bold', fontSize: '1.1rem' }}>{currentFloorData.damage} DMG</div>
                  </div>
                  <div>
                    <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Nightmare Armor</div>
                    <div style={{ color: '#38bdf8', fontWeight: 'bold', fontSize: '1.1rem' }}>{currentFloorData.armor} Armor</div>
                  </div>
                </div>

                {/* Modifiers */}
                {currentFloorData.modifiers.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ fontSize: '0.85rem', color: '#cbd5e1', fontWeight: 'bold' }}>Nightmare Modifiers:</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {currentFloorData.modifiers.map(mod => (
                        <div
                          key={mod.id}
                          style={{
                            background: 'rgba(239, 68, 68, 0.15)',
                            border: '1px solid rgba(239, 68, 68, 0.4)',
                            borderRadius: '6px',
                            padding: '6px 12px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '0.85rem',
                            color: '#fca5a5'
                          }}
                        >
                          <span>{mod.icon}</span>
                          <span><strong>{mod.name}:</strong> {mod.description}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Battle Log Banner */}
                {battleLog && (
                  <div style={{
                    background: 'rgba(16, 185, 129, 0.15)',
                    border: '1px solid #10b981',
                    borderRadius: '8px',
                    padding: '12px 16px',
                    color: '#a7f3d0',
                    fontWeight: 'bold',
                    fontSize: '0.95rem'
                  }}>
                    {battleLog}
                  </div>
                )}

                {/* Action or Boon Picker */}
                {!boonSelection ? (
                  <button
                    onClick={handleFightBoss}
                    style={{
                      padding: '14px',
                      borderRadius: '8px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #a855f7 0%, #7e22ce 100%)',
                      color: '#fff',
                      fontWeight: 'bold',
                      fontSize: '1.05rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    ⚔️ Engage Nightmare Boss
                  </button>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
                    <div style={{ fontWeight: 'bold', color: '#fef3c7', fontSize: '1rem' }}>
                      ✨ Floor Cleared! Select 1 Dream Boon to strengthen your build:
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                      {boonSelection.map(boon => (
                        <button
                          key={boon.id}
                          onClick={() => handleSelectBoon(boon)}
                          style={{
                            background: 'rgba(30, 41, 59, 0.7)',
                            border: '1px solid #a855f7',
                            borderRadius: '8px',
                            padding: '14px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            gap: '6px',
                            cursor: 'pointer',
                            textAlign: 'left'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '1.4rem' }}>{boon.icon}</span>
                            <span style={{ fontWeight: 'bold', color: '#f8fafc' }}>{boon.name}</span>
                          </div>
                          <span style={{ fontSize: '0.85rem', color: '#c084fc' }}>{boon.description}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Active Boons Display */}
              {dreamsState.activeBoons.length > 0 && (
                <div style={{
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid #334155',
                  borderRadius: '10px',
                  padding: '16px'
                }}>
                  <div style={{ fontSize: '0.9rem', color: '#cbd5e1', fontWeight: 'bold', marginBottom: '8px' }}>
                    Active Expedition Boons ({dreamsState.activeBoons.length}):
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {dreamsState.activeBoons.map((b, i) => (
                      <span
                        key={i}
                        style={{
                          background: 'rgba(168, 85, 247, 0.15)',
                          border: '1px solid rgba(168, 85, 247, 0.4)',
                          borderRadius: '6px',
                          padding: '4px 10px',
                          fontSize: '0.8rem',
                          color: '#e9d5ff'
                        }}
                      >
                        {b.icon} {b.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab: Astral Sanctum */}
      {activeTab === 'sanctum' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          {INITIAL_SANCTUM_UPGRADES.map(upg => {
            const currentLvl = dreamsState.sanctumUpgrades[upg.id] || 0;
            const isMax = currentLvl >= upg.maxLevel;
            const currentCost = upg.cost * (currentLvl + 1);
            const canAfford = dreamsState.astralReflections >= currentCost;

            return (
              <div
                key={upg.id}
                style={{
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid #334155',
                  borderRadius: '10px',
                  padding: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '14px'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '1.8rem' }}>{upg.icon}</span>
                    <div>
                      <div style={{ fontWeight: 'bold', color: '#f8fafc', fontSize: '1.05rem' }}>{upg.name}</div>
                      <div style={{ fontSize: '0.8rem', color: '#c084fc' }}>
                        Level {currentLvl} / {upg.maxLevel}
                      </div>
                    </div>
                  </div>
                  <div style={{ marginTop: '10px', fontSize: '0.85rem', color: '#cbd5e1' }}>
                    {upg.description}
                  </div>
                </div>

                <div>
                  {isMax ? (
                    <span style={{ color: '#10b981', fontWeight: 'bold', fontSize: '0.9rem' }}>✓ Maxed Out</span>
                  ) : (
                    <button
                      disabled={!canAfford}
                      onClick={() => handleUpgradeSanctum(upg.id, currentCost)}
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: '6px',
                        border: 'none',
                        background: canAfford ? '#a855f7' : '#334155',
                        color: canAfford ? '#fff' : '#94a3b8',
                        fontWeight: 'bold',
                        cursor: canAfford ? 'pointer' : 'not-allowed'
                      }}
                    >
                      Upgrade (🔮 {currentCost} Reflections)
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
