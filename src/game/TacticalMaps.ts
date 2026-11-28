// Isometric Tactical Arena Maps & Dofus-style Zone Map Group Generator.
import { MONSTERS } from './Monsters';
import { DUNGEONS } from './Dungeons';
import type { MonsterTemplate } from './types';

export type CellTerrain = 'floor' | 'obstacle' | 'water';

export interface GridPos {
  x: number;
  y: number;
}

export interface TacticalMapDef {
  id: string;
  name: string;
  biome: 'plains' | 'forest' | 'cavern' | 'pagoda' | 'glacier' | 'jungle' | 'sanctum';
  width: number;
  height: number;
  tiles: CellTerrain[][];
  playerSpawns: GridPos[];
  enemySpawns: GridPos[];
  palette: {
    floorA: string;
    floorB: string;
    obstacleTop: string;
    obstacleSide: string;
    water: string;
    bgGradient: string;
    obstacleEmoji: string;
  };
}

const BIOME_PALETTES: Record<TacticalMapDef['biome'], TacticalMapDef['palette']> = {
  plains: {
    floorA: '#3b6b35',
    floorB: '#335d2d',
    obstacleTop: '#5b4b3a',
    obstacleSide: '#3a2f24',
    water: '#1e6091',
    bgGradient: 'radial-gradient(circle at 50% 25%, #1e3a24 0%, #0d1b12 100%)',
    obstacleEmoji: '🪨',
  },
  forest: {
    floorA: '#2d5a3c',
    floorB: '#254c32',
    obstacleTop: '#1f4225',
    obstacleSide: '#142a18',
    water: '#1a535c',
    bgGradient: 'radial-gradient(circle at 50% 25%, #163024 0%, #091510 100%)',
    obstacleEmoji: '🌲',
  },
  cavern: {
    floorA: '#4a454f',
    floorB: '#3f3b44',
    obstacleTop: '#6b6472',
    obstacleSide: '#2c2830',
    water: '#3b2e5a',
    bgGradient: 'radial-gradient(circle at 50% 25%, #2a2433 0%, #100d14 100%)',
    obstacleEmoji: '⛰️',
  },
  pagoda: {
    floorA: '#6b5344',
    floorB: '#5c4639',
    obstacleTop: '#991b1b',
    obstacleSide: '#5c1010',
    water: '#0e7490',
    bgGradient: 'radial-gradient(circle at 50% 25%, #3b1f1a 0%, #140b09 100%)',
    obstacleEmoji: '🎋',
  },
  glacier: {
    floorA: '#4b7b96',
    floorB: '#3f6a82',
    obstacleTop: '#bae6fd',
    obstacleSide: '#0284c7',
    water: '#0c4a6e',
    bgGradient: 'radial-gradient(circle at 50% 25%, #17344a 0%, #08141f 100%)',
    obstacleEmoji: '🧊',
  },
  jungle: {
    floorA: '#3f6a2e',
    floorB: '#345826',
    obstacleTop: '#713f12',
    obstacleSide: '#422006',
    water: '#0d9488',
    bgGradient: 'radial-gradient(circle at 50% 25%, #1e3819 0%, #0b1609 100%)',
    obstacleEmoji: '🌴',
  },
  sanctum: {
    floorA: '#4c3b66',
    floorB: '#3e3054',
    obstacleTop: '#7c3aed',
    obstacleSide: '#3b0764',
    water: '#312e81',
    bgGradient: 'radial-gradient(circle at 50% 25%, #2a1842 0%, #0d0717 100%)',
    obstacleEmoji: '🔮',
  },
};

export function inferBiomeForMonster(monsterType: string): TacticalMapDef['biome'] {
  const t = monsterType.toLowerCase();
  if (/snow|frost|glacial|ice|frigost|harebourg/.test(t)) return 'glacier';
  if (/panda|bamboo|tanuki|firefoux|kitsou|kimbo|drunken/.test(t)) return 'pagoda';
  if (/crackler|bwork|dragon_pig|minotoror|sandstone/.test(t)) return 'cavern';
  if (/kokoko|moon|mangrove|oyster|reef|kelp|sardine|kral/.test(t)) return 'jungle';
  if (/prespic|oak|mush|wabbit|crow|venom/.test(t)) return 'forest';
  if (/vlad|zinit|inglorium|xelorium|enutrosor|ecaflipus|sramva|karadek|brutas|archon|aurora/.test(t)) return 'sanctum';
  return 'plains';
}

// 5 distinct symmetric tactical layouts (11x11)
const LAYOUT_TEMPLATES: { obstacles: [number, number][]; waters: [number, number][] }[] = [
  // 0: Classic Four-Pillar Arena
  {
    obstacles: [[3, 3], [3, 7], [7, 3], [7, 7], [5, 5]],
    waters: [[5, 2], [5, 8]],
  },
  // 1: River Crossing (shoot over water, bridges at y=2 and y=8)
  {
    obstacles: [[2, 4], [2, 6], [8, 4], [8, 6]],
    waters: [[5, 0], [5, 1], [5, 4], [5, 5], [5, 6], [5, 9], [5, 10]],
  },
  // 2: Diagonal Canyon
  {
    obstacles: [[3, 2], [4, 3], [6, 7], [7, 8], [3, 8], [7, 2]],
    waters: [[5, 5], [4, 6], [6, 4]],
  },
  // 3: Open Duel Courtyard with Cover Corners
  {
    obstacles: [[2, 2], [2, 8], [8, 2], [8, 8], [4, 5], [6, 5]],
    waters: [[5, 3], [5, 7]],
  },
  // 4: Twin Barricades
  {
    obstacles: [[3, 4], [3, 5], [3, 6], [7, 4], [7, 5], [7, 6]],
    waters: [[5, 1], [5, 9]],
  },
];

