import os

file_path = r"c:\Users\ridoc\OneDrive\Bureau\dofus-clone\src\App.tsx"

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add handleBuyPrestigeUpgrade after handlePrestigeRebirth
find_rebirth_end = """      setTimeout(async () => {
        await saveGame();
        addLog(`⭐ REBIRTH SUCCESSFUL! You are now Prestige ${nextPrestige} and earned +${tokensEarned} Anomaly Tokens!`, 'success');
      }, 500);
    }
  };"""

if content.find(find_rebirth_end) == -1:
    print("Could not find handlePrestigeRebirth end block")
    exit(1)

replace_rebirth_end = find_rebirth_end + """

  const handleBuyPrestigeUpgrade = (upgradeId: string) => {
    const currentLevel = prestigeUpgrades[upgradeId] || 0;
    const cost = Math.round(10 * Math.pow(1.5, currentLevel));
    if (prestigeTokens >= cost) {
      setPrestigeTokens(prev => prev - cost);
      setPrestigeUpgrades(prev => ({
        ...prev,
        [upgradeId]: currentLevel + 1
      }));
      setTimeout(async () => {
        await saveGame();
        addLog(`🌌 Upgraded permanent attribute ${upgradeId.toUpperCase()} to level ${currentLevel + 1}!`, 'success');
      }, 100);
    } else {
      alert("You need more Zaap Anomaly Tokens to purchase this upgrade!");
    }
  };"""
content = content.replace(find_rebirth_end, replace_rebirth_end)

# 2. Add Tab Button
find_almanax_btn = """                <button className={`tab-btn ${activeTab === 'almanax' ? 'active' : ''}`} onClick={() => handleTabChange('almanax')}>
                  <Calendar size={18} />
                  <span>Almanax ☀️</span>
                </button>"""

if content.find(find_almanax_btn) == -1:
    print("Could not find Almanax tab button")
    exit(1)

replace_almanax_btn = find_almanax_btn + """

                <button className={`tab-btn ${activeTab === 'anomaly' ? 'active' : ''}`} onClick={() => handleTabChange('anomaly')}>
                  <Sparkles size={18} />
                  <span>Zaap Anomaly 🌌</span>
                </button>"""
content = content.replace(find_almanax_btn, replace_almanax_btn)

# 3. Add Anomaly Tab Panel View before end of tabs container
find_tabs_end = """                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}"""

if content.find(find_tabs_end) == -1:
    print("Could not find end of tab display panel container")
    exit(1)

