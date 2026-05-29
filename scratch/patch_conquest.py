import os

file_path = r"c:\Users\ridoc\OneDrive\Bureau\dofus-clone\src\App.tsx"

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add state variables at the start of the state declarations
# Let's search for "const [activeBountyId" to insert near it
state_insertion_point = content.find("const [activeBountyId, setActiveBountyId] = useState")
if state_insertion_point == -1:
    print("Could not find activeBountyId state declaration")
    exit(1)

state_vars = """  const [activePrismZone, setActivePrismZone] = useState<string | null>(null);
  const [zoneControl, setZoneControl] = useState<Record<string, number>>({
    'astrub_forest': 50,
    'astrub_mines': 50,
    'astrub_fields': 50,
    'jelly_peninsula': 50,
    'frozen_peaks': 50,
  });
"""

content = content[:state_insertion_point] + state_vars + content[state_insertion_point:]

# 2. Add helper functions for Conquest zone mapping and multipliers
# Let's search for getGatherDurationSeconds to place our helper functions near it
helper_insertion_point = content.find("const getGatherDurationSeconds =")
if helper_insertion_point == -1:
    print("Could not find getGatherDurationSeconds helper")
    exit(1)

conquest_helpers = """const getZoneIdForCombat = (index: number): string => {
  if (index <= 3) return 'astrub_fields';
  if (index <= 5) return 'astrub_mines';
  if (index <= 7) return 'astrub_forest';
  if (index <= 9) return 'jelly_peninsula';
  return 'frozen_peaks';
};

const getZoneIdForGather = (nodeId: string): string => {
  if (nodeId === 'wheat' || nodeId === 'fish' || nodeId === 'sunflower_seed') return 'astrub_fields';
  if (nodeId === 'wood') return 'astrub_forest';
  if (nodeId === 'iron') return 'astrub_mines';
  return 'astrub_fields';
};

const getZoneName = (zoneId: string): string => {
  return zoneId.replace('_', ' ').replace(/(^\w|\s\w)/g, m => m.toUpperCase());
};
"""

content = content[:helper_insertion_point] + conquest_helpers + "\n" + content[helper_insertion_point:]

# 3. Connect zone control saving in saveGame hook
# Locate completedBounties, spellLevels inside saveGame to save zoneControl
content = content.replace("completedBounties,\n        spellLevels,", "completedBounties,\n        spellLevels,\n        zoneControl,")

# Add to the saveGame dependency array as well
# Find activeTitle, achievementStats, lastAlmanaxClaimedDate, almanaxBuff, almatokens, alignment, alignmentLevel, alignmentXp, alignmentDailyOrder
dep_array_find = "alignmentDailyOrder]);"
content = content.replace(dep_array_find, "alignmentDailyOrder, zoneControl]);")

# 4. Connect loading logic in loadIdleCharacters
# Search for setAlignmentDailyOrder(char.friends.alignmentDailyOrder || null);
load_logic_find = "setAlignmentDailyOrder(char.friends.alignmentDailyOrder || null);"
content = content.replace(
    load_logic_find,
    load_logic_find + "\n      if (char.friends.zoneControl) {\n        setZoneControl(char.friends.zoneControl);\n      } else {\n        setZoneControl({ astrub_forest: 50, astrub_fields: 50, astrub_mines: 50, jelly_peninsula: 50, frozen_peaks: 50 });\n      }"
)

# Also in the reset / fallback block:
reset_logic_find = """      setAlignmentLevel(1);
      setAlignmentXp(0);
      setAlignmentDailyOrder(null);"""
content = content.replace(
    reset_logic_find,
    reset_logic_find + "\n      setZoneControl({ astrub_forest: 50, astrub_fields: 50, astrub_mines: 50, jelly_peninsula: 50, frozen_peaks: 50 });"
)

# 5. Connect gather completion to shift zone control and double yield
# Let's inspect the gather tick logic around lines 3810-3840.
# We will search for: const doubleYieldChance = (masteryLvl - 1) * 0.005;
gather_double_find = "const doubleYieldChance = (masteryLvl - 1) * 0.005;"
gather_double_replacement = """const gatherZoneId = getZoneIdForGather(activeGatherId);
          const isFactionZoneControlled = (alignment === 'bonta' && (zoneControl[gatherZoneId] || 50) > 50) || (alignment === 'brakmar' && (zoneControl[gatherZoneId] || 50) < 50);
          const doubleYieldChance = ((masteryLvl - 1) * 0.005) + (isFactionZoneControlled ? 0.15 : 0.0);"""

