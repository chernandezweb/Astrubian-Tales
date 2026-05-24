import React, { useRef, useEffect, useState } from 'react';
import { GridCell, Position, isoToScreen, screenToIso, getDistance, isCellInsideRectangle, isCellWalkableRectangle } from '../game/Grid';
import { Spell, getAoECells } from '../game/Spells';
import { MonsterInstance } from '../game/MonsterAI';
import { NetworkPlayer, NetworkBattle } from '../game/Multiplayer';
import { MobGroup } from '../App';

interface FloatingText {
  id: string;
  x?: number;
  y?: number;
  gridX?: number;
  gridY?: number;
  text: string;
  color: string;
  age?: number; // progress 0 to 1
  vy?: number; // vertical velocity
  dy?: number;
}

interface SpellVFX {
  id: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  color: string;
  progress: number; // 0 to 1
  size: number;
}

interface GameCanvasProps {
  grid: GridCell[][];
  player: {
    x: number;
    y: number;
    hp: number;
    maxHp: number;
    ap: number;
    mp: number;
    color: string;
    avatar: string;
    className: string;
    name?: string;
  };
  monsters: MonsterInstance[];
  gameState: 'exploration' | 'placement' | 'combat';
  combatTurn: 'player' | string | null; // player or monster id
  selectedSpell: Spell | null;
  onCellClick: (x: number, y: number) => void;
  hoveredCell: Position | null;
  setHoveredCell: (pos: Position | null) => void;
  placementCells: Position[];
  activePath: Position[];
  validSpellTargets: Position[];
  floatingTexts: FloatingText[];
  spellVFXs: SpellVFX[];
  
  // Multiplayer & World Props
  otherPlayers: NetworkPlayer[];
  activeBattles: NetworkBattle[];
  playerMapX: number;
  playerMapY: number;
  harvestedWheat: string[];
  completedQuests: string[];
  wanderingMobs: MobGroup[];
  localPlayerId?: string;
  isWalking?: boolean;
  party?: string[];
  followedPlayerName?: string | null;
}

const imageCache: Record<string, HTMLCanvasElement | HTMLImageElement> = {};

function getSpriteImage(key: string): HTMLCanvasElement | HTMLImageElement | null {
  if (imageCache[key]) return imageCache[key];

  const assetPaths: Record<string, string> = {
    'iop': '/assets/iop.png',
    'cra': '/assets/cra.png',
    'eniripsa': '/assets/eniripsa.png',
    'tofu': '/assets/tofu.png',
    'gobball': '/assets/gobball.png',
    'boss_gobball': '/assets/gobball.png',
    'sunflower': '/assets/sunflower.png',
    'game_background': '/assets/game_background.png',
  };

  const path = assetPaths[key];
  if (!path) return null;

  const img = new Image();
  img.src = path;
  
  img.onload = () => {
    const isChromaKeyable = ['iop', 'cra', 'eniripsa', 'tofu', 'gobball', 'boss_gobball', 'sunflower'].includes(key);
    if (!isChromaKeyable) {
      imageCache[key] = img;
      return;
    }
    try {
      const offscreenCanvas = document.createElement('canvas');
      offscreenCanvas.width = img.width;
      offscreenCanvas.height = img.height;
      const ctx = offscreenCanvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, img.width, img.height);
        const data = imgData.data;
        const width = img.width;
        const height = img.height;

        // Background color is the pixel at (0, 0)
        const bgR = data[0];
        const bgG = data[1];
        const bgB = data[2];

        // Visited map for flood fill
        const visited = new Uint8Array(width * height);
        const queue: number[] = [];

        // Push border pixels
        const checkPush = (x: number, y: number) => {
          const idx = y * width + x;
          if (visited[idx]) return;
          const pixelStart = idx * 4;
          const r = data[pixelStart];
          const g = data[pixelStart + 1];
          const b = data[pixelStart + 2];
          
          // Color tolerance distance of 45
          const dist = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
          if (dist < 45) {
            visited[idx] = 1;
            queue.push(idx);
          }
        };

        for (let x = 0; x < width; x++) {
          checkPush(x, 0);
          checkPush(x, height - 1);
        }
        for (let y = 0; y < height; y++) {
          checkPush(0, y);
          checkPush(width - 1, y);
        }

        // BFS flood fill
        let head = 0;
        while (head < queue.length) {
          const currIdx = queue[head++];
          const currX = currIdx % width;
          const currY = Math.floor(currIdx / width);

          // Clear alpha channel
          const pixelStart = currIdx * 4;
          data[pixelStart + 3] = 0;

          // Check neighbors
          if (currX > 0) checkPush(currX - 1, currY);
          if (currX < width - 1) checkPush(currX + 1, currY);
          if (currY > 0) checkPush(currX, currY - 1);
          if (currY < height - 1) checkPush(currX, currY + 1);
        }

        ctx.putImageData(imgData, 0, 0);
        imageCache[key] = offscreenCanvas;
      }
    } catch (e) {
      console.error("Error processing chroma key:", e);
      imageCache[key] = img;
    }
  };

  imageCache[key] = img;
  return img;
}

const WORLD_MAP = [
  [
    { x: -2, y: -2, name: "Deep Woods", color: "#064e3b" },
    { x: -1, y: -2, name: "Astrub Graveyard", color: "#334155" },
    { x: 0, y: -2, name: "Rocky Mountain Pass", color: "#475569" },
    { x: 1, y: -2, name: "Gobball Meadow", color: "#991b1b" },
    { x: 2, y: -2, name: "Royal Sanctuary", color: "#701a75" }
  ],
  [
    { x: -2, y: -1, name: "Forgotten Swamps", color: "#166534" },
    { x: -1, y: -1, name: "Astrub Forest", color: "#14532d" },
    { x: 0, y: -1, name: "Northern Road", color: "#166534" },
    { x: 1, y: -1, name: "Gobball Corner", color: "#7f1d1d" },
    { x: 2, y: -1, name: "Lava Cliffs", color: "#9a3412" }
  ],
  [
    { x: -2, y: 0, name: "Whispering Windmills", color: "#854d0e" },
    { x: -1, y: 0, name: "Astrub Meadow (West)", color: "#15803d" },
    { x: 0, y: 0, name: "Astrub Square", color: "#1e3a8a" },
    { x: 1, y: 0, name: "Astrub Meadow (East)", color: "#15803d" },
    { x: 2, y: 0, name: "Bandit Lair", color: "#3b0764" }
  ],
  [
    { x: -2, y: 1, name: "West Coast Beach", color: "#0e7490" },
    { x: -1, y: 1, name: "South Fields", color: "#ca8a04" },
    { x: 0, y: 1, name: "Wheat Fields", color: "#eab308" },
    { x: 1, y: 1, name: "Gobball Dungeon", color: "#450a0a" },
    { x: 2, y: 1, name: "Sunny Beach", color: "#0891b2" }
  ],
  [
    { x: -2, y: 2, name: "Fisherman Bay", color: "#155e75" },
    { x: -1, y: 2, name: "Southern Marshes", color: "#1e3a5f" },
    { x: 0, y: 2, name: "Mushroom Glade", color: "#4d7c0f" },
    { x: 1, y: 2, name: "South Fields Outskirts", color: "#ca8a04" },
    { x: 2, y: 2, name: "Coral Shore", color: "#0f766e" }
  ]
];

