import React, { useState, useEffect, useMemo, useRef } from 'react';
import { CLASSES } from '../game/Classes';
import { DUNGEONS } from '../game/Dungeons';
import tofuImg from '../assets/tofu.png';
import gobballImg from '../assets/gobball.png';
import sunflowerImg from '../assets/sunflower.png';
import wildPrespicImg from '../assets/wild_prespic.png';
import blopImg from '../assets/blop.png';
import cracklerImg from '../assets/crackler.png';
import kanigerImg from '../assets/kaniger.png';
import royalGobballImg from '../assets/royal-gobball.png';
import kokokoImg from '../assets/kokoko.png';
import moonImg from '../assets/moon.png';
import darkVladImg from '../assets/dark_vlad.png';
import grozillaImg from '../assets/grozilla.png';
import kraloveImg from '../assets/kralove.png';
import softOakImg from '../assets/soft_oak.png';
import kimboImg from '../assets/kimbo.png';
import royalCracklerImg from '../assets/royal_crackler.png';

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
  startExploreCombat: (isArchmonster: boolean, monsterType?: string) => void;
  gainProfessionXp?: (prof: string, xp: number) => void;
  addSpellShards?: (qty: number) => void;
  currentHp: number;
  maxHp: number;
  inventory: Record<string, number>;
  handleUseFood: (foodId: 'bread' | 'gudgeon_soup' | 'fried_gudgeon' | 'tofu_omelette' | 'prespic_bristle_stew') => void;
  setCurrentHp: React.Dispatch<React.SetStateAction<number>>;
  enterDungeon: (dungeonId: string) => void;
  // Quick-heal anti-spam: parent passes the live cooldown remaining (ms), how
  // many foods the player has eaten this fight, and the cap so the explore
  // pills can be greyed out and labelled correctly.
  foodCooldownRemainingMs: number;
  foodUsesThisCombat: number;
  maxFoodPerFight: number;
  // Called when the player clicks the ✕ in the top-right corner of the
  // fullscreen explore view. Parent should turn off Explore Mode.
  onExitExploreMode: () => void;
  // Character info bar (mirrors the home-page header pills).
  charName: string;
  xp: number;
  xpNeeded: number;
  gold: number;
  ap: number;
  mp: number;
  statPoints: number;
  prestigeLevel: number;
  activeTitleLabel: string | null; // Pre-resolved title display string (e.g. "Monster Archivist") or null
  manualFightStreak: number;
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
  | 'sunflower_node'
  | 'dungeon';

interface Tile {
  type: TileType;
  collected?: boolean;
}

interface RespawnEntity {
  type: TileType;
  respawnTime: number;
}

const MAP_SIZE = 15;

const ZONE_MOBS = {
  early: [
    { type: 'tofu', img: tofuImg },
    { type: 'gobball', img: gobballImg },
    { type: 'sunflower', img: sunflowerImg },
    { type: 'prespic', img: wildPrespicImg },
  ],
  mid: [
    { type: 'blop', img: blopImg },
    { type: 'crackler', img: cracklerImg },
    { type: 'kaniger', img: kanigerImg },
    { type: 'royal_gobball', img: royalGobballImg },
  ],
  late: [
    { type: 'kokoko', img: kokokoImg },
    { type: 'moon', img: moonImg },
    { type: 'dark_vlad', img: darkVladImg },
    { type: 'grozilla', img: grozillaImg },
  ],
  endgame: [
    { type: 'kralove', img: kraloveImg },
    { type: 'soft_oak', img: softOakImg },
    { type: 'kimbo', img: kimboImg },
    { type: 'royal_crackler', img: royalCracklerImg },
  ],
};

const isMapConnected = (map: Tile[][]): boolean => {
  const size = map.length;
  const visited = Array.from({ length: size }, () => Array(size).fill(false));
  let walkableCount = 0;
  
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tile = map[y][x];
      if (tile.type !== 'water' && tile.type !== 'tree' && tile.type !== 'rock') {
        walkableCount++;
      }
    }
  }

  const queue: { x: number; y: number }[] = [{ x: 7, y: 7 }];
  visited[7][7] = true;
  let visitedCount = 0;

  const dx = [1, -1, 0, 0];
  const dy = [0, 0, 1, -1];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    visitedCount++;

    for (let i = 0; i < 4; i++) {
      const nx = curr.x + dx[i];
      const ny = curr.y + dy[i];
      if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
        if (!visited[ny][nx]) {
          const nTile = map[ny][nx];
          if (nTile.type !== 'water' && nTile.type !== 'tree' && nTile.type !== 'rock') {
            visited[ny][nx] = true;
            queue.push({ x: nx, y: ny });
          }
        }
      }
    }
  }

  return visitedCount === walkableCount;
};

const generateInitialMap = (size: number): Tile[][] => {
  const map: Tile[][] = [];
  for (let y = 0; y < size; y++) {
    const row: Tile[] = [];
    for (let x = 0; x < size; x++) {
      if (y === 3 && x !== 7) {
        row.push({ type: 'water' });
      } else {
        row.push({ type: 'grass' });
      }
    }
    map.push(row);
  }

  const getWalkableCells = () => {
    const cells: { x: number; y: number }[] = [];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (x === 7 && y === 7) continue;
        if (map[y][x].type === 'grass') {
          cells.push({ x, y });
        }
      }
    }
    return cells;
  };

  const placeObstacleRandomly = (type: 'tree' | 'rock', count: number) => {
    let placed = 0;
    let attempts = 0;
    while (placed < count && attempts < 150) {
      attempts++;
      const cells = getWalkableCells();
      if (cells.length === 0) break;
      const cell = cells[Math.floor(Math.random() * cells.length)];
      
      // Temporarily place the obstacle
      const prevType = map[cell.y][cell.x].type;
      map[cell.y][cell.x] = { type };
      
      // Check if it keeps the map connected
      if (isMapConnected(map)) {
        placed++;
      } else {
        // Revert it
        map[cell.y][cell.x] = { type: prevType };
      }
    }
  };

  const placeRandomly = (type: TileType, count: number) => {
    for (let i = 0; i < count; i++) {
      const cells = getWalkableCells();
      if (cells.length === 0) break;
      const cell = cells[Math.floor(Math.random() * cells.length)];
      map[cell.y][cell.x] = { type };
    }
  };

  placeObstacleRandomly('tree', 25);
  placeObstacleRandomly('rock', 10);
  placeRandomly('wheat', 5);
  placeRandomly('wood_node', 5);
  placeRandomly('ore_node', 4);
  placeRandomly('sunflower_node', 4);

  let fishPlaced = 0;
  for (let x = 0; x < size; x++) {
    if (x !== 7 && map[3][x].type === 'water') {
      if (fishPlaced < 3 && Math.random() < 0.3) {
        map[3][x] = { type: 'fish_node' };
        fishPlaced++;
      }
    }
  }

  placeRandomly('chest', 4);
  placeRandomly('npc', 2);
  placeRandomly('monster', 6);

  // Place the Dungeon Gate at the top path endpoint
  map[0][4] = { type: 'dungeon' };

  return map;
};

