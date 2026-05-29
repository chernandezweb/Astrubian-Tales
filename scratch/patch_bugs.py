import os

file_path = r"c:\Users\ridoc\OneDrive\Bureau\dofus-clone\src\App.tsx"

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add resetAllCharacterStates before handleLogout
find_handle_logout = "  const handleLogout = async () => {"
if content.find(find_handle_logout) == -1:
    print("Could not find handleLogout function")
    exit(1)

reset_fn = """  const resetAllCharacterStates = () => {
    setActiveCharId(null);
    setCharName('');
    setLevel(1);
    setXp(0);
    setGold(100);
    setStatPoints(0);
    setBaseStats(normalizeBaseStats());
    setEquipped({ hat: null, cloak: null, weapon: null, ring: null, amulet: null, boots: null, dofus1: null, dofus2: null, dofus3: null, dofus4: null, dofus5: null, dofus6: null });
    setInventory({ wheat: 0, bread: 0, fish: 0, gudgeon_soup: 0, fried_gudgeon: 0, wood: 0, iron: 0, sunflower_seed: 0, tofu_feather: 0, gobball_leather: 0, royal_horn: 0, tofu_key: 0, gobball_key: 0, blop_petal: 0, kaniger_fur: 0, coconut: 0, moon_comb: 0, grozilla_scale: 0, kralove_tentacle: 0, soft_oak_bark: 0, kimbo_fur: 0 });
    setCraftedInventory([]);
    setToolsUpgrade({ wheat: 1, fish: 1, wood: 1, iron: 1, sunflower_seed: 1 });
    setShopUpgrades({ wisdomMultiplier: 0, prospectingMultiplier: 0, autoHealBread: false });
    setActiveGatherId(null);
    setActiveMonster(null);
    activeMonsterRef.current = null;
    setCombatLogs([]);
    setIsRecovering(false);
    setSpellLevels({});
    setAlmanaxOffering(null);
    setAlmanaxBuff(null);
    setLastAlmanaxClaimedDate(null);
    setAlmatokens(0);
    setAlignment('neutral');
    setAlignmentLevel(1);
    setAlignmentXp(0);
    setAlignmentDailyOrder(null);
    setZoneControl({ astrub_forest: 50, astrub_fields: 50, astrub_mines: 50, jelly_peninsula: 50, frozen_peaks: 50 });
    setKolossokens(0);
    setColosseumRating(1000);
    setActiveColosseumMatch(null);
    setMounts({});
    setEquippedMount(null);
  };

"""
content = content.replace(find_handle_logout, reset_fn + find_handle_logout)

# 2. Update handleLogout to call resetAllCharacterStates
find_logout_body = """  const handleLogout = async () => {
    const client = getSupabase();
    if (client) {
      await client.auth.signOut();
    }
    localStorage.removeItem('dofus_idle_guestMode');
    setGuestMode(false);
    setSessionUser(null);
    setScreen('auth');
    setActiveCharId(null);
    setCharName('');
    setLevel(1);
    setXp(0);
    setGold(100);
    setStatPoints(0);
    setBaseStats(normalizeBaseStats());
    setEquipped({ hat: null, cloak: null, weapon: null, ring: null, amulet: null, boots: null, dofus1: null, dofus2: null, dofus3: null, dofus4: null, dofus5: null, dofus6: null });
    setInventory({ wheat: 0, bread: 0, fish: 0, gudgeon_soup: 0, fried_gudgeon: 0, wood: 0, iron: 0, sunflower_seed: 0, tofu_feather: 0, gobball_leather: 0, royal_horn: 0, tofu_key: 0, gobball_key: 0, blop_petal: 0, kaniger_fur: 0, coconut: 0, moon_comb: 0, grozilla_scale: 0, kralove_tentacle: 0, soft_oak_bark: 0, kimbo_fur: 0 });
    setCraftedInventory([]);
    setToolsUpgrade({ wheat: 1, fish: 1, wood: 1, iron: 1, sunflower_seed: 1 });
    setShopUpgrades({ wisdomMultiplier: 0, prospectingMultiplier: 0, autoHealBread: false });
    setActiveGatherId(null);
    setActiveMonster(null);
    activeMonsterRef.current = null;
    setCombatLogs([]);
    setIsRecovering(false);
    setSpellLevels({});
    setAlmanaxOffering(null);
    setAlmanaxBuff(null);
    setLastAlmanaxClaimedDate(null);
    setAlmatokens(0);
  };"""

