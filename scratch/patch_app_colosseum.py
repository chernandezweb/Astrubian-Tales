import os

file_path = r"c:\Users\ridoc\OneDrive\Bureau\dofus-clone\src\App.tsx"

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add states under activePrismZone
state_find = "const [activePrismZone, setActivePrismZone] = useState<string | null>(null);"
if content.find(state_find) == -1:
    print("Could not find activePrismZone state declaration")
    exit(1)

state_add = """const [kolossokens, setKolossokens] = useState<number>(0);
  const [colosseumRating, setColosseumRating] = useState<number>(1000);
  const [activeColosseumMatch, setActiveColosseumMatch] = useState<any>(null);
"""
content = content.replace(state_find, state_find + "\n  " + state_add)

# 2. Add loading and resetting hooks
# Find setAlignmentDailyOrder(char.friends.alignmentDailyOrder || null);
load_find = "setAlignmentDailyOrder(char.friends.alignmentDailyOrder || null);"
if content.find(load_find) == -1:
    print("Could not find load hook in App.tsx")
    exit(1)

load_add = """      setKolossokens(char.friends.kolossokens || 0);
      setColosseumRating(char.friends.colosseumRating || 1000);"""
content = content.replace(load_find, load_find + "\n      " + load_add)

# Find reset/fallback alignmentDailyOrder
reset_find = "setZoneControl({ astrub_forest: 50, astrub_fields: 50, astrub_mines: 50, jelly_peninsula: 50, frozen_peaks: 50 });"
if content.find(reset_find) == -1:
    print("Could not find reset hook in App.tsx")
    exit(1)

reset_add = """      setKolossokens(0);
      setColosseumRating(1000);
      setActiveColosseumMatch(null);"""
content = content.replace(reset_find, reset_find + "\n      " + reset_add)

# 3. Add to saveGame hook and dependencies
content = content.replace("spellLevels,\n        activeTitle,\n        achievementStats,", "spellLevels,\n        activeTitle,\n        achievementStats,\n        kolossokens,\n        colosseumRating,")
content = content.replace("alignmentDailyOrder, zoneControl]);", "alignmentDailyOrder, zoneControl, kolossokens, colosseumRating]);")

# 4. Add recipes to RECIPES list
# Find scroll_wisdom definition at end of RECIPES:
#     cost: { wheat: 100, iron: 20 }
#   }
# ];
recipe_find = """    cost: { wheat: 100, iron: 20 }
  }
];"""
if content.find(recipe_find) == -1:
    print("Could not find end of RECIPES array")
    exit(1)

recipe_add = """    cost: { wheat: 100, iron: 20 }
  },
  {
    id: 'gladiator_greatsword',
    name: 'Gladiator Greatsword',
    slot: 'weapon',
    rarity: 'epic',
    stats: { strength: 40, hp: 120, wisdom: 5 },
    cost: { wood: 40, iron: 30, sparkling_pebble: 4 }
  },
  {
    id: 'overlord_cloak',
    name: 'Overlord Cloak',
    slot: 'cloak',
    rarity: 'legendary',
    stats: { hp: 300, strength: 75, wisdom: 35 },
    cost: { kaniger_fur: 30, moon_comb: 10, crimson_pebble: 6 }
  }
];"""
content = content.replace(recipe_find, recipe_add)

# 5. Add Arena Titles to TITLES_DATABASE
# Find questing_pioneer in TITLES_DATABASE
title_find = """  questing_pioneer: {
    id: 'questing_pioneer',"""
if content.find(title_find) == -1:
    print("Could not find questing_pioneer in TITLES_DATABASE")
    exit(1)

titles_add = """  arena_gladiator: {
    id: 'arena_gladiator',
    name: 'Colosseum Gladiator',
    bonusText: '+15 Strength',
    applyBonus: (stats) => { stats.strength = (stats.strength || 0) + 15; }
  },
  arena_champion: {
    id: 'arena_champion',
    name: 'Arena Champion',
    bonusText: '+20 Max HP, +5 All Stats',
    applyBonus: (stats) => {
      stats.maxHp = (stats.maxHp || 0) + 20;
      stats.strength = (stats.strength || 0) + 5;
      stats.intelligence = (stats.intelligence || 0) + 5;
      stats.agility = (stats.agility || 0) + 5;
      stats.chance = (stats.chance || 0) + 5;
    }
  },
"""
content = content.replace("export const TITLES_DATABASE: Record<string, TitleTemplate> = {", "export const TITLES_DATABASE: Record<string, TitleTemplate> = {\n" + titles_add)