const renderTileContent = (type: TileType, x: number, y: number, levelRange: 'early' | 'mid' | 'late' | 'endgame') => {
  switch (type) {
    case 'monster': {
      const mobs = ZONE_MOBS[levelRange];
      const mob = mobs[(x + y) % mobs.length];
      return (
        <img
          src={mob.img}
          alt={mob.type}
          loading="lazy"
          decoding="async"
          style={{
            width: '32px',
            height: '32px',
            objectFit: 'contain',
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))',
            animation: 'float 1.2s ease-in-out infinite alternate',
          }}
        />
      );
    }
    case 'sunflower_node':
      return (
        <svg viewBox="0 0 64 64" style={{ width: '28px', height: '28px', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.4))' }}>
          {/* Green stem & leaves */}
          <path d="M32 24 L32 60" stroke="#22c55e" strokeWidth="4" strokeLinecap="round" />
          <path d="M32 45 Q20 40 22 32" stroke="#22c55e" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M32 40 Q44 35 42 27" stroke="#22c55e" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M22 32 C20 30 25 35 32 45 Z" fill="#22c55e" />
          <path d="M42 27 C44 25 39 30 32 40 Z" fill="#22c55e" />
          
          {/* Petals */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(deg => (
            <path
              key={deg}
              d="M32 4 C28 16 36 16 32 4 Z"
              fill="#fbbf24"
              transform={`rotate(${deg} 32 24)`}
            />
          ))}
          
          {/* Flower center (brown seeds) */}
          <circle cx="32" cy="24" r="9" fill="#78350f" />
          <circle cx="32" cy="24" r="6" fill="#451a03" />
        </svg>
      );
    case 'chest':
      return (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" style={{ filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.6))' }}>
          <path d="M4 9h16v11H4V9z" fill="url(#chestBody)" stroke="#854d0e" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M3 5c0-1 2-2 9-2s9 1 9 2v4H3V5z" fill="url(#chestLid)" stroke="#854d0e" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="6" y="3" width="2" height="17" fill="#facc15" opacity="0.8" />
          <rect x="16" y="3" width="2" height="17" fill="#facc15" opacity="0.8" />
          <rect x="11" y="8" width="2" height="3" rx="0.5" fill="#facc15" stroke="#451a03" strokeWidth="1" />
          <circle cx="12" cy="12" r="1.5" fill="#1e293b" />
          <defs>
            <linearGradient id="chestBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
            <linearGradient id="chestLid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'wheat':
      return (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))' }}>
          <path d="M12 22V10" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 10C10 9 9 7 10 5C11 7 12 9 12 10z" fill="#facc15" />
          <path d="M12 10C14 9 15 7 14 5C13 7 12 9 12 10z" fill="#facc15" />
          <path d="M12 13C10 12 9 10 10 8C11 10 12 12 12 13z" fill="#facc15" />
          <path d="M12 13C14 12 15 10 14 8C13 10 12 12 12 13z" fill="#facc15" />
          <path d="M12 16C10 15 9 13 10 11C11 13 12 15 12 16z" fill="#facc15" />
          <path d="M12 16C14 15 15 13 14 11C13 13 12 15 12 16z" fill="#facc15" />
        </svg>
      );
    case 'wood_node':
      return (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))' }}>
          <rect x="4" y="12" width="14" height="6" rx="3" fill="#78350f" stroke="#451a03" strokeWidth="1" />
          <circle cx="18" cy="15" r="3" fill="#d97706" stroke="#451a03" strokeWidth="1" />
          <circle cx="18" cy="15" r="1.5" fill="none" stroke="#78350f" strokeWidth="1" />
          <rect x="6" y="7" width="14" height="6" rx="3" fill="#92400e" stroke="#451a03" strokeWidth="1" />
          <circle cx="20" cy="10" r="3" fill="#f59e0b" stroke="#451a03" strokeWidth="1" />
          <circle cx="20" cy="10" r="1.5" fill="none" stroke="#92400e" strokeWidth="1" />
        </svg>
      );
    case 'ore_node':
      return (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" style={{ filter: 'drop-shadow(0 0 6px #3b82f6)' }}>
          <path d="M12 2L6 8L8 16L12 22L16 16L18 8L12 2z" fill="url(#crystalGrad)" stroke="#1d4ed8" strokeWidth="1.5" />
          <path d="M12 2V22" stroke="#93c5fd" strokeWidth="1" opacity="0.6" />
          <path d="M6 8H18" stroke="#93c5fd" strokeWidth="1" opacity="0.4" />
          <defs>
            <linearGradient id="crystalGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="50%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#1e3a8a" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'fish_node':
      return (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" style={{ filter: 'drop-shadow(0 2px 4px rgba(37,99,235,0.4))' }}>
          <path d="M2 12C5 8 13 8 17 12C13 16 5 16 2 12z" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="1" />
          <path d="M17 12L22 8V16L17 12z" fill="#2563eb" stroke="#1d4ed8" strokeWidth="1" />
          <circle cx="5" cy="11.5" r="1" fill="#fff" />
          <path d="M4 18C8 18 10 19 12 18" stroke="#60a5fa" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M7 20C11 20 13 21 15 20" stroke="#93c5fd" strokeWidth="1" strokeLinecap="round" />
        </svg>
      );
    case 'npc':
      return (
        <div style={{
          width: '28px',
          height: '28px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)',
          border: '1.5px solid #451a03',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 5px rgba(0,0,0,0.5)',
          fontSize: '0.9rem'
        }}>
          🧙
        </div>
      );
    case 'tall_grass':
      return <span style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.4))' }}>🌿</span>;
    case 'tree':
      return (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" style={{ filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.5))' }}>
          <rect x="11" y="14" width="2" height="6" fill="#78350f" rx="0.5" />
          <circle cx="12" cy="10" r="6" fill="#15803d" />
          <circle cx="9" cy="9" r="4.5" fill="#166534" />
          <circle cx="15" cy="9" r="4.5" fill="#22c55e" opacity="0.85" />
          <circle cx="12" cy="6" r="4" fill="#86efac" opacity="0.6" />
        </svg>
      );
    case 'rock':
      return (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.5))' }}>
          <path d="M4 18L7 6L14 4L20 12L17 20L6 20L4 18z" fill="#64748b" stroke="#475569" strokeWidth="1.5" />
          <path d="M7 6L12 12L17 20" stroke="#94a3b8" strokeWidth="1" />
          <path d="M14 4L12 12L6 20" stroke="#334155" strokeWidth="1" />
        </svg>
      );
    case 'dungeon':
      return (
        <svg viewBox="0 0 64 64" style={{ width: '30px', height: '30px', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.6))' }}>
          {/* Stone pillars */}
          <rect x="12" y="16" width="8" height="44" fill="#475569" rx="1" />
          <rect x="44" y="16" width="8" height="44" fill="#475569" rx="1" />
          {/* Top arch */}
          <path d="M12 20 Q32 0 52 20" stroke="#475569" strokeWidth="8" fill="none" />
          <path d="M14 20 Q32 4 50 20" stroke="#64748b" strokeWidth="4" fill="none" />
          {/* Glowing portal inside */}
          <ellipse cx="32" cy="38" rx="14" ry="20" fill="url(#portalGlow)" />
          {/* Swirling stars/particles inside portal */}
          <ellipse cx="32" cy="38" rx="8" ry="12" fill="none" stroke="#fbbf24" strokeWidth="1" strokeDasharray="4,4" className="portal-swirl" />
          <defs>
            <radialGradient id="portalGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="70%" stopColor="#ca8a04" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#1e293b" stopOpacity="0" />
            </radialGradient>
          </defs>
        </svg>
      );
    default:
      return null;
  }
};

