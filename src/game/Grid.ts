export interface GridCell {
  x: number;
  y: number;
  walkable: boolean;
  isObstacle: boolean;
  type: 'grass' | 'dirt' | 'stone' | 'water' | 'wood';
}

export interface Position {
  x: number;
  y: number;
}

// Convert isometric coordinates to screen coordinates
export function isoToScreen(
  x: number,
  y: number,
  tileWidth: number,
  tileHeight: number,
  offsetX: number,
  offsetY: number
): Position {
  return {
    x: (x - y) * (tileWidth / 2) + offsetX,
    y: (x + y) * (tileHeight / 2) + offsetY,
  };
}

// Convert screen coordinates to isometric grid coordinates
export function screenToIso(
  screenX: number,
  screenY: number,
  tileWidth: number,
  tileHeight: number,
  offsetX: number,
  offsetY: number
): Position {
  const dx = screenX - offsetX;
  const dy = screenY - offsetY;
  return {
    x: Math.round((dx / (tileWidth / 2) + dy / (tileHeight / 2)) / 2),
    y: Math.round((dy / (tileHeight / 2) - dx / (tileWidth / 2)) / 2),
  };
}

// Manhattan distance between two isometric cells (orthogonal movements only)
export function getDistance(p1: Position, p2: Position): number {
  return Math.abs(p1.x - p2.x) + Math.abs(p1.y - p2.y);
}

// Check if a position is valid and within grid boundaries
export function isValid(x: number, y: number, width: number, height: number): boolean {
  return x >= 0 && x < width && y >= 0 && y < height;
}

// Crop bounds to make the grid rectangular on screen
export function isCellInsideRectangle(x: number, y: number): boolean {
  const diff = x - y;
  const sum = x + y;
  return diff >= -11 && diff <= 11 && sum >= 11 && sum <= 35;
}

// Crop bounds for walkable cells inside the rendered rectangle
export function isCellWalkableRectangle(x: number, y: number): boolean {
  const diff = x - y;
  const sum = x + y;
  return diff >= -9 && diff <= 9 && sum >= 13 && sum <= 33;
}

// Find neighbors (orthogonal only - North, South, East, West)
export function getNeighbors(pos: Position, width: number, height: number): Position[] {
  const directions = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 },
  ];

  return directions
    .map(d => ({ x: pos.x + d.x, y: pos.y + d.y }))
    .filter(p => isValid(p.x, p.y, width, height));
}

// A* Pathfinding implementation
export function findPath(
  start: Position,
  end: Position,
  grid: GridCell[][],
  occupiedPositions: Position[] = []
): Position[] | null {
  const width = grid.length;
  const height = grid[0]?.length || 0;

  if (!isValid(start.x, start.y, width, height) || !isValid(end.x, end.y, width, height)) {
    return null;
  }

  // End cell must be walkable and not an obstacle
  if (!grid[end.x][end.y].walkable || grid[end.x][end.y].isObstacle) {
    return null;
  }

  // Check if end cell is occupied by another character
  const isOccupied = (pos: Position) => {
    return occupiedPositions.some(p => p.x === pos.x && p.y === pos.y);
  };

  if (isOccupied(end) && !(start.x === end.x && start.y === end.y)) {
    return null;
  }

  interface Node {
    pos: Position;
    g: number; // cost from start
    h: number; // heuristic cost to end
    f: number; // total cost
    parent: Node | null;
  }

  const openList: Node[] = [];
  const closedSet = new Set<string>();

  const startNode: Node = {
    pos: start,
    g: 0,
    h: getDistance(start, end),
    f: getDistance(start, end),
    parent: null,
  };

  openList.push(startNode);

  while (openList.length > 0) {
    // Sort open list by total cost f, then by heuristic h
    openList.sort((a, b) => a.f - b.f || a.h - b.h);
    const currentNode = openList.shift()!;
    const currentKey = `${currentNode.pos.x},${currentNode.pos.y}`;
    closedSet.add(currentKey);

    // Reached destination?
    if (currentNode.pos.x === end.x && currentNode.pos.y === end.y) {
      const path: Position[] = [];
      let curr: Node | null = currentNode;
      while (curr !== null) {
        path.push(curr.pos);
        curr = curr.parent;
      }
      return path.reverse().slice(1); // Return path excluding the start cell
    }

    const neighbors = getNeighbors(currentNode.pos, width, height);

    for (const neighborPos of neighbors) {
      const neighborKey = `${neighborPos.x},${neighborPos.y}`;
      if (closedSet.has(neighborKey)) continue;

      const cell = grid[neighborPos.x][neighborPos.y];
      // Can't walk on obstacles or occupied positions (except start/end exceptions already handled)
      if (!cell.walkable || cell.isObstacle || isOccupied(neighborPos)) {
        continue;
      }

      const gScore = currentNode.g + 1; // Step cost is always 1 in grid
      
      // Tie-breaker: Cross product to prefer straight line from start to end
      const dx1 = neighborPos.x - end.x;
      const dy1 = neighborPos.y - end.y;
      const dx2 = start.x - end.x;
      const dy2 = start.y - end.y;
      const crossProduct = Math.abs(dx1 * dy2 - dx2 * dy1);
      
      const hScore = getDistance(neighborPos, end) + crossProduct * 0.001;
      const fScore = gScore + hScore;

      const existingNode = openList.find(n => n.pos.x === neighborPos.x && n.pos.y === neighborPos.y);

      if (existingNode) {
        if (gScore < existingNode.g) {
          existingNode.g = gScore;
          existingNode.f = fScore;
          existingNode.parent = currentNode;
        }
      } else {
        openList.push({
          pos: neighborPos,
          g: gScore,
          h: hScore,
          f: fScore,
          parent: currentNode,
        });
      }
    }
  }

  return null; // No path found
}

