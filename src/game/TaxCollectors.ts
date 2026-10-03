// src/game/TaxCollectors.ts
// Guild Tax Collectors System (Percepteurs)

export interface HarvestedDrop {
  name: string;
  count: number;
  icon: string;
}

export interface TaxCollector {
  id: string;
  name: string;
  zoneId: string;
  zoneName: string;
  deployedAt: number; // timestamp
  accumulatedKamas: number;
  accumulatedXp: number;
  accumulatedDrops: HarvestedDrop[];
  level: number;
  podsCapacity: number;
  prospecting: number;
  wisdom: number;
  armor: number;
  status: 'active' | 'harvesting' | 'under_attack';
}

export interface TaxCollectorState {
  collectors: TaxCollector[];
  maxCollectors: number;
  guildPerkLevel: number;
}

export const AVAILABLE_ZONES_FOR_COLLECTORS = [
  { id: 'astrub_forest', name: 'Astrub Forest', drops: ['Oak Wood', 'Mush Mush Spore', 'Treechnid Bark'], icon: '🌲' },
  { id: 'tainela', name: 'Tainela (Cradle of Gobballs)', drops: ['Gobball Wool', 'Gobball Horn', 'White Leather'], icon: '🐑' },
  { id: 'bwork_camp', name: 'Bwork Encampment', drops: ['Bwork Beer', 'Rusty Helmet', 'Bwork Tooth'], icon: '👺' },
  { id: 'crackler_peaks', name: 'Crackler Mountain', drops: ['Crackler Stone', 'Diamond Stone', 'Iron Chunk'], icon: '⛰️' },
  { id: 'koalak_swamp', name: 'Koalak Lakes', drops: ['Koalak Pelt', 'Boomerang Splinter', 'Swamp Weed'], icon: '🐊' }
];

export const INITIAL_TAX_COLLECTOR_STATE: TaxCollectorState = {
  collectors: [
    {
      id: 'perp_initial_1',
      name: 'Centaur Valiant',
      zoneId: 'tainela',
      zoneName: 'Tainela (Cradle of Gobballs)',
      deployedAt: Date.now() - 3600000, // 1 hr ago
      accumulatedKamas: 2450,
      accumulatedXp: 18400,
      accumulatedDrops: [
        { name: 'Gobball Wool', count: 18, icon: '🐑' },
        { name: 'Gobball Horn', count: 8, icon: '📯' }
      ],
      level: 1,
      podsCapacity: 500,
      prospecting: 120,
      wisdom: 100,
      armor: 50,
      status: 'active'
    }
  ],
  maxCollectors: 3,
  guildPerkLevel: 1
};

export function simulatePercepteurHarvest(
  collector: TaxCollector,
  elapsedSeconds: number
): {
  kamasGained: number;
  xpGained: number;
  newDrops: HarvestedDrop[];
} {
  const zone = AVAILABLE_ZONES_FOR_COLLECTORS.find(z => z.id === collector.zoneId);
  const minutes = Math.floor(elapsedSeconds / 60);

  if (minutes <= 0) return { kamasGained: 0, xpGained: 0, newDrops: [] };

  const kamasGained = Math.round(minutes * (15 + collector.prospecting * 0.1));
  const xpGained = Math.round(minutes * (120 + collector.wisdom * 1.5));
  
  const newDrops: HarvestedDrop[] = [];
  if (zone && Math.random() < Math.min(0.9, minutes * 0.2)) {
    const randomDrop = zone.drops[Math.floor(Math.random() * zone.drops.length)];
    const count = Math.max(1, Math.floor(minutes * 0.5));
    newDrops.push({
      name: randomDrop,
      count,
      icon: zone.icon
    });
  }

  return {
    kamasGained,
    xpGained,
    newDrops
  };
}
