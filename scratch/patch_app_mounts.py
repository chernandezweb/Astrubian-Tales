import os

file_path = r"c:\Users\ridoc\OneDrive\Bureau\dofus-clone\src\App.tsx"

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 0. Import ITEMS_DATABASE
find_import = "import { ItemIcon } from './components/ItemIcon';"
if content.find(find_import) == -1:
    print("Could not find ItemIcon import")
    exit(1)
replace_import = "import { ItemIcon } from './components/ItemIcon';\nimport { ITEMS_DATABASE } from './game/Items';"
content = content.replace(find_import, replace_import)

# 1. State declarations
find_state = "  const [activeColosseumMatch, setActiveColosseumMatch] = useState<any>(null);"
if content.find(find_state) == -1:
    print("Could not find activeColosseumMatch state")
    exit(1)

replace_state = """  const [activeColosseumMatch, setActiveColosseumMatch] = useState<any>(null);
  const [mounts, setMounts] = useState<Record<string, { id: string; name: string; level: number; xp: number; energy: number; active: boolean }>>({});
  const [equippedMount, setEquippedMount] = useState<string | null>(null);
  const [petsSubTab, setPetsSubTab] = useState<'pets' | 'mounts'>('pets');"""
content = content.replace(find_state, replace_state)

# 2. Saving serialization
find_save_friends = "        alignmentDailyOrder\n      }"
if content.find(find_save_friends) == -1:
    print("Could not find save friends block")
    exit(1)

replace_save_friends = """        alignmentDailyOrder,
        kolossokens,
        colosseumRating,
        mounts,
        equippedMount
      }"""
content = content.replace(find_save_friends, replace_save_friends)

# 3. Saving dependency array
find_save_deps = "alignmentDailyOrder, zoneControl, kolossokens, colosseumRating]);"
if content.find(find_save_deps) == -1:
    print("Could not find save dependencies array")
    exit(1)

replace_save_deps = "alignmentDailyOrder, zoneControl, kolossokens, colosseumRating, mounts, equippedMount]);"
content = content.replace(find_save_deps, replace_save_deps)

# 4. Loading persistence hooks
find_load = "      setColosseumRating(char.friends.colosseumRating || 1000);"
if content.find(find_load) == -1:
    print("Could not find load game block")
    exit(1)

replace_load = """      setColosseumRating(char.friends.colosseumRating || 1000);
      setMounts(char.friends.mounts || {});
      setEquippedMount(char.friends.equippedMount || null);"""
content = content.replace(find_load, replace_load)

# 5. Reset/New character hooks
find_reset = "      setActiveColosseumMatch(null);"
if content.find(find_reset) == -1:
    print("Could not find reset block")
    exit(1)

replace_reset = """      setActiveColosseumMatch(null);
      setMounts({});
      setEquippedMount(null);"""
content = content.replace(find_reset, replace_reset)

# 6. Computed stats
find_computed_stats_end = "    // Add equipped Title bonus"
if content.find(find_computed_stats_end) == -1:
    print("Could not find active pet bonus block inside computedStats")
    exit(1)

replace_computed_stats_end = """    // Add equipped/active mount bonuses
    if (equippedMount && mounts[equippedMount]) {
      const activeMount = mounts[equippedMount];
      if (activeMount.energy > 0) {
        hpBonus += activeMount.level * 2;
        if (activeMount.id === 'golden_dragoturkey') {
          wisBonus += Math.floor(activeMount.level * 0.8);
        } else if (activeMount.id === 'crimson_dragoturkey') {
          strBonus += Math.floor(activeMount.level * 0.8);
        } else if (activeMount.id === 'ebony_dragoturkey') {
          agiBonus += Math.floor(activeMount.level * 0.8);
        } else if (activeMount.id === 'plum_dragoturkey') {
          rawDmg += Math.floor(activeMount.level * 0.3);
        }
      }
    }

    // Add equipped Title bonus"""
content = content.replace(find_computed_stats_end, replace_computed_stats_end)

# 7. Computed stats deps array
find_computed_deps = "  }, [selectedClassId, baseStats, equipped, pets, activeTitle]);"
if content.find(find_computed_deps) == -1:
    print("Could not find computedStats dependencies array")
    exit(1)