anomaly_tab_content = """                  </div>
                </div>
              )}

              {activeTab === 'anomaly' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease-out' }}>
                  {/* Zaap Anomaly Prestige Banner */}
                  <div className="glass-panel" style={{
                    padding: '24px',
                    background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.15) 0%, rgba(0,0,0,0.5) 100%)',
                    border: '1px solid rgba(168, 85, 247, 0.35)',
                    borderRadius: '12px',
                    position: 'relative'
                  }}>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#c084fc', margin: '0 0 6px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      🌌 Zaap Anomaly Prestige
                    </h2>
                    <p style={{ margin: '0 0 12px 0', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                      Prestige Rebirth resets your level, gold, baseline stats, inventory, and gathering tool upgrades back to default. In return, you receive permanent global stat multipliers and Zaap Anomaly Tokens used to purchase prestige upgrades.
                    </p>
                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                      <span className="badge" style={{ background: 'rgba(168, 85, 247, 0.2)', color: '#e9d5ff', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        🌌 Zaap Anomaly Tokens Owned: {prestigeTokens}
                      </span>
                      <span className="badge" style={{ background: 'rgba(255,255,255,0.08)', color: 'var(--c-text-muted)', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        ⭐ Prestige Level: {prestigeLevel}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                    {/* Rebirth Card */}
                    <div className="glass-panel" style={{ padding: '20px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px' }}>
                      <h3 style={{ margin: '0 0 15px 0', fontSize: '1.1rem', color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                        Prestige Rebirth
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', textAlign: 'center' }}>
                        <div style={{ fontSize: '2.5rem', margin: '10px 0' }}>⭐</div>
                        <h4 style={{ fontSize: '1.15rem', margin: '0 0 4px 0', fontWeight: 'bold', color: 'var(--c-gold)' }}>
                          Available Rebirth Reward
                        </h4>
                        <p style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', margin: '4px 0 12px 0' }}>
                          Requires Level 100. Resets current progress for permanent prestige multipliers.
                        </p>
                        
                        <div style={{ background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '6px', textAlign: 'left', fontSize: '0.75rem', color: 'var(--c-text-muted)', display: 'flex', flexDirection: 'column', gap: '6px', border: '1px solid rgba(255,255,255,0.03)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Rebirth Tokens to Gain:</span>
                            <strong style={{ color: '#e9d5ff' }}>+{level >= 100 ? Math.max(10, calculateAscensionTokens(gold, level)) : 0} Anomaly Tokens</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Prestige Damage Bonus:</span>
                            <strong style={{ color: 'var(--c-gold)' }}>+{prestigeLevel * 5}% ({(prestigeLevel + 1) * 5}% next)</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Prestige XP Boost:</span>
                            <strong style={{ color: 'var(--c-gold)' }}>+{prestigeLevel * 5}% ({(prestigeLevel + 1) * 5}% next)</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Prestige Prospecting:</span>
                            <strong style={{ color: 'var(--c-gold)' }}>+{prestigeLevel * 5}% ({(prestigeLevel + 1) * 5}% next)</strong>
                          </div>
                        </div>

                        <button
                          onClick={handlePrestigeRebirth}
                          disabled={level < 100}
                          className="btn btn-primary"
                          style={{
                            padding: '12px',
                            width: '100%',
                            fontWeight: 'bold',
                            marginTop: '10px',
                            background: level >= 100 ? undefined : 'rgba(255,255,255,0.05)',
                            border: level >= 100 ? undefined : '1px solid rgba(255,255,255,0.1)',
                            color: level >= 100 ? undefined : 'var(--c-text-muted)',
                            cursor: level < 100 ? 'not-allowed' : 'pointer'
                          }}
                        >
                          {level >= 100 ? 'Ascend / Rebirth Now!' : 'Requires Level 100 to Rebirth'}
                        </button>
                      </div>
                    </div>

                    {/* Upgrades Card */}
                    <div className="glass-panel" style={{ padding: '20px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px' }}>
                      <h3 style={{ margin: '0 0 15px 0', fontSize: '1.1rem', color: '#c084fc', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                        Anomaly Prestige Store
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', maxWaitMsBeforeAsync: '350px' }}>
                        {[
                          { id: 'xp', name: 'Wisdom of the Anomaly', desc: 'Increases combat & gathering XP by +10% per level.', multiplier: '10% XP' },
                          { id: 'prospecting', name: 'Luck of the Anomaly', desc: 'Increases prospecting rate by +15 flat per level.', multiplier: '+15 Prospecting' },
                          { id: 'kamas', name: 'Greed of the Anomaly', desc: 'Increases combat kamas drop by +10% per level.', multiplier: '10% Kamas' },
                          { id: 'gathering', name: 'Synergy of the Anomaly', desc: 'Reduces gathering duration by -5% per level.', multiplier: '-5% Time' },
                          { id: 'power', name: 'Power of the Anomaly', desc: 'Adds +5 to Strength, Intelligence, Agility, and Chance per level.', multiplier: '+5 Stats' }
                        ].map(upgrade => {
                          const currentLvl = prestigeUpgrades[upgrade.id] || 0;
                          const cost = Math.round(10 * Math.pow(1.5, currentLvl));
                          const canAfford = prestigeTokens >= cost;
                          return (
                            <div key={upgrade.id} style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              padding: '10px',
                              background: 'rgba(168, 85, 247, 0.05)',
                              border: '1px solid rgba(168, 85, 247, 0.1)',
                              borderRadius: '6px'
                            }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', maxWidth: '70%' }}>
                                <strong style={{ color: '#fff', fontSize: '0.85rem' }}>
                                  {upgrade.name} <span style={{ color: '#c084fc', fontSize: '0.75rem' }}>Lvl {currentLvl}</span>
                                </strong>
                                <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>{upgrade.desc}</span>
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                                <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>
                                  🌌 {cost} Tokens
                                </span>
                                <button
                                  onClick={() => handleBuyPrestigeUpgrade(upgrade.id)}
                                  disabled={!canAfford}
                                  className="btn btn-secondary"
                                  style={{
                                    padding: '4px 10px',
                                    fontSize: '0.7rem',
                                    fontWeight: 'bold',
                                    cursor: !canAfford ? 'not-allowed' : 'pointer',
                                    opacity: !canAfford ? 0.5 : 1
                                  }}
                                >
                                  Buy
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}"""
content = content.replace(find_tabs_end, anomaly_tab_content)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Prestige UI patched successfully!")
