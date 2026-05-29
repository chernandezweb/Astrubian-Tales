import os

file_path = r"c:\Users\ridoc\OneDrive\Bureau\dofus-clone\src\App.tsx"

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Let's locate the Faction Daily Order Panel closing </div>
# We can find:
#                                   </button>
#                                 </div>
#                               </div>
#                             )}
#                           </div>
# and replace it by adding our Conquest panel right after the last </div> in that block

target_anchor = """                                  </button>
                                </div>
                              </div>
                            )}
                          </div>"""

replacement_anchor = """                                  </button>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Faction Conquest / Prism Wars Panel */}
                          <div className="glass-panel" style={{
                            padding: '24px',
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.01), rgba(255,255,255,0.03))',
                            border: '1px solid var(--c-border)',
                            borderRadius: '12px',
                            marginTop: '20px'
                          }}>
                            <h3 style={{ fontSize: '1.15rem', fontWeight: 'bold', color: 'var(--c-gold)', margin: '0 0 6px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                              ⚔️ Territory Faction Conquest
                            </h3>
                            <p style={{ margin: '0 0 20px 0', color: 'var(--c-text-muted)', fontSize: '0.82rem', lineHeight: '1.5' }}>
                              Secure strategic zones across the World of Twelve. Defeating monsters or gathering materials in these zones shifts control to your faction. Controlling a zone grants permanent passive bonuses when active in that zone!
                            </p>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                              {Object.keys(zoneControl).map(zoneId => {
                                const bontaVal = zoneControl[zoneId] || 50;
                                const brakmarVal = 100 - bontaVal;
                                const activeZoneControlled = (alignment === 'bonta' && bontaVal > 50) || (alignment === 'brakmar' && bontaVal < 50);
                                
                                // Map zoneId to local description & level
                                const zoneMetadata: Record<string, { level: number; bonus: string }> = {
                                  'astrub_fields': { level: 1, bonus: '+15% Crop/Fish Yield' },
                                  'astrub_forest': { level: 15, bonus: '+15% Gathering double yield' },
                                  'astrub_mines': { level: 30, bonus: '+15% Ore Mining count' },
                                  'jelly_peninsula': { level: 50, bonus: '+15% Prospecting Charm drop rates' },
                                  'frozen_peaks': { level: 75, bonus: '+15% Combat Experience XP' },
                                };
                                const meta = zoneMetadata[zoneId] || { level: 1, bonus: 'No bonus' };

                                return (
                                  <div key={zoneId} style={{
                                    background: 'rgba(0,0,0,0.2)',
                                    border: activeZoneControlled ? `1px solid ${alignment === 'bonta' ? '#3b82f6' : '#ef4444'}` : '1px solid rgba(255,255,255,0.05)',
                                    padding: '16px',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '12px'
                                  }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                                      <div>
                                        <h4 style={{ margin: '0', fontSize: '0.9rem', color: '#fff', fontWeight: 'bold', textTransform: 'capitalize' }}>
                                          {zoneId.replace('_', ' ')}
                                        </h4>
                                        <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>
                                          Min Level {meta.level} • <strong style={{ color: activeZoneControlled ? 'var(--c-green)' : 'var(--c-text-muted)' }}>Bonus: {meta.bonus}</strong>
                                        </span>
                                      </div>

                                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        <span style={{ fontSize: '0.72rem', color: '#60a5fa', fontWeight: 'bold' }}>🕊️ Bonta {Math.round(bontaVal)}%</span>
                                        <span style={{ fontSize: '0.72rem', color: '#f87171', fontWeight: 'bold' }}>👹 Brakmar {Math.round(brakmarVal)}%</span>
                                      </div>
                                    </div>

                                    {/* Slider representing control */}
                                    <div style={{ width: '100%', height: '8px', background: '#ef4444', borderRadius: '4px', overflow: 'hidden', display: 'flex' }}>
                                      <div style={{ width: `${bontaVal}%`, background: '#3b82f6', height: '100%' }} />
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                                      <span style={{ fontSize: '0.72rem', color: activeZoneControlled ? 'var(--c-green)' : 'var(--c-text-muted)' }}>
                                        {activeZoneControlled ? '✅ Controlled (Buff Active)' : '❌ Contested / Guarded'}
                                      </span>

                                      <button
                                        onClick={() => handleAttackPrism(zoneId)}
                                        style={{
                                          padding: '6px 12px',
                                          fontSize: '0.75rem',
                                          fontWeight: 'bold',
                                          background: 'rgba(255,255,255,0.05)',
                                          border: '1px solid rgba(255,255,255,0.1)',
                                          color: '#fff',
                                          borderRadius: '4px',
                                          cursor: 'pointer',
                                          transition: 'all 0.2s'
                                        }}
                                        onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
                                        onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                                      >
                                        Attack Prism ⚔️
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>"""

if content.find(target_anchor) == -1:
    print("Could not find daily order panel anchor inside App.tsx")
    exit(1)

content = content.replace(target_anchor, replacement_anchor)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("App.tsx patched successfully with Faction Conquest UI!")
