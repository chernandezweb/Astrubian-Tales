import { Position, getDistance, findPath } from './Grid';
import { Spell, SpellEffect } from './Spells';

export interface MonsterTemplate {
  type: string;
  name: string;
  maxHp: number;
  baseAp: number;
  baseMp: number;
  avatar: string;
  color: string;
  xpReward: number;
  goldReward: number;
  spells: Spell[];
}

export interface MonsterInstance {
  id: string;
  type: string;
  name: string;
  hp: number;
  maxHp: number;
  ap: number;
  mp: number;
  x: number;
  y: number;
  avatar: string;
  color: string;
  spells: Spell[];
  xpReward: number;
  goldReward: number;
  cooldowns: Record<string, number>; // spellId -> current cooldown turns remaining
}

// Monster Spells
export const MONSTER_SPELLS: Record<string, Spell> = {
  gobball_bite: {
    id: 'gobball_bite',
    name: 'Bite',
    apCost: 4,
    minRange: 1,
    maxRange: 1,
    needLoS: true,
    aoeType: 'single',
    aoeSize: 0,
    cooldownMax: 0,
    description: 'Bites the target in melee range.',
    effects: [{ type: 'damage', element: 'earth', value: 12, valueMax: 18 }],
    color: '#8b5a2b',
    icon: '🐑',
  },
  tofu_peck: {
    id: 'tofu_peck',
    name: 'Peck',
    apCost: 3,
    minRange: 1,
    maxRange: 1,
    needLoS: true,
    aoeType: 'single',
    aoeSize: 0,
    cooldownMax: 0,
    description: 'Pecks the target and runs away.',
    effects: [
      { type: 'damage', element: 'air', value: 8, valueMax: 12 },
      { type: 'buff_mp', element: 'none', value: 1, duration: 1 } // Gains MP
    ],
    color: '#00ced1',
    icon: '🐤',
  },
  wild_slash: {
    id: 'wild_slash',
    name: 'Wild Slash',
    apCost: 4,
    minRange: 1,
    maxRange: 1,
    needLoS: true,
    aoeType: 'single',
    aoeSize: 0,
    cooldownMax: 0,
    description: 'Slashes with sharp claws.',
    effects: [{ type: 'damage', element: 'neutral', value: 16, valueMax: 24 }],
    color: '#a9a9a9',
    icon: '🪵',
  },
  sunflower_seed: {
    id: 'sunflower_seed',
    name: 'Spit Seed',
    apCost: 4,
    minRange: 2,
    maxRange: 5,
    needLoS: true,
    aoeType: 'single',
    aoeSize: 0,
    cooldownMax: 0,
    description: 'Spits a hard seed from a distance.',
    effects: [{ type: 'damage', element: 'fire', value: 10, valueMax: 15 }],
    color: '#ffd700',
    icon: '🌻',
  },
};

export const MONSTER_TEMPLATES: Record<string, MonsterTemplate> = {
  tofu: {
    type: 'tofu',
    name: 'Tofu',
    maxHp: 40,
    baseAp: 6,
    baseMp: 5,
    avatar: '🐤',
    color: '#ffeb3b',
    xpReward: 30,
    goldReward: 5,
    spells: [MONSTER_SPELLS.tofu_peck],
  },
  gobball: {
    type: 'gobball',
    name: 'Gobball',
    maxHp: 80,
    baseAp: 6,
    baseMp: 3,
    avatar: '🐑',
    color: '#e0e0e0',
    xpReward: 60,
    goldReward: 10,
    spells: [MONSTER_SPELLS.gobball_bite],
  },
  boss_gobball: {
    type: 'boss_gobball',
    name: 'Royal Gobball',
    maxHp: 220,
    baseAp: 7,
    baseMp: 4,
    avatar: '👑🐑',
    color: '#ffd700',
    xpReward: 250,
    goldReward: 50,
    spells: [MONSTER_SPELLS.gobball_bite, MONSTER_SPELLS.wild_slash],
  },
  sunflower: {
    type: 'sunflower',
    name: 'Wild Sunflower',
    maxHp: 65,
    baseAp: 6,
    baseMp: 2,
    avatar: '🌻',
    color: '#4caf50',
    xpReward: 50,
    goldReward: 8,
    spells: [MONSTER_SPELLS.sunflower_seed],
  },
};

export interface AIActionResult {
  type: 'move' | 'cast' | 'end_turn';
  targetPos?: Position;
  spell?: Spell;
  path?: Position[]; // For move actions
}

