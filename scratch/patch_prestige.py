import os

file_path = r"c:\Users\ridoc\OneDrive\Bureau\dofus-clone\src\App.tsx"

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add import statement for calculateAscensionTokens
find_import_items = "import { ITEMS_DATABASE } from './game/Items';"
replace_import_items = "import { ITEMS_DATABASE } from './game/Items';\nimport { calculateAscensionTokens } from './game/AdvancedSystems';"

if content.find(find_import_items) == -1:
    print("Could not find ITEMS_DATABASE import line")
    exit(1)
content = content.replace(find_import_items, replace_import_items)

# 2. Add prestigeTokens and prestigeUpgrades state hooks
find_prestige_level = "  const [prestigeLevel, setPrestigeLevel] = useState<number>(0);"
replace_prestige_level = """  const [prestigeLevel, setPrestigeLevel] = useState<number>(0);
  const [prestigeTokens, setPrestigeTokens] = useState<number>(0);
  const [prestigeUpgrades, setPrestigeUpgrades] = useState<Record<string, number>>({
    xp: 0,
    prospecting: 0,
    kamas: 0,
    gathering: 0,
    power: 0
  });"""

if content.find(find_prestige_level) == -1:
    print("Could not find prestigeLevel state definition")
    exit(1)
content = content.replace(find_prestige_level, replace_prestige_level)

# 3. Add prestigeUpgrades modifiers to computedStats
find_computed_stats_start = "  const computedStats = useMemo(() => {\n    let hpBonus = 0;"
if content.find(find_computed_stats_start) == -1:
    print("Could not find computedStats start line")
    exit(1)

replace_computed_stats_start = """  const computedStats = useMemo(() => {
    let hpBonus = 0;
    const powerLevel = prestigeUpgrades?.power || 0;"""
content = content.replace(find_computed_stats_start, replace_computed_stats_start)

# Add power bonus stats
find_stat_points_alloc = """    hpBonus += baseStats.vitality * 5;
    strBonus += baseStats.strength;
    intBonus += baseStats.intelligence;
    agiBonus += baseStats.agility;
    chanceBonus += baseStats.chance;
    wisBonus += baseStats.wisdom;"""

if content.find(find_stat_points_alloc) == -1:
    print("Could not find base stats allocation block")
    exit(1)

replace_stat_points_alloc = """    hpBonus += baseStats.vitality * 5;
    strBonus += baseStats.strength + powerLevel * 5;
    intBonus += baseStats.intelligence + powerLevel * 5;
    agiBonus += baseStats.agility + powerLevel * 5;
    chanceBonus += baseStats.chance + powerLevel * 5;
    wisBonus += baseStats.wisdom;"""
content = content.replace(find_stat_points_alloc, replace_stat_points_alloc)

# Update computedStats dependency array to include prestigeUpgrades
find_computed_stats_deps = "}, [selectedClassId, baseStats, equipped, pets, activeTitle, mounts, equippedMount]);"
replace_computed_stats_deps = "}, [selectedClassId, baseStats, equipped, pets, activeTitle, mounts, equippedMount, prestigeUpgrades]);"

if content.find(find_computed_stats_deps) == -1:
    print("Could not find computedStats dependencies")
    exit(1)
content = content.replace(find_computed_stats_deps, replace_computed_stats_deps)

# 4. Update dropChanceMultiplier to include prestige flat prospecting
find_drop_chance_mult = """  const dropChanceMultiplier = useMemo(() => {
    const prestigeProspectingMult = 1 + (prestigeLevel * 0.05);
    // Chance stat adds a flat drop rate bonus on top of prospecting
    const luckBonus = 1 + (computedStats.luckDropRate || 0);
    return (1 + shopUpgrades.prospectingMultiplier * 0.15) * (1 + computedStats.mp * 0.10) * prestigeProspectingMult * luckBonus;
  }, [computedStats.mp, computedStats.luckDropRate, prestigeLevel, shopUpgrades.prospectingMultiplier]);"""

if content.find(find_drop_chance_mult) == -1:
    print("Could not find dropChanceMultiplier useMemo")
    exit(1)