if content.find(find_logout_body) == -1:
    print("Could not find exact handleLogout body")
    exit(1)

replace_logout_body = """  const handleLogout = async () => {
    const client = getSupabase();
    if (client) {
      await client.auth.signOut();
    }
    localStorage.removeItem('dofus_idle_guestMode');
    setGuestMode(false);
    setSessionUser(null);
    setScreen('auth');
    resetAllCharacterStates();
  };"""
content = content.replace(find_logout_body, replace_logout_body)

# 3. Update Switch Character button
find_switch_char = """                  await saveGame();
                  setScreen('creation');
                  setActiveCharId(null);
                  setCharName('');"""
if content.find(find_switch_char) == -1:
    print("Could not find Switch Character block")
    exit(1)

replace_switch_char = """                  await saveGame();
                  setScreen('creation');
                  resetAllCharacterStates();"""
content = content.replace(find_switch_char, replace_switch_char)

# 4. Update saveGame function condition & deps
find_save_start = """  const saveGame = useCallback(async () => {
    if (screen !== 'game') return;"""
if content.find(find_save_start) == -1:
    print("Could not find saveGame start block")
    exit(1)

replace_save_start = """  const saveGame = useCallback(async () => {
    if (screen !== 'game') return;
    if (offlineReport) return;"""
content = content.replace(find_save_start, replace_save_start)

# Update deps at the end of saveGame
find_save_deps = "kolossokens, colosseumRating, mounts, equippedMount]);"
if content.find(find_save_deps) == -1:
    print("Could not find saveGame deps array")
    exit(1)

replace_save_deps = "kolossokens, colosseumRating, mounts, equippedMount, offlineReport]);"
content = content.replace(find_save_deps, replace_save_deps)

# 5. Save on claim offline report
find_claim_report = """    addLog(`🎒 Welcome back! You claimed offline rewards: +${offlineReport.xp} XP, +${offlineReport.gold} Gold.`, 'success');
    setOfflineReport(null);
  };"""
if content.find(find_claim_report) == -1:
    print("Could not find handleClaimOfflineReport end")
    exit(1)

replace_claim_report = """    addLog(`🎒 Welcome back! You claimed offline rewards: +${offlineReport.xp} XP, +${offlineReport.gold} Gold.`, 'success');
    setOfflineReport(null);
    setTimeout(() => {
      saveGame();
    }, 100);
  };"""
content = content.replace(find_claim_report, replace_claim_report)

# 6. Hide Cawwot Pet from Pet Shop & Fix Tofu foodName
find_tofu_template = """  baby_tofu: {
    id: 'baby_tofu',
    name: 'Baby Tofu',
    emoji: '🐤',
    foodId: 'wheat',
    foodName: 'Wheat Stalk',"""
if content.find(find_tofu_template) == -1:
    print("Could not find baby_tofu template")
    exit(1)

replace_tofu_template = """  baby_tofu: {
    id: 'baby_tofu',
    name: 'Baby Tofu',
    emoji: '🐤',
    foodId: 'wheat',
    foodName: 'Golden Wheat',"""
content = content.replace(find_tofu_template, replace_tofu_template)

find_cawwot_desc = "Eats wheat and grants +1 Wisdom per level."
if content.find(find_cawwot_desc) == -1:
    print("Could not find cawwot pet description")
    exit(1)

content = content.replace(find_cawwot_desc, "Eats Golden Wheat and grants +1 Wisdom per level.")