# 6. Colosseum Battle Ticker & Start Match Handler
# Let's search for handleAttackPrism function to insert near it
handler_find = "  const handleAttackPrism = (zoneId: string) => {"
if content.find(handler_find) == -1:
    print("Could not find handleAttackPrism function")
    exit(1)

colosseum_handlers = """  // Colosseum Match Ticker
  useEffect(() => {
    if (!activeColosseumMatch) return;
    const interval = setInterval(() => {
      setActiveColosseumMatch((prev: any) => {
        if (!prev) return null;
        if (prev.status === 'win' || prev.status === 'loss') {
          clearInterval(interval);
          return prev;
        }

        const newLogs = [...prev.logs];
        let pActiveHp = prev.playerHp;
        let oActiveHp = prev.opponentHp;
        
        // Randomly determine who attacks
        const playerTurn = Math.random() < 0.55; // Player slightly favored
        if (playerTurn) {
          const dmg = Math.round((20 + level * 3) * (1 + (baseStats.strength + baseStats.intelligence + baseStats.agility) * 0.005));
          oActiveHp = Math.max(0, oActiveHp - dmg);
          newLogs.unshift(`🗡️ You cast spell and deal ${dmg} damage to ${prev.opponentName}!`);
        } else {
          const dmg = Math.round(prev.opponentDmg * (0.8 + Math.random() * 0.4));
          pActiveHp = Math.max(0, pActiveHp - dmg);
          newLogs.unshift(`💥 ${prev.opponentName} casts spell and deals ${dmg} damage to you!`);
        }

        // Check end condition
        let matchStatus = 'active';
        if (oActiveHp <= 0) {
          matchStatus = 'win';
          const ratingChange = Math.floor(Math.random() * 10) + 15; // +15 to +25
          const tokensGained = Math.round(10 + level * 0.5);
          setColosseumRating(r => r + ratingChange);
          setKolossokens(k => k + tokensGained);
          newLogs.unshift(`🏆 VICTORY! You defeated ${prev.opponentName}! (+${ratingChange} Rating, +${tokensGained} Kolossokens)`);
        } else if (pActiveHp <= 0) {
          matchStatus = 'loss';
          const ratingChange = colosseumRating <= 1000 ? 0 : Math.floor(Math.random() * 5) + 10; // -10 to -15
          setColosseumRating(r => Math.max(1000, r - ratingChange));
          setKolossokens(k => k + 2); // Consolation prize
          newLogs.unshift(`💀 DEFEAT! You were defeated by ${prev.opponentName}! (-${ratingChange} Rating, +2 Kolossokens)`);
        }

        return {
          ...prev,
          playerHp: pActiveHp,
          opponentHp: oActiveHp,
          logs: newLogs,
          status: matchStatus
        };
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [activeColosseumMatch]);

  const handleStartColosseumMatch = () => {
    if (activeColosseumMatch && activeColosseumMatch.status === 'active') {
      alert("A match is already in progress!");
      return;
    }

    const gladiatorNames = [
      "Moggrar the Cra", "Lulubell the Iop", "Zix the Xelor", "Garr the Sacrier",
      "Gryph the Feca", "Roxie the Sadida", "Koro the Osamodas", "Val the Sram"
    ];
    const oppName = gladiatorNames[Math.floor(Math.random() * gladiatorNames.length)];
    const oppClass = oppName.split(' ').pop() || 'Gladiator';
    
    // Opponent stats scale with player level
    const oppMaxHp = Math.round(computedStats.maxHp * (0.85 + Math.random() * 0.3));
    const oppDmg = Math.round((20 + level * 3) * (0.8 + Math.random() * 0.3));

    setActiveColosseumMatch({
      opponentName: oppName,
      opponentClass: oppClass,
      playerMaxHp: computedStats.maxHp,
      playerHp: computedStats.maxHp,
      opponentMaxHp: oppMaxHp,
      opponentHp: oppMaxHp,
      opponentDmg: oppDmg,
      logs: [`🏟️ Matchmaking complete! Queued against ${oppName} (Lvl ${level}). Fight!`],
      status: 'active'
    });
  };

  const handleBuyColosseumWisdom = () => {
    if (kolossokens < 500) {
      alert("Not enough Kolossokens!");
      return;
    }
    setKolossokens(k => k - 500);
    setBaseStats(prev => ({ ...prev, wisdom: prev.wisdom + 10 }));
    addLog("🏟️ Purchased and read a Wisdom Scroll! Permanently gained +10 Wisdom! 📖", "success");
  };

  const handleBuyColosseumTitle = (titleId: string, cost: number) => {
    if (kolossokens < cost) {
      alert("Not enough Kolossokens!");
      return;
    }
    if (completedAchievements.includes(titleId)) {
      alert("You already own this title!");
      return;
    }
    setKolossokens(k => k - cost);
    setCompletedAchievements(prev => [...prev, titleId]);
    addLog(`🏟️ Unlocked Colosseum Title: « ${TITLES_DATABASE[titleId]?.name} »! 🏆`, "success");
  };

"""
content = content.replace(handler_find, colosseum_handlers + "\n" + handler_find)