replace_drop_chance_mult = """  const dropChanceMultiplier = useMemo(() => {
    const prestigeProspectingMult = 1 + (prestigeLevel * 0.05);
    const prestigeProspectingFlat = (prestigeUpgrades?.prospecting || 0) * 15;
    const luckBonus = 1 + (computedStats.luckDropRate || 0);
    const baseProspecting = (1 + shopUpgrades.prospectingMultiplier * 0.15) * (1 + computedStats.mp * 0.10) * prestigeProspectingMult * luckBonus;
    return baseProspecting + (prestigeProspectingFlat * 0.01);
  }, [computedStats.mp, computedStats.luckDropRate, prestigeLevel, shopUpgrades.prospectingMultiplier, prestigeUpgrades]);"""
content = content.replace(find_drop_chance_mult, replace_drop_chance_mult)

# 5. Update resetAllCharacterStates to reset the prestige tokens and upgrades
find_reset_states = """    setMounts({});
    setEquippedMount(null);
  };"""
if content.find(find_reset_states) == -1:
    print("Could not find resetAllCharacterStates end")
    exit(1)

replace_reset_states = """    setMounts({});
    setEquippedMount(null);
    setPrestigeTokens(0);
    setPrestigeUpgrades({ xp: 0, prospecting: 0, kamas: 0, gathering: 0, power: 0 });
  };"""
content = content.replace(find_reset_states, replace_reset_states)

# 6. Update Character Load to bind prestige tokens and upgrades
find_load_prestige = """      if (char.friends.prestige !== undefined) {
        setPrestigeLevel(char.friends.prestige);
        charPrestige = char.friends.prestige;
      } else {
        setPrestigeLevel(0);
      }
      setLifetimeXp(char.friends.lifetimeXp || 0);"""

if content.find(find_load_prestige) == -1:
    print("Could not find character loading prestige block")
    exit(1)

replace_load_prestige = """      if (char.friends.prestige !== undefined) {
        setPrestigeLevel(char.friends.prestige);
        charPrestige = char.friends.prestige;
      } else {
        setPrestigeLevel(0);
      }
      setPrestigeTokens(char.friends.prestigeTokens || 0);
      setPrestigeUpgrades(char.friends.prestigeUpgrades || { xp: 0, prospecting: 0, kamas: 0, gathering: 0, power: 0 });
      setLifetimeXp(char.friends.lifetimeXp || 0);"""
content = content.replace(find_load_prestige, replace_load_prestige)

# 7. Update saveGame function variables and deps
find_save_friends = """        prestige: prestigeLevel,
        lifetimeXp,
        activeGatherId,"""

if content.find(find_save_friends) == -1:
    print("Could not find saveGame friends mapping")
    exit(1)

replace_save_friends = """        prestige: prestigeLevel,
        prestigeTokens,
        prestigeUpgrades,
        lifetimeXp,
        activeGatherId,"""
content = content.replace(find_save_friends, replace_save_friends)

# Update saveGame deps list
find_save_deps_1 = "purchasedStatsCount, prestigeLevel, lifetimeXp,"
replace_save_deps_1 = "purchasedStatsCount, prestigeLevel, prestigeTokens, prestigeUpgrades, lifetimeXp,"

if content.find(find_save_deps_1) == -1:
    print("Could not find saveGame deps array chunk")
    exit(1)
content = content.replace(find_save_deps_1, replace_save_deps_1)

# 8. Update gathering active speed multiplier in App.tsx
find_active_gather_mastery = "      const masterySpeedMult = 1 - (masteryLvl - 1) * 0.005;\n      const totalDurationMs = getGatherDurationSeconds(resource.duration, toolLvl) * 1000 * masterySpeedMult;"
if content.find(find_active_gather_mastery) == -1:
    print("Could not find active gather mastery calculations")
    exit(1)

replace_active_gather_mastery = """      const prestigeGatherSpeedMult = 1 - ((prestigeUpgrades?.gathering || 0) * 0.05);
      const masterySpeedMult = (1 - (masteryLvl - 1) * 0.005) * prestigeGatherSpeedMult;
      const totalDurationMs = getGatherDurationSeconds(resource.duration, toolLvl) * 1000 * masterySpeedMult;"""
content = content.replace(find_active_gather_mastery, replace_active_gather_mastery)

