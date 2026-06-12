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
  const [hadMonster, setHadMonster] = useState(false);

  // Procedurally generate the 30x30 map on mount
  useEffect(() => {
    const grid: Tile[][] = [];
    for (let y = 0; y < MAP_SIZE; y++) {
      const row: Tile[] = [];
      for (let x = 0; x < MAP_SIZE; x++) {
        // Border obstacles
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

  // Monitor combat ending to trigger respawns and clear the player's tile
  useEffect(() => {
    if (activeMonster) {
      setHadMonster(true);
    } else if (hadMonster && !activeMonster) {
      setHadMonster(false);
      
      // 1. Clear player's current tile to grass (so they don't immediately trigger another fight)
      setMapData((prev) => {
        if (prev.length === 0) return prev;
        const copy = prev.map((row) => [...row]);
        if (copy[playerPos.y]?.[playerPos.x]) {
          copy[playerPos.y][playerPos.x] = { type: 'grass' };
        }
        return copy;
      });

      // 2. Respawn entities on the map
      respawnMapEntities();
    }
  }, [activeMonster, hadMonster, playerPos]);

  // Entity respawner function
  const respawnMapEntities = () => {
    setMapData((prev) => {
      if (prev.length === 0) return prev;
      return prev.map((row, y) =>
        row.map((tile, x) => {
          // Keep starting zone clear
          if (Math.abs(x - 15) < 3 && Math.abs(y - 15) < 3) {
            return tile;
          }
          // Don't overwrite the player's current position
          if (x === playerPos.x && y === playerPos.y) {
            return { type: 'grass' };
          }
          // Only respawn on standard grass tiles
          if (tile.type === 'grass') {
            const rand = Math.random();
            if (rand < 0.05) {
              return { type: 'tall_grass' };
            } else if (rand < 0.02) {
              return { type: 'monster' };
            } else if (rand < 0.008) {
              return { type: 'chest' };
            } else if (rand < 0.012) {
              const nodes: TileType[] = ['wheat', 'wood_node', 'ore_node', 'fish_node', 'sunflower_node'];
              const selectedNode = nodes[Math.floor(Math.random() * nodes.length)];
              return { type: selectedNode };
            }
          }
          return tile;
        })
      );
    });
  };

  const movePlayer = (dx: number, dy: number) => {
    if (activeMonster || isRecovering) return;

    const nextX = playerPos.x + dx;
    const nextY = playerPos.y + dy;

    if (nextX < 0 || nextX >= MAP_SIZE || nextY < 0 || nextY >= MAP_SIZE) return;

    const targetTile = mapData[nextY][nextX];
    if (!targetTile) return;

    if (targetTile.type === 'tree' || targetTile.type === 'rock' || targetTile.type === 'water') {
      setDialogue("Ouch! You bumped into an obstacle.");
      return;
    }

    setPlayerPos({ x: nextX, y: nextY });
    setDialogue('Exploring the lands...');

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
      if (Math.random() < 0.08) {
        triggerTallGrassCombat();
      }
    }
  };

  const triggerChest = (x: number, y: number) => {
    const goldGained = Math.floor(Math.random() * 800) + 500;
    gainGold(goldGained);

    const shardsGained = Math.floor(Math.random() * 2) + 1;
    if (addSpellShards) {
      addSpellShards(shardsGained);
    }

    let keyName = '';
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
    }

    let equipText = '';
    if (Math.random() < 0.05) {
      const equips = ['bouftou_hat', 'bouftou_cloak', 'tofu_ring', 'tofu_boots', 'prespic_hat', 'prespic_cloak'];
      const eq = equips[Math.floor(Math.random() * equips.length)];
      addEquipmentLoot(eq);
      equipText = ` & a rare equipment!`;
    }

    addLog(`🎁 Explorer Chest: Found +${goldGained} Gold, +${shardsGained} Spell Shards${keyName}${equipText}!`, 'success');
    setDialogue(`Opened a chest! Received +${goldGained} Gold, +${shardsGained} Spell Shards${keyName}${equipText}!`);

    setScreenFlash(true);
    setTimeout(() => setScreenFlash(false), 150);

    setMapData((prev) => {
      const copy = prev.map((row) => [...row]);
      copy[y][x] = { type: 'grass' };
      return copy;
    });
  };

  const triggerGather = (
    type: 'wheat' | 'wood_node' | 'ore_node' | 'fish_node' | 'sunflower_node',
    x: number,
    y: number
  ) => {
    const qty = Math.floor(Math.random() * 3) + 2;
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

    setMapData((prev) => {
      const copy = prev.map((row) => [...row]);
      copy[y][x] = { type: 'grass' };
      return copy;
    });
  };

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

  const triggerMonsterCombat = (x: number, y: number) => {
    const isArch = Math.random() < 0.15;
    
    // Clear wandering monster tile immediately
    setMapData((prev) => {
      const copy = prev.map((row) => [...row]);
      copy[y][x] = { type: 'grass' };
      return copy;
    });

    startExploreCombat(isArch);
    setBlessingActive(false);
  };

  const triggerTallGrassCombat = () => {
    const isArch = Math.random() < 0.15;
    
    // Also temporarily clear this tall grass cell to safe grass to prevent sticky triggers
    setMapData((prev) => {
      const copy = prev.map((row) => [...row]);
      if (copy[playerPos.y]?.[playerPos.x]) {
        copy[playerPos.y][playerPos.x] = { type: 'grass' };
      }
      return copy;
    });

    startExploreCombat(isArch);
    setBlessingActive(false);
  };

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
          let bg = 'rgba(0,0,0,0.2)';
          if (tile.type === 'grass') bg = '#2e4a1a';
          else if (tile.type === 'tall_grass') bg = '#1d350f';
          else if (tile.type === 'tree') bg = '#0f260a';
          else if (tile.type === 'water') bg = '#0b2545';
          else if (tile.type === 'rock') bg = '#2f3136';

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
      {/* LEFT COLUMN: THE GRID MAP & FRAMED VIEWPORT */}
      <div
        className="glass-panel"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '20px',
          background: 'rgba(15, 23, 42, 0.35)',
          border: '1px solid var(--c-border)',
          borderRadius: '16px',
          gap: '16px',
          maxWidth: '400px',
          boxSizing: 'border-box',
          width: '100%',
        }}
      >
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '1rem', fontWeight: 'bold', color: '#86efac', fontFamily: 'Outfit, sans-serif' }}>🗺️ Explore Astrub</span>
            <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>Use WASD / Arrows / D-pad</span>
          </div>
          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '5px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--c-gold)', fontFamily: 'monospace' }}>
              X: {playerPos.x} Y: {playerPos.y}
            </span>
          </div>
        </div>

        {/* ORNATE STONE MAP FRAME */}
        <div className="map-border-wrapper">
          {/* Gold ornate corners */}
          <div className="map-corner map-corner-tl" />
          <div className="map-corner map-corner-tr" />
          <div className="map-corner map-corner-bl" />
          <div className="map-corner map-corner-br" />

          {/* Map rendering viewport */}
          <div
            style={{
              background: '#090d16',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
              opacity: screenFlash ? 0.3 : 1,
              transition: 'opacity 0.05s ease',
              borderRadius: '4px',
            }}
          >
            {renderRows}
          </div>
        </div>

        {/* ON-SCREEN STONE D-PAD CONTROLS */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px',
            marginTop: '8px',
          }}
        >
          {/* UP */}
          <button onClick={() => movePlayer(0, -1)} className="explore-dpad-btn">
            ▲
          </button>

          {/* LEFT / CENTER / RIGHT */}
          <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
            <button onClick={() => movePlayer(-1, 0)} className="explore-dpad-btn">
              ◀
            </button>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(0,0,0,0.4)', border: '1px dashed rgba(255,255,255,0.1)' }} />
            <button onClick={() => movePlayer(1, 0)} className="explore-dpad-btn">
              ▶
            </button>
          </div>

          {/* DOWN */}
          <button onClick={() => movePlayer(0, 1)} className="explore-dpad-btn">
            ▼
          </button>
        </div>
      </div>

      {/* RIGHT COLUMN: LEGEND & BUFFS PANEL */}
      <div
        className="glass-panel"
        style={{
          flex: 1,
          minWidth: '300px',
          maxWidth: '460px',
          display: 'flex',
          flexDirection: 'column',
          padding: '24px',
          background: 'rgba(15, 23, 42, 0.35)',
          border: '1px solid var(--c-border)',
          borderRadius: '16px',
          gap: '20px',
        }}
      >
        <div>
          <h4 style={{ margin: '0 0 8px 0', fontSize: '1.1rem', color: 'var(--c-gold)', fontFamily: 'Outfit, sans-serif', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            🗺️ Exploration Log
          </h4>
          <div
            style={{
              background: '#090d16',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: '8px',
              padding: '12px 16px',
              color: '#86efac',
              fontFamily: 'monospace',
              fontSize: '0.85rem',
              lineHeight: '1.4',
              minHeight: '65px',
              boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.5)',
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
              padding: '10px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              animation: 'pulse 1.8s infinite alternate',
            }}
          >
            <span style={{ fontSize: '1.1rem' }}>🔮</span>
            <span style={{ fontSize: '0.75rem', color: '#c084fc', fontWeight: 'bold', letterSpacing: '0.5px' }}>
              ELDER BLESSING ACTIVE (+15% Damage next fight)
            </span>
          </div>
        )}

        {/* INCENTIVES BOX */}
        <div
          style={{
            background: 'rgba(234, 179, 8, 0.05)',
            border: '1px solid rgba(234, 179, 8, 0.25)',
            borderRadius: '10px',
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.15)',
          }}
        >
          <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--c-gold)', letterSpacing: '0.5px' }}>🎁 Why Explore Mode?</span>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.75rem', color: 'var(--c-text-muted)', lineHeight: '1.6' }}>
            <li>🗺️ **+30% Combat XP & Drops** on all fights.</li>
            <li>👑 **15% Archmonster Chance** (3x XP, drops & Kamas!).</li>
            <li>🎁 **Golden Chests** containing Kamas, dungeon keys, and items.</li>
            <li>🌾 **Immediate Profession nodes** yielding items + profession XP.</li>
          </ul>
        </div>

        {/* MAP LEGEND */}
        <div>
          <h4 style={{ margin: '0 0 10px 0', fontSize: '0.85rem', color: 'var(--c-gold)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Map Legend
          </h4>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '10px 20px',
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
                <span style={{ fontSize: '1.1rem', width: '24px', textAlign: 'center' }}>{item.icon}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)' }}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        /* Map Frame wrapper with Stone border */
        .map-border-wrapper {
          position: relative;
          border: 8px solid #334155;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.6), inset 0 0 10px rgba(0,0,0,0.8);
          background: #020617;
          padding: 2px;
        }

        /* Gold corner brackets styling */
        .map-corner {
          position: absolute;
          width: 14px;
          height: 14px;
          border: 3px solid #fbbf24;
          z-index: 20;
          box-shadow: 0 0 4px rgba(251, 191, 36, 0.4);
        }
        .map-corner-tl { top: -4px; left: -4px; border-right: none; border-bottom: none; border-top-left-radius: 6px; }
        .map-corner-tr { top: -4px; right: -4px; border-left: none; border-bottom: none; border-top-right-radius: 6px; }
        .map-corner-bl { bottom: -4px; left: -4px; border-right: none; border-top: none; border-bottom-left-radius: 6px; }
        .map-corner-br { bottom: -4px; right: -4px; border-left: none; border-top: none; border-bottom-right-radius: 6px; }

        /* Sleek Stone D-Pad Button styling */
        .explore-dpad-btn {
          width: 46px;
          height: 46px;
          background: linear-gradient(135deg, #475569 0%, #1e293b 100%);
          border: 2px solid #0f172a;
          border-radius: 8px;
          color: #94a3b8;
          font-size: 1.1rem;
          cursor: pointer;
          box-shadow: inset 0 2px 3px rgba(255,255,255,0.1), 0 4px 6px rgba(0,0,0,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.1s ease;
        }
        .explore-dpad-btn:active {
          transform: translateY(2px);
          box-shadow: inset 0 2px 5px rgba(0,0,0,0.5), 0 1px 2px rgba(0,0,0,0.2);
          background: #0f172a;
          color: #fbbf24;
          border-color: #fbbf24;
        }

        @keyframes pulse {
          from { box-shadow: 0 0 6px rgba(234, 179, 8, 0.35); }
          to { box-shadow: 0 0 16px rgba(234, 179, 8, 0.7); }
        }
      `}</style>
    </div>
  );
};