export const GameCanvas: React.FC<GameCanvasProps> = ({
  grid,
  player,
  monsters,
  gameState,
  combatTurn,
  selectedSpell,
  onCellClick,
  hoveredCell,
  setHoveredCell,
  placementCells,
  activePath,
  validSpellTargets,
  floatingTexts: parentFloatingTexts,
  spellVFXs: parentSpellVFXs,
  
  otherPlayers,
  activeBattles,
  playerMapX,
  playerMapY,
  harvestedWheat,
  completedQuests,
  wanderingMobs,
  localPlayerId,
  isWalking: isPlayerWalking,
  party = [],
  followedPlayerName = null,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const width = grid.length;
  const height = grid[0]?.length || 0;

  // Render sizes (dynamic tile sizes based on canvas size)
  const [tileWidth, setTileWidth] = useState(96);
  const [tileHeight, setTileHeight] = useState(48);

  // Viewport offsets
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);

  // Dragging the canvas view
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });

  // Visual positions of entities for smooth movement interpolation
  const visualPlayer = useRef({ x: player.x, y: player.y });
  const visualMonsters = useRef<Record<string, { x: number; y: number }>>({});
  const visualOtherPlayers = useRef<Record<string, { x: number; y: number }>>({});

  // Death animation progress per entity (0 to 1)
  const deathAnimProgress = useRef<Record<string, number>>({});

  const isMyTurn = combatTurn === 'player' || (localPlayerId && combatTurn === localPlayerId);

  // Local copy of floating texts and VFXs to animate smoothly inside requestAnimationFrame using refs
  const localTextsRef = useRef<FloatingText[]>([]);
  const localVFXsRef = useRef<SpellVFX[]>([]);

  // Sync floating texts from parent
  useEffect(() => {
    if (parentFloatingTexts.length > 0) {
      const existingIds = new Set(localTextsRef.current.map(t => t.id));
      const newTexts = parentFloatingTexts.filter(t => !existingIds.has(t.id));
      if (newTexts.length > 0) {
        localTextsRef.current = [...localTextsRef.current, ...newTexts];
      }
    }
  }, [parentFloatingTexts]);

  // Sync spell VFXs from parent
  useEffect(() => {
    if (parentSpellVFXs.length > 0) {
      const existingIds = new Set(localVFXsRef.current.map(v => v.id));
      const newVFXs = parentSpellVFXs.filter(v => !existingIds.has(v.id));
      if (newVFXs.length > 0) {
        localVFXsRef.current = [...localVFXsRef.current, ...newVFXs];
      }
    }
  }, [parentSpellVFXs]);

  // Clear local animations when map changes
  useEffect(() => {
    localTextsRef.current = [];
    localVFXsRef.current = [];
    deathAnimProgress.current = {};
  }, [playerMapX, playerMapY]);

  // Reset death animations on game state change (new combat, back to exploration)
  useEffect(() => {
    deathAnimProgress.current = {};
  }, [gameState]);

  // Adjust offset when container resizes using ResizeObserver to prevent layout shift coordinate bugs
  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width: rectWidth, height: rectHeight } = entry.contentRect;
        if (rectWidth === 0 || rectHeight === 0) continue;

        canvas.width = rectWidth;
        canvas.height = rectHeight;
        
        // Calculate dynamic tile sizes to fill the viewport exactly like Dofus
        // Horizontal span is 11 * tileWidth. Vertical span is 12 * tileHeight.
        const tHeight = Math.min(rectWidth / 22, rectHeight / 12);
        const tWidth = tHeight * 2;
        
        setTileHeight(tHeight);
        setTileWidth(tWidth);

        // Center of the grid in screen space (relative to 0 offset)
        const centerIso = { x: 11.5, y: 11.5 };
        const screenCenter = isoToScreen(centerIso.x, centerIso.y, tWidth, tHeight, 0, 0);
        
        setOffsetX(rectWidth / 2 - screenCenter.x);
        setOffsetY(rectHeight / 2 - screenCenter.y);
      }
    });

    resizeObserver.observe(canvas);
    return () => {
      resizeObserver.disconnect();
    };
  }, [width, height]);

  // Mouse Handlers for clicking and tracking
  const handleMouseDown = (_e: React.MouseEvent<HTMLCanvasElement>) => {
    // Dragging disabled to keep map locked and centered
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const clientX = (e.clientX - rect.left) * (canvasRef.current.width / (rect.width || 1));
      const clientY = (e.clientY - rect.top) * (canvasRef.current.height / (rect.height || 1));

      // Track hovered cell
      const iso = screenToIso(clientX, clientY, tileWidth, tileHeight, offsetX, offsetY);
      if (iso.x >= 0 && iso.x < width && iso.y >= 0 && iso.y < height && isCellWalkableRectangle(iso.x, iso.y)) {
        setHoveredCell(iso);
      } else {
        setHoveredCell(null);
      }
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (e.button === 0 && hoveredCell) {
      onCellClick(hoveredCell.x, hoveredCell.y);
    }
  };

  const handleMouseLeave = () => {
    setHoveredCell(null);
  };

  // Main Canvas Render Loop with RequestAnimationFrame
  useEffect(() => {
    let animationId: number;

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Enable high-quality image smoothing for anti-aliasing of scaled sprites
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Clear Canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw scenic fantasy background image
      const bgImg = getSpriteImage('game_background');
      const isBgLoaded = bgImg && (
        (bgImg instanceof HTMLCanvasElement) ||
        ((bgImg as HTMLImageElement).complete && (bgImg as HTMLImageElement).naturalWidth !== 0)
      );

      if (isBgLoaded) {
        // Cover scaling calculation
        const scale = Math.max(canvas.width / bgImg.width, canvas.height / bgImg.height);
        const w = bgImg.width * scale;
        const h = bgImg.height * scale;
        const x = (canvas.width - w) / 2;
        const y = (canvas.height - h) / 2;
        ctx.drawImage(bgImg, x, y, w, h);
        
        // Semi-transparent dark overlay to keep the isometric tactical grid highly readable
        ctx.fillStyle = 'rgba(15, 23, 42, 0.78)'; 
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else {
        // Fallback to solid deep slate blue background
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // Draw beautiful background details (light grid lines for extra depth)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }

      // Smooth interpolation for visual entities
      // Interpolate Player visual position
      if (Math.abs(player.x - visualPlayer.current.x) > 2 || Math.abs(player.y - visualPlayer.current.y) > 2) {
        visualPlayer.current.x = player.x;
        visualPlayer.current.y = player.y;
      } else {
        visualPlayer.current.x += (player.x - visualPlayer.current.x) * 0.12;
        visualPlayer.current.y += (player.y - visualPlayer.current.y) * 0.12;
      }

      // Interpolate Monsters visual positions
      monsters.forEach(m => {
        if (!visualMonsters.current[m.id]) {
          visualMonsters.current[m.id] = { x: m.x, y: m.y };
        } else {
          if (Math.abs(m.x - visualMonsters.current[m.id].x) > 2 || Math.abs(m.y - visualMonsters.current[m.id].y) > 2) {
            visualMonsters.current[m.id].x = m.x;
            visualMonsters.current[m.id].y = m.y;
          } else {
            visualMonsters.current[m.id].x += (m.x - visualMonsters.current[m.id].x) * 0.12;
            visualMonsters.current[m.id].y += (m.y - visualMonsters.current[m.id].y) * 0.12;
          }
        }
      });

      // Interpolate Other Players visual positions
      otherPlayers.forEach(p => {
        if (!visualOtherPlayers.current[p.id]) {
          visualOtherPlayers.current[p.id] = { x: p.x, y: p.y };
        } else {
          if (Math.abs(p.x - visualOtherPlayers.current[p.id].x) > 2 || Math.abs(p.y - visualOtherPlayers.current[p.id].y) > 2) {
            visualOtherPlayers.current[p.id].x = p.x;
            visualOtherPlayers.current[p.id].y = p.y;
          } else {
            visualOtherPlayers.current[p.id].x += (p.x - visualOtherPlayers.current[p.id].x) * 0.12;
            visualOtherPlayers.current[p.id].y += (p.y - visualOtherPlayers.current[p.id].y) * 0.12;
          }
        }
      });

      // RENDER CELLS (GRID)
      const renderCells: { cell: GridCell; screenX: number; screenY: number }[] = [];
      for (let x = 0; x < width; x++) {
        for (let y = 0; y < height; y++) {
          const screenPos = isoToScreen(x, y, tileWidth, tileHeight, offsetX, offsetY);
          renderCells.push({
            cell: grid[x][y],
            screenX: screenPos.x,
            screenY: screenPos.y,
          });
        }
      }

      // Sort cells back-to-front (isometric depth sorting: x + y determines drawing order)
      renderCells.sort((a, b) => (a.cell.x + a.cell.y) - (b.cell.x + b.cell.y));

      // Draw ground tiles
      renderCells.forEach(({ cell, screenX, screenY }) => {
        if (!isCellInsideRectangle(cell.x, cell.y)) return;
        ctx.save();
        
        // Helper to reset current path to isometric diamond
        const beginDiamond = () => {
          ctx.beginPath();
          ctx.moveTo(screenX, screenY - tileHeight / 2);
          ctx.lineTo(screenX + tileWidth / 2, screenY);
          ctx.lineTo(screenX, screenY + tileHeight / 2);
          ctx.lineTo(screenX - tileWidth / 2, screenY);
          ctx.closePath();
        };

        // 1. Determine base color of tile (alternate checkerboard pattern for tactile visual aesthetics)
        const isAlternate = (cell.x + cell.y) % 2 === 0;
        let baseColor = isAlternate ? '#4d7c0f' : '#3f6212'; // All tiles are green grass

        beginDiamond();
        ctx.fillStyle = baseColor;
        ctx.fill();

        // Highlight cells under active spell range, target range, or paths
        const isHovered = hoveredCell && hoveredCell.x === cell.x && hoveredCell.y === cell.y;
        const isPlacement = placementCells.some(p => p.x === cell.x && p.y === cell.y);
        
        const pathIndex = activePath.findIndex(p => p.x === cell.x && p.y === cell.y);
        const isInPath = pathIndex !== -1;
        const isPathWalkable = gameState === 'combat' ? (pathIndex < player.mp) : true;
        
        const isValidSpellTarget = validSpellTargets.some(p => p.x === cell.x && p.y === cell.y);

        // Check if cell is within movement range (Manhattan distance for visual simplicity)
        const isWithinMPRange = gameState === 'combat' && 
                                isMyTurn && 
                                !selectedSpell && 
                                !cell.isObstacle && 
                                cell.walkable &&
                                (Math.abs(cell.x - player.x) + Math.abs(cell.y - player.y) <= player.mp) &&
                                (cell.x !== player.x || cell.y !== player.y);

        // Highlight spell AoE
        let isSpellAoETarget = false;
        if (selectedSpell && hoveredCell && validSpellTargets.some(p => p.x === hoveredCell.x && p.y === hoveredCell.y)) {
          const aoeCells = getAoECells(hoveredCell, { x: player.x, y: player.y }, selectedSpell.aoeType, selectedSpell.aoeSize);
          if (aoeCells.some(p => p.x === cell.x && p.y === cell.y)) {
            isSpellAoETarget = true;
          }
        }

        // Draw tactical overlays
        if (gameState === 'placement' && isPlacement) {
          beginDiamond();
          ctx.fillStyle = 'rgba(59, 130, 246, 0.4)'; // Blue transparent for player placement
          ctx.fill();
        } else if (gameState === 'combat') {
          if (isSpellAoETarget) {
            beginDiamond();
            ctx.fillStyle = 'rgba(239, 68, 68, 0.5)'; // Orange/Red glow for spell AoE
            ctx.fill();
          } else if (isValidSpellTarget) {
            beginDiamond();
            ctx.fillStyle = 'rgba(249, 115, 22, 0.25)'; // Reddish transparent for spell range
            ctx.fill();
          } else if (isInPath) {
            beginDiamond();
            if (isPathWalkable) {
              ctx.fillStyle = 'rgba(16, 185, 129, 0.4)'; // Green transparent for movement path
            } else {
              ctx.fillStyle = 'rgba(239, 68, 68, 0.35)'; // Red transparent for out-of-MP path
            }
            ctx.fill();
          } else if (isWithinMPRange) {
            beginDiamond();
            ctx.fillStyle = 'rgba(59, 130, 246, 0.08)'; // Very subtle blue overlay for reachable area
            ctx.fill();
            
            // Draw a subtle blue outline on the tile border
            beginDiamond();
            ctx.strokeStyle = 'rgba(59, 130, 246, 0.25)';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        } else if (gameState === 'exploration' && isInPath) {
          beginDiamond();
          ctx.fillStyle = 'rgba(16, 185, 129, 0.3)';
          ctx.fill();
        }

        // Cell border outline
        beginDiamond();
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
        if (isHovered) {
          ctx.strokeStyle = '#facc15'; // Golden outline on hover
          ctx.lineWidth = 2;
        } else {
          ctx.lineWidth = 1;
        }
        ctx.stroke();

        // 2. Draw natural textures (draw last using independent paths to prevent barbell outline artifacts)
        ctx.fillStyle = isAlternate ? '#65a30d' : '#4d7c0f';
        ctx.beginPath();
        ctx.arc(screenX - 8, screenY - 2, 1.5, 0, Math.PI * 2);
        ctx.arc(screenX + 6, screenY + 4, 1.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        // 2. Draw 3D-like obstacle objects on top of tiles
        let shouldDrawObstacle = cell.isObstacle;
        if (cell.isObstacle && !cell.walkable) {
          const diff = cell.x - cell.y;
          const sum = cell.x + cell.y;
          // Check if this is a boundary cell (outside walkable rectangle bounds)
          const isBoundaryCell = diff < -9 || diff > 9 || sum < 13 || sum > 33;
          if (isBoundaryCell) {
            // Hide boundary walls where player can move to adjacent map
            if (diff > 9 && playerMapX < 2) shouldDrawObstacle = false;   // Right edge → can go right
            if (diff < -9 && playerMapX > -2) shouldDrawObstacle = false;  // Left edge → can go left
            if (sum < 13 && playerMapY > -2) shouldDrawObstacle = false;   // Top edge → can go up
            if (sum > 33 && playerMapY < 2) shouldDrawObstacle = false;    // Bottom edge → can go down
          }
        }

        if (shouldDrawObstacle) {
          ctx.save();
          // Draw a stylized cartoon rock or column on cell
          ctx.shadowColor = 'rgba(0,0,0,0.4)';
          ctx.shadowBlur = 8;
          ctx.shadowOffsetY = 4;
          
          ctx.fillStyle = cell.type === 'stone' ? '#64748b' : '#1e293b';
          
          // Draw column
          ctx.beginPath();
          ctx.moveTo(screenX, screenY - tileHeight / 2 - 16);
          ctx.lineTo(screenX + tileWidth / 3, screenY - 16);
          ctx.lineTo(screenX + tileWidth / 3, screenY + tileHeight / 4);
          ctx.lineTo(screenX, screenY + tileHeight / 2);
          ctx.lineTo(screenX - tileWidth / 3, screenY + tileHeight / 4);
          ctx.lineTo(screenX - tileWidth / 3, screenY - 16);
          ctx.closePath();
          ctx.fill();
          
          // Draw rock top facet
          ctx.fillStyle = cell.type === 'stone' ? '#94a3b8' : '#334155';
          ctx.beginPath();
          ctx.moveTo(screenX, screenY - tileHeight / 2 - 24);
          ctx.lineTo(screenX + tileWidth / 3, screenY - 16);
          ctx.lineTo(screenX, screenY - 8);
          ctx.lineTo(screenX - tileWidth / 3, screenY - 16);
          ctx.closePath();
          ctx.fill();
          
          ctx.restore();
        }

        // Draw transition zone indicator in exploration mode
        const isMapEdge = (cell.x - cell.y === -9) || (cell.x - cell.y === 9) || (cell.x + cell.y === 13) || (cell.x + cell.y === 33);
        if (gameState === 'exploration' && isMapEdge && cell.walkable) {
          ctx.save();
          
          const isHovered = hoveredCell && hoveredCell.x === cell.x && hoveredCell.y === cell.y;
          const alpha = 0.25 + Math.sin(Date.now() / 200) * 0.15;
          ctx.fillStyle = `rgba(234, 179, 8, ${isHovered ? 0.75 : alpha})`; // Pulsing golden color
          
          ctx.beginPath();
          ctx.moveTo(screenX, screenY - tileHeight / 2);
          ctx.lineTo(screenX + tileWidth / 2, screenY);
          ctx.lineTo(screenX, screenY + tileHeight / 2);
          ctx.lineTo(screenX - tileWidth / 2, screenY);
          ctx.closePath();
          ctx.fill();
 
          // Draw arrows on edge tiles
          if (isHovered) {
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            let arrow = '🧭';
            if (cell.x - cell.y === -9) arrow = '◀️';
            if (cell.x - cell.y === 9) arrow = '▶️';
            if (cell.x + cell.y === 13) arrow = '▲';
            if (cell.x + cell.y === 33) arrow = '▼';
            ctx.fillText(arrow, screenX, screenY);
          }
          ctx.restore();
        }

        // Interactive Objects & Lobbies (shifted by +5 coordinates for larger grid compatibility)
        const isWheat = (playerMapX === 0 && playerMapY === 1 && ((cell.x === 7 && cell.y === 8) || (cell.x === 8 && cell.y === 11) || (cell.x === 12 && cell.y === 9) || (cell.x === 11 && cell.y === 13))) ||
                        (playerMapX === 0 && playerMapY === 0 && ((cell.x === 13 && cell.y === 7) || (cell.x === 14 && cell.y === 7))) ||
                        (playerMapX === -1 && playerMapY === 0 && ((cell.x === 9 && cell.y === 9) || (cell.x === 10 && cell.y === 12) || (cell.x === 7 && cell.y === 13)));

        const isHarvested = isWheat && harvestedWheat.includes(`${cell.x},${cell.y}`);
        const isWell = playerMapX === 0 && playerMapY === 0 && cell.x === 10 && cell.y === 10;
        const isNPC = playerMapX === 0 && playerMapY === 0 && cell.x === 11 && cell.y === 9;
        const isDungeonGate = playerMapX === 1 && playerMapY === 1 && cell.x === 10 && cell.y === 7;
        const battleLobby = activeBattles.find(b => b.mapX === playerMapX && b.mapY === playerMapY && b.x === cell.x && b.y === cell.y);

        if (gameState === 'exploration' && (isWell || isNPC || isDungeonGate || isWheat || battleLobby)) {
          ctx.save();
          ctx.font = '26px Arial';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          
          if (isWell) {
            ctx.fillText('⛲', screenX, screenY + 4);
            ctx.fillStyle = '#60a5fa';
            ctx.font = 'bold 9px sans-serif';
            ctx.fillText('Astrub Well', screenX, screenY - 26);
            if (isHovered && gameState === 'exploration') {
              ctx.fillStyle = '#facc15';
              ctx.fillText('(Click to Heal)', screenX, screenY - 36);
            }
          } else if (isNPC) {
            ctx.fillText('🧙', screenX, screenY + 4);
            ctx.fillStyle = '#a7f3d0';
            ctx.font = 'bold 9px sans-serif';
            ctx.fillText('Astrub Citizen', screenX, screenY - 26);
            
            // Draw exclamation mark if quests are not completed
            if (completedQuests.length < 3) {
              const bounce = Math.sin(Date.now() / 150) * 3;
              ctx.fillStyle = '#fbbf24';
              ctx.font = 'bold 18px Arial';
              ctx.fillText('!', screenX, screenY - 38 + bounce);
            }
          } else if (isDungeonGate) {
            ctx.fillText('⛩️', screenX, screenY + 4);
            ctx.fillStyle = '#f87171';
            ctx.font = 'bold 9px sans-serif';
            ctx.fillText('Gobball Dungeon', screenX, screenY - 26);
            if (isHovered && gameState === 'exploration') {
              ctx.fillStyle = '#facc15';
              ctx.fillText('(Req. Key)', screenX, screenY - 36);
            }
          } else if (isWheat) {
            ctx.fillText(isHarvested ? '🍂' : '🌾', screenX, screenY + 4);
            if (isHovered && !isHarvested && gameState === 'exploration') {
              ctx.fillStyle = '#fbbf24';
              ctx.font = 'bold 8px sans-serif';
              ctx.fillText('Harvest (Click)', screenX, screenY - 22);
            }
          } else if (battleLobby) {
            const flash = Math.floor(Date.now() / 250) % 2 === 0;
            ctx.fillText(flash ? '⚔️' : '🛡️', screenX, screenY + 4);
            ctx.fillStyle = '#ef4444';
            ctx.font = 'bold 9px sans-serif';
            ctx.fillText(`${battleLobby.creatorName}'s fight`, screenX, screenY - 26);
            if (isHovered && gameState === 'exploration') {
              ctx.fillStyle = '#facc15';
              ctx.fillText('(Click to Join)', screenX, screenY - 36);
            }
          }
          ctx.restore();
        }
      });

      // RENDER ENTITIES (Depth sorted relative to their visual position)
      const entities: {
        type: 'player' | 'monster' | 'other_player' | 'battle';
        id: string;
        visualX: number;
        visualY: number;
        avatar: string;
        color: string;
        name: string;
        hp: number;
        maxHp: number;
        ap: number;
        mp: number;
        level?: number;
        isCombat?: boolean;
        className?: string;
        isDead?: boolean;
      }[] = [
        {
          type: 'player',
          id: 'player',
          visualX: visualPlayer.current.x,
          visualY: visualPlayer.current.y,
          avatar: player.avatar,
          color: player.color,
          name: player.name || player.className,
          className: player.className, // This is now the actual class key (iop/cra/eniripsa)
          hp: player.hp,
          maxHp: player.maxHp,
          ap: player.ap,
          mp: player.mp,
        },
        ...monsters.map(m => ({
          type: 'monster' as const,
          id: m.id,
          visualX: visualMonsters.current[m.id]?.x ?? m.x,
          visualY: visualMonsters.current[m.id]?.y ?? m.y,
          avatar: m.avatar,
          color: m.color,
          name: m.name,
          className: undefined,
          hp: m.hp,
          maxHp: m.maxHp,
          ap: m.ap,
          mp: m.mp,
          isDead: m.hp <= 0,
        })),
        ...otherPlayers
          .filter(p => p.mapX === playerMapX && p.mapY === playerMapY && !p.isCombat)
          .map(p => {
            const vis = visualOtherPlayers.current[p.id] || { x: p.x, y: p.y };
            return {
              type: 'other_player' as const,
              id: p.id,
              visualX: vis.x,
              visualY: vis.y,
              avatar: p.avatar,
              color: p.color,
              name: p.name,
              className: p.className, // Crucial for correct class sprite selection!
              hp: (p as any).hp ?? (p.isCombat ? 100 : 100),
              maxHp: (p as any).maxHp ?? 100,
              ap: (p as any).ap ?? 6,
              mp: (p as any).mp ?? 3,
              level: p.level,
              isCombat: p.isCombat,
            };
          }),
        ...(gameState === 'exploration' ? (wanderingMobs || []).map(mob => {
          const monsterKey = mob.monsters[0] || 'gobball';
          const name = monsterKey === 'boss_gobball' ? 'Royal Gobball' : monsterKey === 'gobball' ? 'Gobball' : monsterKey === 'sunflower' ? 'Wild Sunflower' : 'Tofu';
          return {
            type: 'monster' as const,
            id: mob.id,
            visualX: mob.x,
            visualY: mob.y,
            avatar: mob.avatar,
            color: '#ef4444',
            name: `${name} (Lvl ${mob.level})`,
            className: undefined,
            hp: 1,
            maxHp: 1,
            ap: 0,
            mp: 0,
          };
        }) : []),
        ...(gameState === 'exploration' ? activeBattles.filter(b => b.mapX === playerMapX && b.mapY === playerMapY).map(b => ({
          type: 'battle' as const,
          id: b.battleId,
          visualX: b.x,
          visualY: b.y,
          avatar: '⚔️',
          color: '#ef4444',
          name: `${b.creatorName}'s Fight`,
          className: undefined,
          hp: 1,
          maxHp: 1,
          ap: 0,
          mp: 0,
          level: 0,
          isCombat: false,
        })) : []),
      ];

      // Depth sort by sum of visual x and y
      entities.sort((a, b) => (a.visualX + a.visualY) - (b.visualX + b.visualY));

      entities.forEach(ent => {
        // Skip rendering fully dead monsters after death animation completes
        if (ent.isDead && gameState === 'combat') {
          // Track death animation progress
          if (!deathAnimProgress.current[ent.id]) {
            deathAnimProgress.current[ent.id] = 0;
          }
          deathAnimProgress.current[ent.id] = Math.min(1, deathAnimProgress.current[ent.id] + 0.03);
          
          // Skip rendering if death animation is complete
          if (deathAnimProgress.current[ent.id] >= 1) return;
        }

        const screenPos = isoToScreen(ent.visualX, ent.visualY, tileWidth, tileHeight, offsetX, offsetY);
        const screenX = screenPos.x;
        const screenY = screenPos.y;

        ctx.save();

        // Apply death animation (fade out + shrink + fall)
        const deathProgress = ent.isDead ? (deathAnimProgress.current[ent.id] || 0) : 0;
        if (deathProgress > 0) {
          ctx.globalAlpha = 1 - deathProgress;
        }

        // 1. Shadow underneath
        ctx.beginPath();
        const shadowScale = deathProgress > 0 ? 1 - deathProgress * 0.8 : 1;
        ctx.ellipse(screenX, screenY + 4, (tileWidth / 3) * shadowScale, (tileHeight / 4) * shadowScale, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.fill();

        // 2. Tactical selection ring
        ctx.beginPath();
        ctx.ellipse(screenX, screenY + 2, tileWidth / 3.5, tileHeight / 4.5, 0, 0, Math.PI * 2);
        
        const isCurrentTurn = (gameState === 'combat' && (
          (combatTurn === 'player' && ent.type === 'player') ||
          (localPlayerId && combatTurn === localPlayerId && ent.type === 'player') ||
          (combatTurn === ent.id && (ent.type === 'monster' || ent.type === 'other_player'))
        ));

        if (isCurrentTurn) {
          ctx.strokeStyle = '#facc15'; // Golden glow
          ctx.lineWidth = 3;
        } else if (ent.type === 'other_player') {
          ctx.strokeStyle = '#a855f7'; // Purple ring for other players
          ctx.lineWidth = 2;
        } else {
          ctx.strokeStyle = ent.type === 'player' ? '#3b82f6' : '#ef4444'; // Blue vs Red ring
          ctx.lineWidth = 2;
        }
        ctx.stroke();

        // 3. Render avatar character (gorgeous Dofus-style sprites!)
        let key = '';
        if (ent.type === 'player' || ent.type === 'other_player') {
          key = (ent.className || '').toLowerCase(); // Use className (e.g. 'iop', 'cra', 'eniripsa')
          if (key !== 'iop' && key !== 'cra' && key !== 'eniripsa') {
            key = ent.name.toLowerCase(); // Fallback to name
            if (key !== 'iop' && key !== 'cra' && key !== 'eniripsa') {
              if (ent.avatar === '🛡️') key = 'iop';
              else if (ent.avatar === '🏹') key = 'cra';
              else if (ent.avatar === '🧚') key = 'eniripsa';
            }
          }
        } else if (ent.type === 'monster') {
          if (ent.name.toLowerCase().includes('royal')) {
            key = 'boss_gobball';
          } else if (ent.name.toLowerCase().includes('gobball')) {
            key = 'gobball';
          } else if (ent.name.toLowerCase().includes('tofu')) {
            key = 'tofu';
          } else if (ent.name.toLowerCase().includes('sunflower')) {
            key = 'sunflower';
          }
        } else if (ent.type === 'battle') {
          key = 'none'; // Fallback to emoji
        }

        const spriteImg = getSpriteImage(key);

        // Bounce character slightly if active or moving
        let targetX = ent.visualX;
        let targetY = ent.visualY;
        if (ent.type === 'player') {
          targetX = player.x;
          targetY = player.y;
        } else if (ent.type === 'monster') {
          const foundMon = monsters.find(m => m.id === ent.id);
          targetX = foundMon?.x ?? ent.visualX;
          targetY = foundMon?.y ?? ent.visualY;
        } else if (ent.type === 'other_player') {
          const foundPlayer = otherPlayers.find(p => p.id === ent.id);
          targetX = foundPlayer?.x ?? ent.visualX;
          targetY = foundPlayer?.y ?? ent.visualY;
        }
        const isMoving = Math.abs(ent.visualX - targetX) > 0.05 || Math.abs(ent.visualY - targetY) > 0.05;
        
        // Walking animation: alternating foot-step bounce + slight tilt
        const isWalkingNow = (ent.type === 'player' && isPlayerWalking) || isMoving;
        let bounce = 0;
        let walkTilt = 0;
        if (isWalkingNow) {
          const walkCycle = Date.now() / 120;
          bounce = Math.abs(Math.sin(walkCycle)) * 6; // Up-down hop
          walkTilt = Math.sin(walkCycle) * 0.06; // Slight left-right lean
        }
        
        // Death animation: fall to the side and shrink
        let deathRotation = 0;
        let deathScale = 1;
        if (deathProgress > 0) {
          deathRotation = deathProgress * Math.PI / 3; // Fall over 60 degrees
          deathScale = 1 - deathProgress * 0.5; // Shrink to 50%
        }

        const isLoaded = spriteImg && (
          (spriteImg instanceof HTMLCanvasElement) ||
          ((spriteImg as HTMLImageElement).complete && (spriteImg as HTMLImageElement).naturalWidth !== 0)
        );

        const isRoyal = ent.name.toLowerCase().includes('royal');
        const isTofu = ent.name.toLowerCase().includes('tofu');
        const dynamicImgSize = isRoyal ? 144 : (isTofu ? 64 : 96);

        if (isLoaded) {
          // Squash and stretch idle animation
          const freq = ent.type === 'monster' ? 180 : 250;
          const amp = ent.type === 'monster' ? 0.04 : 0.03;
          // Phase shift based on position to avoid perfectly synchronized breathing
          const phase = ((ent.visualX || 0) * 2 + (ent.visualY || 0) * 3) % 10;
          const breath = Math.sin(Date.now() / freq + phase);

          let scaleX = 1 + breath * amp * 0.3;
          let scaleY = 1 - breath * amp;
          
          // Apply death shrink
          scaleX *= deathScale;
          scaleY *= deathScale;

          const drawW = dynamicImgSize * scaleX;
          const drawH = dynamicImgSize * scaleY;

          // Apply walking tilt and death rotation
          if (walkTilt !== 0 || deathRotation !== 0) {
            ctx.save();
            ctx.translate(screenX, screenY - drawH / 2 + 8 + bounce);
            ctx.rotate(walkTilt + deathRotation);
            ctx.drawImage(
              spriteImg,
              -drawW / 2,
              -drawH / 2,
              drawW,
              drawH
            );
            ctx.restore();
          } else {
            ctx.drawImage(
              spriteImg,
              screenX - drawW / 2,
              screenY - drawH + 8 + bounce,
              drawW,
              drawH
            );
          }
        } else {
          // Fallback to emoji text if image is still loading or doesn't exist
          ctx.fillStyle = '#ffffff';
          ctx.font = '24px Arial';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.fillText(ent.avatar, screenX, screenY - 2 + bounce);
        }

        // 4. Combat Indicators (Floating text details)
        if (gameState === 'combat') {
          // HP Bar container
          const barW = 40;
          const barH = 5;
          const barX = screenX - barW / 2;
          const barY = screenY - dynamicImgSize - 4 + bounce;

          ctx.fillStyle = 'rgba(0,0,0,0.6)';
          ctx.fillRect(barX, barY, barW, barH);

          // Fill HP percentage
          const hpPercent = Math.max(0, ent.hp / ent.maxHp);
          ctx.fillStyle = (ent.type === 'player' || ent.type === 'other_player') ? '#22c55e' : '#ef4444'; // Green for allies, Red for enemies
          ctx.fillRect(barX + 0.5, barY + 0.5, (barW - 1) * hpPercent, barH - 1);

          // Small tag showing AP/MP
          if (isCurrentTurn) {
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 9px sans-serif';
            ctx.fillText(`${ent.ap} AP | ${ent.mp} MP`, screenX, barY - 4);
          }
        } else {
          // Exploration name hover
          ctx.font = '10px sans-serif';
          if (ent.type === 'other_player') {
            ctx.fillStyle = '#c084fc'; // Purple for other players
            const combatLabel = ent.isCombat ? ' ⚔️ [Fight]' : '';
            ctx.fillText(`${ent.name} (Lvl ${ent.level})${combatLabel}`, screenX, screenY - dynamicImgSize - 4 + bounce);
          } else if (ent.type === 'battle') {
            ctx.fillStyle = '#ef4444';
            ctx.fillText(`${ent.name} (Click to Join)`, screenX, screenY - dynamicImgSize - 4 + bounce);
          } else {
            ctx.fillStyle = '#94a3b8';
            ctx.fillText(ent.name, screenX, screenY - dynamicImgSize - 4 + bounce);
          }
        }

        ctx.restore();
      });

      // ANIMATE & RENDER SPELL VFXs
      ctx.save();
      const nextVFXs: SpellVFX[] = [];
      localVFXsRef.current.forEach(vfx => {
        // Interpolate positions in grid (isometric) coordinates
        const gx = vfx.startX + (vfx.endX - vfx.startX) * vfx.progress;
        const gy = vfx.startY + (vfx.endY - vfx.startY) * vfx.progress;

        // Convert grid position to screen space
        const screenPos = isoToScreen(gx, gy, tileWidth, tileHeight, offsetX, offsetY);
        const x = screenPos.x;
        const y = screenPos.y - 24; // Projectile altitude (chest height)

        // Draw active spell projectile / effect
        ctx.beginPath();
        ctx.arc(x, y, vfx.size, 0, Math.PI * 2);
        ctx.fillStyle = vfx.color;
        ctx.shadowColor = vfx.color;
        ctx.shadowBlur = 15;
        ctx.fill();

        // Particle trail
        const diffX = vfx.endX - vfx.startX;
        const diffY = vfx.endY - vfx.startY;
        for (let i = 0; i < 6; i++) {
          const trailGx = gx - diffX * 0.04 * i;
          const trailGy = gy - diffY * 0.04 * i;
          const trailScreen = isoToScreen(trailGx, trailGy, tileWidth, tileHeight, offsetX, offsetY);
          const tx = trailScreen.x + (Math.random() - 0.5) * 12;
          const ty = trailScreen.y - 24 + (Math.random() - 0.5) * 12;
          
          ctx.beginPath();
          ctx.arc(tx, ty, vfx.size * (1 - i * 0.15), 0, Math.PI * 2);
          ctx.fillStyle = vfx.color;
          ctx.fill();
        }

        // Target cell explosion shockwave at the end
        if (vfx.progress >= 0.85) {
          const impactScreen = isoToScreen(vfx.endX, vfx.endY, tileWidth, tileHeight, offsetX, offsetY);
          const ix = impactScreen.x;
          const iy = impactScreen.y - 24;
          
          // Outer ring
          const ringRadius = (vfx.progress - 0.85) * 200 * 0.35;
          ctx.beginPath();
          ctx.arc(ix, iy, ringRadius, 0, Math.PI * 2);
          ctx.strokeStyle = vfx.color;
          ctx.lineWidth = 4 * (1 - (vfx.progress - 0.85) / 0.15);
          ctx.stroke();

          // Inner sparks
          ctx.strokeStyle = vfx.color;
          ctx.lineWidth = 2;
          const sparkLen = ringRadius * 0.6;
          for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
            const sx = ix + Math.cos(a) * (ringRadius * 0.2);
            const sy = iy + Math.sin(a) * (ringRadius * 0.2);
            const ex = ix + Math.cos(a) * sparkLen;
            const ey = iy + Math.sin(a) * sparkLen;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(ex, ey);
            ctx.stroke();
          }
        }

        if (vfx.progress < 1) {
          nextVFXs.push({
            ...vfx,
            progress: Math.min(1, vfx.progress + 0.08),
          });
        }
      });
      localVFXsRef.current = nextVFXs;
      ctx.restore();

      // ANIMATE & RENDER FLOATING TEXTS (damage numbers, heals)
      ctx.save();
      const nextTexts: FloatingText[] = [];
      localTextsRef.current.forEach(ft => {
        if (ft.dy === undefined) {
          ft.dy = 0;
        }
        
        const vy = ft.vy !== undefined ? ft.vy : -1.5;
        ft.dy += vy;
        ft.vy = vy + 0.08; // gravity drag

        let drawX = ft.x || 0;
        let drawY = ft.y || 0;

        if (ft.gridX !== undefined && ft.gridY !== undefined) {
          const screenPos = isoToScreen(ft.gridX, ft.gridY, tileWidth, tileHeight, offsetX, offsetY);
          drawX = screenPos.x;
          drawY = screenPos.y + ft.dy - 16; // offset slightly above tile
        } else {
          if (ft.y !== undefined) {
            ft.y += vy;
            drawY = ft.y;
          }
        }
        
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillStyle = ft.color;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.strokeText(ft.text, drawX, drawY);
        ctx.fillText(ft.text, drawX, drawY);

        const age = ft.age !== undefined ? ft.age : 0;
        if (age < 1) {
          nextTexts.push({
            ...ft,
            age: age + 0.02, // fades over 50 frames
          });
        }
      });
      localTextsRef.current = nextTexts;
      ctx.restore();

      // Next frame
      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationId);
  }, [grid, player, monsters, gameState, combatTurn, selectedSpell, hoveredCell, placementCells, activePath, validSpellTargets, offsetX, offsetY, otherPlayers, wanderingMobs, isPlayerWalking, tileWidth, tileHeight]);

  return (
    <div className="canvas-container" style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
      {/* MINIMAP OVERLAY */}
      {gameState === 'exploration' && (
        <div style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(8px)',
          border: '2px solid #ca8a04',
          color: '#f8fafc',
          padding: '12px',
          borderRadius: '8px',
          boxShadow: '0 8px 16px rgba(0,0,0,0.5)',
          fontFamily: 'system-ui, sans-serif',
          width: '180px',
          pointerEvents: 'auto',
          zIndex: 10
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', borderBottom: '1px solid #334155', paddingBottom: '4px' }}>
            <span style={{ fontWeight: 'bold', fontSize: '10px', letterSpacing: '0.05em', color: '#fbbf24' }}>🧭 WORLD MAP</span>
            <span style={{ fontSize: '9px', color: '#94a3b8', fontWeight: 'bold' }}>[{playerMapX}, {playerMapY}]</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '4px', marginBottom: '8px' }}>
            {WORLD_MAP.map((row, rIdx) => 
              row.map((mapCell, cIdx) => {
                const isCurrent = mapCell.x === playerMapX && mapCell.y === playerMapY;
                
                // Group members online on this cell
                const membersOnCell = party.filter(memberName => {
                  if (memberName.toLowerCase() === player.name?.toLowerCase()) return false;
                  const presence = otherPlayers.find(p => p.name.toLowerCase() === memberName.toLowerCase());
                  return presence && presence.mapX === mapCell.x && presence.mapY === mapCell.y;
                });
                const hasMember = membersOnCell.length > 0;
                const isFollowedOnCell = followedPlayerName ? membersOnCell.includes(followedPlayerName) : false;

                return (
                  <div
                    key={`${rIdx}-${cIdx}`}
                    title={hasMember ? `${mapCell.name} (Group: ${membersOnCell.join(', ')})` : mapCell.name}
                    className={isFollowedOnCell ? 'followed-minimap-cell' : ''}
                    style={{
                      height: '24px',
                      background: mapCell.color,
                      border: isCurrent ? '2px solid #fbbf24' : isFollowedOnCell ? '2px dashed #fbbf24' : '1px solid #334155',
                      borderRadius: '4px',
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: isCurrent ? '0 0 8px #eab308' : 'none',
                    }}
                  >
                    {isCurrent && (
                      <span style={{ fontSize: '10px', animation: 'bounce 0.8s infinite alternate' }}>📍</span>
                    )}
                    {hasMember && (
                      <span
                        style={{
                          position: 'absolute',
                          bottom: '2px',
                          right: '2px',
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          background: '#10b981',
                          border: '1px solid #0f172a',
                        }}
                      />
                    )}
                  </div>
                );
              })
            )}
          </div>
          
          <div style={{ fontSize: '9px', color: '#cbd5e1', textAlign: 'center', fontWeight: '500' }}>
            Zone: <strong style={{ color: '#fff' }}>{
              WORLD_MAP.flat().find(m => m.x === playerMapX && m.y === playerMapY)?.name || "Unknown Zone"
            }</strong>
          </div>
        </div>
      )}

      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        style={{ display: 'block', width: '100%', height: '100%', cursor: 'pointer' }}
      />
      {gameState === 'exploration' && (
        <div style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          background: 'rgba(15, 23, 42, 0.85)',
          border: '2px solid #ca8a04',
          color: '#e2e8f0',
          padding: '8px 12px',
          borderRadius: '6px',
          fontSize: '11px',
          pointerEvents: 'none',
          boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
          fontFamily: 'monospace'
        }}>
          💡 Click a tile to walk<br/>
          💡 Click maps borders to explore<br/>
          💡 Click monster mobs to battle!
        </div>
      )}
    </div>
  );
};
export default GameCanvas;
