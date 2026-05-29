import os
import re

file_path = r"c:\Users\ridoc\OneDrive\Bureau\dofus-clone\src\App.tsx"

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Let's locate activeTab === 'quests' and grab the block
# Since there are lots of curly braces, let's find {activeTab === 'quests' && (
# and count matching braces to locate its end.

start_idx = content.find("{activeTab === 'quests' && (")
if start_idx == -1:
    print("Could not find quests tab start")
    exit(1)

# Now count matching braces starting from after activeTab === 'quests' && (
# wait, the first brace is after && (
brace_count = 1
idx = content.find("(", start_idx) + 1

while brace_count > 0 and idx < len(content):
    if content[idx] == '(':
        brace_count += 1
    elif content[idx] == ')':
        brace_count -= 1
    idx += 1

end_idx = idx

print(f"Start index: {start_idx}, End index: {end_idx}")

# Let's double check if it ends with )}
# Indeed activeTab === 'quests' && ( ... )}

target_block = content[start_idx:end_idx]

# Let's write the replacement block
replacement_block = """{activeTab === 'quests' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease-out' }}>

                  {/* Quests Sub-Tab Switcher */}
                  <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid var(--c-border)', paddingBottom: '12px', marginBottom: '8px', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => setQuestsSubTab('campaign')}
                      style={{
                        padding: '8px 16px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        borderRadius: '6px',
                        background: questsSubTab === 'campaign' ? 'linear-gradient(135deg, var(--c-gold), #b45309)' : 'rgba(255,255,255,0.05)',
                        border: questsSubTab === 'campaign' ? '1px solid var(--c-gold)' : '1px solid rgba(255,255,255,0.1)',
                        color: questsSubTab === 'campaign' ? '#000' : '#fff',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      📜 Campaign Quests
                    </button>
                    <button
                      onClick={() => setQuestsSubTab('bounty')}
                      style={{
                        padding: '8px 16px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        borderRadius: '6px',
                        background: questsSubTab === 'bounty' ? 'linear-gradient(135deg, #ef4444, #b91c1c)' : 'rgba(255,255,255,0.05)',
                        border: questsSubTab === 'bounty' ? '1px solid rgba(239,68,68,0.5)' : '1px solid rgba(255,255,255,0.1)',
                        color: '#fff',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      ☠️ Bounty Board
                    </button>
                    <button
                      onClick={() => setQuestsSubTab('alignment')}
                      style={{
                        padding: '8px 16px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        borderRadius: '6px',
                        background: questsSubTab === 'alignment'
                          ? (alignment === 'bonta'
                            ? 'linear-gradient(135deg, #3b82f6, #1d4ed8)'
                            : alignment === 'brakmar'
                              ? 'linear-gradient(135deg, #ef4444, #991b1b)'
                              : 'linear-gradient(135deg, #10b981, #047857)')
                          : 'rgba(255,255,255,0.05)',
                        border: questsSubTab === 'alignment'
                          ? (alignment === 'bonta'
                            ? '1px solid #60a5fa'
                            : alignment === 'brakmar'
                              ? '1px solid #f87171'
                              : '1px solid #34d399')
                          : '1px solid rgba(255,255,255,0.1)',
                        color: '#fff',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      🛡️ Alignment Order
                    </button>
                  </div>

                  {questsSubTab === 'campaign' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      {/* Campaign Header banner */}
                      <div className="glass-panel" style={{
                        padding: '24px',
                        textAlign: 'left',
                        background: 'linear-gradient(135deg, rgba(234, 179, 8, 0.05), rgba(168, 85, 247, 0.03))',
                        border: '1px solid var(--c-gold)',
                        borderRadius: '12px',
                        display: 'flex',
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '16px'
                      }}>
                        <div>
                          <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--c-gold)', margin: '0 0 6px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            📜 Dofus Campaign & Quests
                          </h2>
                          <p style={{ margin: '0', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                            Visit famous NPCs in Astrub, accept their challenges, and prove your dedication to earn rare items, kamas, and experience.
                          </p>
                        </div>
                        <div style={{ display: 'flex', gap: '16px', fontSize: '0.85rem' }}>
                          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--c-border)' }}>
                            <span style={{ color: 'var(--c-text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Active Quests</span>
                            <strong style={{ color: '#fff', fontSize: '1.2rem' }}>{Object.keys(activeQuests).length}</strong>
                          </div>
                          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--c-border)' }}>
                            <span style={{ color: 'var(--c-text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Completed</span>
                            <strong style={{ color: 'var(--c-green)', fontSize: '1.2rem' }}>{completedQuests.length}</strong>
                          </div>
                        </div>
                      </div>

                      {/* Quests Grid */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                        {QUESTS_DATABASE.map(quest => {
                          const isActive = !!activeQuests[quest.id];
                          const isCompleted = completedQuests.includes(quest.id);

                          // Calculate progress
                          let objectivesMetCount = 0;
                          const activeProg = activeQuests[quest.id] || [];

                          const renderedObjectives = quest.objectives.map((obj, idx) => {
                            let current = 0;
                            if (obj.type === 'defeat') {
                              current = activeProg[idx] || 0;
                            } else if (obj.type === 'gather') {
                              current = inventory[obj.target] || 0;
                            } else if (obj.type === 'level') {
                              current = level;
                            }

                            const met = current >= obj.qtyRequired;
                            if (met) objectivesMetCount++;

                            const displayTarget = obj.target.replace('_', ' ');

                            return (
                              <div key={idx} style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                fontSize: '0.8rem',
                                padding: '6px 8px',
                                background: met ? 'rgba(34, 197, 94, 0.05)' : 'rgba(0, 0, 0, 0.2)',
                                borderRadius: '4px',
                                borderLeft: met ? '3px solid var(--c-green)' : '3px solid rgba(255,255,255,0.1)',
                                color: met ? '#fff' : 'var(--c-text-muted)'
                              }}>
                                <span style={{ textTransform: 'capitalize' }}>
                                  {obj.type === 'defeat' ? `Defeat ${displayTarget}` : obj.type === 'gather' ? `Gather ${displayTarget}` : `Reach level ${obj.qtyRequired}`}
                                </span>
                                <span>{Math.min(current, obj.qtyRequired)} / {obj.qtyRequired}</span>
                              </div>
                            );
                          });

                          const allObjectivesMet = objectivesMetCount === quest.objectives.length;

                          return (
                            <div key={quest.id} className="glass-panel" style={{
                              padding: '20px',
                              background: isCompleted ? 'rgba(34,197,94,0.02)' : 'rgba(0,0,0,0.3)',
                              border: isCompleted ? '1px solid rgba(34,197,94,0.2)' : '1px solid var(--c-border)',
                              borderRadius: '8px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '12px'
                            }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h3 style={{ margin: '0', fontSize: '1rem', fontWeight: 'bold', color: isCompleted ? 'var(--c-green)' : 'var(--c-gold)' }}>
                                  {quest.title}
                                </h3>
                                <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>Min Lvl {quest.minLevel}</span>
                              </div>

                              <p style={{ margin: '0', fontSize: '0.8rem', color: 'var(--c-text-muted)', lineHeight: '1.4' }}>
                                {quest.description}
                              </p>

                              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                {renderedObjectives}
                              </div>

                              <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px', marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                  <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', display: 'block' }}>Quest Rewards:</span>
                                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '2px' }}>
                                    {quest.goldReward > 0 && <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>+{quest.goldReward}g</span>}
                                    {quest.xpReward > 0 && <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#c084fc' }}>+{quest.xpReward} XP</span>}
                                    {Object.entries(quest.itemRewards).map(([iKey, qty]) => (
                                      <span key={iKey} style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'cyan' }}>
                                        +{qty} {iKey.replace('_', ' ')}
                                      </span>
                                    ))}
                                  </div>
                                </div>

                                <div>
                                  {isCompleted ? (
                                    <span style={{ fontSize: '0.75rem', color: 'var(--c-green)', fontWeight: 'bold' }}>✓ Completed</span>
                                  ) : isActive ? (
                                    allObjectivesMet ? (
                                      <button
                                        onClick={() => claimQuestReward(quest.id)}
                                        className="btn"
                                        style={{
                                          padding: '8px 16px',
                                          fontSize: '0.75rem',
                                          fontWeight: 'bold',
                                          background: 'var(--c-green)',
                                          color: '#000',
                                          border: 'none',
                                          borderRadius: '4px',
                                          cursor: 'pointer',
                                          boxShadow: '0 0 10px rgba(34, 197, 94, 0.4)'
                                        }}
                                      >
                                        Claim Reward 🎁
                                      </button>
                                    ) : (
                                      <button
                                        disabled
                                        style={{
                                          padding: '8px 16px',
                                          fontSize: '0.75rem',
                                          fontWeight: 'bold',
                                          background: 'rgba(255,255,255,0.05)',
                                          color: 'var(--c-text-muted)',
                                          border: 'none',
                                          borderRadius: '4px'
                                        }}
                                      >
                                        In Progress
                                      </button>
                                    )
                                  ) : level >= quest.minLevel ? (
                                    <button
                                      onClick={() => acceptQuest(quest.id)}
                                      className="btn btn-primary"
                                      style={{
                                        padding: '8px 16px',
                                        fontSize: '0.75rem',
                                        fontWeight: 'bold'
                                      }}
                                    >
                                      Accept Quest 📜
                                    </button>
                                  ) : (
                                    <button
                                      disabled
                                      style={{
                                        padding: '8px 16px',
                                        fontSize: '0.75rem',
                                        fontWeight: 'bold',
                                        background: 'rgba(255,255,255,0.05)',
                                        color: 'var(--c-text-muted)',
                                        border: 'none',
                                        borderRadius: '4px'
                                      }}
                                    >
                                      Lvl {quest.minLevel} Required
                                    </button>
                                  )}
                                </div>
                              </div>

                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {questsSubTab === 'bounty' && (
                    <div className="glass-panel" style={{
                      padding: '24px',
                      background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.05), rgba(0, 0, 0, 0.3))',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      borderRadius: '12px'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                        <div>
                          <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#ef4444', margin: '0 0 6px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            ☠️ Bounty Board
                          </h2>
                          <p style={{ margin: '0', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                            Outlaws with bounties on their heads. Hunt them for massive kamas and XP rewards.
                          </p>
                        </div>
                        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px 16px', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.2)' }}>
                          <span style={{ color: 'var(--c-text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Bounties Claimed</span>
                          <strong style={{ color: '#ef4444', fontSize: '1.2rem' }}>{completedBounties.length} / {BOUNTIES_DATABASE.length}</strong>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                        {BOUNTIES_DATABASE.map(bounty => {
                          const isClaimed = completedBounties.includes(bounty.id);
                          const canHunt = level >= bounty.level;

                          return (
                            <div key={bounty.id} className="glass-panel" style={{
                              padding: '20px',
                              background: isClaimed ? 'rgba(34, 197, 94, 0.02)' : 'rgba(0,0,0,0.4)',
                              border: isClaimed ? '1px solid rgba(34, 197, 94, 0.2)' : '1px solid rgba(255, 255, 255, 0.08)',
                              borderRadius: '8px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '12px'
                            }}>
                              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                <span style={{ fontSize: '2.5rem', filter: isClaimed ? 'grayscale(1) opacity(0.5)' : 'none' }}>{bounty.emoji}</span>
                                <div>
                                  <div style={{ fontWeight: 'bold', fontSize: '1rem', color: isClaimed ? 'var(--c-text-muted)' : '#fff' }}>
                                    {isClaimed && <span style={{ textDecoration: 'line-through' }}>{bounty.name}</span>}
                                    {!isClaimed && bounty.name}
                                  </div>
                                  <div style={{ fontSize: '0.7rem', color: canHunt ? '#ef4444' : 'var(--c-text-muted)', fontWeight: 'bold', textTransform: 'uppercase' }}>
                                    {isClaimed ? '✓ Bounty Claimed' : `Min Level ${bounty.level} • ${bounty.location}`}
                                  </div>
                                </div>
                                {!isClaimed && (
                                  <div style={{
                                    marginLeft: 'auto',
                                    background: 'rgba(239,68,68,0.15)',
                                    border: '1px solid rgba(239,68,68,0.3)',
                                    padding: '4px 8px',
                                    borderRadius: '4px',
                                    fontSize: '0.65rem',
                                    fontWeight: 'bold',
                                    color: '#fca5a5',
                                    textTransform: 'uppercase'
                                  }}>WANTED</div>
                                )}
                              </div>

                              <p style={{ margin: '0', fontSize: '0.77rem', color: 'rgba(255,255,255,0.6)', lineHeight: '1.4', fontStyle: 'italic' }}>
                                "{bounty.description}"
                              </p>

                              {/* Combat Stats */}
                              {!isClaimed && (
                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                  <span style={{ fontSize: '0.72rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', padding: '2px 8px', borderRadius: '4px', color: '#fca5a5' }}>
                                    ❤️ {bounty.hp} HP
                                  </span>
                                  <span style={{ fontSize: '0.72rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', padding: '2px 8px', borderRadius: '4px', color: '#fca5a5' }}>
                                    ⚔️ {bounty.damage} Dmg
                                  </span>
                                </div>
                              )}

                              {/* Rewards & Button */}
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '10px', marginTop: 'auto', gap: '8px' }}>
                                <div>
                                  <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', display: 'block', marginBottom: '3px' }}>Bounty Reward:</span>
                                  <div style={{ display: 'flex', gap: '8px' }}>
                                    <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>+{bounty.goldReward}g</span>
                                    <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#c084fc' }}>+{bounty.xpReward} XP</span>
                                  </div>
                                </div>
                                {isClaimed ? (
                                  <span style={{ fontSize: '0.75rem', color: 'var(--c-green)', fontWeight: 'bold' }}>✓ Collected</span>
                                ) : canHunt ? (
                                  <button
                                    onClick={() => claimBounty(bounty.id)}
                                    style={{
                                      padding: '8px 14px',
                                      fontSize: '0.75rem',
                                      fontWeight: 'bold',
                                      background: 'linear-gradient(135deg, #ef4444, #b91c1c)',
                                      color: '#fff',
                                      border: 'none',
                                      borderRadius: '6px',
                                      cursor: 'pointer',
                                      boxShadow: '0 0 12px rgba(239,68,68,0.35)',
                                      transition: 'all 0.2s'
                                    }}
                                  >
                                    Hunt ☠️
                                  </button>
                                ) : (
                                  <button disabled style={{
                                    padding: '8px 14px',
                                    fontSize: '0.75rem',
                                    fontWeight: 'bold',
                                    background: 'rgba(255,255,255,0.05)',
                                    color: 'var(--c-text-muted)',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'not-allowed'
                                  }}>
                                    Lvl {bounty.level} Req
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {questsSubTab === 'alignment' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      {alignment === 'neutral' ? (
                        <div className="glass-panel" style={{
                          padding: '30px',
                          textAlign: 'center',
                          background: 'linear-gradient(135deg, rgba(255,255,255,0.02), rgba(255,255,255,0.05))',
                          border: '1px solid var(--c-border)',
                          borderRadius: '12px'
                        }}>
                          <span style={{ fontSize: '3rem' }}>🛡️</span>
                          <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#fff', margin: '15px 0 10px 0' }}>Choose Your Allegiance</h3>
                          <p style={{ maxWidth: '600px', margin: '0 auto 24px auto', color: 'var(--c-text-muted)', fontSize: '0.9rem', lineHeight: '1.6' }}>
                            The World of Twelve is torn between two major rival cities: <strong>Bonta</strong>, the city of light and order, and <strong>Brakmar</strong>, the city of darkness and chaos. Pledging your allegiance allows you to rise through the ranks, complete daily orders, and gain unique alignment titles.
                          </p>

                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginTop: '20px' }}>
                            {/* Bonta Option */}
                            <div className="glass-panel" style={{
                              padding: '24px',
                              background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.05), rgba(0, 0, 0, 0.4))',
                              border: '1px solid rgba(59, 130, 246, 0.3)',
                              borderRadius: '12px',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: '12px'
                            }}>
                              <span style={{ fontSize: '2.5rem' }}>🕊️</span>
                              <h4 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#60a5fa', margin: '0' }}>The City of Bonta</h4>
                              <p style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', textAlign: 'center', margin: '0', lineHeight: '1.4' }}>
                                A bastion of justice, honor, and light. Bontarians strive to protect the weak and uphold the laws of the gods.
                              </p>
                              <button
                                onClick={() => joinFaction('bonta')}
                                className="btn"
                                style={{
                                  marginTop: 'auto',
                                  padding: '10px 20px',
                                  background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                                  color: '#fff',
                                  border: 'none',
                                  borderRadius: '6px',
                                  fontWeight: 'bold',
                                  cursor: 'pointer',
                                  boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)'
                                }}
                              >
                                Join Bonta 🕊️
                              </button>
                            </div>

                            {/* Brakmar Option */}
                            <div className="glass-panel" style={{
                              padding: '24px',
                              background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.05), rgba(0, 0, 0, 0.4))',
                              border: '1px solid rgba(239, 68, 68, 0.3)',
                              borderRadius: '12px',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: '12px'
                            }}>
                              <span style={{ fontSize: '2.5rem' }}>👹</span>
                              <h4 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#f87171', margin: '0' }}>The City of Brakmar</h4>
                              <p style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', textAlign: 'center', margin: '0', lineHeight: '1.4' }}>
                                A stronghold of power, ambition, and darkness. Brakmarians believe that only the strong deserve to rule.
                              </p>
                              <button
                                onClick={() => joinFaction('brakmar')}
                                className="btn"
                                style={{
                                  marginTop: 'auto',
                                  padding: '10px 20px',
                                  background: 'linear-gradient(135deg, #ef4444, #b91c1c)',
                                  color: '#fff',
                                  border: 'none',
                                  borderRadius: '6px',
                                  fontWeight: 'bold',
                                  cursor: 'pointer',
                                  boxShadow: '0 0 15px rgba(239, 68, 68, 0.4)'
                                }}
                              >
                                Join Brakmar 👹
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                          {/* Faction Header Card */}
                          <div className="glass-panel" style={{
                            padding: '24px',
                            background: alignment === 'bonta'
                              ? 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(0, 0, 0, 0.4))'
                              : 'linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(0, 0, 0, 0.4))',
                            border: alignment === 'bonta' ? '1px solid #3b82f6' : '1px solid #ef4444',
                            borderRadius: '12px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '20px'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                              <span style={{ fontSize: '3rem' }}>{alignment === 'bonta' ? '🕊️' : '👹'}</span>
                              <div>
                                <h3 style={{ fontSize: '1.3rem', fontWeight: 'bold', color: alignment === 'bonta' ? '#60a5fa' : '#f87171', margin: '0 0 4px 0', textTransform: 'uppercase' }}>
                                  Alignment: {alignment === 'bonta' ? 'Bontarian Guard' : 'Brakmarian Legion'}
                                </h3>
                                <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#fff' }}>
                                  {ALIGNMENT_RANKS.find(r => r.level === alignmentLevel)?.[alignment === 'bonta' ? 'bontaTitle' : 'brakmarTitle']}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', marginTop: '2px' }}>
                                  Rank Level {alignmentLevel} / 10
                                </div>
                              </div>
                            </div>

                            {/* Rank progress bar */}
                            {alignmentLevel < 10 && (
                              <div style={{ flex: '1', minWidth: '200px', maxWidth: '300px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                                  <span style={{ color: 'var(--c-text-muted)' }}>Alignment Rank XP</span>
                                  <span style={{ color: '#fff', fontWeight: 'bold' }}>{alignmentXp} / {ALIGNMENT_RANKS.find(r => r.level === alignmentLevel)?.xpNeeded} XP</span>
                                </div>
                                <div style={{ width: '100%', height: '8px', background: 'rgba(0,0,0,0.4)', borderRadius: '4px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                                  <div style={{
                                    height: '100%',
                                    width: `${Math.min(100, (alignmentXp / (ALIGNMENT_RANKS.find(r => r.level === alignmentLevel)?.xpNeeded || 1)) * 100)}%`,
                                    background: alignment === 'bonta' ? '#3b82f6' : '#ef4444',
                                    borderRadius: '4px'
                                  }} />
                                </div>
                              </div>
                            )}

                            <button
                              onClick={abandonFaction}
                              style={{
                                padding: '8px 14px',
                                background: 'rgba(239, 68, 68, 0.1)',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                color: '#f87171',
                                fontSize: '0.75rem',
                                fontWeight: 'bold',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                              }}
                            >
                              Abandon City ⚠️
                            </button>
                          </div>

                          {/* Daily Alignment Order Panel */}
                          <div className="glass-panel" style={{
                            padding: '24px',
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.01), rgba(255,255,255,0.03))',
                            border: '1px solid var(--c-border)',
                            borderRadius: '12px'
                          }}>
                            <h3 style={{ fontSize: '1.15rem', fontWeight: 'bold', color: 'var(--c-gold)', margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                              🛡️ Faction Daily Order
                            </h3>
                            <p style={{ margin: '0 0 20px 0', color: 'var(--c-text-muted)', fontSize: '0.82rem', lineHeight: '1.5' }}>
                              Your faction commanders issue one order per day. Fulfill this order to gain alignment experience and increase your military rank.
                            </p>

                            {!alignmentDailyOrder ? (
                              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                                <p style={{ fontSize: '0.85rem', color: 'var(--c-text-muted)', marginBottom: '16px' }}>No order currently active for today.</p>
                                <button
                                  onClick={handleRequestDailyOrder}
                                  className="btn btn-primary"
                                  style={{ padding: '10px 20px', fontSize: '0.85rem', fontWeight: 'bold' }}
                                >
                                  Request Daily Order 📜
                                </button>
                              </div>
                            ) : (alignmentDailyOrder.completed || (alignmentDailyOrder as any).quantityDone >= alignmentDailyOrder.quantityNeeded && (alignmentDailyOrder as any).completed) ? (
                              <div style={{ textAlign: 'center', padding: '24px 0', border: '1px dashed var(--c-green)', borderRadius: '8px', background: 'rgba(34, 197, 94, 0.02)' }}>
                                <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '8px' }}>✓</span>
                                <h4 style={{ color: 'var(--c-green)', fontWeight: 'bold', fontSize: '1rem', margin: '0 0 4px 0' }}>Daily Order Completed!</h4>
                                <p style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', margin: '0' }}>You have completed your orders for today. Come back tomorrow for more tasks!</p>
                              </div>
                            ) : (
                              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <div>
                                    <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Current Objective:</span>
                                    <strong style={{ fontSize: '1.05rem', color: '#fff' }}>
                                      {alignmentDailyOrder.targetType === 'gather' ? '🌾 Harvest' : '⚔️ Defeat'} {alignmentDailyOrder.quantityNeeded}x {alignmentDailyOrder.targetName}
                                    </strong>
                                  </div>
                                  <div style={{ textAlign: 'right' }}>
                                    <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Progress:</span>
                                    <strong style={{ fontSize: '1.15rem', color: alignmentDailyOrder.quantityDone >= alignmentDailyOrder.quantityNeeded ? 'var(--c-green)' : 'var(--c-gold)' }}>
                                      {alignmentDailyOrder.quantityDone} / {alignmentDailyOrder.quantityNeeded}
                                    </strong>
                                  </div>
                                </div>

                                <div style={{ width: '100%', height: '6px', background: 'rgba(0,0,0,0.4)', borderRadius: '3px', overflow: 'hidden' }}>
                                  <div style={{
                                    height: '100%',
                                    width: `${Math.min(100, (alignmentDailyOrder.quantityDone / alignmentDailyOrder.quantityNeeded) * 100)}%`,
                                    background: alignmentDailyOrder.quantityDone >= alignmentDailyOrder.quantityNeeded ? '#22c55e' : 'var(--c-gold)',
                                    borderRadius: '3px'
                                  }} />
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px', marginTop: '4px' }}>
                                  <div>
                                    <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', display: 'block' }}>Estimated Rewards:</span>
                                    <div style={{ display: 'flex', gap: '10px', marginTop: '2px' }}>
                                      <span style={{ fontSize: '0.78rem', color: 'var(--c-gold)', fontWeight: 'bold' }}>+{alignmentDailyOrder.rewardGold}g</span>
                                      <span style={{ fontSize: '0.78rem', color: '#c084fc', fontWeight: 'bold' }}>+{alignmentDailyOrder.rewardXp} XP</span>
                                      <span style={{ fontSize: '0.78rem', color: alignment === 'bonta' ? '#60a5fa' : '#f87171', fontWeight: 'bold' }}>+{35 + alignmentLevel * 5} Rank XP</span>
                                    </div>
                                  </div>

                                  <button
                                    onClick={handleCompleteDailyOrder}
                                    disabled={alignmentDailyOrder.quantityDone < alignmentDailyOrder.quantityNeeded}
                                    style={{
                                      padding: '8px 16px',
                                      fontSize: '0.8rem',
                                      fontWeight: 'bold',
                                      background: alignmentDailyOrder.quantityDone >= alignmentDailyOrder.quantityNeeded
                                        ? 'linear-gradient(135deg, #22c55e, #15803d)'
                                        : 'rgba(255,255,255,0.05)',
                                      color: alignmentDailyOrder.quantityDone >= alignmentDailyOrder.quantityNeeded ? '#000' : 'var(--c-text-muted)',
                                      border: 'none',
                                      borderRadius: '6px',
                                      cursor: alignmentDailyOrder.quantityDone >= alignmentDailyOrder.quantityNeeded ? 'pointer' : 'not-allowed',
                                      boxShadow: alignmentDailyOrder.quantityDone >= alignmentDailyOrder.quantityNeeded ? '0 0 12px rgba(34,197,94,0.35)' : 'none'
                                    }}
                                  >
                                    Complete Order 🎁
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                </div>
              )}"""

# Replace in content
new_content = content[:start_idx] + replacement_block + content[end_idx:]

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(new_content)

print("Replacement successful!")