replace_computed_deps = "  }, [selectedClassId, baseStats, equipped, pets, activeTitle, mounts, equippedMount]);"
content = content.replace(find_computed_deps, replace_computed_deps)

# 8. Combat victory handler (experience and energy)
find_victory = """    setGold((prev: any) => prev + finalGold);
    checkLevelUp(xp + finalXp);
    gainMasteryXp(monster.type, 10);"""
if content.find(find_victory) == -1:
    print("Could not find victory state modifications in handleMonsterDefeated")
    exit(1)

replace_victory = """    setGold((prev: any) => prev + finalGold);
    checkLevelUp(xp + finalXp);
    gainMasteryXp(monster.type, 10);
    
    // Share XP with active Dragoturkey mount
    if (equippedMount && mounts[equippedMount]) {
      setMounts(prev => {
        const mount = prev[equippedMount];
        if (!mount) return prev;
        const nextEnergy = Math.max(0, mount.energy - 1);
        let nextXp = mount.xp;
        let nextLevel = mount.level;
        if (mount.energy > 0) {
          const mountXpGained = Math.round(finalXp * 0.20);
          nextXp += mountXpGained;
          while (nextLevel < 100) {
            const xpNeededForNext = Math.round(200 * Math.pow(nextLevel, 1.8));
            if (nextXp >= xpNeededForNext) {
              nextXp -= xpNeededForNext;
              nextLevel += 1;
              setTimeout(() => {
                addLog(`🐴 Your mount ${mount.name} leveled up! Now Level ${nextLevel}!`, 'info');
              }, 100);
            } else {
              break;
            }
          }
        }
        return {
          ...prev,
          [equippedMount]: {
            ...mount,
            energy: nextEnergy,
            xp: nextXp,
            level: nextLevel
          }
        };
      });
    }"""
content = content.replace(find_victory, replace_victory)

# 9. Mount actions
find_toggle_pet_active_end = """      return nextPets;
    });
  };"""

if content.find(find_toggle_pet_active_end) == -1:
    print("Could not find togglePetActive function end")
    exit(1)

replace_toggle_pet_active_end = find_toggle_pet_active_end + """

  const buyDragoturkey = (templateId: string) => {
    const template = ITEMS_DATABASE[templateId];
    if (!template) return;
    if (gold < template.price) {
      alert("Not enough gold to buy this mount!");
      return;
    }
    setGold((prev: any) => prev - template.price);
    const newId = `mount_${templateId}_${Date.now()}`;
    setMounts(prev => ({
      ...prev,
      [newId]: {
        id: templateId,
        name: template.name,
        level: 1,
        xp: 0,
        energy: 1000,
        active: false
      }
    }));
    addLog(`🐴 Purchased a brand new ${template.name}! Check your Stable!`, 'success');
  };

  const equipMount = (mountKey: string) => {
    setEquippedMount(mountKey);
    addLog(`🐴 Mounted your ${mounts[mountKey]?.name || 'Dragoturkey'}!`, 'info');
  };

  const unequipMount = () => {
    setEquippedMount(null);
    addLog(`🐴 Unequipped mount.`, 'info');
  };

  const feedMount = (mountKey: string, foodType: 'wheat' | 'fish') => {
    const mount = mounts[mountKey];
    if (!mount) return;
    const foodId = foodType === 'wheat' ? 'wheat' : 'fish';
    const currentQty = inventory[foodId] || 0;
    if (currentQty <= 0) {
      alert(`You do not have any ${foodType} to feed the mount!`);
      return;
    }
    if (mount.energy >= 1000) {
      alert("This mount is already full of energy!");
      return;
    }
    setInventory(prev => ({
      ...prev,
      [foodId]: prev[foodId] - 1
    }));
    setMounts(prev => ({
      ...prev,
      [mountKey]: {
        ...prev[mountKey],
        energy: Math.min(1000, prev[mountKey].energy + 20)
      }
    }));
    addLog(`🐴 Fed your mount 1x ${foodType}. (+20 Energy)`, 'success');
  };"""

content = content.replace(find_toggle_pet_active_end, replace_toggle_pet_active_end)