# 7. Add Colosseum sidebar tab button
# Find tab button for Spells (Zap)
sidebar_find = """                <button className={`tab-btn ${activeTab === 'spells' ? 'active' : ''}`} onClick={() => handleTabChange('spells')}>
                  <Zap size={18} />
                  <span>Spells ⚡</span>
                </button>"""
if content.find(sidebar_find) == -1:
    print("Could not find spells tab button in sidebar")
    exit(1)

sidebar_add = """                <button className={`tab-btn ${activeTab === 'colosseum' ? 'active' : ''}`} onClick={() => handleTabChange('colosseum')}>
                  <Swords size={18} />
                  <span>Colosseum 🏟️</span>
                </button>"""
content = content.replace(sidebar_find, sidebar_find + "\n\n" + sidebar_add)

# 8. Add Colosseum Tab View right after spells view closes
spells_view_find = """              {activeTab === 'spells' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease-out' }}>"""
if content.find(spells_view_find) == -1:
    print("Could not find spells tab view render start")
    exit(1)

# Let's locate the closing bracket of spells view. It matches the first } after spells view container.
# Instead of manual parsing, let's locate the next activeTab render block:
# {activeTab === 'almanax' && (
almanax_view_find = "{activeTab === 'almanax' && ("
if content.find(almanax_view_find) == -1:
    print("Could not find almanax tab view render start")
    exit(1)

