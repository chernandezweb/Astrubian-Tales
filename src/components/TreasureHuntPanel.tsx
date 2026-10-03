// src/components/TreasureHuntPanel.tsx
import React, { useState } from 'react';
import {
  TreasureHuntState,
  startNewTreasureHunt,
  openTreasureChest,
  ChestLootResult
} from '../game/TreasureHunts';
import { Compass, MapPin, Flag, Gift, Sparkles, AlertCircle } from 'lucide-react';

interface TreasureHuntPanelProps {
  treasureState: TreasureHuntState;
  gold: number;
  onUpdateState: (newState: TreasureHuntState) => void;
  onRewardKamas: (amount: number) => void;
}

export const TreasureHuntPanel: React.FC<TreasureHuntPanelProps> = ({
  treasureState,
  onUpdateState,
  onRewardKamas
}) => {
  const [selectedTier, setSelectedTier] = useState<number>(60);
  const [lastLoot, setLastLoot] = useState<ChestLootResult | null>(null);

  const activeHunt = treasureState.activeHunt;

  const handleStartHunt = () => {
    const hunt = startNewTreasureHunt(selectedTier);
    onUpdateState({
      ...treasureState,
      activeHunt: hunt
    });
  };

  const handlePlaceFlag = () => {
    if (!activeHunt) return;

    const nextIndex = activeHunt.currentStepIndex + 1;
    if (nextIndex >= activeHunt.clues.length) {
      // All clues resolved, chest ready to unearth!
      onUpdateState({
        ...treasureState,
        activeHunt: {
          ...activeHunt,
          currentStepIndex: nextIndex,
          status: 'chest_ready'
        }
      });
    } else {
      // Reveal next clue
      const updatedClues = [...activeHunt.clues];
      updatedClues[nextIndex].discovered = true;
      onUpdateState({
        ...treasureState,
        activeHunt: {
          ...activeHunt,
          currentStepIndex: nextIndex,
          clues: updatedClues
        }
      });
    }
  };

  const handleDefeatChest = () => {
    if (!activeHunt) return;

    // Grant Sand roses, kamas, and an unopened chest
    const newRoses = treasureState.sandRoses + activeHunt.sandRosesReward;
    onRewardKamas(activeHunt.kamasReward);

    const existingChests = [...treasureState.unopenedChests];
    const chestIdx = existingChests.findIndex(c => c.tier === activeHunt.tier);
    if (chestIdx >= 0) {
      existingChests[chestIdx].count += 1;
    } else {
      existingChests.push({ tier: activeHunt.tier, count: 1 });
    }

    onUpdateState({
      sandRoses: newRoses,
      completedHunts: treasureState.completedHunts + 1,
      activeHunt: null,
      unopenedChests: existingChests
    });
  };

  const handleOpenChest = (tier: number) => {
    const chestIdx = treasureState.unopenedChests.findIndex(c => c.tier === tier);
    if (chestIdx < 0 || treasureState.unopenedChests[chestIdx].count <= 0) return;

    const loot = openTreasureChest(tier);
    setLastLoot(loot);

    const newChests = [...treasureState.unopenedChests];
    newChests[chestIdx].count -= 1;
    if (newChests[chestIdx].count <= 0) {
      newChests.splice(chestIdx, 1);
    }

    onRewardKamas(loot.kamas);
    onUpdateState({
      ...treasureState,
      sandRoses: treasureState.sandRoses + loot.sandRoses,
      unopenedChests: newChests
    });
  };

  const handleCancelHunt = () => {
    onUpdateState({
      ...treasureState,
      activeHunt: null
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(14, 116, 144, 0.25) 0%, rgba(15, 23, 42, 0.95) 100%)',
        border: '1px solid rgba(6, 182, 212, 0.4)',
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
            background: 'rgba(6, 182, 212, 0.15)',
            border: '2px solid #06b6d4',
            borderRadius: '50%',
            width: '70px',
            height: '70px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            🧭
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.8rem', color: '#cffafe', display: 'flex', alignItems: 'center', gap: '10px' }}>
              Treasure Hunts (*Chasse aux Trésors*)
            </h2>
            <p style={{ margin: '4px 0 0 0', color: '#94a3b8', fontSize: '0.9rem' }}>
              Track directional clues across the World of Twelve, defeat the Animated Chest, and collect Sand Roses!
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '20px', background: 'rgba(0,0,0,0.4)', padding: '12px 20px', borderRadius: '10px', border: '1px solid #334155' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Sand Roses</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#f43f5e' }}>🌹 {treasureState.sandRoses}</div>
          </div>
          <div style={{ width: '1px', background: '#334155' }} />
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Chests Solved</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#38bdf8' }}>🏆 {treasureState.completedHunts}</div>
          </div>
        </div>
      </div>

      {/* Loot Popup if just opened */}
      {lastLoot && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(15, 23, 42, 0.95) 100%)',
          border: '1px solid #f59e0b',
          borderRadius: '10px',
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <div style={{ fontWeight: 'bold', color: '#fef3c7', fontSize: '1.1rem' }}>🎉 Chest Unlocked!</div>
            <div style={{ display: 'flex', gap: '16px', marginTop: '6px', fontSize: '0.95rem' }}>
              <span style={{ color: '#f43f5e' }}>+{lastLoot.sandRoses} Sand Roses</span>
              <span style={{ color: '#fbbf24' }}>+{lastLoot.kamas.toLocaleString()} Kamas</span>
              {lastLoot.bonusItemName && (
                <span style={{ color: '#a855f7', fontWeight: 'bold' }}>⭐ {lastLoot.bonusItemName}</span>
              )}
            </div>
          </div>
          <button
            onClick={() => setLastLoot(null)}
            style={{
              padding: '6px 14px',
              borderRadius: '6px',
              border: '1px solid #475569',
              background: '#1e293b',
              color: '#cbd5e1',
              cursor: 'pointer'
            }}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Content Area */}
      {!activeHunt ? (
        <div style={{
          background: 'rgba(15, 23, 42, 0.8)',
          border: '1px solid #334155',
          borderRadius: '10px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}>
          <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Compass size={20} color="#06b6d4" /> Begin a New Treasure Mission
          </h3>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>
            Pick a hunt tier matching your progression. Higher tier hunts venture into perilous territories but offer greater Sand Roses, Kamas, and rare Dofus map fragments.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
            {[20, 60, 100, 150, 200].map(tier => (
              <button
                key={tier}
                onClick={() => setSelectedTier(tier)}
                style={{
                  padding: '16px',
                  borderRadius: '8px',
                  border: selectedTier === tier ? '2px solid #06b6d4' : '1px solid #334155',
                  background: selectedTier === tier ? 'rgba(6, 182, 212, 0.15)' : 'rgba(30, 41, 59, 0.6)',
                  color: selectedTier === tier ? '#cffafe' : '#94a3b8',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px'
                }}
              >
                <span style={{ fontSize: '1.2rem' }}>Tier {tier}</span>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Lv. {tier} Hunt</span>
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
            <button
              onClick={handleStartHunt}
              style={{
                padding: '12px 28px',
                borderRadius: '8px',
                border: 'none',
                background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
                color: '#fff',
                fontWeight: 'bold',
                fontSize: '1rem',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(6, 182, 212, 0.3)'
              }}
            >
              Start Tier {selectedTier} Hunt 🗺️
            </button>
          </div>
        </div>
      ) : (
        /* Active Hunt Tracker */
        <div style={{
          background: 'rgba(15, 23, 42, 0.85)',
          border: '1px solid #06b6d4',
          borderRadius: '12px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={20} color="#06b6d4" />
                {activeHunt.zoneName}
                <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                  [{activeHunt.startCoordinates[0]}, {activeHunt.startCoordinates[1]}]
                </span>
              </div>
              <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px' }}>
                Tier {activeHunt.tier} Mission • Est. Rewards: ~{activeHunt.sandRosesReward} 🌹 Sand Roses + {activeHunt.kamasReward.toLocaleString()} Kamas
              </div>
            </div>

            <button
              onClick={handleCancelHunt}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: '1px solid #ef4444',
                background: 'transparent',
                color: '#ef4444',
                fontSize: '0.8rem',
                cursor: 'pointer'
              }}
            >
              Abandon Hunt
            </button>
          </div>

          {/* Clues Trail */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ fontWeight: 'bold', color: '#cbd5e1', fontSize: '0.95rem' }}>Clue Trail:</div>
            {activeHunt.clues.map((clue, idx) => {
              const isCurrent = idx === activeHunt.currentStepIndex && activeHunt.status === 'searching';
              const isPast = idx < activeHunt.currentStepIndex;

              return (
                <div
                  key={clue.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    background: isCurrent ? 'rgba(6, 182, 212, 0.15)' : isPast ? 'rgba(16, 185, 129, 0.1)' : 'rgba(30, 41, 59, 0.4)',
                    border: isCurrent ? '1px solid #06b6d4' : isPast ? '1px solid #10b981' : '1px solid #334155'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ fontSize: '1.4rem' }}>{clue.icon}</div>
                    <div>
                      <div style={{ color: '#f8fafc', fontWeight: 'bold' }}>
                        Step {idx + 1}: Walk <span style={{ textTransform: 'uppercase', color: '#38bdf8' }}>{clue.direction}</span> for {clue.distance} maps
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                        Target Landmark: <strong style={{ color: '#cbd5e1' }}>{clue.landmark}</strong>
                      </div>
                    </div>
                  </div>

                  <div>
                    {isPast ? (
                      <span style={{ color: '#10b981', fontWeight: 'bold', fontSize: '0.85rem' }}>✓ Discovered</span>
                    ) : isCurrent ? (
                      <button
                        onClick={handlePlaceFlag}
                        style={{
                          padding: '8px 16px',
                          borderRadius: '6px',
                          border: 'none',
                          background: '#06b6d4',
                          color: '#000',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <Flag size={16} /> Place Flag
                      </button>
                    ) : (
                      <span style={{ color: '#64748b', fontSize: '0.85rem' }}>Locked</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Final Chest Encounter */}
          {activeHunt.status === 'chest_ready' && (
            <div style={{
              background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.25) 0%, rgba(15, 23, 42, 0.95) 100%)',
              border: '2px solid #f59e0b',
              borderRadius: '10px',
              padding: '20px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px'
            }}>
              <div style={{ fontSize: '3rem' }}>🎁</div>
              <h3 style={{ margin: 0, color: '#fef3c7', fontSize: '1.4rem' }}>
                You have unearthed the Animated Treasure Chest!
              </h3>
              <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.9rem', maxWidth: '500px' }}>
                The chest grows sharp wooden teeth and shakes furiously. Defeat it in combat to crack open its seals!
              </p>
              <button
                onClick={handleDefeatChest}
                style={{
                  marginTop: '10px',
                  padding: '12px 32px',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                  color: '#000',
                  fontWeight: 'bold',
                  fontSize: '1.05rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(245, 158, 11, 0.4)'
                }}
              >
                ⚔️ Strike Down Chest & Claim Loot!
              </button>
            </div>
          )}
        </div>
      )}

      {/* Unopened Chests Section */}
      <div style={{
        background: 'rgba(15, 23, 42, 0.8)',
        border: '1px solid #334155',
        borderRadius: '10px',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}>
        <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Gift size={18} color="#f59e0b" /> Sealed Treasure Chests ({treasureState.unopenedChests.reduce((acc, c) => acc + c.count, 0)})
        </h3>

        {treasureState.unopenedChests.length === 0 ? (
          <div style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
            You have no unopened chests. Complete treasure hunts to earn chests!
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
            {treasureState.unopenedChests.map(chest => (
              <div
                key={chest.tier}
                style={{
                  background: 'rgba(30, 41, 59, 0.6)',
                  border: '1px solid #475569',
                  borderRadius: '8px',
                  padding: '14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ fontWeight: 'bold', color: '#f8fafc' }}>Tier {chest.tier} Chest</div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Count: x{chest.count}</div>
                </div>
                <button
                  onClick={() => handleOpenChest(chest.tier)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '6px',
                    border: 'none',
                    background: '#f59e0b',
                    color: '#000',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  Open Chest 🗝️
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