content = content.replace(gather_double_find, gather_double_replacement)

# Also let's update the control percentage when gathering is completed.
set_inv_gather_find = "setInventory(inv => {"
gather_block_start = content.find("setGatherProgress(prev => {")
# let's locate the setInventory within that block
set_inv_within_gather = content.find(set_inv_gather_find, gather_block_start)
shift_control_gather = """if (alignment !== 'neutral') {
            setZoneControl(prev => {
              const currentVal = prev[gatherZoneId] || 50;
              const shift = alignment === 'bonta' ? 0.2 : -0.2;
              const newVal = Math.max(0, Math.min(100, currentVal + shift));
              return { ...prev, [gatherZoneId]: newVal };
            });
          }
          setInventory(inv => {"""

content = content.replace(set_inv_gather_find, shift_control_gather, 1)

# 6. Apply Faction Conquest bonuses in combat
combat_prospecting_find = "const baseProspecting = (1 + shopUpgrades.prospectingMultiplier * 0.15) * (1 + computedStats.mp * 0.10) * prestigeProspectingMult * (1 + (computedStats.luckDropRate || 0)) * masteryProspectingMult;"
combat_prospecting_replacement = """const combatZoneId = activePrismZone || getZoneIdForCombat(selectedZone);
    const isFactionCombatZoneControlled = (alignment === 'bonta' && (zoneControl[combatZoneId] || 50) > 50) || (alignment === 'brakmar' && (zoneControl[combatZoneId] || 50) < 50);
    const baseProspecting = (1 + shopUpgrades.prospectingMultiplier * 0.15) * (1 + computedStats.mp * 0.10) * prestigeProspectingMult * (1 + (computedStats.luckDropRate || 0)) * masteryProspectingMult * (isFactionCombatZoneControlled && combatZoneId === 'jelly_peninsula' ? 1.15 : 1.0);"""

content = content.replace(combat_prospecting_find, combat_prospecting_replacement)

combat_xp_find = "const baseFinalXp = Math.round(monster.xpReward * xpScale);"
combat_xp_replacement = """const baseFinalXp = Math.round(monster.xpReward * xpScale * (isFactionCombatZoneControlled && combatZoneId === 'frozen_peaks' ? 1.15 : 1.0));"""
content = content.replace(combat_xp_find, combat_xp_replacement)

# C. Shift control on combat win & handle Prism victory:
monster_defeated_order_check = "if (alignmentDailyOrder && alignmentDailyOrder.targetType === 'hunt'"
prism_victory_handler = """if (alignment !== 'neutral') {
      const zoneId = activePrismZone || getZoneIdForCombat(selectedZone);
      setZoneControl(prev => {
        const currentVal = prev[zoneId] || 50;
        const shift = alignment === 'bonta' ? (activePrismZone ? 10.0 : 0.2) : (activePrismZone ? -10.0 : -0.2);
        const newVal = Math.max(0, Math.min(100, currentVal + shift));
        return { ...prev, [zoneId]: newVal };
      });
      if (activePrismZone) {
        // Complete Prism battle rewards
        const rankXpGained = 150 + alignmentLevel * 15;
        const almatokensGained = 10;
        setAlignmentXp(prev => prev + rankXpGained);
        setAlmatokens(prev => prev + almatokensGained);
        addLog(`🛡️ Territory War Victory! Secured +10% control of ${getZoneName(activePrismZone)} for your faction! (+${rankXpGained} Rank XP, +${almatokensGained} Almatokens)`, 'success');
        setActivePrismZone(null);
      }
    }
    if (alignmentDailyOrder && alignmentDailyOrder.targetType === 'hunt'"""

content = content.replace(monster_defeated_order_check, prism_victory_handler)

# 7. Also handle case of player losing or escaping combat when in a Prism battle:
# Search for: setIsRecovering(true);\n    setRecoveryProgress(0);
player_defeated_find = "setIsRecovering(true);\n    setRecoveryProgress(0);"
content = content.replace(player_defeated_find, player_defeated_find + "\n    if (activePrismZone) {\n      addLog(`🛡️ Territory War Defeat! Failed to secure the Prism in ${getZoneName(activePrismZone)}!`, 'defeat');\n      setActivePrismZone(null);\n    }")

# And for escape/run away:
escape_combat_find = "const handleEscapeCombat = () => {"
content = content.replace(escape_combat_find, escape_combat_find + "\n    if (activePrismZone) {\n      addLog(`🛡️ Escaped Territory War Prism battle!`, 'info');\n      setActivePrismZone(null);\n    }")