# 9. Update offline calculation speed and multiplier values
find_offline_prestige_vars = """        const prestigeXpMult = 1 + (charPrestige * 0.05);
        const prestigeProspectingMult = 1 + (charPrestige * 0.05);"""

if content.find(find_offline_prestige_vars) == -1:
    print("Could not find offline prestige variables")
    exit(1)

replace_offline_prestige_vars = """        const offlinePrestigeUpgrades = char.friends?.prestigeUpgrades || { xp: 0, prospecting: 0, kamas: 0, gathering: 0, power: 0 };
        const prestigeXpMult = 1 + (charPrestige * 0.05) + ((offlinePrestigeUpgrades.xp || 0) * 0.10);
        const prestigeProspectingMult = 1 + (charPrestige * 0.05) + ((offlinePrestigeUpgrades.prospecting || 0) * 0.15);"""
content = content.replace(find_offline_prestige_vars, replace_offline_prestige_vars)

# Update offline gathering interval to account for prestige gathering speed
find_offline_gather_interval = "          const gatherInterval = Math.max(0.1, getGatherDurationSeconds(baseDuration, toolLvl) * offlineMasterySpeedMult);"
if content.find(find_offline_gather_interval) == -1:
    print("Could not find offline gather interval line")
    exit(1)

replace_offline_gather_interval = """          const offlinePrestigeGatherSpeedMult = 1 - ((offlinePrestigeUpgrades.gathering || 0) * 0.05);
          const gatherInterval = Math.max(0.1, getGatherDurationSeconds(baseDuration, toolLvl) * offlineMasterySpeedMult * offlinePrestigeGatherSpeedMult);"""
content = content.replace(find_offline_gather_interval, replace_offline_gather_interval)

# Update offline power stats bonuses
find_offline_stats_calc = """        let playerStrength = (char.base_stats?.strength || 0) + (baseClass.statBonuses.strength || 0);
        let playerIntelligence = (char.base_stats?.intelligence || 0) + (baseClass.statBonuses.intelligence || 0);
        let playerAgility = (char.base_stats?.agility || 0) + (baseClass.statBonuses.agility || 0);
        let playerChance = (char.base_stats?.chance || 0) + (baseClass.statBonuses.chance || 0);"""

if content.find(find_offline_stats_calc) == -1:
    print("Could not find offline base stats calculations")
    exit(1)

replace_offline_stats_calc = """        const powerLvl = offlinePrestigeUpgrades.power || 0;
        let playerStrength = (char.base_stats?.strength || 0) + (baseClass.statBonuses.strength || 0) + powerLvl * 5;
        let playerIntelligence = (char.base_stats?.intelligence || 0) + (baseClass.statBonuses.intelligence || 0) + powerLvl * 5;
        let playerAgility = (char.base_stats?.agility || 0) + (baseClass.statBonuses.agility || 0) + powerLvl * 5;
        let playerChance = (char.base_stats?.chance || 0) + (baseClass.statBonuses.chance || 0) + powerLvl * 5;"""
content = content.replace(find_offline_stats_calc, replace_offline_stats_calc)

# 10. Update active combat XP and Gold scale calculations
find_combat_xp_scale = """    const prestigeXpMult = 1 + (prestigeLevel * 0.05);
    const xpScale = (1 + shopUpgrades.wisdomMultiplier * 0.20 + (computedStats.wisdom * 0.02)) * prestigeXpMult;
    const baseFinalXp = Math.round(monster.xpReward * xpScale * (isFactionCombatZoneControlled && combatZoneId === 'frozen_peaks' ? 1.15 : 1.0));
    const baseFinalGold = monster.goldReward;"""

if content.find(find_combat_xp_scale) == -1:
    print("Could not find combat XP and Gold scaling block")
    exit(1)

replace_combat_xp_scale = """    const prestigeXpMult = 1 + (prestigeLevel * 0.05) + ((prestigeUpgrades?.xp || 0) * 0.10);
    const xpScale = (1 + shopUpgrades.wisdomMultiplier * 0.20 + (computedStats.wisdom * 0.02)) * prestigeXpMult;
    const baseFinalXp = Math.round(monster.xpReward * xpScale * (isFactionCombatZoneControlled && combatZoneId === 'frozen_peaks' ? 1.15 : 1.0));
    const goldScale = 1 + ((prestigeUpgrades?.kamas || 0) * 0.10);
    const baseFinalGold = Math.round(monster.goldReward * goldScale);"""