# 10. Stable Tab and Subtabs
find_intro_card = """                  <div className="glass-panel" style={{ padding: '20px', textAlign: 'left' }}>
                    <h2 style={{ margin: '0 0 8px 0', fontSize: '1.25rem', color: 'var(--c-gold)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      🐾 Pets & Hatchery
                    </h2>
                    <p style={{ margin: '0', fontSize: '0.85rem', color: 'var(--c-text-muted)', lineHeight: '1.5' }}>
                      Acquire classic Dofus companion pets, hatch them from eggs, and feed them raw materials. Feeding consumes food and grants XP. Level up your pets (up to level 50) to unlock major character stat bonuses! <strong style={{ color: '#fff' }}>Only one pet can be active at a time.</strong>
                    </p>
                  </div>"""

if content.find(find_intro_card) == -1:
    print("Could not find intro card block")
    exit(1)

replace_intro_card = """                  <div className="glass-panel" style={{ padding: '20px', textAlign: 'left' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                      <div>
                        <h2 style={{ margin: '0 0 8px 0', fontSize: '1.25rem', color: 'var(--c-gold)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          🐾 Companion Pets & Mounts
                        </h2>
                        <p style={{ margin: '0', fontSize: '0.85rem', color: 'var(--c-text-muted)', lineHeight: '1.5' }}>
                          Hatch companion pets or train Dragoturkey mounts to gain powerful level-scaling stat bonuses!
                        </p>
                      </div>
                      
                      {/* Sub-tab Navigation */}
                      <div style={{ display: 'flex', gap: '8px', background: 'rgba(0,0,0,0.2)', padding: '4px', borderRadius: '8px', border: '1px solid var(--c-border)' }}>
                        <button
                          onClick={() => setPetsSubTab('pets')}
                          style={{
                            padding: '6px 12px',
                            fontSize: '0.8rem',
                            fontWeight: 'bold',
                            border: 'none',
                            borderRadius: '6px',
                            background: petsSubTab === 'pets' ? 'var(--c-gold)' : 'transparent',
                            color: petsSubTab === 'pets' ? '#000' : 'var(--c-text-muted)',
                            cursor: 'pointer'
                          }}
                        >
                          🐾 Pets & Hatchery
                        </button>
                        <button
                          onClick={() => setPetsSubTab('mounts')}
                          style={{
                            padding: '6px 12px',
                            fontSize: '0.8rem',
                            fontWeight: 'bold',
                            border: 'none',
                            borderRadius: '6px',
                            background: petsSubTab === 'mounts' ? 'var(--c-gold)' : 'transparent',
                            color: petsSubTab === 'mounts' ? '#000' : 'var(--c-text-muted)',
                            cursor: 'pointer'
                          }}
                        >
                          🐴 Stable & Mounts
                        </button>
                      </div>
                    </div>
                  </div>"""
content = content.replace(find_intro_card, replace_intro_card)

# Next find the inner structure of the pets tab and wrap it in the subtab conditional
find_pets_inner_start = """                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                    {/* LEFT COLUMN: PET SHOP & EGG HATCHERY */}"""

if content.find(find_pets_inner_start) == -1:
    print("Could not find pets inner start block")
    exit(1)

replace_pets_inner_start = """                  {petsSubTab === 'pets' ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                      {/* LEFT COLUMN: PET SHOP & EGG HATCHERY */}"""
content = content.replace(find_pets_inner_start, replace_pets_inner_start)

# Wrap the end of the original pets grid and add mounts grid
find_pets_inner_end = """                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}"""

if content.find(find_pets_inner_end) == -1:
    print("Could not find pets inner end block")
    exit(1)

