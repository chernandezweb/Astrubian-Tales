import React, { useState, useEffect } from 'react';
import { CLASSES } from '../game/Classes';

interface ExploreTabProps {
  charClass: string;
  charLevel: number;
  selectedZone: number;
  activeMonster: any;
  isRecovering: boolean;
  addLog: (msg: string, type?: 'info' | 'success' | 'warning' | 'danger') => void;
  gainGold: (g: number) => void;
  gainResource: (resId: string, qty: number) => void;
  addEquipmentLoot: (itemId: string) => void;
  startExploreCombat: (isArchmonster: boolean) => void;
  gainProfessionXp?: (prof: string, xp: number) => void;
  addSpellShards?: (qty: number) => void;
}

type TileType =
  | 'grass'
  | 'tall_grass'
  | 'tree'
  | 'water'
  | 'rock'
  | 'chest'
  | 'npc'
  | 'monster'
  | 'wheat'
  | 'wood_node'
  | 'ore_node'
  | 'fish_node'
  | 'sunflower_node';

interface Tile {
  type: TileType;
  collected?: boolean;
}

const MAP_SIZE = 30;

const TILE_ICONS: Record<TileType, string> = {
  grass: '🟩',
  tall_grass: '🌿',
  tree: '🌲',
  water: '🌊',
  rock: '🪨',
  chest: '🎁',
  npc: '🧑',
  monster: '👾',
  wheat: '🌾',
  wood_node: '🪵',
  ore_node: '💎',
  fish_node: '🐟',
  sunflower_node: '🌻',
};