export function generateTacticalMap(monsterType: string, isDungeon: boolean = false, seedOffset: number = 0): TacticalMapDef {
  const width = 11;
  const height = 11;
  const biome = inferBiomeForMonster(monsterType);
  const hash = monsterType.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), seedOffset);
  const layoutIdx = (hash + (isDungeon ? 2 : 0)) % LAYOUT_TEMPLATES.length;
  const layout = LAYOUT_TEMPLATES[layoutIdx];

  const tiles: CellTerrain[][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => 'floor' as CellTerrain)
  );

  for (const [x, y] of layout.obstacles) {
    if (y >= 0 && y < height && x >= 0 && x < width) tiles[y][x] = 'obstacle';
  }
  for (const [x, y] of layout.waters) {
    if (y >= 0 && y < height && x >= 0 && x < width) tiles[y][x] = 'water';
  }

  // Player spawns on left/bottom-left wing (x = 0..2), Enemy spawns on right/top-right wing (x = 8..10)
  const playerSpawns: GridPos[] = [];
  const enemySpawns: GridPos[] = [];

  const candidatePlayer: GridPos[] = [
    { x: 1, y: 5 }, { x: 1, y: 3 }, { x: 1, y: 7 }, { x: 2, y: 5 },
    { x: 0, y: 4 }, { x: 0, y: 6 }, { x: 2, y: 3 }, { x: 2, y: 7 },
  ];
  const candidateEnemy: GridPos[] = [
    { x: 9, y: 5 }, { x: 9, y: 3 }, { x: 9, y: 7 }, { x: 8, y: 5 },
    { x: 10, y: 4 }, { x: 10, y: 6 }, { x: 8, y: 3 }, { x: 8, y: 7 },
  ];

  for (const pos of candidatePlayer) {
    if (tiles[pos.y][pos.x] === 'floor') playerSpawns.push(pos);
  }
  for (const pos of candidateEnemy) {
    if (tiles[pos.y][pos.x] === 'floor') enemySpawns.push(pos);
  }

  const biomeLabel = biome.charAt(0).toUpperCase() + biome.slice(1);
  return {
    id: `${biome}_${layoutIdx}`,
    name: isDungeon ? `Dungeon Sanctum (${biomeLabel})` : `${biomeLabel} Battleground`,
    biome,
    width,
    height,
    tiles,
    playerSpawns,
    enemySpawns,
    palette: BIOME_PALETTES[biome],
  };
}

// ================= INTERACTIVE DOFUS ZONE MAP MONSTER GROUPS =================

export interface ZoneMonsterGroup {
  id: string;
  monsters: MonsterTemplate[];
  stars: number; // 0..5 Dofus stars (+20% XP & Drops per star)
  isArchmonster: boolean;
  posX: number; // 14..86 (% on map canvas)
  posY: number; // 20..78 (% on map canvas)
  totalLevel: number;
}

export function generateZoneMonsterGroups(selectedZoneIdx: number, playerLevel: number): ZoneMonsterGroup[] {
  const primary = MONSTERS[selectedZoneIdx] || MONSTERS[0];
  if (!primary) return [];

  // Pull neighbor monsters in similar level band for authentic Dofus mixed packs
  const neighbors = MONSTERS.filter((m, idx) =>
    idx !== selectedZoneIdx &&
    Math.abs(m.level - primary.level) <= Math.max(8, Math.round(primary.level * 0.25)) &&
    !m.name.toLowerCase().includes('boss')
  );

  const slots: [number, number][] = [
    [24, 34],
    [68, 30],
    [46, 56],
    [22, 70],
    [76, 66],
  ];

  const isPrimaryBoss = primary.name.toLowerCase().includes('boss');

  return slots.map(([baseX, baseY], idx) => {
    // Pack size: 1 (solo), 2 (duo), 3 (trio), 4 (full pack)
    const packSize = isPrimaryBoss
      ? (idx === 0 ? 1 : Math.min(3, 1 + (idx % 2)))
      : idx === 0
        ? 1 // Always offer a solo monster for quick/safe tactical fights
        : idx === 1
          ? 2
          : Math.min(4, 2 + (idx % 3));

    const pack: MonsterTemplate[] = [primary];
    for (let i = 1; i < packSize; i++) {
      if (neighbors.length > 0 && Math.random() < 0.55) {
        pack.push(neighbors[Math.floor(Math.random() * neighbors.length)]);
      } else {
        pack.push(primary);
      }
    }

    const isArch = idx === 4 && Math.random() < 0.22 && !isPrimaryBoss;
    const stars = Math.min(5, Math.floor(Math.random() * 4) + (packSize >= 3 ? 1 : 0) + (isArch ? 2 : 0));
    const jitterX = Math.round((Math.random() - 0.5) * 8);
    const jitterY = Math.round((Math.random() - 0.5) * 8);

    // Slight scaling check so player knows difficulty
    const totalLevel = pack.reduce((sum, m) => sum + m.level, 0);

    return {
      id: `grp_${selectedZoneIdx}_${idx}_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      monsters: pack,
      stars,
      isArchmonster: isArch,
      posX: Math.max(12, Math.min(88, baseX + jitterX)),
      posY: Math.max(18, Math.min(80, baseY + jitterY)),
      totalLevel: Math.max(1, totalLevel || playerLevel),
    };
  });
}

export function findDungeonForZone(monsterType: string) {
  return DUNGEONS.find(d => d.stages.includes(monsterType)) || null;
}