// Line of Sight (LoS) Check
// Step along the vector from start to end, checking if any grid cell crossed is an obstacle
export function checkLineOfSight(
  start: Position,
  end: Position,
  grid: GridCell[][]
): boolean {
  const dist = getDistance(start, end);
  if (dist <= 1) return true; // Adjacent cells always have LoS

  // We do linear interpolation between the start cell center and end cell center
  const steps = dist * 5; // Use 5 checks per distance cell for higher precision
  
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    // Linear interpolation
    const cx = start.x + (end.x - start.x) * t;
    const cy = start.y + (end.y - start.y) * t;
    
    // Round to nearest cell
    const rx = Math.round(cx);
    const ry = Math.round(cy);
    
    // If it's not the start cell and not the end cell
    if ((rx !== start.x || ry !== start.y) && (rx !== end.x || ry !== end.y)) {
      if (grid[rx] && grid[rx][ry]) {
        if (grid[rx][ry].isObstacle) {
          return false; // Obstacle blocks line of sight
        }
      }
    }
  }
  
  return true;
}

// Generates a mock grid with standard elements
export function generateMapGrid(width: number, height: number, seed: number = 0): GridCell[][] {
  const grid: GridCell[][] = [];
  
  for (let x = 0; x < width; x++) {
    const row: GridCell[] = [];
    for (let y = 0; y < height; y++) {
      // Determine if obstacle based on seed, coordinates
      // We keep the center relatively open for fights, but add rocks and trees around
      let isObstacle = false;
      let walkable = true;
      let type: GridCell['type'] = 'grass';
      
      // Edge obstacles or random rocks
      const distFromCenter = Math.sqrt(Math.pow(x - width/2, 2) + Math.pow(y - height/2, 2));
      
      // Let's seed random obstacles
      const rand = Math.sin(x * 12.9898 + y * 78.233 + seed) * 43758.5453123;
      const noise = rand - Math.floor(rand);
      
      if (distFromCenter > 2 && noise < 0.15) {
        isObstacle = true;
        walkable = false;
        type = 'stone';
      } else if (noise < 0.20 && noise >= 0.15 && distFromCenter > 3) {
        // Just standard decorations, not walk-blocking
        type = 'dirt';
      } else if (noise > 0.95 && distFromCenter > 4) {
        // Water patches (no longer blocks walking to prevent invisible obstacles)
        type = 'water';
      }

      // Crop bounds to make the grid rectangular on screen
      const inside = isCellInsideRectangle(x, y);
      if (!inside) {
        isObstacle = true;
        walkable = false;
      }

      // Crop bounds for walkable cells inside the rendered rectangle
      const walkableBound = isCellWalkableRectangle(x, y);
      if (!walkableBound) {
        isObstacle = true;
        walkable = false;
      }

      // Ensure cross pathways and the outer perimeter for map transitions are always walkable
      const isPathway = x === Math.floor(width / 2) || y === Math.floor(height / 2);
      const isBorder = (x - y === -9) || (x - y === 9) || (x + y === 13) || (x + y === 33);
      if (walkableBound && (isPathway || isBorder)) {
        isObstacle = false;
        walkable = true;
        type = 'grass';
      }

      row.push({
        x,
        y,
        walkable,
        isObstacle,
        type,
      });
    }
    grid.push(row);
  }
  
  return grid;
}
