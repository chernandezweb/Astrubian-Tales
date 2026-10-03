import React, { useState, useEffect } from 'react';
import {
  TEMPORIS_EDITIONS,
  TEMPORIS_LEGACY_REWARDS,
  TEMPOTON_MILESTONES,
  getTemporisScheduleInfo,
  checkMilestoneStatus,
  getTemporisAccountData,
  saveTemporisAccountData,
  getCombinedHallOfFame,
  type TemporisEdition,
  type TemporisProgressContext
} from '../game/Temporis';

interface TemporisModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  isTemporisCharacter?: boolean;
  characterContext?: TemporisProgressContext;
  claimedMilestones?: string[];
  onClaimMilestone?: (milestoneId: string, tempotons: number) => void;
  onRedeemLegacyReward?: (rewardId: string, cost: number) => void;
  allSavedCharacters?: any[];
  onSwitchModeRequested?: () => void;
}

export const TemporisModal: React.FC<TemporisModalProps> = ({
  isOpen,
  onClose,
  userId,
  isTemporisCharacter = false,
  characterContext,
  claimedMilestones = [],
  onClaimMilestone,
  onRedeemLegacyReward,
  allSavedCharacters = []
}) => {
  const [activeTab, setActiveTab] = useState<'rush' | 'milestones' | 'hall_of_fame' | 'rewards'>('rush');
  const [schedule, setSchedule] = useState(() => getTemporisScheduleInfo());
  const [accountData, setAccountData] = useState(() => getTemporisAccountData(userId));
  const [preRegistered, setPreRegistered] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Live timer tick every second for that authentic live anticipation
  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setSchedule(getTemporisScheduleInfo());
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen]);

  useEffect(() => {
    setAccountData(getTemporisAccountData(userId));
  }, [userId, isOpen]);

  if (!isOpen) return null;

  const currentEdition = schedule.currentEdition;
  const isLive = schedule.phase === 'active';

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleTogglePhaseSimulation = () => {
    const nextPhase = schedule.phase === 'active' ? 'upcoming' : 'active';
    try {
      localStorage.setItem('temporis_override_phase', nextPhase);
    } catch {}
    setSchedule(getTemporisScheduleInfo());
    showToast(`🔄 Toggled view to: ${nextPhase === 'active' ? 'Live Season Rush' : 'Upcoming Countdown & Hype Phase'}`);
  };

  const handlePreRegister = () => {
    setPreRegistered(true);
    const updated = {
      ...accountData,
      lastRegisteredHypeEdition: schedule.nextEdition.editionNumber
    };
    saveTemporisAccountData(userId, updated);
    setAccountData(updated);
    showToast(`🎉 Pre-registered for ${schedule.nextEdition.name}! You will receive a Hype Starter Pack when it launches!`);
  };

  // Hall of Fame
  const playerArchived = allSavedCharacters.filter(c => c.friends?.isTemporis || c.friends?.temporisArchived);
  const hallOfFameEntries = getCombinedHallOfFame(playerArchived);

  // Context fallback
  const safeCtx: TemporisProgressContext = characterContext || {
    level: 1,
    gold: 0,
    completedAchievements: [],
    achievementStats: {},
    colosseumRating: 1000,
    hasDofus: false
  };

  // Calculate unbanked tempotons from current character
  const currentTempotons = (safeCtx as any).tempotons || 0;
  const totalTempotonsAvailable = accountData.totalBankedTempotons + (isTemporisCharacter ? currentTempotons : 0);

  return (
    <div className="modal-backdrop" style={{ zIndex: 10000 }}>
      <div
        className="glass-panel"
        style={{
          width: 'calc(100vw - 16px)',
          maxWidth: '920px',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          padding: 0,
          overflow: 'hidden',
          borderRadius: '16px',
          border: '1px solid rgba(245, 158, 11, 0.4)',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(245, 158, 11, 0.2)',
          margin: 'auto'
        }}
      >
        {/* Toast feedback banner */}
        {toastMessage && (
          <div
            style={{
              position: 'absolute',
              top: 12,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 100,
              background: 'linear-gradient(135deg, #10b981, #059669)',
              color: '#fff',
              padding: '8px 18px',
              borderRadius: '30px',
              fontWeight: 'bold',
              boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
              fontSize: '0.82rem',
              textAlign: 'center',
              maxWidth: '90%',
              animation: 'fadeIn 0.2s ease-out'
            }}
          >
            {toastMessage}
          </div>
        )}

        {/* Header with Live Countdown & Status */}
        <div
          style={{
            background: isLive
              ? 'linear-gradient(135deg, rgba(245, 158, 11, 0.25) 0%, rgba(20, 18, 12, 0.95) 100%)'
              : 'linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, rgba(10, 20, 15, 0.95) 100%)',
            padding: '14px 16px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            position: 'relative'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ flex: 1, minWidth: '200px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1.6rem' }}>{currentEdition.themeEmoji}</span>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#fff', fontWeight: 800, letterSpacing: '0.5px' }}>
                      TEMPORIS RUSH
                    </h2>
                    <span
                      style={{
                        fontSize: '0.68rem',
                        fontWeight: 'bold',
                        padding: '2px 8px',
                        borderRadius: '10px',
                        background: isLive ? 'rgba(245, 158, 11, 0.3)' : 'rgba(16, 185, 129, 0.3)',
                        color: isLive ? '#f59e0b' : '#10b981',
                        border: `1px solid ${isLive ? '#f59e0b' : '#10b981'}`
                      }}
                    >
                      {isLive ? '🔥 SEASON ACTIVE' : '⏳ NEXT SEASON'}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#cbd5e1', marginTop: '2px' }}>
                    {isLive ? currentEdition.name : `Upcoming: ${schedule.nextEdition.name}`}
                  </div>
                </div>
              </div>
            </div>

            {/* Countdown Badge & Close */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
              <div
                style={{
                  background: 'rgba(0, 0, 0, 0.65)',
                  border: '1px solid rgba(245, 158, 11, 0.4)',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  textAlign: 'right'
                }}
              >
                <div style={{ fontSize: '0.62rem', textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '0.5px' }}>
                  {isLive ? 'Ends In' : 'Launches In'}
                </div>
                <div
                  style={{
                    fontFamily: 'monospace',
                    fontSize: '1.05rem',
                    fontWeight: 900,
                    color: isLive ? '#fbbf24' : '#34d399',
                    letterSpacing: '0.5px',
                    textShadow: '0 0 10px rgba(251, 191, 36, 0.4)'
                  }}
                >
                  {schedule.formattedCountdown}
                </div>
              </div>

              {/* Close Button */}
              <button
                onClick={onClose}
                style={{
                  background: 'rgba(255, 255, 255, 0.12)',
                  border: 'none',
                  color: '#cbd5e1',
                  cursor: 'pointer',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  fontSize: '1rem',
                  lineHeight: 1
                }}
              >
                ✕
              </button>
            </div>
          </div>

          {/* Season Progress Bar */}
          <div style={{ marginTop: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: '#94a3b8', marginBottom: '3px' }}>
              <span>Progress</span>
              <span>{schedule.percentElapsed}% Elapsed</span>
            </div>
            <div style={{ width: '100%', height: '5px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${schedule.percentElapsed}%`,
                  height: '100%',
                  background: isLive ? 'linear-gradient(90deg, #f59e0b, #fbbf24)' : 'linear-gradient(90deg, #10b981, #34d399)',
                  borderRadius: '3px',
                  transition: 'width 0.4s ease'
                }}
              />
            </div>
          </div>
        </div>

        {/* Tab Navigation (Horizontally Swipeable on Mobile) */}
        <div
          style={{
            display: 'flex',
            background: 'rgba(15, 23, 42, 0.85)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            padding: '0 8px',
            overflowX: 'auto',
            whiteSpace: 'nowrap',
            WebkitOverflowScrolling: 'touch',
            scrollbarWidth: 'none'
          }}
        >
          <button
            onClick={() => setActiveTab('rush')}
            style={navTabStyle(activeTab === 'rush', '#f59e0b')}
          >
            ⚡ Seasonal Perks & Rules
          </button>
          <button
            onClick={() => setActiveTab('milestones')}
            style={navTabStyle(activeTab === 'milestones', '#f59e0b')}
          >
            🎯 Tempoton Pass ({claimedMilestones.length}/{TEMPOTON_MILESTONES.length})
          </button>
          <button
            onClick={() => setActiveTab('hall_of_fame')}
            style={navTabStyle(activeTab === 'hall_of_fame', '#f59e0b')}
          >
            🏆 Hall of Fame & Leaderboard
          </button>
          <button
            onClick={() => setActiveTab('rewards')}
            style={navTabStyle(activeTab === 'rewards', '#f59e0b')}
          >
            🎁 Legacy Rewards Shop ({totalTempotonsAvailable} ⚡)
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 12px', background: '#0b0f19' }}>
          {/* TAB 1: SEASON RUSH & PERKS */}
          {activeTab === 'rush' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* Season Highlight Banner */}
              <div
                style={{
                  background: currentEdition.bgGradient,
                  border: `1px solid ${currentEdition.accentColor}`,
                  borderRadius: '12px',
                  padding: '16px',
                  position: 'relative'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ fontSize: '2.2rem' }}>{currentEdition.themeEmoji}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: currentEdition.accentColor, fontWeight: 'bold', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                      Edition #{currentEdition.editionNumber} • {currentEdition.theme}
                    </div>
                    <h3 style={{ margin: '2px 0 4px', fontSize: '1.2rem', color: '#fff' }}>
                      {currentEdition.name}
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.82rem', color: '#cbd5e1', lineHeight: 1.35 }}>
                      {currentEdition.bannerHighlight}
                    </p>
                  </div>
                </div>
              </div>

              {/* Multiplier Cards Grid */}
              <div>
                <h4 style={{ color: '#fff', margin: '0 0 10px', fontSize: '0.98rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>🚀</span> Active Temporis Turbo Multipliers
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px' }}>
                  <div style={multiplierCardStyle('#f59e0b')}>
                    <div style={{ fontSize: '1.8rem' }}>🔥</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: 900, color: '#fbbf24' }}>
                      {currentEdition.multipliers.xp}x XP
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>Combat & Quests Experience</div>
                  </div>

                  <div style={multiplierCardStyle('#10b981')}>
                    <div style={{ fontSize: '1.8rem' }}>🍀</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: 900, color: '#34d399' }}>
                      {currentEdition.multipliers.dropRate}x Drops
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>Loot & Rare Dofus Rates</div>
                  </div>

                  <div style={multiplierCardStyle('#eab308')}>
                    <div style={{ fontSize: '1.8rem' }}>🪙</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: 900, color: '#facc15' }}>
                      {currentEdition.multipliers.kamas}x Kamas
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>Monster Gold & Dungeon Kamas</div>
                  </div>

                  <div style={multiplierCardStyle('#3b82f6')}>
                    <div style={{ fontSize: '1.8rem' }}>🌾</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: 900, color: '#60a5fa' }}>
                      {currentEdition.multipliers.gathering}x Gather
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>Resource Yields & Profession Speed</div>
                  </div>

                  <div style={multiplierCardStyle('#ec4899')}>
                    <div style={{ fontSize: '1.8rem' }}>⚔️</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: 900, color: '#f472b6' }}>
                      +{currentEdition.multipliers.combatPower}% Power
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>Combat Damage & AP Efficiency</div>
                  </div>
                </div>
              </div>

              {/* How Temporis Works Explainer */}
              <div
                style={{
                  background: 'rgba(30, 41, 59, 0.6)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '12px',
                  padding: '20px'
                }}
              >
                <h4 style={{ color: '#fff', margin: '0 0 12px', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>📜</span> The Rules of Temporis
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem', color: '#94a3b8' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                    <span style={{ color: '#f59e0b', fontWeight: 'bold' }}>1.</span>
                    <div>
                      <strong style={{ color: '#fff' }}>Fresh Start from 0:</strong> Temporis characters are created brand new at level 1 with their own independent inventory and progression.
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                    <span style={{ color: '#f59e0b', fontWeight: 'bold' }}>2.</span>
                    <div>
                      <strong style={{ color: '#fff' }}>Extreme Multipliers:</strong> Massive 4x XP, 3x drops and 2.5x kamas let you power through levels and craft legendary builds in record time.
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                    <span style={{ color: '#f59e0b', fontWeight: 'bold' }}>3.</span>
                    <div>
                      <strong style={{ color: '#fff' }}>Hall of Fame Archival:</strong> When the season timer reaches zero, Temporis characters are permanently retired from the active world and immortalized in the <strong style={{ color: '#f59e0b' }}>Hall of Fame</strong> with their final levels and ranks!
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                    <span style={{ color: '#f59e0b', fontWeight: 'bold' }}>4.</span>
                    <div>
                      <strong style={{ color: '#fff' }}>Transferable Legacy Rewards:</strong> All Tempotons you earn during the rush are saved to your account bank. You can redeem them for exclusive Titles, Cosmetics, and <strong style={{ color: '#34d399' }}>250,000 XP Potions</strong> for your standard characters!
                    </div>
                  </div>
                </div>
              </div>

              {/* Pre-registration / Hype Countdown Box */}
              {!isLive || schedule.phase === 'upcoming' ? (
                <div
                  style={{
                    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(6, 78, 59, 0.3) 100%)',
                    border: '1px solid #10b981',
                    borderRadius: '12px',
                    padding: '20px',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🐾</div>
                  <h3 style={{ margin: '0 0 6px', color: '#fff', fontSize: '1.2rem' }}>
                    Get Hyped for {schedule.nextEdition.name}!
                  </h3>
                  <p style={{ margin: '0 0 16px', color: '#cbd5e1', fontSize: '0.85rem' }}>
                    The next edition will feature beastmaster summons and ultra loot bonuses. Pre-register now to receive the Hype Starter Kit on launch day!
                  </p>
                  <button
                    disabled={preRegistered}
                    onClick={handlePreRegister}
                    style={{
                      background: preRegistered ? 'rgba(255, 255, 255, 0.1)' : 'linear-gradient(135deg, #10b981, #059669)',
                      color: '#fff',
                      border: 'none',
                      padding: '10px 24px',
                      borderRadius: '8px',
                      fontWeight: 'bold',
                      cursor: preRegistered ? 'default' : 'pointer',
                      fontSize: '0.95rem'
                    }}
                  >
                    {preRegistered ? '✓ Pre-registered! See you on launch day' : '🔔 Pre-Register Now (Free Starter Kit)'}
                  </button>
                </div>
              ) : null}

              {/* Simulation switch for testing */}
              <div style={{ textAlign: 'center', marginTop: '8px' }}>
                <button
                  onClick={handleTogglePhaseSimulation}
                  style={{
                    background: 'transparent',
                    border: '1px dashed rgba(255, 255, 255, 0.2)',
                    color: '#94a3b8',
                    padding: '6px 14px',
                    borderRadius: '8px',
                    fontSize: '0.75rem',
                    cursor: 'pointer'
                  }}
                >
                  ⚡ Toggle Test State ({schedule.phase === 'active' ? 'Active Rush' : 'Upcoming Countdown'})
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: TEMPOTON PASS & MILESTONES */}
          {activeTab === 'milestones' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'rgba(30, 41, 59, 0.6)',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  borderRadius: '12px',
                  padding: '16px 20px',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Your Tempoton Balance</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#f59e0b' }}>
                    {currentTempotons} ⚡ Tempotons
                  </div>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>
                  {claimedMilestones.length} of {TEMPOTON_MILESTONES.length} Milestones Claimed
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {TEMPOTON_MILESTONES.map(milestone => {
                  const stat = checkMilestoneStatus(milestone, safeCtx);
                  const isClaimed = claimedMilestones.includes(milestone.id);
                  const canClaim = stat.completed && !isClaimed;

                  return (
                    <div
                      key={milestone.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: isClaimed
                          ? 'rgba(15, 23, 42, 0.4)'
                          : canClaim
                          ? 'rgba(245, 158, 11, 0.12)'
                          : 'rgba(30, 41, 59, 0.4)',
                        border: `1px solid ${
                          isClaimed
                            ? 'rgba(255, 255, 255, 0.05)'
                            : canClaim
                            ? '#f59e0b'
                            : 'rgba(255, 255, 255, 0.08)'
                        }`,
                        borderRadius: '10px',
                        padding: '12px 14px',
                        gap: '12px',
                        flexWrap: 'wrap'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '1 1 200px', minWidth: 0 }}>
                        <span style={{ fontSize: '1.5rem', flexShrink: 0 }}>{milestone.icon}</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <div style={{ fontWeight: 'bold', color: '#fff', fontSize: '0.92rem' }}>
                              {milestone.title}
                            </div>
                            <span
                              style={{
                                fontSize: '0.7rem',
                                color: '#f59e0b',
                                fontWeight: 'bold',
                                background: 'rgba(245, 158, 11, 0.15)',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              +{milestone.tempotons} ⚡
                            </span>
                          </div>
                          <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '2px', lineHeight: 1.35 }}>
                            {milestone.description}
                          </div>

                          {/* Progress bar */}
                          <div style={{ marginTop: '6px', maxWidth: '320px', width: '100%' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: '#64748b', marginBottom: '2px' }}>
                              <span>Progress</span>
                              <span>{stat.current.toLocaleString()} / {stat.max.toLocaleString()}</span>
                            </div>
                            <div style={{ height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                              <div
                                style={{
                                  width: `${Math.min(100, Math.round((stat.current / stat.max) * 100))}%`,
                                  height: '100%',
                                  background: stat.completed ? '#10b981' : '#f59e0b',
                                  borderRadius: '2px'
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Claim Action */}
                      <div style={{ marginLeft: 'auto', flexShrink: 0 }}>
                        {isClaimed ? (
                          <span style={{ color: '#10b981', fontWeight: 'bold', fontSize: '0.82rem' }}>
                            ✓ Claimed
                          </span>
                        ) : canClaim ? (
                          <button
                            onClick={() => {
                              if (onClaimMilestone) {
                                onClaimMilestone(milestone.id, milestone.tempotons);
                              }
                              showToast(`🎉 Claimed +${milestone.tempotons} Tempotons for ${milestone.title}!`);
                            }}
                            style={{
                              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                              color: '#fff',
                              border: 'none',
                              padding: '7px 14px',
                              borderRadius: '8px',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                              boxShadow: '0 0 12px rgba(245, 158, 11, 0.4)',
                              fontSize: '0.84rem'
                            }}
                          >
                            Claim Reward
                          </button>
                        ) : (
                          <span style={{ color: '#64748b', fontSize: '0.8rem' }}>
                            {Math.min(100, Math.round((stat.current / stat.max) * 100))}%
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: HALL OF FAME & LEADERBOARD */}
          {activeTab === 'hall_of_fame' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div
                style={{
                  background: 'rgba(30, 41, 59, 0.6)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '12px',
                  padding: '16px 20px'
                }}
              >
                <h4 style={{ margin: '0 0 6px', color: '#fff', fontSize: '1.1rem' }}>
                  🏛️ Temporis Hall of Fame & Eternal Archives
                </h4>
                <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.4 }}>
                  Every Temporis rush concludes with characters being permanently immortalized in the Hall of Fame.
                  Archived characters can no longer enter the live world, but their stats, gear, and rankings are celebrated forever.
                </p>
              </div>

              {/* Hall of Fame List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {hallOfFameEntries.map(entry => {
                  const isTop3 = entry.rank <= 3;
                  return (
                    <div
                      key={entry.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: entry.isPlayerCharacter
                          ? 'rgba(245, 158, 11, 0.12)'
                          : isTop3
                          ? 'rgba(255, 255, 255, 0.05)'
                          : 'rgba(15, 23, 42, 0.5)',
                        border: entry.isPlayerCharacter
                          ? '1px solid #f59e0b'
                          : isTop3
                          ? '1px solid rgba(255, 215, 0, 0.3)'
                          : '1px solid rgba(255, 255, 255, 0.06)',
                        borderRadius: '10px',
                        padding: '12px 18px',
                        gap: '14px',
                        flexWrap: 'wrap'
                      }}
                    >
                      {/* Rank & Avatar */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '1 1 200px', minWidth: 0 }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            background:
                              entry.rank === 1
                                ? '#fbbf24'
                                : entry.rank === 2
                                ? '#94a3b8'
                                : entry.rank === 3
                                ? '#b45309'
                                : 'rgba(255,255,255,0.1)',
                            color: entry.rank <= 3 ? '#000' : '#cbd5e1',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 'bold',
                            fontSize: '0.88rem',
                            flexShrink: 0
                          }}
                        >
                          {entry.rank}
                        </div>

                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: 'bold', color: '#fff', fontSize: '0.92rem' }}>
                              {entry.charName}
                            </span>
                            <span style={{ fontSize: '0.72rem', color: '#94a3b8', textTransform: 'capitalize' }}>
                              ({entry.className})
                            </span>
                            {entry.isPlayerCharacter && (
                              <span
                                style={{
                                  fontSize: '0.68rem',
                                  background: '#f59e0b',
                                  color: '#000',
                                  fontWeight: 'bold',
                                  padding: '1px 6px',
                                  borderRadius: '4px'
                                }}
                              >
                                YOU
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                            {entry.seasonName} • Archived {entry.dateArchived}
                          </div>
                        </div>
                      </div>

                      {/* Stats */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: 'auto', flexWrap: 'wrap' }}>
                        <div style={{ textAlign: 'right', minWidth: '55px' }}>
                          <div style={{ fontSize: '0.88rem', fontWeight: 'bold', color: '#38bdf8' }}>
                            Lvl {entry.finalLevel}
                          </div>
                          <div style={{ fontSize: '0.68rem', color: '#64748b' }}>Final Level</div>
                        </div>

                        <div style={{ textAlign: 'right', minWidth: '60px' }}>
                          <div style={{ fontSize: '0.88rem', fontWeight: 'bold', color: '#f59e0b' }}>
                            {entry.tempotonsEarned} ⚡
                          </div>
                          <div style={{ fontSize: '0.68rem', color: '#64748b' }}>Tempotons</div>
                        </div>

                        <div style={{ textAlign: 'right', minWidth: '65px' }}>
                          <div style={{ fontSize: '0.88rem', fontWeight: 'bold', color: '#fbbf24' }}>
                            🪙 {entry.goldEarned.toLocaleString()}
                          </div>
                          <div style={{ fontSize: '0.68rem', color: '#64748b' }}>Kamas</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: LEGACY REWARDS SHOP */}
          {activeTab === 'rewards' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div
                style={{
                  background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.15) 0%, rgba(30, 41, 59, 0.6) 100%)',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Account-Wide Banked Tempotons</div>
                  <div style={{ fontSize: '1.45rem', fontWeight: 900, color: '#f59e0b' }}>
                    {totalTempotonsAvailable} ⚡
                  </div>
                </div>
                <div style={{ fontSize: '0.82rem', color: '#cbd5e1', maxWidth: '340px', lineHeight: 1.35 }}>
                  Rewards purchased here are unlocked permanently across your account and usable by your <strong style={{ color: '#fff' }}>Classic Standard characters</strong>!
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '12px' }}>
                {TEMPORIS_LEGACY_REWARDS.map(reward => {
                  const isUnlocked = accountData.unlockedLegacyRewardIds.includes(reward.id);
                  const canAfford = totalTempotonsAvailable >= reward.cost;

                  return (
                    <div
                      key={reward.id}
                      style={{
                        background: 'rgba(30, 41, 59, 0.5)',
                        border: isUnlocked ? '1px solid #10b981' : '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '12px',
                        padding: '16px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '12px'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <span style={{ fontSize: '1.8rem' }}>{reward.emoji}</span>
                          <span
                            style={{
                              fontWeight: 'bold',
                              color: '#f59e0b',
                              background: 'rgba(245, 158, 11, 0.15)',
                              padding: '2px 8px',
                              borderRadius: '6px',
                              fontSize: '0.82rem'
                            }}
                          >
                            {reward.cost} ⚡
                          </span>
                        </div>
                        <h4 style={{ margin: '0 0 6px', color: '#fff', fontSize: '0.96rem' }}>
                          {reward.title}
                        </h4>
                        <p style={{ margin: '0 0 8px', color: '#94a3b8', fontSize: '0.8rem', lineHeight: 1.35 }}>
                          {reward.description}
                        </p>
                        <div style={{ fontSize: '0.76rem', color: '#38bdf8', fontWeight: 'bold' }}>
                          ✦ {reward.effectText}
                        </div>
                      </div>

                      <button
                        disabled={isUnlocked || !canAfford}
                        onClick={() => {
                          if (isUnlocked || !canAfford) return;
                          const nextBanked = Math.max(0, totalTempotonsAvailable - reward.cost);
                          const updated = {
                            ...accountData,
                            totalBankedTempotons: nextBanked,
                            unlockedLegacyRewardIds: [...accountData.unlockedLegacyRewardIds, reward.id]
                          };
                          saveTemporisAccountData(userId, updated);
                          setAccountData(updated);
                          if (onRedeemLegacyReward) {
                            onRedeemLegacyReward(reward.id, reward.cost);
                          }
                          showToast(`🎁 Successfully redeemed ${reward.title}! Check your standard characters.`);
                        }}
                        style={{
                          background: isUnlocked
                            ? 'rgba(16, 185, 129, 0.2)'
                            : canAfford
                            ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                            : 'rgba(255, 255, 255, 0.1)',
                          color: isUnlocked ? '#10b981' : canAfford ? '#fff' : '#64748b',
                          border: isUnlocked ? '1px solid #10b981' : 'none',
                          padding: '9px',
                          borderRadius: '8px',
                          fontWeight: 'bold',
                          cursor: isUnlocked || !canAfford ? 'default' : 'pointer',
                          fontSize: '0.85rem'
                        }}
                      >
                        {isUnlocked ? '✓ Unlocked' : canAfford ? 'Redeem for Classic Mode' : 'Not Enough Tempotons'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Styling helpers
const navTabStyle = (active: boolean, color: string): React.CSSProperties => ({
  background: 'none',
  border: 'none',
  borderBottom: active ? `3px solid ${color}` : '3px solid transparent',
  color: active ? '#fff' : '#94a3b8',
  fontWeight: active ? 'bold' : 'normal',
  padding: '12px 14px',
  cursor: 'pointer',
  fontSize: '0.84rem',
  transition: 'all 0.2s ease',
  outline: 'none',
  flexShrink: 0
});

const multiplierCardStyle = (accent: string): React.CSSProperties => ({
  background: 'rgba(15, 23, 42, 0.6)',
  border: `1px solid ${accent}40`,
  borderRadius: '10px',
  padding: '12px 10px',
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '4px'
});