const getTileTerrain = (type: TileType, x: number, y: number): 'grass' | 'path' | 'water' | 'stone' => {
  const isPath = (
    (x === 4 && y <= 5) ||
    (y === 4 && x >= 2 && x <= 6) ||
    (y === 8 && x >= 2 && x <= 8) ||
    (x === 8 && y >= 4) ||
    (x === 0 && y === 4)
  );

  if (type === 'dungeon') {
    return 'path';
  }

  if (type === 'tree') {
    return 'grass';
  }

  if (type === 'water' || type === 'fish_node') {
    return 'water';
  }

  if (type === 'ore_node') {
    return 'stone';
  }

  if (isPath) {
    return 'path';
  }

  return 'grass';
};

const getTerrainStyle = (terrain: 'grass' | 'path' | 'water' | 'stone') => {
  switch (terrain) {
    case 'grass':
      return {
        backgroundColor: '#5c8a2b',
        backgroundImage: 'radial-gradient(circle at 20% 30%, #6c9937 1.5px, transparent 1.5px), radial-gradient(circle at 75% 65%, #4e7a1f 1.5px, transparent 1.5px)',
        backgroundSize: '12px 12px',
      };
    case 'path':
      return {
        backgroundColor: '#bca879',
        backgroundImage: 'radial-gradient(circle at 40% 40%, #c9b98f 1.2px, transparent 1.2px)',
        backgroundSize: '8px 8px',
      };
    case 'water':
      return {
        backgroundColor: '#2563eb',
        backgroundImage: 'linear-gradient(45deg, #1d4ed8 25%, transparent 25%), linear-gradient(-45deg, #1d4ed8 25%, transparent 25%)',
        backgroundSize: '16px 16px',
        animation: 'waterWave 4s infinite linear',
      };
    case 'stone':
      return {
        backgroundColor: '#475569',
        backgroundImage: 'linear-gradient(135deg, #334155 25%, transparent 25%)',
        backgroundSize: '6px 6px',
      };
  }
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
  currentHp,
  maxHp,
  inventory,
  handleUseFood,
  setCurrentHp,
  enterDungeon,
  foodCooldownRemainingMs,
  foodUsesThisCombat,
  maxFoodPerFight,
  onExitExploreMode,
  charName,
  xp,
  xpNeeded,
  gold,
  ap,
  mp,
  statPoints,
  prestigeLevel,
  activeTitleLabel,
  manualFightStreak,
}) => {
  const [levelRange, setLevelRange] = useState<'early' | 'mid' | 'late' | 'endgame'>('early');
  const [playerPos, setPlayerPos] = useState({ x: 7, y: 7 });
  const [mapData, setMapData] = useState<Tile[][]>([]);
  const [dialogue, setDialogue] = useState<string>('Use WASD/Arrows or the D-Pad to explore Astrub!');
  const [screenFlash, setScreenFlash] = useState<boolean>(false);
  const [blessingActive, setBlessingActive] = useState<boolean>(false);
  const [showInfo, setShowInfo] = useState<boolean>(false);
  const [showDungeonModal, setShowDungeonModal] = useState<boolean>(false);
  const [hadMonster, setHadMonster] = useState(false);
  const [respawnQueue, setRespawnQueue] = useState<RespawnEntity[]>([]);
  const [lastMoved, setLastMoved] = useState<number>(Date.now());
  // Responsive container measurement for crisp, in-tab adventure board sizing
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(540);

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth);
      } else {
        setContainerWidth(Math.min(window.innerWidth - 32, 540));
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Compute tile size: clamped between 22px (mobile) and 36px (desktop)
  const isMobile = containerWidth < 768;
  const availableMapWidth = isMobile
    ? Math.min(containerWidth - 24, 500)
    : Math.min(500, Math.floor(containerWidth * 0.58));
  const tileSize = Math.max(22, Math.min(36, Math.floor(availableMapWidth / MAP_SIZE)));

  // Discovery / Fog-of-War tracking per zone
  const [discoveredTiles, setDiscoveredTiles] = useState<Record<string, Set<string>>>({
    early: new Set(['7,7']),
    mid: new Set(['7,7']),
    late: new Set(['7,7']),
    endgame: new Set(['7,7']),
  });
  const [zoneRewardsClaimed, setZoneRewardsClaimed] = useState<Record<string, boolean>>({});

  // Helper to reveal tiles around a coordinate (3x3 radius)
  const revealAround = (cx: number, cy: number, zoneKey: string) => {
    setDiscoveredTiles(prev => {
      const currentSet = new Set(prev[zoneKey] || ['7,7']);
      let changed = false;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx >= 0 && nx < MAP_SIZE && ny >= 0 && ny < MAP_SIZE) {
            const key = `${nx},${ny}`;
            if (!currentSet.has(key)) {
              currentSet.add(key);
              changed = true;
            }
          }
        }
      }
      if (!changed) return prev;
      return { ...prev, [zoneKey]: currentSet };
    });
  };

  // Reveal around starting tile on mount or zone change
  useEffect(() => {
    revealAround(7, 7, levelRange);
  }, [levelRange]);

  // Grand Explorer Reward when zone is 100% surveyed
  useEffect(() => {
    const currentCount = discoveredTiles[levelRange]?.size || 0;
    const totalTiles = MAP_SIZE * MAP_SIZE;
    if (currentCount >= totalTiles && !zoneRewardsClaimed[levelRange]) {
      setZoneRewardsClaimed(prev => ({ ...prev, [levelRange]: true }));
      gainGold(10000);
      if (addSpellShards) addSpellShards(5);
      setCurrentHp(maxHp);
      addLog(`🏆 100% SURVEY COMPLETE! You fully mapped this realm! Awarded 10,000 Kamas, 5 Spell Shards, and full HP!`, 'success');
      setDialogue(`🏆 100% Survey Complete! Claimed Grand Explorer Bonus (+10k Gold, +5 Spell Shards, Full HP)!`);
      setScreenFlash(true);
      setTimeout(() => setScreenFlash(false), 300);
    }
  }, [discoveredTiles, levelRange, zoneRewardsClaimed, gainGold, addSpellShards, setCurrentHp, maxHp, addLog]);

  // Field Camp Rest (25% max HP recovery with 20s cooldown)
  const [restCooldown, setRestCooldown] = useState(0);
  useEffect(() => {
    if (restCooldown <= 0) return;
    const timer = setInterval(() => setRestCooldown(prev => Math.max(0, prev - 1)), 1000);
    return () => clearInterval(timer);
  }, [restCooldown]);

  const handleRest = () => {
    if (activeMonster || isRecovering || restCooldown > 0 || currentHp >= maxHp) return;
    const healAmount = Math.max(20, Math.floor(maxHp * 0.25));
    setCurrentHp(prev => Math.min(maxHp, prev + healAmount));
    setRestCooldown(20);
    setDialogue(`🏕️ You took a short rest at camp and recovered +${healAmount} HP!`);
    addLog(`🏕️ Explorer Rest: Recovered +${healAmount} HP!`, 'success');
  };

  // Scouting Radar / Nearby Sensor within 2 tiles
  const nearbySensors = useMemo(() => {
    if (!mapData.length) return [];
    const found: { name: string; icon: string; dist: number; dir: string; type: 'danger' | 'gold' | 'special' | 'resource' | 'npc' }[] = [];
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = playerPos.x + dx;
        const ny = playerPos.y + dy;
        if (nx < 0 || nx >= MAP_SIZE || ny < 0 || ny >= MAP_SIZE) continue;
        const tile = mapData[ny][nx];
        if (!tile || tile.collected) continue;
        const dist = Math.abs(dx) + Math.abs(dy);
        const dir = dy < 0 ? (dx < 0 ? 'NW' : dx > 0 ? 'NE' : 'N') : dy > 0 ? (dx < 0 ? 'SW' : dx > 0 ? 'SE' : 'S') : (dx < 0 ? 'W' : 'E');

        if (tile.type === 'monster') {
          found.push({ name: 'Hostile Monster', icon: '👾', dist, dir, type: 'danger' });
        } else if (tile.type === 'chest') {
          found.push({ name: 'Golden Chest', icon: '🎁', dist, dir, type: 'gold' });
        } else if (tile.type === 'dungeon') {
          found.push({ name: 'Dungeon Gate', icon: '🏛️', dist, dir, type: 'special' });
        } else if (tile.type === 'npc') {
          found.push({ name: 'Elder Sage', icon: '🧙', dist, dir, type: 'npc' });
        } else if (tile.type === 'ore_node') {
          found.push({ name: 'Iron Vein', icon: '⛏️', dist, dir, type: 'resource' });
        } else if (tile.type === 'wood_node') {
          found.push({ name: 'Ash Tree', icon: '🪓', dist, dir, type: 'resource' });
        } else if (tile.type === 'wheat') {
          found.push({ name: 'Golden Wheat', icon: '🌾', dist, dir, type: 'resource' });
        } else if (tile.type === 'fish_node') {
          found.push({ name: 'Fishing Pool', icon: '🐟', dist, dir, type: 'resource' });
        } else if (tile.type === 'sunflower_node') {
          found.push({ name: 'Wild Sunflower', icon: '🌻', dist, dir, type: 'resource' });
        }
      }
    }
    return found.sort((a, b) => a.dist - b.dist).slice(0, 4);
  }, [mapData, playerPos]);

  // Passive healing when still
  useEffect(() => {
    if (activeMonster || isRecovering) return;
    const timer = setInterval(() => {
      const timeSinceMove = Date.now() - lastMoved;
      if (timeSinceMove >= 1500 && currentHp < maxHp) {
        setCurrentHp(prev => Math.min(maxHp, prev + 2));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [lastMoved, currentHp, maxHp, activeMonster, isRecovering, setCurrentHp]);

  // Generate/reset the grid for the current level range
  useEffect(() => {
    setMapData(generateInitialMap(MAP_SIZE));
    setPlayerPos({ x: 7, y: 7 });
    setRespawnQueue([]);
  }, [levelRange]);

  // Monitor combat ending to trigger respawns
  useEffect(() => {
    if (activeMonster) {
      setHadMonster(true);
    } else if (hadMonster && !activeMonster) {
      setHadMonster(false);
      
      // Clear playerPos tile to grass (safety check)
      setMapData((prev) => {
        if (prev.length === 0) return prev;
        const copy = prev.map((row) => [...row]);
        if (copy[playerPos.y]?.[playerPos.x]) {
          copy[playerPos.y][playerPos.x] = { type: 'grass' };
        }
        return copy;
      });
    }
  }, [activeMonster, hadMonster, playerPos]);

  // Respawn check loop (runs every second)
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      const ready = respawnQueue.filter(item => now >= item.respawnTime);
      const remaining = respawnQueue.filter(item => now < item.respawnTime);

      if (ready.length > 0) {
        setMapData(prev => {
          if (prev.length === 0) return prev;
          const copy = prev.map(row => [...row]);
          ready.forEach(entity => {
            // Find all valid cells to respawn on based on terrain type
            const emptyCells: { x: number; y: number }[] = [];
            for (let y = 0; y < MAP_SIZE; y++) {
              for (let x = 0; x < MAP_SIZE; x++) {
                if (x === playerPos.x && y === playerPos.y) continue;
                const tile = copy[y][x];
                
                if (entity.type === 'fish_node') {
                  // Fish nodes only respawn in the river (water cells)
                  if (y === 3 && x !== 7 && tile.type === 'water') {
                    emptyCells.push({ x, y });
                  }
                } else {
                  // Other resources only respawn on grass cells
                  if (tile.type === 'grass') {
                    emptyCells.push({ x, y });
                  }
                }
              }
            }

            if (emptyCells.length > 0) {
              const target = emptyCells[Math.floor(Math.random() * emptyCells.length)];
              copy[target.y][target.x] = { type: entity.type };
              
              const entityName = entity.type.replace('_node', '').replace('fish', 'fishing spot').replace('ore', 'ore spot');
              addLog(`✨ A new ${entityName} has respawned on a random cell!`, 'info');
            }
          });
          return copy;
        });
        setRespawnQueue(remaining);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [respawnQueue, playerPos, addLog]);

  const canWalkOn = (x: number, y: number) => {
    if (x < 0 || x >= MAP_SIZE || y < 0 || y >= MAP_SIZE) return false;
    const t = mapData[y]?.[x];
    if (!t) return false;
    return t.type !== 'tree' && t.type !== 'rock' && t.type !== 'water';
  };

  const handleTileClick = (targetX: number, targetY: number) => {
    if (activeMonster || isRecovering) return;
    if (targetX === playerPos.x && targetY === playerPos.y) return;

    const dx = targetX - playerPos.x;
    const dy = targetY - playerPos.y;

    // Adjacent tile: direct step
    if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) {
      if (dx !== 0 && dy !== 0) {
        if (canWalkOn(playerPos.x + Math.sign(dx), playerPos.y)) {
          movePlayer(Math.sign(dx), 0);
        } else {
          movePlayer(0, Math.sign(dy));
        }
      } else {
        movePlayer(dx, dy);
      }
      return;
    }

    // Step 1 tile towards clicked tile
    const stepX = Math.sign(dx);
    const stepY = Math.sign(dy);

    if (Math.abs(dx) >= Math.abs(dy)) {
      if (canWalkOn(playerPos.x + stepX, playerPos.y)) {
        movePlayer(stepX, 0);
      } else if (dy !== 0 && canWalkOn(playerPos.x, playerPos.y + stepY)) {
        movePlayer(0, stepY);
      } else {
        movePlayer(stepX, 0);
      }
    } else {
      if (canWalkOn(playerPos.x, playerPos.y + stepY)) {
        movePlayer(0, stepY);
      } else if (dx !== 0 && canWalkOn(playerPos.x + stepX, playerPos.y)) {
        movePlayer(stepX, 0);
      } else {
        movePlayer(0, stepY);
      }
    }
  };

  const movePlayer = (dx: number, dy: number) => {
    if (activeMonster || isRecovering) return;

    const nextX = playerPos.x + dx;
    const nextY = playerPos.y + dy;

    if (nextX < 0 || nextX >= MAP_SIZE || nextY < 0 || nextY >= MAP_SIZE) return;

    const targetTile = mapData[nextY][nextX];
    if (!targetTile) return;

    // Permanent obstacles checks
    if (targetTile.type === 'tree' || targetTile.type === 'rock' || targetTile.type === 'water') {
      setDialogue("Ouch! You bumped into an obstacle.");
      return;
    }

    setPlayerPos({ x: nextX, y: nextY });
    setLastMoved(Date.now());
    revealAround(nextX, nextY, levelRange);
    setDialogue('Exploring the lands...');

    // Trigger actions only if not already collected
    if (!targetTile.collected) {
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
      } else if (targetTile.type === 'dungeon') {
        setShowDungeonModal(true);
        setDialogue("You reached the ancient Dungeon Gate! Click a dungeon to enter.");
      }
    }
  };

  const triggerChest = (x: number, y: number) => {
    const goldGained = Math.floor(Math.random() * 2000) + 1000; // 1000 - 3000 Kamas (up from 500-1300)
    gainGold(goldGained);

    const shardsGained = Math.floor(Math.random() * 3) + 2; // 2 - 5 shards (up from 1-3)
    if (addSpellShards) {
      addSpellShards(shardsGained);
    }

    let keyName = '';
    if (Math.random() < 0.4) { // 40% chance (up from 30%)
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
    if (Math.random() < 0.15) { // 15% chance (up from 5%)
      const equips = ['bouftou_hat', 'bouftou_cloak', 'tofu_ring', 'tofu_boots', 'prespic_hat', 'prespic_cloak'];
      const eq = equips[Math.floor(Math.random() * equips.length)];
      addEquipmentLoot(eq);
      equipText = ` & a rare equipment!`;
    }

    addLog(`🎁 Explorer Chest: Found +${goldGained} Gold, +${shardsGained} Spell Shards${keyName}${equipText}!`, 'success');
    setDialogue(`Opened a chest! Received +${goldGained} Gold, +${shardsGained} Spell Shards${keyName}${equipText}!`);

    setScreenFlash(true);
    setTimeout(() => setScreenFlash(false), 150);

    // Collect chest and queue respawn in 25 seconds
    setMapData((prev) => {
      const copy = prev.map((row) => [...row]);
      const baseType = (y === 3 && x !== 7) ? 'water' : 'grass';
      copy[y][x] = { type: baseType };
      return copy;
    });
    setRespawnQueue(prev => [...prev, { type: 'chest', respawnTime: Date.now() + 25000 }]);
  };

  const triggerGather = (
    type: 'wheat' | 'wood_node' | 'ore_node' | 'fish_node' | 'sunflower_node',
    x: number,
    y: number
  ) => {
    const qty = Math.floor(Math.random() * 7) + 4; // 4 - 10 resources (up from 2-4)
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
        gainProfessionXp(masteryId, 50); // +50 XP (up from +15)
      }
      addLog(`🌾 Explorer: Gathered ${qty}x ${name}! (+50 Profession XP)`, 'success');
      setDialogue(`Gathered some fresh ${name}! (+${qty} ${name})`);
    }

    // Collect resource and queue respawn in 15 seconds
    setMapData((prev) => {
      const copy = prev.map((row) => [...row]);
      const baseType = (y === 3 && x !== 7) ? 'water' : 'grass';
      copy[y][x] = { type: baseType };
      return copy;
    });
    setRespawnQueue(prev => [...prev, { type, respawnTime: Date.now() + 15000 }]);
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
    const mobs = ZONE_MOBS[levelRange];
    const mob = mobs[(x + y) % mobs.length];
    
    // Set monster cell as collected (covers it with grass)
    setMapData((prev) => {
      const copy = prev.map((row) => [...row]);
      const baseType = (y === 3 && x !== 7) ? 'water' : 'grass';
      copy[y][x] = { type: baseType };
      return copy;
    });

    // Queue monster respawn on a random cell in 8 seconds
    setRespawnQueue(prev => [...prev, { type: 'monster', respawnTime: Date.now() + 8000 }]);

    startExploreCombat(isArch, mob.type);
    setBlessingActive(false);
  };

  const triggerTallGrassCombat = () => {
    const isArch = Math.random() < 0.15;
    const mobs = ZONE_MOBS[levelRange];
    const mob = mobs[Math.floor(Math.random() * mobs.length)];
    startExploreCombat(isArch, mob.type);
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

  const mapPixelSize = tileSize * MAP_SIZE;
  const discoveredCount = discoveredTiles[levelRange]?.size || 1;
  const totalTiles = MAP_SIZE * MAP_SIZE;
  const discoveryPct = Math.min(100, Math.round((discoveredCount / totalTiles) * 100));
  const isZoneRewardClaimed = !!zoneRewardsClaimed[levelRange];

  const renderRows = [];
  if (mapData.length > 0) {
    const currentDiscovered = discoveredTiles[levelRange] || new Set(['7,7']);
    for (let y = 0; y < MAP_SIZE; y++) {
      const rowTiles = [];
      for (let x = 0; x < MAP_SIZE; x++) {
        const tile = mapData[y][x];
        const terrain = getTileTerrain(tile?.type || 'grass', x, y);
        const terrainStyle = getTerrainStyle(terrain);
        const isCollected = tile?.collected;
        const key = `${x},${y}`;
        const isDiscovered = currentDiscovered.has(key);
        const isPlayer = x === playerPos.x && y === playerPos.y;

        if (isPlayer) {
          const classImage = CLASSES[charClass.toLowerCase()]?.img || '';
          const avatarSize = Math.round(tileSize * 0.78);
          rowTiles.push(
            <div
              key={key}
              className="explore-tile-cell explore-player-token"
              style={{
                width: `${tileSize}px`,
                height: `${tileSize}px`,
                ...terrainStyle,
                zIndex: 10,
                border: '2px solid var(--c-gold)',
                cursor: 'default',
              }}
            >
              {classImage ? (
                <img
                  src={classImage}
                  alt={charClass}
                  loading="lazy"
                  decoding="async"
                  style={{
                    width: `${avatarSize}px`,
                    height: `${avatarSize}px`,
                    objectFit: 'contain',
                    borderRadius: '50%',
                    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.6))',
                  }}
                />
              ) : (
                '🧙'
              )}
            </div>
          );
        } else {
          rowTiles.push(
            <div
              key={key}
              className={`explore-tile-cell ${!isDiscovered ? 'fogged' : ''}`}
              onClick={() => handleTileClick(x, y)}
              title={isDiscovered ? `Tile [${x}, ${y}] - Click to walk here` : `Uncharted Territory [${x}, ${y}] - Click to explore`}
              style={{
                width: `${tileSize}px`,
                height: `${tileSize}px`,
                ...terrainStyle,
                fontSize: `${Math.max(0.85, tileSize / 32)}rem`,
              }}
            >
              {!isCollected && renderTileContent(tile.type, x, y, levelRange)}
              {!isDiscovered && !tile.collected && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(2, 6, 23, 0.45)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    pointerEvents: 'none',
                    fontSize: '0.6rem',
                    opacity: 0.6,
                  }}
                >
                  ·
                </div>
              )}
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
      ref={containerRef}
      className="explore-container"
    >
      {/* ===================== WORLD EXPLORATION NAV BAR ===================== */}
      <div className="explore-header">
        {/* Left: Zone Selector + Coordinates */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <select
            className="explore-zone-select"
            value={levelRange}
            onChange={(e) => setLevelRange(e.target.value as any)}
          >
            <option value="early">🌲 Astrub Outskirts (Lv 1-20)</option>
            <option value="mid">🗿 Cania Plains (Lv 21-50)</option>
            <option value="late">🌴 Pandala Island (Lv 51-80)</option>
            <option value="endgame">🌋 Mount Zinit (Lv 81+)</option>
          </select>

          <div className="explore-coord-badge" title="Current Coordinates [X, Y]">
            <span>🧭</span>
            <span>[{playerPos.x}, {playerPos.y}]</span>
          </div>

          <div
            className="explore-discovery-gauge"
            title="Survey 100% of this zone to claim the Grand Explorer Reward (10,000 Kamas, 5 Spell Shards, and full HP heal)!"
          >
            <span style={{ fontSize: '0.72rem', fontWeight: 'bold', color: '#86efac', whiteSpace: 'nowrap' }}>
              🗺️ Survey: {discoveredCount}/{totalTiles} ({discoveryPct}%)
            </span>
            <div style={{ width: '60px', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${discoveryPct}%`,
                  height: '100%',
                  background: isZoneRewardClaimed ? '#10b981' : 'linear-gradient(90deg, #10b981, #34d399)',
                  boxShadow: '0 0 6px rgba(16, 185, 129, 0.4)',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
            {isZoneRewardClaimed ? (
              <span style={{ fontSize: '0.68rem', color: 'var(--c-gold)', fontWeight: 'bold' }}>⭐ Mapped</span>
            ) : (
              <span style={{ fontSize: '0.68rem', color: '#94a3b8' }}>🎁 10k Kamas</span>
            )}
          </div>
        </div>

        {/* Center: Perks & Streak */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <div className="explore-perk-pill" title="Double Combat XP and Drops in Explore Mode">
            <span>⭐</span>
            <span>+100% XP & Drops</span>
          </div>
          <div className="explore-perk-pill" style={{ background: 'rgba(168, 85, 247, 0.12)', borderColor: 'rgba(168, 85, 247, 0.35)', color: '#d8b4fe' }} title="15% chance to encounter rare Archmonsters with 5x XP & drops">
            <span>👑</span>
            <span>15% Archmonster</span>
          </div>

          {/* Dragon Streak Tracker */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(0, 0, 0, 0.4)',
              border: '1px solid rgba(251, 191, 36, 0.25)',
              padding: '4px 10px',
              borderRadius: '8px',
            }}
            title="Win 10 manual fights in Explore Mode to guarantee a Legendary Dragon Chest! Defeat resets streak."
          >
            <span style={{ fontSize: '0.68rem', color: 'var(--c-gold)', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              🔥 Streak: {manualFightStreak || 0}/10
            </span>
            <div style={{ width: '48px', height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${Math.min(100, ((manualFightStreak || 0) / 10) * 100)}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #f59e0b, #fbbf24)',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => setShowInfo(true)}
            style={{
              background: 'rgba(251, 191, 36, 0.15)',
              border: '1px solid var(--c-gold)',
              color: 'var(--c-gold)',
              padding: '5px 10px',
              borderRadius: '6px',
              fontSize: '0.75rem',
              fontWeight: 'bold',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
            title="Show Guide & Legend"
          >
            <span>ℹ️</span>
            <span>Guide</span>
          </button>
          <button
            onClick={onExitExploreMode}
            style={{
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              color: '#fca5a5',
              padding: '5px 12px',
              borderRadius: '6px',
              fontSize: '0.75rem',
              fontWeight: 'bold',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
            title="Exit Explore Mode (Back to List Mode)"
          >
            <span>✕</span>
            <span>List Mode</span>
          </button>
        </div>
      </div>

      {/* ===================== ADVENTURE MAIN STAGE ===================== */}
      <div className="explore-main-stage">
        {/* LEFT / CENTER: THE 15x15 MAP VIEWPORT */}
        <div className="map-border-wrapper">
          {/* Gold ornate corners */}
          <div className="map-corner map-corner-tl" />
          <div className="map-corner map-corner-tr" />
          <div className="map-corner map-corner-bl" />
          <div className="map-corner map-corner-br" />

          <div
            className="map-viewport"
            style={{
              width: `${mapPixelSize}px`,
              height: `${mapPixelSize}px`,
              opacity: screenFlash ? 0.3 : 1,
            }}
          >
            {renderRows}

            {/* KNOCKED OUT OVERLAY */}
            {isRecovering && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(2, 6, 23, 0.88)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 100,
                  gap: '12px',
                  borderRadius: '6px',
                }}
              >
                <span style={{ fontSize: '2.5rem', animation: 'pulse 1.8s infinite alternate' }}>💀</span>
                <span style={{ fontSize: '1rem', color: '#f87171', fontWeight: 'bold', letterSpacing: '1px' }}>
                  KNOCKED OUT!
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)' }}>
                  Resting and recovering health...
                </span>
                <div style={{ width: '130px', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: '100%',
                      background: '#ef4444',
                      boxShadow: '0 0 6px #ef4444',
                      animation: 'recoveryFill 4s linear',
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT / SIDE: SCOUTING COMPANION & ADVENTURE LEDGER */}
        <div className="explore-scouting-panel">
          {/* Section 1: Scouting Sensor / Radar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--c-gold)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>📡</span> Scouting Radar
              </span>
              <span style={{ fontSize: '0.62rem', color: 'var(--c-text-muted)' }}>2-tile radius</span>
            </div>

            {nearbySensors.length === 0 ? (
              <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', fontStyle: 'italic', padding: '6px 8px', background: 'rgba(0,0,0,0.25)', borderRadius: '6px' }}>
                Paths are clear ahead. Move around to discover points of interest!
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {nearbySensors.map((sensor, idx) => (
                  <div key={idx} className="explore-radar-chip">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '0.9rem' }}>{sensor.icon}</span>
                      <span style={{ fontWeight: 'bold', color: sensor.type === 'danger' ? '#fca5a5' : sensor.type === 'gold' ? '#fef08a' : sensor.type === 'special' ? '#c4b5fd' : '#86efac' }}>
                        {sensor.name}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', fontFamily: 'monospace' }}>
                      {sensor.dist} {sensor.dist === 1 ? 'step' : 'steps'} {sensor.dir}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 2: Active Blessings / Buffs */}
          {blessingActive && (
            <div
              style={{
                background: 'rgba(168, 85, 247, 0.15)',
                border: '1px solid rgba(168, 85, 247, 0.45)',
                borderRadius: '8px',
                padding: '6px 10px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                animation: 'pulse 1.8s infinite alternate',
              }}
            >
              <span style={{ fontSize: '1.1rem' }}>🔮</span>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#c084fc', fontWeight: 'bold' }}>
                  ELDER SAGE BLESSING
                </div>
                <div style={{ fontSize: '0.62rem', color: '#e9d5ff' }}>
                  +15% Damage on next encounter!
                </div>
              </div>
            </div>
          )}

          {/* Section 3: Exploration Log (Chronicle) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minHeight: '120px' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--c-gold)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span>📜</span> Adventure Chronicle
            </span>
            <div className="explore-log-box">
              <div style={{ color: '#f8fafc', marginBottom: '4px' }}>{dialogue}</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--c-text-muted)', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '4px' }}>
                💡 Tip: Click any tile or use WASD/Arrows to walk!
              </div>
            </div>
          </div>

          {/* Section 4: Camp Rest & Field Recover */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={handleRest}
              disabled={activeMonster !== null || isRecovering || restCooldown > 0 || currentHp >= maxHp}
              style={{
                flex: 1,
                padding: '6px 10px',
                borderRadius: '8px',
                background: restCooldown > 0 || currentHp >= maxHp || activeMonster !== null ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg, rgba(16, 185, 129, 0.25), rgba(5, 150, 105, 0.4))',
                border: restCooldown > 0 || currentHp >= maxHp || activeMonster !== null ? '1px solid rgba(255,255,255,0.1)' : '1px solid #10b981',
                color: restCooldown > 0 || currentHp >= maxHp || activeMonster !== null ? 'var(--c-text-muted)' : '#86efac',
                fontSize: '0.72rem',
                fontWeight: 'bold',
                cursor: restCooldown > 0 || currentHp >= maxHp || activeMonster !== null ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                transition: 'all 0.15s ease',
              }}
              title="Rest at camp to restore 25% Max HP (out of combat only)"
            >
              <span>🏕️</span>
              <span>
                {restCooldown > 0
                  ? `Resting... (${restCooldown}s)`
                  : currentHp >= maxHp
                  ? 'HP Full'
                  : 'Camp Rest (+25% HP)'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* ===================== BOTTOM HOTBAR: HP + FOOD + D-PAD ===================== */}
      <div className="explore-hotbar">
        {/* CHARACTER HP BAR & QUICK HEAL BUTTONS */}
        <div style={{ flex: '1 1 360px', display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          {/* HP Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '180px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--c-gold)', whiteSpace: 'nowrap' }}>❤️ HP:</span>
            <div style={{ flex: 1, height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden', minWidth: '80px' }}>
              <div
                style={{
                  height: '100%',
                  width: `${Math.min(100, Math.max(0, (currentHp / maxHp) * 100))}%`,
                  background: 'linear-gradient(90deg, #ef4444, #f87171)',
                  boxShadow: '0 0 6px rgba(239, 68, 68, 0.4)',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#f87171', whiteSpace: 'nowrap', fontFamily: 'monospace' }}>
              {currentHp}/{maxHp}
            </span>
          </div>

          {/* Quick Heal Foods */}
          {(() => {
            const foods = [
              { id: 'bread', name: 'Bread', emoji: '🍞', heal: '35%' },
              { id: 'gudgeon_soup', name: 'Soup', emoji: '🥣', heal: '45%' },
              { id: 'fried_gudgeon', name: 'Fish', emoji: '🍤', heal: '25%' },
              { id: 'tofu_omelette', name: 'Omelette', emoji: '🍳', heal: '55%' },
              { id: 'prespic_bristle_stew', name: 'Stew', emoji: '🍲', heal: '65%' }
            ].filter(f => (inventory[f.id] || 0) > 0);

            if (foods.length === 0) {
              return (
                <div style={{ fontSize: '0.68rem', color: 'var(--c-text-muted)', fontStyle: 'italic' }}>
                  No food in bag (passive heals +2 HP/s when still)
                </div>
              );
            }

            const inCombat = activeMonster !== null;
            const isCooling = inCombat && foodCooldownRemainingMs > 0;
            const isCapReached = inCombat && foodUsesThisCombat >= maxFoodPerFight;
            return (
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                {foods.map(food => {
                  const count = inventory[food.id] || 0;
                  const isStew = food.id === 'prespic_bristle_stew';
                  const fullHpBlock = !isStew && currentHp >= maxHp;
                  const isDisabled = fullHpBlock || isCooling || isCapReached;
                  const baseColor = isDisabled ? 'var(--c-text-muted)' : isStew ? '#c084fc' : '#4ade80';
                  return (
                    <button
                      key={food.id}
                      disabled={isDisabled}
                      onClick={() => handleUseFood(food.id as any)}
                      title={
                        isCapReached
                          ? `You've already eaten ${maxFoodPerFight} foods this fight.`
                          : isCooling
                            ? `Cooldown: ${Math.ceil(foodCooldownRemainingMs / 1000)}s before you can eat again.`
                            : undefined
                      }
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '4px 8px',
                        background: isDisabled ? 'rgba(0,0,0,0.2)' : isStew ? 'rgba(168, 85, 247, 0.12)' : 'rgba(16, 185, 129, 0.12)',
                        border: isDisabled ? '1px solid var(--c-border)' : isStew ? '1px solid rgba(168, 85, 247, 0.4)' : '1px solid rgba(16, 185, 129, 0.4)',
                        color: baseColor,
                        borderRadius: '6px',
                        fontSize: '0.7rem',
                        fontWeight: 'bold',
                        cursor: isDisabled ? 'not-allowed' : 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <span>{food.emoji}</span>
                      <span>{food.name} (x{count})</span>
                      {isCooling && (
                        <span style={{ color: 'var(--c-gold)' }}>
                          {Math.ceil(foodCooldownRemainingMs / 1000)}s
                        </span>
                      )}
                      {!isCooling && isCapReached && (
                        <span style={{ color: '#f87171' }}>max</span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })()}
        </div>

        {/* ERGONOMIC D-PAD */}
        <div className="explore-dpad-container">
          {[
            { dir: '◀', dx: -1, dy: 0, label: 'Move left (A)', gridCol: 1, gridRow: 2 },
            { dir: '▲', dx: 0, dy: -1, label: 'Move up (W)', gridCol: 2, gridRow: 1 },
            { dir: '▼', dx: 0, dy: 1, label: 'Move down (S)', gridCol: 2, gridRow: 3 },
            { dir: '▶', dx: 1, dy: 0, label: 'Move right (D)', gridCol: 3, gridRow: 2 },
          ].map(b => (
            <button
              key={b.dir}
              onClick={() => movePlayer(b.dx, b.dy)}
              className="explore-dpad-btn"
              title={b.label}
              style={{
                gridColumn: b.gridCol,
                gridRow: b.gridRow,
              }}
            >
              {b.dir}
            </button>
          ))}
          <div className="explore-dpad-hub">✜</div>
        </div>
      </div>
      {/* =================== END BOTTOM HOTBAR =================== */}

      {/* INFO / GUIDE MODAL OVERLAY */}
      {showInfo && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(2, 6, 23, 0.85)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '16px',
          }}
          onClick={() => setShowInfo(false)}
        >
          <div
            className="glass-panel"
            style={{
              maxWidth: '500px',
              width: '100%',
              background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
              border: '2px solid var(--c-gold)',
              borderRadius: '16px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 0 30px rgba(251, 191, 36, 0.15)',
              padding: '24px',
              position: 'relative',
              boxSizing: 'border-box',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={() => setShowInfo(false)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'transparent',
                border: 'none',
                color: 'var(--c-text-muted)',
                fontSize: '1.2rem',
                cursor: 'pointer',
              }}
            >
              ✕
            </button>

            {/* Incentives */}
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ margin: '0 0 12px 0', fontSize: '1.1rem', color: 'var(--c-gold)', fontFamily: 'Outfit, sans-serif' }}>
                🎁 Why Explore Mode?
              </h3>
              <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '0.8rem', color: 'var(--c-text-muted)', lineHeight: '1.6' }}>
                <li>🗺️ <strong>Double Combat XP & Drops (+100%) & +50% Gold</strong> on all fights.</li>
                <li>👑 <strong>15% Archmonster Chance</strong> (5x XP, drops & Kamas!).</li>
                <li>🎁 <strong>Golden Chests</strong> containing 1,000-3,000 Kamas, keys, and 15% gear chance.</li>
                <li>🌾 <strong>Immediate Profession nodes</strong> yielding 4-10 items + 50 profession XP.</li>
              </ul>
            </div>

            {/* Map Legend */}
            <div>
              <h3 style={{ margin: '0 0 12px 0', fontSize: '1.1rem', color: 'var(--c-gold)', fontFamily: 'Outfit, sans-serif' }}>
                🗺️ Map Legend
              </h3>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '12px 16px',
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
                  { icon: '🏰', label: 'Dungeon Gate' },
                ].map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '1.2rem', minWidth: '24px', textAlign: 'center' }}>
                      {item.icon}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)' }}>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Close Button */}
            <button
              className="premium-btn-gold"
              onClick={() => setShowInfo(false)}
              style={{
                width: '100%',
                marginTop: '24px',
                padding: '10px',
                fontSize: '0.85rem',
                fontWeight: 'bold',
                textTransform: 'uppercase',
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* DUNGEON SELECTION MODAL */}
      {showDungeonModal && (() => {
        const zoneDungeons = DUNGEONS.filter(d => {
          if (levelRange === 'early') {
            return d.id === 'tofu_dungeon' || d.id === 'bouftou_dungeon' || d.id === 'prespic_dungeon' || d.id === 'gobball_dungeon';
          } else if (levelRange === 'mid') {
            return d.id === 'crackler_dungeon' || d.id === 'bwork_dungeon';
          } else if (levelRange === 'late') {
            return d.id === 'moon_dungeon' || d.id === 'kimbo_dungeon' || d.id === 'kitsou_dungeon';
          } else {
            return d.id === 'dragon_pig_dungeon' || d.id === 'srambad_dimension' || d.id === 'enutrosor_dimension' || d.id === 'xelorium_dimension' || d.id === 'ecaflipus_dimension';
          }
        });

        return (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(2, 6, 23, 0.85)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999,
              padding: '16px',
            }}
            onClick={() => setShowDungeonModal(false)}
          >
            <div
              className="glass-panel"
              style={{
                maxWidth: '500px',
                width: '100%',
                background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
                border: '2px solid var(--c-gold)',
                borderRadius: '16px',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 0 30px rgba(251, 191, 36, 0.15)',
                padding: '24px',
                position: 'relative',
                boxSizing: 'border-box',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <button
                onClick={() => setShowDungeonModal(false)}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--c-text-muted)',
                  fontSize: '1.2rem',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>

              <h3 style={{ margin: '0 0 8px 0', fontSize: '1.2rem', color: 'var(--c-gold)', fontFamily: 'Outfit, sans-serif', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                🏰 Dungeon Gate
              </h3>
              <p style={{ margin: '0 0 16px 0', fontSize: '0.78rem', color: 'var(--c-text-muted)' }}>
                Step into the trial portals of this zone. Each entry consumes one key.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '350px', overflowY: 'auto', paddingRight: '4px' }}>
                {zoneDungeons.map(dungeon => {
                  const keyCount = inventory[dungeon.keyRequired] || 0;
                  const hasKey = keyCount > 0;
                  const isLevelLocked = charLevel < dungeon.levelReq;
                  const canEnter = !isLevelLocked && hasKey;

                  return (
                    <div
                      key={dungeon.id}
                      style={{
                        background: 'rgba(255,255,255,0.02)',
                        border: '1px solid rgba(255,255,255,0.05)',
                        borderRadius: '10px',
                        padding: '12px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#fff' }}>
                          {dungeon.name} <span style={{ fontSize: '0.7rem', color: 'var(--c-gold)' }}>Lvl {dungeon.levelReq}+</span>
                        </span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)', lineHeight: '1.3' }}>
                          {dungeon.description}
                        </span>
                        <span style={{ fontSize: '0.68rem', color: hasKey ? '#4ade80' : '#f87171', fontWeight: 'bold' }}>
                          🔑 Key: {keyCount}x {dungeon.keyRequired.replace(/_/g, ' ')}
                        </span>
                      </div>

                      <button
                        disabled={!canEnter}
                        onClick={() => {
                          enterDungeon(dungeon.id);
                          setShowDungeonModal(false);
                        }}
                        className={canEnter ? 'premium-btn-gold' : ''}
                        style={{
                          padding: '6px 12px',
                          fontSize: '0.72rem',
                          fontWeight: 'bold',
                          cursor: canEnter ? 'pointer' : 'not-allowed',
                          border: 'none',
                          borderRadius: '6px',
                          background: canEnter ? undefined : 'rgba(255,255,255,0.05)',
                          color: canEnter ? undefined : 'var(--c-text-muted)',
                          textTransform: 'uppercase',
                        }}
                      >
                        {isLevelLocked ? 'Locked' : !hasKey ? 'Need Key' : 'Enter'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      <style>{`
        /* Map Frame wrapper with Stone border */
        .map-border-wrapper {
          position: relative;
          border: 8px solid #334155;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.6), inset 0 0 10px rgba(0,0,0,0.8);
          background: #020617;
          padding: 2px;
          transition: all 0.2s ease-in-out;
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

        /* New compact d-pad styling — used by the horizontal hotbar row.
           Replaces the older .explore-dpad-btn (which forced 46×46 fixed size
           and fought the inline layout in the new fullscreen view). */
        .explore-dpad-btn {
          padding: 0;
          background: linear-gradient(135deg, #475569 0%, #1e293b 100%);
          border: 1px solid #0f172a;
          color: #fbbf24;
          cursor: pointer;
          box-shadow: inset 0 2px 3px rgba(255,255,255,0.08), 0 2px 4px rgba(0,0,0,0.35);
          transition: transform 0.08s ease, background 0.15s ease;
        }
        .explore-dpad-btn:hover {
          background: linear-gradient(135deg, #64748b 0%, #1e293b 100%);
        }
        .explore-dpad-btn:active {
          transform: translateY(1px);
          background: #0f172a;
          color: #fbbf24;
          border-color: #fbbf24;
        }

        /* NOTE: legacy mobile @media rules that scaled .map-viewport via
           transform:scale(0.65) and forced .map-border-wrapper to a hard
           570px x scale were removed on purpose. They assumed the old 38px
           fixed-tile map and would visually break the new fullscreen layout
           on narrow windows. Tiles now size dynamically — see the tileSize
           state at the top of this component. */

        @keyframes pulse {
          from { box-shadow: 0 0 6px rgba(234, 179, 8, 0.35); }
          to { box-shadow: 0 0 16px rgba(234, 179, 8, 0.7); }
        }

        @keyframes float {
          0% { transform: translateY(0px); }
          100% { transform: translateY(-3px); }
        }

        @keyframes waterWave {
          0% { background-position: 0 0; }
          100% { background-position: 16px 16px; }
        }

        @keyframes recoveryFill {
          0% { width: 0%; }
          100% { width: 100%; }
        }
      `}</style>
    </div>
  );
};