colosseum_view = """              {activeTab === 'colosseum' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease-out' }}>
                  {/* Colosseum Banner */}
                  <div className="glass-panel" style={{
                    padding: '24px',
                    background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(0,0,0,0.45))',
                    border: '1px solid #ef4444',
                    borderRadius: '12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '16px'
                  }}>
                    <div>
                      <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--c-gold)', margin: '0 0 6px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>
                        🏟️ Colosseum Arena
                      </h2>
                      <p style={{ margin: '0', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                        Queue for turn-based PvP gladiator battles. Gain rating, climb the leaderboard, and earn Kolossokens to buy rare items.
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: '16px' }}>
                      <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--c-border)' }}>
                        <span style={{ color: 'var(--c-text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Elo Rating</span>
                        <strong style={{ color: 'var(--c-gold)', fontSize: '1.25rem' }}>{colosseumRating}</strong>
                      </div>
                      <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--c-border)' }}>
                        <span style={{ color: 'var(--c-text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Kolossokens</span>
                        <strong style={{ color: '#c084fc', fontSize: '1.25rem' }}>{kolossokens} 🪙</strong>
                      </div>
                    </div>
                  </div>

                  {/* Main Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                    
                    {/* Battle Arena */}
                    <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#fff', margin: '0' }}>⚔️ Matchmaking & Arena</h3>
                      
                      {!activeColosseumMatch ? (
                        <div style={{ textAlign: 'center', padding: '40px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                          <span style={{ fontSize: '3rem' }}>🏟️</span>
                          <p style={{ color: 'var(--c-text-muted)', fontSize: '0.85rem', margin: '0' }}>
                            Ready to face the gladiators of the World of Twelve?
                          </p>
                          <button
                            onClick={handleStartColosseumMatch}
                            className="btn btn-primary"
                            style={{ padding: '12px 24px', fontSize: '0.9rem', fontWeight: 'bold' }}
                          >
                            Find PvP Match ⚔️
                          </button>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {/* Fighter status bars */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '8px' }}>
                            {/* Player */}
                            <div style={{ flex: 1 }}>
                              <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#fff' }}>{charName} (Lvl {level})</span>
                              <div style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', marginBottom: '4px' }}>
                                HP: {activeColosseumMatch.playerHp} / {activeColosseumMatch.playerMaxHp}
                              </div>
                              <div style={{ width: '100%', height: '6px', background: 'rgba(0,0,0,0.4)', borderRadius: '3px', overflow: 'hidden' }}>
                                <div style={{ width: `${(activeColosseumMatch.playerHp / activeColosseumMatch.playerMaxHp) * 100}%`, height: '100%', background: 'var(--c-green)' }} />
                              </div>
                            </div>
                            
                            <div style={{ alignSelf: 'center', fontWeight: 'bold', color: 'var(--c-gold)' }}>VS</div>

                            {/* Opponent */}
                            <div style={{ flex: 1, textAlign: 'right' }}>
                              <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#f87171' }}>{activeColosseumMatch.opponentName}</span>
                              <div style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', marginBottom: '4px' }}>
                                HP: {activeColosseumMatch.opponentHp} / {activeColosseumMatch.opponentMaxHp}
                              </div>
                              <div style={{ width: '100%', height: '6px', background: 'rgba(0,0,0,0.4)', borderRadius: '3px', overflow: 'hidden', display: 'flex', justifyContent: 'flex-end' }}>
                                <div style={{ width: `${(activeColosseumMatch.opponentHp / activeColosseumMatch.opponentMaxHp) * 100}%`, height: '100%', background: 'var(--c-red)' }} />
                              </div>
                            </div>
                          </div>

                          {/* Match logs */}
                          <div style={{
                            background: 'rgba(0,0,0,0.4)',
                            border: '1px solid rgba(255,255,255,0.05)',
                            borderRadius: '8px',
                            padding: '12px',
                            height: '180px',
                            overflowY: 'auto',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px',
                            fontSize: '0.8rem',
                            fontFamily: 'monospace'
                          }}>
                            {activeColosseumMatch.logs.map((log: string, idx: number) => (
                              <div key={idx} style={{
                                color: log.includes('VICTORY') ? 'var(--c-green)' : log.includes('DEFEAT') ? '#ef4444' : log.includes('🗡️') ? '#60a5fa' : log.includes('💥') ? '#f87171' : '#fff'
                              }}>
                                {log}
                              </div>
                            ))}
                          </div>

                          {(activeColosseumMatch.status === 'win' || activeColosseumMatch.status === 'loss') && (
                            <button
                              onClick={() => setActiveColosseumMatch(null)}
                              className="btn btn-primary"
                              style={{ padding: '10px', fontSize: '0.85rem', fontWeight: 'bold', width: '100%' }}
                            >
                              Ready for Next Match 👍
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Arena Shop */}
                    <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#fff', margin: '0' }}>🛒 Colosseum Shop</h3>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {/* Wisdom Scroll */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                          <div>
                            <strong style={{ fontSize: '0.85rem', color: 'var(--c-gold)', display: 'block' }}>📖 Wisdom Scroll (+10)</strong>
                            <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>Permanently adds +10 Wisdom</span>
                          </div>
                          <button
                            onClick={handleBuyColosseumWisdom}
                            disabled={kolossokens < 500}
                            style={{
                              padding: '6px 12px',
                              fontSize: '0.78rem',
                              fontWeight: 'bold',
                              borderRadius: '4px',
                              border: 'none',
                              background: kolossokens >= 500 ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                              color: kolossokens >= 500 ? '#000' : 'var(--c-text-muted)',
                              cursor: kolossokens >= 500 ? 'pointer' : 'not-allowed'
                            }}
                          >
                            500 Tokens 🪙
                          </button>
                        </div>

                        {/* Title 1 */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                          <div>
                            <strong style={{ fontSize: '0.85rem', color: '#fff', display: 'block' }}>« Colosseum Gladiator » Title</strong>
                            <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>Grains +15 Strength when active</span>
                          </div>
                          <button
                            onClick={() => handleBuyColosseumTitle('arena_gladiator', 1000)}
                            disabled={kolossokens < 1000 || completedAchievements.includes('arena_gladiator')}
                            style={{
                              padding: '6px 12px',
                              fontSize: '0.78rem',
                              fontWeight: 'bold',
                              borderRadius: '4px',
                              border: 'none',
                              background: (kolossokens >= 1000 && !completedAchievements.includes('arena_gladiator')) ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                              color: (kolossokens >= 1000 && !completedAchievements.includes('arena_gladiator')) ? '#000' : 'var(--c-text-muted)',
                              cursor: (kolossokens >= 1000 && !completedAchievements.includes('arena_gladiator')) ? 'pointer' : 'not-allowed'
                            }}
                          >
                            {completedAchievements.includes('arena_gladiator') ? 'Owned' : '1000 Tokens 🪙'}
                          </button>
                        </div>

                        {/* Title 2 */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                          <div>
                            <strong style={{ fontSize: '0.85rem', color: '#fff', display: 'block' }}>« Arena Champion » Title</strong>
                            <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>Grants +20 HP, +5 All Stats when active</span>
                          </div>
                          <button
                            onClick={() => handleBuyColosseumTitle('arena_champion', 3000)}
                            disabled={kolossokens < 3000 || completedAchievements.includes('arena_champion')}
                            style={{
                              padding: '6px 12px',
                              fontSize: '0.78rem',
                              fontWeight: 'bold',
                              borderRadius: '4px',
                              border: 'none',
                              background: (kolossokens >= 3000 && !completedAchievements.includes('arena_champion')) ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                              color: (kolossokens >= 3000 && !completedAchievements.includes('arena_champion')) ? '#000' : 'var(--c-text-muted)',
                              cursor: (kolossokens >= 3000 && !completedAchievements.includes('arena_champion')) ? 'pointer' : 'not-allowed'
                            }}
                          >
                            {completedAchievements.includes('arena_champion') ? 'Owned' : '3000 Tokens 🪙'}
                          </button>
                        </div>

                        {/* Sparkling Pebble */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                          <div>
                            <strong style={{ fontSize: '0.85rem', color: '#60a5fa', display: 'block' }}>💎 Sparkling Pebble</strong>
                            <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>Material for Level 50+ gladiator weapons</span>
                          </div>
                          <button
                            onClick={() => {
                              if (kolossokens < 150) { alert("Not enough tokens!"); return; }
                              setKolossokens(k => k - 150);
                              setInventory(inv => ({ ...inv, sparkling_pebble: (inv.sparkling_pebble || 0) + 1 }));
                              addLog("🏟️ Purchased 1x Sparkling Pebble! Added to inventory.", "success");
                            }}
                            disabled={kolossokens < 150}
                            style={{
                              padding: '6px 12px',
                              fontSize: '0.78rem',
                              fontWeight: 'bold',
                              borderRadius: '4px',
                              border: 'none',
                              background: kolossokens >= 150 ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                              color: kolossokens >= 150 ? '#000' : 'var(--c-text-muted)',
                              cursor: kolossokens >= 150 ? 'pointer' : 'not-allowed'
                            }}
                          >
                            150 Tokens 🪙
                          </button>
                        </div>

                        {/* Crimson Pebble */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                          <div>
                            <strong style={{ fontSize: '0.85rem', color: '#f87171', display: 'block' }}>🔴 Crimson Pebble</strong>
                            <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>Material for Level 100+ legendary cloaks</span>
                          </div>
                          <button
                            onClick={() => {
                              if (kolossokens < 300) { alert("Not enough tokens!"); return; }
                              setKolossokens(k => k - 300);
                              setInventory(inv => ({ ...inv, crimson_pebble: (inv.crimson_pebble || 0) + 1 }));
                              addLog("🏟️ Purchased 1x Crimson Pebble! Added to inventory.", "success");
                            }}
                            disabled={kolossokens < 300}
                            style={{
                              padding: '6px 12px',
                              fontSize: '0.78rem',
                              fontWeight: 'bold',
                              borderRadius: '4px',
                              border: 'none',
                              background: kolossokens >= 300 ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                              color: kolossokens >= 300 ? '#000' : 'var(--c-text-muted)',
                              cursor: kolossokens >= 300 ? 'pointer' : 'not-allowed'
                            }}
                          >
                            300 Tokens 🪙
                          </button>
                        </div>

                      </div>
                    </div>

                  </div>
                </div>
              )}

"""

content = content.replace(almanax_view_find, colosseum_view + "\n              " + almanax_view_find)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("App.tsx patched successfully with Colosseum Arena PvP!")