export const ExploreTab: React.FC<ExploreTabProps> = ({
  charClass,
  charLevel,
  selectedZone,
  activeMonster,
  isRecovering,
  addLog,
  gainGold,
  gainResource,
  addEquipmentLoot,
  startExploreCombat,
  gainProfessionXp,
  addSpellShards,
}) => {
  const [playerPos, setPlayerPos] = useState({ x: 15, y: 15 });
  const [mapData, setMapData] = useState<Tile[][]>([]);
  const [dialogue, setDialogue] = useState<string>('Use WASD/Arrows or the D-Pad to explore Astrub!');
  const [screenFlash, setScreenFlash] = useState<boolean>(false);
  const [blessingActive, setBlessingActive] = useState<boolean>(false);

  // Procedurally generate the 30x30 map
  useEffect(() => {
    const grid: Tile[][] = [];
    for (let y = 0; y < MAP_SIZE; y++) {
      const row: Tile[] = [];
      for (let x = 0; x < MAP_SIZE; x++) {
        // Border trees/water obstacles
        if (x === 0 || y === 0 || x === MAP_SIZE - 1 || y === MAP_SIZE - 1) {
          row.push({ type: Math.random() < 0.6 ? 'tree' : 'water' });
          continue;
        }

        // Safe starting zone (middle area)
        if (Math.abs(x - 15) < 3 && Math.abs(y - 15) < 3) {
          row.push({ type: 'grass' });
          continue;
        }

        const rand = Math.random();
        if (rand < 0.12) {
          row.push({ type: 'tree' });
        } else if (rand < 0.17) {
          row.push({ type: 'rock' });
        } else if (rand < 0.22) {
          row.push({ type: 'water' });
        } else if (rand < 0.32) {
          row.push({ type: 'tall_grass' });
        } else if (rand < 0.34) {
          row.push({ type: 'wheat' });
        } else if (rand < 0.35) {
          row.push({ type: 'wood_node' });
        } else if (rand < 0.36) {
          row.push({ type: 'ore_node' });
        } else if (rand < 0.37) {
          row.push({ type: 'fish_node' });
        } else if (rand < 0.38) {
          row.push({ type: 'sunflower_node' });
        } else if (rand < 0.40) {
          row.push({ type: 'monster' });
        } else if (rand < 0.41) {
          row.push({ type: 'chest' });
        } else if (rand < 0.42) {
          row.push({ type: 'npc' });
        } else {
          row.push({ type: 'grass' });
        }
      }
      grid.push(row);
    }

    // Force place some NPCs and Chests nearby
    grid[13][13] = { type: 'npc' };
    grid[17][16] = { type: 'chest' };
    grid[14][16] = { type: 'monster' };

    setMapData(grid);
  }, []);

  const movePlayer = (dx: number, dy: number) => {
    // Blocks moving if in combat or recovering
    if (activeMonster || isRecovering) return;

    const nextX = playerPos.x + dx;
    const nextY = playerPos.y + dy;

    // Boundary check
    if (nextX < 0 || nextX >= MAP_SIZE || nextY < 0 || nextY >= MAP_SIZE) return;

    const targetTile = mapData[nextY][nextX];
    if (!targetTile) return;

    // Obstacle check
    if (targetTile.type === 'tree' || targetTile.type === 'rock' || targetTile.type === 'water') {
      setDialogue("Ouch! You bumped into an obstacle.");
      return;
    }

    // Process movement
    setPlayerPos({ x: nextX, y: nextY });
    setDialogue('Exploring the lands...');

    // Interactions
    if (targetTile.type === 'chest') {
      triggerChest(nextX, nextY);
    } else if (
      targetTile.type === 'wheat' ||
      targetTile.type === 'wood_node' ||
      targetTile.type === 'ore_node' ||
      targetTile.type === 'fish_node' ||
      targetTile.type === 'sunflower_node'
    ) {
      triggerGather(targetTile.type, nextX, nextY);
    } else if (targetTile.type === 'npc') {
      triggerNPC();
    } else if (targetTile.type === 'monster') {
      triggerMonsterCombat(nextX, nextY);
    } else if (targetTile.type === 'tall_grass') {
      // 8% chance of random tall grass encounter
      if (Math.random() < 0.08) {
        triggerTallGrassCombat();
      }
    }
  };

  // Chest loot reward
  const triggerChest = (x: number, y: number) => {
    // 1. Gold
    const goldGained = Math.floor(Math.random() * 800) + 500;
    gainGold(goldGained);

    // 2. Spell shards
    const shardsGained = Math.floor(Math.random() * 2) + 1;
    if (addSpellShards) {
      addSpellShards(shardsGained);
    }

    // 3. Dungeon key (30% chance)
    let keyName = '';
    let keyId = '';
    if (Math.random() < 0.3) {
      const keys = [
        { id: 'tofu_dungeon_key', name: 'Tofu Dungeon Key' },
        { id: 'gobball_dungeon_key', name: 'Gobball Dungeon Key' },
        { id: 'bouftou_dungeon_key', name: 'Royal Gobball Key' },
        { id: 'crackler_dungeon_key', name: 'Crackler Key' },
      ];
      const selectedKey = keys[Math.floor(Math.random() * keys.length)];
      gainResource(selectedKey.id, 1);
      keyName = ` & 1x ${selectedKey.name}`;
      keyId = selectedKey.id;
    }

    // 4. Rare equipment (5% chance)
    let equipText = '';
    if (Math.random() < 0.05) {
      // List of cool equipment recipe bases or direct drops
      const equips = ['bouftou_hat', 'bouftou_cloak', 'tofu_ring', 'tofu_boots', 'prespic_hat', 'prespic_cloak'];
      const eq = equips[Math.floor(Math.random() * equips.length)];
      addEquipmentLoot(eq);
      equipText = ` & a rare equipment!`;
    }

    addLog(`🎁 Explorer Chest: Found +${goldGained} Gold, +${shardsGained} Spell Shards${keyName}${equipText}!`, 'success');
    setDialogue(`Opened a chest! Received +${goldGained} Gold, +${shardsGained} Spell Shards${keyName}${equipText}!`);

    // Flash screen
    setScreenFlash(true);
    setTimeout(() => setScreenFlash(false), 150);

    // Clear tile
    setMapData((prev) => {
      const copy = prev.map((row) => [...row]);
      copy[y][x] = { type: 'grass' };
      return copy;
    });
  };

  // Resource gather node
  const triggerGather = (
    type: 'wheat' | 'wood_node' | 'ore_node' | 'fish_node' | 'sunflower_node',
    x: number,
    y: number
  ) => {
    const qty = Math.floor(Math.random() * 3) + 2; // 2 to 4
    let resId = '';
    let masteryId = '';
    let name = '';

    if (type === 'wheat') {
      resId = 'wheat';
      masteryId = 'wheat';
      name = 'Wheat';
    } else if (type === 'wood_node') {
      resId = 'wood';
      masteryId = 'wood';
      name = 'Ash Wood';
    } else if (type === 'ore_node') {
      resId = 'iron';
      masteryId = 'iron';
      name = 'Iron Ore';
    } else if (type === 'fish_node') {
      resId = 'fish';
      masteryId = 'fish';
      name = 'Astrub Gudgeon';
    } else if (type === 'sunflower_node') {
      resId = 'sunflower_seed';
      masteryId = 'sunflower_seed';
      name = 'Sunflower Seeds';
    }

    if (resId) {
      gainResource(resId, qty);
      if (gainProfessionXp) {
        gainProfessionXp(masteryId, 15);
      }
      addLog(`🌾 Explorer: Gathered ${qty}x ${name}! (+15 Profession XP)`, 'success');
      setDialogue(`Gathered some fresh ${name}! (+${qty} ${name})`);
    }

    // Clear tile
    setMapData((prev) => {
      const copy = prev.map((row) => [...row]);
      copy[y][x] = { type: 'grass' };
      return copy;
    });
  };

  // NPC Interactions
  const triggerNPC = () => {
    const lines = [
      "Iop Elder: Hello adventurer! Stay strong, keep grinding!",
      "Sadida Alchemist: The trees whisper that a rare Archmonster is near...",
      "Cra Hunter: Keep exploring! Finding monsters in 2D gives +30% XP & Drops!",
      "Enutrof Miner: Search the coordinates. Chests contain Kamas and Key drops!",
      "Xelor Mage: Let me warp you with a brief blessing! I grant you my spell strength!",
    ];
    const line = lines[Math.floor(Math.random() * lines.length)];
    setDialogue(line);

    // 25% chance to get a small Kama gift or blessing
    if (Math.random() < 0.25) {
      const gift = Math.floor(Math.random() * 150) + 100;
      gainGold(gift);
      setDialogue(`${line} (Gifted +${gift} Kamas!)`);
      addLog(`🧑 NPC Gift: Received +${gift} Kamas!`, 'success');
    } else if (!blessingActive) {
      setBlessingActive(true);
      setDialogue(`${line} (Blessed: +15% Damage on next explore combat!)`);
      addLog(`🧑 NPC Blessing: You feel stronger! (+15% Damage next fight)`, 'info');
    }
  };

  // Wandering monster combat
  const triggerMonsterCombat = (x: number, y: number) => {
    // 15% chance of Archmonster
    const isArch = Math.random() < 0.15;
    
    // Clear the wandering monster tile
    setMapData((prev) => {
      const copy = prev.map((row) => [...row]);
      copy[y][x] = { type: 'grass' };
      return copy;
    });

    startExploreCombat(isArch);
    setBlessingActive(false);
  };

  // Tall grass random combat
  const triggerTallGrassCombat = () => {
    const isArch = Math.random() < 0.15;
    startExploreCombat(isArch);
    setBlessingActive(false);
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeMonster || isRecovering) return;

      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        movePlayer(0, -1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        movePlayer(0, 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        movePlayer(-1, 0);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        movePlayer(1, 0);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playerPos, mapData, activeMonster, isRecovering]);

  // Viewport calculation (9x9 grid centered on the player)
  const VIEW_RADIUS = 4;
  const renderRows = [];

  if (mapData.length > 0) {
    for (let y = playerPos.y - VIEW_RADIUS; y <= playerPos.y + VIEW_RADIUS; y++) {
      const rowTiles = [];
      for (let x = playerPos.x - VIEW_RADIUS; x <= playerPos.x + VIEW_RADIUS; x++) {
        if (y < 0 || y >= MAP_SIZE || x < 0 || x >= MAP_SIZE) {
          rowTiles.push(
            <div
              key={`${x}-${y}`}
              style={{
                width: '38px',
                height: '38px',
                background: '#090d16',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.2rem',
                border: '1px solid rgba(255,255,255,0.01)',
              }}
            >
              ⬛
            </div>
          );
        } else if (x === playerPos.x && y === playerPos.y) {
          const classImage = CLASSES[charClass.toLowerCase()]?.img || '';
          rowTiles.push(
            <div
              key={`${x}-${y}`}
              style={{
                width: '38px',
                height: '38px',
                background: 'rgba(234, 179, 8, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10,
                border: '2px solid var(--c-gold)',
                borderRadius: '50%',
                boxShadow: '0 0 10px rgba(234, 179, 8, 0.45)',
                animation: 'pulse 1.8s infinite alternate',
                overflow: 'hidden',
              }}
            >
              {classImage ? (
                <img
                  src={classImage}
                  alt={charClass}
                  style={{
                    width: '32px',
                    height: '32px',
                    objectFit: 'contain',
                    borderRadius: '50%',
                  }}
                />
              ) : (
                '🧙'
              )}
            </div>
          );
        } else {
          const tile = mapData[y][x];
          // Styled backgrounds for better aesthetic
          let bg = 'rgba(0,0,0,0.2)';
          if (tile.type === 'grass') bg = 'rgba(16, 185, 129, 0.08)';
          else if (tile.type === 'tall_grass') bg = 'rgba(22, 163, 74, 0.15)';
          else if (tile.type === 'tree') bg = 'rgba(6, 78, 59, 0.12)';
          else if (tile.type === 'water') bg = 'rgba(29, 78, 216, 0.12)';
          else if (tile.type === 'rock') bg = 'rgba(75, 85, 99, 0.12)';

          rowTiles.push(
            <div
              key={`${x}-${y}`}
              style={{
                width: '38px',
                height: '38px',
                background: bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.25rem',
                border: '1px solid rgba(255,255,255,0.03)',
              }}
            >
              {TILE_ICONS[tile.type]}
            </div>
          );
        }
      }
      renderRows.push(
        <div key={y} style={{ display: 'flex' }}>
          {rowTiles}
        </div>
      );
    }
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: '24px',
        width: '100%',
        justifyContent: 'center',
        padding: '10px 0',
      }}
    >
      {/* LEFT COLUMN: THE GRID MAP */}
      <div
        className="glass-panel"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '16px',
          background: 'rgba(15, 23, 42, 0.35)',
          border: '1px solid var(--c-border)',
          borderRadius: '16px',
          gap: '14px',
          maxWidth: '380px',
          boxSizing: 'border-box',
          width: '100%',
        }}
      >
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#86efac' }}>🗺️ Explore Astrub</span>
            <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)' }}>Use WASD / Arrows / D-pad</span>
          </div>
          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '4px 10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <span style={{ fontSize: '0.7rem', color: 'var(--c-gold)', fontFamily: 'monospace' }}>
              X: {playerPos.x} Y: {playerPos.y}
            </span>
          </div>
        </div>

        {/* MAP CONTAINER */}
        <div
          style={{
            background: '#090d16',
            border: '2px solid rgba(255,255,255,0.06)',
            borderRadius: '12px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            opacity: screenFlash ? 0.3 : 1,
            transition: 'opacity 0.05s ease',
          }}
        >
          {renderRows}
        </div>

        {/* ON-SCREEN SLEEK D-PAD CONTROLS */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '4px',
            marginTop: '5px',
          }}
        >
          {/* UP */}
          <button
            onClick={() => movePlayer(0, -1)}
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '8px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#fff',
              fontSize: '1rem',
              fontWeight: 'bold',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background 0.2s',
            }}
            onMouseDown={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
            onMouseUp={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
          >
            ▲
          </button>

          {/* LEFT / CENTER / RIGHT */}
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <button
              onClick={() => movePlayer(-1, 0)}
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#fff',
                fontSize: '1rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background 0.2s',
              }}
              onMouseDown={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
              onMouseUp={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
            >
              ◀
            </button>
            <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.1)' }} />
            <button
              onClick={() => movePlayer(1, 0)}
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#fff',
                fontSize: '1rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background 0.2s',
              }}
              onMouseDown={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
              onMouseUp={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
            >
              ▶
            </button>
          </div>

          {/* DOWN */}
          <button
            onClick={() => movePlayer(0, 1)}
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '8px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#fff',
              fontSize: '1rem',
              fontWeight: 'bold',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background 0.2s',
            }}
            onMouseDown={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
            onMouseUp={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
          >
            ▼
          </button>
        </div>
      </div>

      {/* RIGHT COLUMN: LEGEND & BUFFS PANEL */}
      <div
        className="glass-panel"
        style={{
          flex: 1,
          minWidth: '280px',
          maxWidth: '420px',
          display: 'flex',
          flexDirection: 'column',
          padding: '20px',
          background: 'rgba(15, 23, 42, 0.35)',
          border: '1px solid var(--c-border)',
          borderRadius: '16px',
          gap: '16px',
        }}
      >
        <div>
          <h4 style={{ margin: '0 0 6px 0', fontSize: '1rem', color: 'var(--c-gold)' }}>🗺️ Exploration Log</h4>
          <div
            style={{
              background: '#090d16',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: '8px',
              padding: '10px 14px',
              color: '#86efac',
              fontFamily: 'monospace',
              fontSize: '0.8rem',
              lineHeight: '1.4',
              minHeight: '65px',
            }}
          >
            {dialogue}
          </div>
        </div>

        {/* ACTIVE BLESSING */}
        {blessingActive && (
          <div
            style={{
              background: 'rgba(168, 85, 247, 0.08)',
              border: '1px solid rgba(168, 85, 247, 0.3)',
              borderRadius: '8px',
              padding: '8px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              animation: 'pulse 1.8s infinite alternate',
            }}
          >
            <span style={{ fontSize: '1rem' }}>🔮</span>
            <span style={{ fontSize: '0.72rem', color: '#c084fc', fontWeight: 'bold' }}>
              ELDER BLESSING ACTIVE (+15% Damage next fight)
            </span>
          </div>
        )}

        {/* INCENTIVES BOX */}
        <div
          style={{
            background: 'rgba(234, 179, 8, 0.05)',
            border: '1px solid rgba(234, 179, 8, 0.25)',
            borderRadius: '8px',
            padding: '10px 14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
          }}
        >
          <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>🎁 Why Explore Mode?</span>
          <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '0.7rem', color: 'var(--c-text-muted)', lineHeight: '1.5' }}>
            <li>🗺️ **+30% Combat XP & Drops** on all fights.</li>
            <li>👑 **15% Archmonster Chance** (3x XP, drops & Kamas!).</li>
            <li>🎁 **Golden Chests** containing Kamas, dungeon keys, and items.</li>
            <li>🌾 **Immediate Profession nodes** yielding items + profession XP.</li>
          </ul>
        </div>

        {/* MAP LEGEND */}
        <div>
          <h4 style={{ margin: '0 0 8px 0', fontSize: '0.8rem', color: 'var(--c-gold)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Map Legend
          </h4>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '8px 16px',
            }}
          >
            {[
              { icon: '🟩', label: 'Grass (Safe)' },
              { icon: '🌿', label: 'Tall Grass (Encounter)' },
              { icon: '👾', label: 'Wandering Mob' },
              { icon: '🎁', label: 'Golden Chest' },
              { icon: '🌾', label: 'Wheat Node' },
              { icon: '🪵', label: 'Wood Node' },
              { icon: '💎', label: 'Ore Node' },
              { icon: '🐟', label: 'Fish Node' },
              { icon: '🌻', label: 'Sunflower' },
              { icon: '🧑', label: 'NPC (Blessings)' },
            ].map((item, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1rem', width: '20px', textAlign: 'center' }}>{item.icon}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          from { box-shadow: 0 0 6px rgba(34, 197, 94, 0.3); }
          to { box-shadow: 0 0 14px rgba(34, 197, 94, 0.6); }
        }
      `}</style>
    </div>
  );
};