find_pet_shop_loop = "{Object.entries(PET_TEMPLATES).map(([id, template]) => ("
if content.find(find_pet_shop_loop) == -1:
    print("Could not find Pet Shop card rendering loop")
    exit(1)

content = content.replace(find_pet_shop_loop, "{Object.entries(PET_TEMPLATES).filter(([id]) => id !== 'cawwot').map(([id, template]) => (")

# 7. Attack Prism checks
find_attack_prism = """  const handleAttackPrism = (zoneId: string) => {
    if (alignment === 'neutral') return;
    if (activeMonster) {
      alert("Finish your current combat first!");
      return;
    }"""
if content.find(find_attack_prism) == -1:
    print("Could not find handleAttackPrism start")
    exit(1)

replace_attack_prism = """  const handleAttackPrism = (zoneId: string) => {
    if (alignment === 'neutral') return;
    if (activeDungeonId) {
      alert("Finish your current dungeon run first!");
      return;
    }
    if (activeMonster && !adventurePaused && activeMonster.type !== 'prism_guard') {
      alert("Please pause your adventure first before attacking the Prism!");
      return;
    }
    setAdventurePaused(false);"""
content = content.replace(find_attack_prism, replace_attack_prism)

# 8. Upgrade tools cap and UI
find_tool_upgrade = """  const handleToolUpgrade = (resourceId: string) => {
    const currentLvl = toolsUpgrade[resourceId] || 1;
    const cost = Math.round(50 * Math.pow(1.8, currentLvl));
    if (gold >= cost) {"""
if content.find(find_tool_upgrade) == -1:
    print("Could not find handleToolUpgrade function body")
    exit(1)

replace_tool_upgrade = """  const handleToolUpgrade = (resourceId: string) => {
    const currentLvl = toolsUpgrade[resourceId] || 1;
    if (currentLvl >= 10) {
      alert("This tool is already at maximum level (10)!");
      return;
    }
    const cost = Math.round(50 * Math.pow(1.8, currentLvl));
    if (gold >= cost) {"""
content = content.replace(find_tool_upgrade, replace_tool_upgrade)

find_upgrade_button = """                            <button
                              disabled={isLocked || gold < cost}
                              onClick={() => handleToolUpgrade(res.id)}
                              style={{
                                width: '100%',
                                padding: '6px',
                                borderRadius: '4px',
                                border: 'none',
                                background: 'rgba(255,255,255,0.08)',
                                color: gold >= cost ? 'var(--c-gold)' : 'var(--c-text-muted)',
                                fontWeight: 'bold',
                                fontSize: '0.7rem',
                                cursor: isLocked || gold < cost ? 'not-allowed' : 'pointer'
                              }}
                            >
                              Upgrade ({cost}g)
                            </button>"""

if content.find(find_upgrade_button) == -1:
    print("Could not find tool upgrade button rendering")
    exit(1)

replace_upgrade_button = """                            <button
                              disabled={isLocked || lvl >= 10 || gold < cost}
                              onClick={() => handleToolUpgrade(res.id)}
                              style={{
                                width: '100%',
                                padding: '6px',
                                borderRadius: '4px',
                                border: 'none',
                                background: 'rgba(255,255,255,0.08)',
                                color: (gold >= cost && lvl < 10) ? 'var(--c-gold)' : 'var(--c-text-muted)',
                                fontWeight: 'bold',
                                fontSize: '0.7rem',
                                cursor: isLocked || lvl >= 10 || gold < cost ? 'not-allowed' : 'pointer'
                              }}
                            >
                              {lvl >= 10 ? 'MAX LEVEL' : `Upgrade (${cost}g)`}
                            </button>"""
content = content.replace(find_upgrade_button, replace_upgrade_button)

# 9. Add new quests to QUESTS_DATABASE
find_last_quest = """    rewards: {
      gold: 2000,
      xp: 20000,
      items: { cawwot_dofus: 1 }
    }
  }
];"""

if content.find(find_last_quest) == -1:
    print("Could not find the last quest inside QUESTS_DATABASE")
    exit(1)