replace_pets_inner_end = """                        )}
                      </div>
                    </div>
                  </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                      {/* LEFT COLUMN: MOUNT SHOP */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div className="glass-panel" style={{ padding: '16px', textAlign: 'left' }}>
                          <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', borderBottom: '1px solid var(--c-border)', paddingBottom: '8px' }}>
                            🏪 Dragoturkey Dealer
                          </h3>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {[
                              { id: 'golden_dragoturkey', name: 'Golden Dragoturkey', price: 3000, reqLvl: 60, statsDesc: '+2 HP/lvl, +0.8 Wisdom/lvl', emoji: '🐴', color: '#fbbf24' },
                              { id: 'crimson_dragoturkey', name: 'Crimson Dragoturkey', price: 3000, reqLvl: 60, statsDesc: '+2 HP/lvl, +0.8 Strength/lvl', emoji: '🐴', color: '#ef4444' },
                              { id: 'ebony_dragoturkey', name: 'Ebony Dragoturkey', price: 3000, reqLvl: 60, statsDesc: '+2 HP/lvl, +0.8 Agility/lvl', emoji: '🐴', color: '#a855f7' },
                              { id: 'plum_dragoturkey', name: 'Plum Dragoturkey', price: 6000, reqLvl: 80, statsDesc: '+2 HP/lvl, +0.3 Dmg/lvl, +1 Range', emoji: '🐴', color: '#ec4899' },
                            ].map(item => {
                              const isLevelMet = level >= item.reqLvl;
                              const canBuy = gold >= item.price && isLevelMet;
                              return (
                                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(0,0,0,0.15)', borderRadius: '6px', border: '1px solid var(--c-border)' }}>
                                  <div style={{ textAlign: 'left', maxWidth: '70%' }}>
                                    <div style={{ fontWeight: 'bold', fontSize: '0.85rem', color: item.color, display: 'flex', alignItems: 'center', gap: '6px' }}>
                                      <span>{item.emoji}</span>
                                      <span>{item.name}</span>
                                    </div>
                                    <p style={{ margin: '4px 0 0 0', fontSize: '0.7rem', color: 'var(--c-text-muted)', lineHeight: '1.3' }}>
                                      Requires Level {item.reqLvl} to mount.
                                    </p>
                                    <div style={{ fontSize: '0.7rem', color: '#10b981', marginTop: '4px', fontWeight: 'bold' }}>
                                      {item.statsDesc}
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => buyDragoturkey(item.id)}
                                    disabled={!canBuy}
                                    style={{
                                      padding: '6px 12px',
                                      fontSize: '0.75rem',
                                      fontWeight: 'bold',
                                      display: 'flex',
                                      flexDirection: 'column',
                                      gap: '2px',
                                      alignItems: 'center',
                                      background: canBuy ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                                      color: canBuy ? '#000' : 'var(--c-text-muted)',
                                      border: 'none',
                                      borderRadius: '4px',
                                      cursor: canBuy ? 'pointer' : 'not-allowed'
                                    }}
                                  >
                                    <span>Purchase</span>
                                    <span style={{ fontSize: '0.65rem' }}>{item.price}g</span>
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* RIGHT COLUMN: STABLE (OWNED MOUNTS) */}
                      <div className="glass-panel" style={{ padding: '16px', textAlign: 'left' }}>
                        <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', borderBottom: '1px solid var(--c-border)', paddingBottom: '8px' }}>
                          🐴 My Stable
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {Object.keys(mounts).length > 0 ? (
                            Object.entries(mounts).map(([key, mount]) => {
                              const isEquipped = equippedMount === key;
                              const nextXp = Math.round(200 * Math.pow(mount.level, 1.8));
                              const xpPercent = mount.level >= 100 ? 100 : (mount.xp / nextXp) * 100;
                              
                              // Check food quantities
                              const wheatQty = inventory['wheat'] || 0;
                              const fishQty = inventory['fish'] || 0;

                              // Mount details color
                              const mountColor = mount.id.includes('golden') ? '#fbbf24' :
                                                 mount.id.includes('crimson') ? '#ef4444' :
                                                 mount.id.includes('ebony') ? '#a855f7' : '#ec4899';

                              return (
                                <div key={key} style={{ padding: '12px', background: isEquipped ? 'rgba(251, 191, 36, 0.04)' : 'rgba(255,255,255,0.01)', border: isEquipped ? '1px solid var(--c-gold)' : '1px solid var(--c-border)', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                      <span style={{ fontSize: '2rem' }}>🐴</span>
                                      <div>
                                        <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: isEquipped ? 'var(--c-gold)' : '#fff' }}>
                                          {mount.name} {isEquipped && '🌟 (Mounted)'}
                                        </div>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>Level {mount.level} / 100</div>
                                      </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                      {isEquipped ? (
                                        <button
                                          onClick={unequipMount}
                                          style={{ padding: '4px 8px', fontSize: '0.7rem', fontWeight: 'bold', background: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                        >
                                          Dismount
                                        </button>
                                      ) : (
                                        <button
                                          onClick={() => equipMount(key)}
                                          style={{ padding: '4px 8px', fontSize: '0.7rem', fontWeight: 'bold', background: 'var(--c-gold)', color: '#000', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                        >
                                          Mount
                                        </button>
                                      )}
                                    </div>
                                  </div>

                                  {/* Stats details */}
                                  <div style={{ fontSize: '0.75rem', background: 'rgba(0,0,0,0.2)', padding: '6px 10px', borderRadius: '4px' }}>
                                    <strong style={{ color: mountColor }}>Stat Bonuses:</strong>{' '}
                                    {mount.energy === 0 ? (
                                      <span style={{ color: 'var(--c-red)' }}>Deactivated (0 Energy!)</span>
                                    ) : (
                                      <span>
                                        +{mount.level * 2} HP
                                        {mount.id === 'golden_dragoturkey' && `, +${Math.floor(mount.level * 0.8)} Wisdom`}
                                        {mount.id === 'crimson_dragoturkey' && `, +${Math.floor(mount.level * 0.8)} Strength`}
                                        {mount.id === 'ebony_dragoturkey' && `, +${Math.floor(mount.level * 0.8)} Agility`}
                                        {mount.id === 'plum_dragoturkey' && `, +${Math.floor(mount.level * 0.3)} Damage, +1 Range`}
                                      </span>
                                    )}
                                  </div>

                                  {/* Energy Bar */}
                                  <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: '2px' }}>
                                      <span>Energy:</span>
                                      <span style={{ fontWeight: 'bold', color: mount.energy > 200 ? 'var(--c-green)' : 'var(--c-red)' }}>
                                        {mount.energy} / 1000
                                      </span>
                                    </div>
                                    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                                      <div style={{ width: `${(mount.energy / 1000) * 100}%`, height: '100%', background: mount.energy > 500 ? 'var(--c-green)' : mount.energy > 200 ? '#f59e0b' : 'var(--c-red)', transition: 'width 0.3s ease' }} />
                                    </div>
                                  </div>

                                  {/* XP Bar */}
                                  {mount.level < 100 && (
                                    <div>
                                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: '2px' }}>
                                        <span>Training Progress (Earns 20% Combat XP):</span>
                                        <span>{mount.xp} / {nextXp} XP</span>
                                      </div>
                                      <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                                        <div style={{ width: `${xpPercent}%`, height: '100%', background: '#a855f7', transition: 'width 0.3s ease' }} />
                                      </div>
                                    </div>
                                  )}

                                  {/* Feed Controls */}
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px', marginTop: '4px' }}>
                                    <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>
                                      Feed with: Wheat ({wheatQty}) | Fish ({fishQty})
                                    </span>
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                      <button
                                        onClick={() => feedMount(key, 'wheat')}
                                        disabled={wheatQty <= 0 || mount.energy >= 1000}
                                        style={{
                                          padding: '4px 8px',
                                          fontSize: '0.7rem',
                                          background: wheatQty > 0 && mount.energy < 1000 ? 'rgba(251, 191, 36, 0.2)' : 'rgba(255,255,255,0.05)',
                                          color: wheatQty > 0 && mount.energy < 1000 ? 'var(--c-gold)' : 'var(--c-text-muted)',
                                          border: 'none',
                                          borderRadius: '4px',
                                          cursor: wheatQty > 0 && mount.energy < 1000 ? 'pointer' : 'default'
                                        }}
                                      >
                                        🌾 Feed Wheat
                                      </button>
                                      <button
                                        onClick={() => feedMount(key, 'fish')}
                                        disabled={fishQty <= 0 || mount.energy >= 1000}
                                        style={{
                                          padding: '4px 8px',
                                          fontSize: '0.7rem',
                                          background: fishQty > 0 && mount.energy < 1000 ? 'rgba(251, 191, 36, 0.2)' : 'rgba(255,255,255,0.05)',
                                          color: fishQty > 0 && mount.energy < 1000 ? 'var(--c-gold)' : 'var(--c-text-muted)',
                                          border: 'none',
                                          borderRadius: '4px',
                                          cursor: fishQty > 0 && mount.energy < 1000 ? 'pointer' : 'default'
                                        }}
                                      >
                                        🐟 Feed Fish
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })
                          ) : (
                            <div style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                              🐴 Your Stable is currently empty. Purchase a mount from the Dragoturkey Dealer on the left!
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}"""
content = content.replace(find_pets_inner_end, replace_pets_inner_end)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("App.tsx patched successfully for Mounts!")