# 8. Define spawnMonster Prism Warden template logic:
spawn_monster_template_find = "template = MONSTERS[selectedZone];"
spawn_monster_prism_logic = """if (activePrismZone) {
      const zoneLevelMap: Record<string, { level: number; hp: number; damage: number }> = {
        'astrub_forest': { level: 20, hp: 600, damage: 45 },
        'astrub_fields': { level: 35, hp: 1200, damage: 75 },
        'astrub_mines': { level: 50, hp: 2400, damage: 130 },
        'jelly_peninsula': { level: 65, hp: 4500, damage: 240 },
        'frozen_peaks': { level: 85, hp: 9000, damage: 480 },
      };
      const stats = zoneLevelMap[activePrismZone] || { level: 20, hp: 500, damage: 40 };
      const enemyFaction = alignment === 'bonta' ? 'Brakmar' : 'Bonta';
      const emoji = alignment === 'bonta' ? '👹' : '🕊️';
      template = {
        type: 'prism_guard',
        name: `${enemyFaction} Prism Warden`,
        level: stats.level,
        maxHp: stats.hp,
        hp: stats.hp,
        damageMin: Math.round(stats.damage * 0.8),
        damageMax: Math.round(stats.damage * 1.2),
        xpReward: Math.round(180 * Math.pow(stats.level, 1.8)),
        goldReward: stats.level * 60,
        img: alignment === 'bonta' ? sacrierImg : iopImg, // enemy faction representation
        avatar: emoji,
        color: alignment === 'bonta' ? '#ef4444' : '#60a5fa',
        drops: [
          { item: 'kamas', chance: 1.0, qty: [stats.level * 40, stats.level * 80] }
        ]
      } as any;
    } else {
      template = MONSTERS[selectedZone];
    }"""

content = content.replace(spawn_monster_template_find, spawn_monster_prism_logic)

# 9. Prism battle launch handler:
join_faction_find = "const joinFaction = (faction: 'bonta' | 'brakmar') => {"
prism_battle_launcher = """  const handleAttackPrism = (zoneId: string) => {
    if (alignment === 'neutral') return;
    if (activeMonster) {
      alert("Finish your current combat first!");
      return;
    }
    if (isRecovering) {
      alert("Recovering from defeat... Please wait.");
      return;
    }
    setActivePrismZone(zoneId);
    // Spawns the monster warden
    const zoneLevelMap: Record<string, { level: number; hp: number; damage: number }> = {
      'astrub_forest': { level: 20, hp: 600, damage: 45 },
      'astrub_fields': { level: 35, hp: 1200, damage: 75 },
      'astrub_mines': { level: 50, hp: 2400, damage: 130 },
      'jelly_peninsula': { level: 65, hp: 4500, damage: 240 },
      'frozen_peaks': { level: 85, hp: 9000, damage: 480 },
    };
    const stats = zoneLevelMap[zoneId] || { level: 20, hp: 500, damage: 40 };
    const enemyFaction = alignment === 'bonta' ? 'Brakmar' : 'Bonta';
    const emoji = alignment === 'bonta' ? '👹' : '🕊️';
    const newMonster = {
      type: 'prism_guard',
      name: `${enemyFaction} Prism Warden`,
      level: stats.level,
      maxHp: stats.hp,
      hp: stats.hp,
      damageMin: Math.round(stats.damage * 0.8),
      damageMax: Math.round(stats.damage * 1.2),
      xpReward: Math.round(180 * Math.pow(stats.level, 1.8)),
      goldReward: stats.level * 60,
      img: alignment === 'bonta' ? sacrierImg : iopImg,
      avatar: emoji,
      color: alignment === 'bonta' ? '#ef4444' : '#60a5fa',
      drops: [
        { item: 'kamas', chance: 1.0, qty: [stats.level * 40, stats.level * 80] }
      ]
    };
    setActiveMonster(newMonster);
    activeMonsterRef.current = newMonster;
    setChallengeTurns(0);
    setLastSpellCast('');
    addLog(`🛡️ Territory War Prism Battle! Attacking the ${enemyFaction} Prism in ${getZoneName(zoneId)} (Lvl ${stats.level})!`, 'info');
    setScreen('game'); // redirect to combat view
  };

"""

content = content.replace(join_faction_find, prism_battle_launcher + "\n" + join_faction_find)

# 10. Write the changes back to App.tsx
with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("App.tsx patched successfully with Faction Conquest backend logic!")