// Logic for determining monster actions in combat
export function getMonsterAction(
  monster: MonsterInstance,
  player: { x: number; y: number },
  grid: any[][],
  otherMonsters: Position[],
  allPlayers: Position[]
): AIActionResult {
  const monsterPos: Position = { x: monster.x, y: monster.y };
  const playerPos: Position = { x: player.x, y: player.y };
  const occupiedPositions = [...allPlayers, ...otherMonsters.filter(m => m.x !== monster.x || m.y !== monster.y)];

  // 1. Try to cast spells if in range
  for (const spell of monster.spells) {
    const isCooldownActive = monster.cooldowns[spell.id] && monster.cooldowns[spell.id] > 0;
    if (monster.ap >= spell.apCost && !isCooldownActive) {
      const distance = getDistance(monsterPos, playerPos);
      
      // Check range bounds
      if (distance >= spell.minRange && distance <= spell.maxRange) {
        // Line of sight check if required
        // Since it's a simple flat check, we can pass grid
        const hasLoS = !spell.needLoS || checkLoSAI(monsterPos, playerPos, grid);
        if (hasLoS) {
          return {
            type: 'cast',
            spell,
            targetPos: playerPos,
          };
        }
      }
    }
  }

  // 2. Tofu behavior: If Tofu pecks, it gets a buff. If it can't peck yet because it's too far,
  // it moves towards player. If it has already pecked (no AP or spell cast), it runs away!
  // General monster movement: If out of range, move closer.
  if (monster.mp > 0) {
    // Find path to player
    // Since player is occupied, A* won't find a path directly to player cell.
    // We look for a path to the nearest adjacent cell to the player.
    const neighbors = [
      { x: playerPos.x + 1, y: playerPos.y },
      { x: playerPos.x - 1, y: playerPos.y },
      { x: playerPos.x, y: playerPos.y + 1 },
      { x: playerPos.x, y: playerPos.y - 1 },
    ].filter(n => n.x >= 0 && n.x < grid.length && n.y >= 0 && n.y < grid[0].length);

    let bestPath: Position[] | null = null;
    let closestDist = Infinity;

    for (const targetCell of neighbors) {
      const cell = grid[targetCell.x][targetCell.y];
      if (cell.walkable && !cell.isObstacle && !occupiedPositions.some(p => p.x === targetCell.x && p.y === targetCell.y)) {
        const path = findPath(monsterPos, targetCell, grid, occupiedPositions);
        if (path) {
          const d = getDistance(monsterPos, targetCell);
          if (path.length < closestDist) {
            closestDist = path.length;
            bestPath = path;
          }
        }
      }
    }

    // Special run away behavior for Tofu if it has already pecked or can't reach player
    const isTofu = monster.type === 'tofu';
    const isOutOfAP = monster.ap < 3; // Tofu peck costs 3 AP

    if (isTofu && isOutOfAP) {
      // Find walkable cell within MP range that maximizes distance from player
      let bestEscapeCell: Position | null = null;
      let maxDist = getDistance(monsterPos, playerPos);

      // Simple scanning of positions within MP distance
      for (let dx = -monster.mp; dx <= monster.mp; dx++) {
        for (let dy = -monster.mp; dy <= monster.mp; dy++) {
          if (Math.abs(dx) + Math.abs(dy) <= monster.mp) {
            const tx = monster.x + dx;
            const ty = monster.y + dy;
            if (tx >= 0 && tx < grid.length && ty >= 0 && ty < grid[0].length) {
              const cell = grid[tx][ty];
              const testPos = { x: tx, y: ty };
              if (cell.walkable && !cell.isObstacle && !occupiedPositions.some(p => p.x === tx && p.y === ty)) {
                // Check if path exists
                const path = findPath(monsterPos, testPos, grid, occupiedPositions);
                if (path && path.length <= monster.mp) {
                  const distToPlayer = getDistance(testPos, playerPos);
                  if (distToPlayer > maxDist) {
                    maxDist = distToPlayer;
                    bestEscapeCell = testPos;
                  }
                }
              }
            }
          }
        }
      }

      if (bestEscapeCell) {
        const path = findPath(monsterPos, bestEscapeCell, grid, occupiedPositions);
        if (path && path.length > 0) {
          // Truncate path to MP range (should already be within MP)
          const actualPath = path.slice(0, monster.mp);
          return {
            type: 'move',
            targetPos: actualPath[actualPath.length - 1],
            path: actualPath,
          };
        }
      }
    }

    // Standard move closer
    if (bestPath && bestPath.length > 0) {
      // Move as far along the path as MP allows
      const actualPath = bestPath.slice(0, monster.mp);
      return {
        type: 'move',
        targetPos: actualPath[actualPath.length - 1],
        path: actualPath,
      };
    }
  }

  // 3. No options left, pass turn
  return {
    type: 'end_turn',
  };
}

// Internal LoS helper
function checkLoSAI(start: Position, end: Position, grid: any[][]): boolean {
  const dist = getDistance(start, end);
  if (dist <= 1) return true;
  const steps = dist * 5;
  
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const rx = Math.round(start.x + (end.x - start.x) * t);
    const ry = Math.round(start.y + (end.y - start.y) * t);
    
    if ((rx !== start.x || ry !== start.y) && (rx !== end.x || ry !== end.y)) {
      if (grid[rx] && grid[rx][ry] && grid[rx][ry].isObstacle) {
        return false;
      }
    }
  }
  return true;
}