content = content.replace(find_combat_xp_scale, replace_combat_xp_scale)

# 11. Replace handlePrestigeRebirth implementation to reward tokens
find_rebirth_impl = """  const handlePrestigeRebirth = async () => {
    if (level < 100) return;
    if (window.confirm('Are you sure you want to perform a Prestige Rebirth? Your level will be reset to 1 and your attribute points will clear, but you will permanently gain +5% Damage, +5% XP, and +5% Prospecting!')) {
      const nextPrestige = prestigeLevel + 1;
      // Bank the full XP accumulated this prestige cycle before resetting
      const xpThisPrestige = computeTotalXP(level, xp, 0);
      setLifetimeXp(prev => prev + xpThisPrestige);
      setPrestigeLevel(nextPrestige);
      setPurchasedStatsCount(0);
      setLevel(1);
      setXp(0);
      setStatPoints(0);
      setBaseStats(normalizeBaseStats());
      setCurrentHp(CLASSES[selectedClassId].baseHp);
      setActiveDungeonId(null);
      setDungeonStage(0);
      setSpellLevels({});

      setTimeout(async () => {
        await saveGame();
        addLog(`⭐ REBIRTH SUCCESSFUL! You are now Prestige ${nextPrestige}!`, 'success');
      }, 500);
    }
  };"""

if content.find(find_rebirth_impl) == -1:
    print("Could not find handlePrestigeRebirth implementation")
    exit(1)

replace_rebirth_impl = """  const handlePrestigeRebirth = async () => {
    if (level < 100) return;
    const tokensEarned = Math.max(10, calculateAscensionTokens(gold, level));
    if (window.confirm(`Are you sure you want to perform a Prestige Rebirth?\\n\\nYour level, gold, baseline stats, inventory, and gathering tools will be reset to 1/0/default.\\n\\nBut you will permanently gain +5% Damage/XP/Prospecting per prestige level AND receive +${tokensEarned} Zaap Anomaly Tokens for the anomaly prestige store!`)) {
      const nextPrestige = prestigeLevel + 1;
      const xpThisPrestige = computeTotalXP(level, xp, 0);
      setLifetimeXp(prev => prev + xpThisPrestige);
      setPrestigeLevel(nextPrestige);
      setPrestigeTokens(prev => prev + tokensEarned);
      setPurchasedStatsCount(0);
      setLevel(1);
      setXp(0);
      setGold(100);
      setStatPoints(0);
      setBaseStats(normalizeBaseStats());
      setEquipped({ hat: null, cloak: null, weapon: null, ring: null, amulet: null, boots: null, dofus1: null, dofus2: null, dofus3: null, dofus4: null, dofus5: null, dofus6: null });
      setInventory({ wheat: 0, bread: 0, fish: 0, gudgeon_soup: 0, fried_gudgeon: 0, wood: 0, iron: 0, sunflower_seed: 0, tofu_feather: 0, gobball_leather: 0, royal_horn: 0, tofu_key: 0, gobball_key: 0, blop_petal: 0, kaniger_fur: 0, coconut: 0, moon_comb: 0, grozilla_scale: 0, kralove_tentacle: 0, soft_oak_bark: 0, kimbo_fur: 0 });
      setCraftedInventory([]);
      setToolsUpgrade({ wheat: 1, fish: 1, wood: 1, iron: 1, sunflower_seed: 1 });
      setCurrentHp(CLASSES[selectedClassId].baseHp);
      setActiveDungeonId(null);
      setDungeonStage(0);
      setSpellLevels({});

      setTimeout(async () => {
        await saveGame();
        addLog(`⭐ REBIRTH SUCCESSFUL! You are now Prestige ${nextPrestige} and earned +${tokensEarned} Anomaly Tokens!`, 'success');
      }, 500);
    }
  };"""
content = content.replace(find_rebirth_impl, replace_rebirth_impl)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Prestige states and calculations patched successfully!")