replace_last_quest = """    rewards: {
      gold: 2000,
      xp: 20000,
      items: { cawwot_dofus: 1 }
    }
  },
  {
    id: 'lumberjack_haste',
    title: "Lumberjack's Haste",
    npcName: 'Acidrik Gobbling',
    npcEmoji: '🧙‍♂️',
    description: 'Gather Ash Wood to help reinforce the city walls.',
    introDialogue: 'Hello! The city walls need reinforcements. Bring me Ash Wood so we can start building.',
    completeDialogue: 'Excellent! These logs are sturdy. Take these kamas for your hard work.',
    minLevel: 10,
    objectives: [
      { type: 'gather', target: 'wood', qtyRequired: 30 }
    ],
    rewards: {
      gold: 400,
      xp: 1500
    }
  },
  {
    id: 'crackler_hunt',
    title: 'Crackler Hunt',
    npcName: 'Lava Miner',
    npcEmoji: '⛏️',
    description: 'Defeat Stone Cracklers to protect the mines.',
    introDialogue: 'The Stone Cracklers are blocking access to the deeper veins. Clean them out!',
    completeDialogue: 'Good job! The mines are clear. Here is your reward.',
    minLevel: 25,
    objectives: [
      { type: 'defeat', target: 'crackler', qtyRequired: 15 }
    ],
    rewards: {
      gold: 600,
      xp: 2500
    }
  },
  {
    id: 'rocky_boss',
    title: 'The Rocky Boss',
    npcName: 'Lava Miner',
    npcEmoji: '⛏️',
    description: 'Defeat the mighty Royal Crackler.',
    introDialogue: 'The giant Royal Crackler is causing earthquakes. Bring me its head!',
    completeDialogue: 'Incredible! You crushed the giant. Take this as a token of my gratitude.',
    minLevel: 35,
    objectives: [
      { type: 'defeat', target: 'royal_crackler', qtyRequired: 1 }
    ],
    rewards: {
      gold: 1500,
      xp: 10000
    }
  },
  {
    id: 'seeds_magic',
    title: 'Seeds of Magic',
    npcName: 'Otomaï',
    npcEmoji: '🧪',
    description: 'Otomaï needs sunflower seeds for a magical potion.',
    introDialogue: 'Greetings. I am researching sunflower seed oils. Bring me Sunflower Seeds.',
    completeDialogue: 'Perfect oil yield! This will serve my research well.',
    minLevel: 20,
    objectives: [
      { type: 'gather', target: 'sunflower_seed', qtyRequired: 40 }
    ],
    rewards: {
      gold: 800,
      xp: 3500
    }
  },
  {
    id: 'tropical_harvest',
    title: 'Tropical Harvest',
    npcName: 'Otomaï',
    npcEmoji: '🧪',
    description: 'Gather Ash Wood and Astrub Gudgeon.',
    introDialogue: 'I need tropical wood and fresh fish for a ritual. Bring them to me.',
    completeDialogue: 'Everything is prepared. Excellent work!',
    minLevel: 40,
    objectives: [
      { type: 'gather', target: 'wood', qtyRequired: 100 },
      { type: 'gather', target: 'fish', qtyRequired: 50 }
    ],
    rewards: {
      gold: 2500,
      xp: 15000
    }
  },
  {
    id: 'moon_boss',
    title: 'The Moon Canopy Boss',
    npcName: 'Otomaï',
    npcEmoji: '🧪',
    description: 'Defeat the legendary Moon.',
    introDialogue: 'The powerful monkey deity Moon is active. Defeat him to stabilize the island.',
    completeDialogue: 'Outstanding! The island is safe once again. You are a true hero!',
    minLevel: 75,
    objectives: [
      { type: 'defeat', target: 'moon', qtyRequired: 1 }
    ],
    rewards: {
      gold: 5000,
      xp: 50000
    }
  }
];"""
content = content.replace(find_last_quest, replace_last_quest)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("App.tsx patched successfully for reported bugs!")
