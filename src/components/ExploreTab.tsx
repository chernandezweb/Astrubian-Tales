import React, { useState, useEffect } from 'react';

interface ExploreTabProps {
  charClass: string;
  charLevel: number;
  addLog: (msg: string, type?: 'info' | 'success' | 'warning' | 'danger') => void;
  gainGold: (g: number) => void;
  gainResource: (resId: string, qty: number) => void;
}

type TileType = 'grass' | 'tall_grass' | 'tree' | 'water' | 'rock' | 'chest' | 'wheat' | 'npc';

interface Tile {
  type: TileType;
  collected?: boolean;
}

const MAP_SIZE = 25;

const TILE_ICONS: Record<TileType, string> = {
  grass: '🟩',
  tall_grass: '🌿',
  tree: '🌲',
  water: '🌊',
  rock: '🪨',
  chest: '🎁',
  wheat: '🌾',
  npc: '🧑',
};

const CLASS_AVATARS: Record<string, string> = {
  iop: '🗡️',
  cra: '🏹',
  sacrier: '🩸',
  enutrof: '⛏️',
  sram: '💀',
  xelor: '⏳',
  feca: '🛡️',
  osamodas: '🐉',
  eniripsa: '🧚',
  sadida: '🌲',
};

export const ExploreTab: React.FC<ExploreTabProps> = ({
  charClass,
  charLevel,
  addLog,
  gainGold,
  gainResource,
}) => {
  const [playerPos, setPlayerPos] = useState({ x: 12, y: 12 });
  const [mapData, setMapData] = useState<Tile[][]>([]);
  const [dialogue, setDialogue] = useState<string>('Use WASD/Arrows or the D-Pad to explore!');
  const [encounterActive, setEncounterActive] = useState<boolean>(false);
  const [encounterText, setEncounterText] = useState<string>('');
  const [screenFlash, setScreenFlash] = useState<boolean>(false);

  // Procedurally generate a static-looking map once
  useEffect(() => {
    const grid: Tile[][] = [];
    for (let y = 0; y < MAP_SIZE; y++) {
      const row: Tile[] = [];
      for (let x = 0; x < MAP_SIZE; x++) {
        // Border obstacles
        if (x === 0 || y === 0 || x === MAP_SIZE - 1 || y === MAP_SIZE - 1) {
          row.push({ type: 'tree' });
          continue;
        }

        // Safe starting zone
        if (Math.abs(x - 12) < 3 && Math.abs(y - 12) < 3) {
          row.push({ type: 'grass' });
          continue;
        }

        const rand = Math.random();
        if (rand < 0.15) {
          row.push({ type: 'tree' });
        } else if (rand < 0.22) {
          row.push({ type: 'rock' });
        } else if (rand < 0.28) {
          row.push({ type: 'water' });
        } else if (rand < 0.40) {
          row.push({ type: 'tall_grass' });
        } else if (rand < 0.43) {
          row.push({ type: 'wheat' });
        } else if (rand < 0.445) {
          row.push({ type: 'chest' });
        } else if (rand < 0.45) {
          row.push({ type: 'npc' });
        } else {
          row.push({ type: 'grass' });
        }
      }
      grid.push(row);
    }

    // Force place a couple of guaranteed NPCs
    grid[10][10] = { type: 'npc' };
    grid[15][14] = { type: 'npc' };

    setMapData(grid);
  }, []);

  const movePlayer = (dx: number, dy: number) => {
    if (encounterActive) return;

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
    setDialogue('Walking around Astrub...');

    // Interaction with the target tile
    if (targetTile.type === 'chest' && !targetTile.collected) {
      triggerChest(nextX, nextY);
    } else if (targetTile.type === 'wheat' && !targetTile.collected) {
      triggerWheat(nextX, nextY);
    } else if (targetTile.type === 'npc') {
      triggerNPC();
    } else if (targetTile.type === 'tall_grass') {
      // 8% chance of random encounter
      if (Math.random() < 0.08) {
        triggerEncounter();
      }
    }
  };

  const triggerChest = (x: number, y: number) => {
    const goldGained = Math.floor(Math.random() * 200) + 150;
    gainGold(goldGained);
    addLog(`🎁 Explorer Chest: Found +${goldGained} Gold!`, 'success');
    setDialogue(`Opened a chest! Received +${goldGained} Gold! 💎`);
    
    // Set tile to grass
    setMapData(prev => {
      const copy = [...prev];
      copy[y][x] = { type: 'grass' };
      return copy;
    });

    // Flash screen
    setScreenFlash(true);
    setTimeout(() => setScreenFlash(false), 150);
  };

  const triggerWheat = (x: number, y: number) => {
    const qty = Math.floor(Math.random() * 3) + 2;
    gainResource('wheat', qty);
    addLog(`🌾 Explorer: Gathered ${qty} Wheat!`, 'success');
    setDialogue(`Gathered some fresh wheat! (+${qty} Wheat)`);
    
    // Set tile to grass
    setMapData(prev => {
      const copy = [...prev];
      copy[y][x] = { type: 'grass' };
      return copy;
    });
  };

  const triggerNPC = () => {
    const lines = [
      "Iop Elder: Hello traveler! Stay strong and keep grinding!",
      "Sadida Herbalist: The trees are whisperings of a dark force...",
      "Cra Hunter: Keep an eye out for wild Tofus in the tall grass!",
      "Enutrof Merchant: Always search every chest you spot! Gold is life!",
      "Xelor Mage: Time moves slowly when you are idle... or does it?",
    ];
    const line = lines[Math.floor(Math.random() * lines.length)];
    setDialogue(line);
  };

  const triggerEncounter = () => {
    const monsters = ['Wild Tofu 🐥', 'Scary Gobball 🐑', 'Prespic 🦔', 'Larva 🐛'];
    const monsterName = monsters[Math.floor(Math.random() * monsters.length)];
    
    setEncounterActive(true);
    setEncounterText(`A wild ${monsterName} jumped out!`);
    
    // Flash screen retro style
    setScreenFlash(true);
    setTimeout(() => setScreenFlash(false), 100);
    setTimeout(() => setScreenFlash(true), 200);
    setTimeout(() => setScreenFlash(false), 300);

    setTimeout(() => {
      const playerWon = Math.random() < 0.90; // 90% win rate
      if (playerWon) {
        const goldReward = Math.floor(Math.random() * 50) + 20;
        gainGold(goldReward);
        addLog(`⚔️ Explorer Battle: Defeated ${monsterName}! Earned +${goldReward} Gold.`, 'success');
        setDialogue(`Defeated ${monsterName}! Earned +${goldReward} Gold.`);
      } else {
        setDialogue(`Fled from ${monsterName}! That was close!`);
      }
      setEncounterActive(false);
    }, 2500);
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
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
  }, [playerPos, mapData, encounterActive]);

  // Viewport calculation (renders a 9x9 area centered on the player)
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
                width: '32px',
                height: '32px',
                background: '#1e293b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.25rem',
              }}
            >
              ⬛
            </div>
          );
        } else if (x === playerPos.x && y === playerPos.y) {
          const avatar = CLASS_AVATARS[charClass.toLowerCase()] || '🧙';
          rowTiles.push(
            <div
              key={`${x}-${y}`}
              style={{
                width: '32px',
                height: '32px',
                background: '#86efac',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.4rem',
                zIndex: 10,
                border: '1px solid #22c55e',
                borderRadius: '4px',
              }}
            >
              {avatar}
            </div>
          );
        } else {
          const tile = mapData[y][x];
          rowTiles.push(
            <div
              key={`${x}-${y}`}
              style={{
                width: '32px',
                height: '32px',
                background: tile.type === 'grass' ? '#22c55e' : tile.type === 'tall_grass' ? '#16a34a' : '#064e3b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.25rem',
                border: '1px solid rgba(0,0,0,0.08)',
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
        flexDirection: 'column',
        alignItems: 'center',
        padding: '24px',
        background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.9) 100%)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '16px',
        gap: '20px',
        maxWidth: '480px',
        margin: '0 auto',
        width: '100%'
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ margin: '0 0 4px 0', fontSize: '1.3rem', color: '#86efac' }}>🎮 Game Boy Explorer</h2>
        <p style={{ margin: '0', fontSize: '0.8rem', color: 'var(--c-text-muted)' }}>Explore Astrub in 2D Retro Mode!</p>
      </div>

      {/* GAME BOY CASING */}
      <div
        style={{
          background: '#94a3b8',
          border: '6px solid #475569',
          borderRadius: '20px 20px 60px 20px',
          padding: '20px',
          boxShadow: 'inset 0 4px 6px rgba(255,255,255,0.2), 0 8px 16px rgba(0,0,0,0.4)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '15px',
          width: '100%',
          boxSizing: 'border-box'
        }}
      >
        {/* GAME BOY SCREEN FRAME */}
        <div
          style={{
            background: '#334155',
            border: '4px solid #1e293b',
            borderRadius: '10px',
            padding: '12px',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            boxSizing: 'border-box'
          }}
        >
          {/* THE SCREEN */}
          <div
            style={{
              width: '288px', // 9 tiles * 32px
              height: '288px',
              background: '#064e3b',
              border: '2px solid #022c22',
              borderRadius: '4px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              position: 'relative',
              filter: 'contrast(1.1) brightness(0.95)',
              opacity: screenFlash ? 0.3 : 1,
              transition: 'opacity 0.05s ease',
            }}
          >
            {encounterActive ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#022c22',
                  width: '100%',
                  height: '100%',
                  color: '#86efac',
                  fontFamily: 'monospace',
                  padding: '20px',
                  textAlign: 'center',
                  gap: '16px',
                  boxSizing: 'border-box'
                }}
              >
                <div style={{ fontSize: '3rem', animation: 'bounce 0.6s infinite alternate' }}>⚔️</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>BATTLE START!</div>
                <div style={{ fontSize: '0.85rem' }}>{encounterText}</div>
                <div style={{ width: '80%', height: '6px', background: '#064e3b', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', background: '#86efac', width: '100%', animation: 'shrink 2.5s linear' }} />
                </div>
              </div>
            ) : (
              renderRows
            )}
          </div>
        </div>

        {/* DIALOG BOX */}
        <div
          style={{
            background: '#0f172a',
            border: '3px solid #334155',
            borderRadius: '8px',
            padding: '10px',
            width: '100%',
            minHeight: '60px',
            color: '#86efac',
            fontFamily: 'monospace',
            fontSize: '0.8rem',
            lineHeight: '1.3',
            textAlign: 'left',
            boxSizing: 'border-box'
          }}
        >
          {dialogue}
        </div>

        {/* RETRO D-PAD & BUTTONS */}
        <div
          style={{
            display: 'flex',
            width: '100%',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '10px 10px 0 10px',
            boxSizing: 'border-box'
          }}
        >
          {/* CROSS D-PAD */}
          <div
            style={{
              position: 'relative',
              width: '100px',
              height: '100px',
            }}
          >
            <div style={{ position: 'absolute', top: '35px', left: '0', width: '100px', height: '30px', background: '#334155', borderRadius: '4px', boxShadow: '0 2px 4px rgba(0,0,0,0.3)' }} />
            <div style={{ position: 'absolute', top: '0', left: '35px', width: '30px', height: '100px', background: '#334155', borderRadius: '4px', boxShadow: '0 2px 4px rgba(0,0,0,0.3)' }} />
            <div style={{ position: 'absolute', top: '35px', left: '35px', width: '30px', height: '30px', background: '#1e293b' }} />

            <button
              onClick={() => movePlayer(0, -1)}
              style={{ position: 'absolute', top: '0', left: '35px', width: '30px', height: '35px', background: 'transparent', border: 'none', cursor: 'pointer' }}
              title="Up"
            />
            <button
              onClick={() => movePlayer(0, 1)}
              style={{ position: 'absolute', bottom: '0', left: '35px', width: '30px', height: '35px', background: 'transparent', border: 'none', cursor: 'pointer' }}
              title="Down"
            />
            <button
              onClick={() => movePlayer(-1, 0)}
              style={{ position: 'absolute', top: '35px', left: '0', width: '35px', height: '30px', background: 'transparent', border: 'none', cursor: 'pointer' }}
              title="Left"
            />
            <button
              onClick={() => movePlayer(1, 0)}
              style={{ position: 'absolute', top: '35px', right: '0', width: '35px', height: '30px', background: 'transparent', border: 'none', cursor: 'pointer' }}
              title="Right"
            />
          </div>

          {/* A & B BUTTONS */}
          <div style={{ display: 'flex', gap: '14px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
              <button
                onClick={() => movePlayer(0, 0)}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: '#991b1b',
                  border: '3px solid #7f1d1d',
                  cursor: 'pointer',
                  boxShadow: '0 4px 0 #7f1d1d, 0 4px 6px rgba(0,0,0,0.3)',
                }}
              />
              <span style={{ fontSize: '0.65rem', fontWeight: 'bold', color: '#334155' }}>B</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
              <button
                onClick={() => {
                  const tile = mapData[playerPos.y]?.[playerPos.x];
                  if (tile?.type === 'npc') {
                    triggerNPC();
                  } else {
                    setDialogue("Nothing to interact with here.");
                  }
                }}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: '#991b1b',
                  border: '3px solid #7f1d1d',
                  cursor: 'pointer',
                  boxShadow: '0 4px 0 #7f1d1d, 0 4px 6px rgba(0,0,0,0.3)',
                }}
              />
              <span style={{ fontSize: '0.65rem', fontWeight: 'bold', color: '#334155' }}>A</span>
            </div>
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
};
