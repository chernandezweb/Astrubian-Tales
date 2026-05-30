// Treasure hunt clue/landmark generation.

export const LANDMARK_EMOJI: Record<string, string> = {
  "Hollow Log": "🪵",
  "Broken Wagon": "🛒",
  "Glowing Totem": "🗿",
  "Skeleton Remains": "💀",
  "Sacred Tomb": "⚰️",
  "Discarded Shield": "🛡️",
  "Mystic Runestone": "📜",
  "Lost Toy": "🧸",
  "Campfire Ashes": "🔥",
  "Old Well": "⛲",
  "Mossy Barrel": "🛢️",
  "Rusty Anchor": "⚓",
  "Wooden Bench": "🪑",
  "Weathered Signpost": "🚏",
  "Suspicious Sack": "🎒",
  "Ancient Statue": "🗽",
  "Fallen Column": "🏛️",
  "Giant Mushroom": "🍄",
  "Abandoned Cart": "🚚",
  "Stray Wheelbarrow": "🛻"
};

export const getLandmarksForCoordinate = (x: number, y: number, zoneId: string) => {
  // Deterministic generation
  const zoneSeedMap: Record<string, number> = {
    astrub_forest: 1,
    astrub_fields: 2,
    astrub_mines: 3,
    jelly_peninsula: 4,
    frozen_peaks: 5,
    pandala_pagoda: 6,
    bamboo_grove: 7,
    dragon_pig_sanctuary: 8,
    pandikaze_beach: 9,
    frigost_village: 10,
    tengu_hideout: 11,
    mush_mush_forest: 12,
    counts_castle: 13,
    sufokia_reef: 14,
    sufokia_trench: 15,
    sufokia_kelp_forest: 16,
    sufokia_kralamoure_pit: 17,
    mount_zinit: 18,
    otomai_mangroves: 19,
    otomai_serpent_swamp: 20,
    otomai_minotoror_lab: 21,
    wabbit_meadow: 22,
    wabbit_castle_grounds: 23,
    wabbit_dark_warren: 24,
    brakmar_shadow_plane: 25,
    brakmar_palace: 26,
    bonta_sky_temple: 27,
    bonta_clouds: 28,
  };
  const seed = Math.abs(Math.sin(x * 12.9898 + y * 78.233 + (zoneSeedMap[zoneId] ?? 5)) * 43758.5453);
  const landmarks = [
    "Hollow Log", "Broken Wagon", "Glowing Totem", "Skeleton Remains", "Sacred Tomb",
    "Discarded Shield", "Mystic Runestone", "Lost Toy", "Campfire Ashes", "Old Well",
    "Mossy Barrel", "Rusty Anchor", "Wooden Bench", "Weathered Signpost", "Suspicious Sack",
    "Ancient Statue", "Fallen Column", "Giant Mushroom", "Abandoned Cart", "Stray Wheelbarrow"
  ];
  const landscapeTypes = [
    "dense dark foliage", "rocky dirt path", "windy open clearing", "muddy crossroad",
    "quiet sunlit grove", "grassy rolling hill", "misty stone ruins", "barren excavation pit",
    "swaying bamboo grove", "sun-drenched rice paddy", "frosted pine slope", "frozen lake shore",
    "coral-strewn seafloor", "kelp forest current", "vertiginous mountain ledge"
  ];
  const landscapeIdx = Math.floor(seed * landscapeTypes.length) % landscapeTypes.length;
  const landmarkIdx = Math.floor(seed * landmarks.length) % landmarks.length;

  return {
    landscape: landscapeTypes[landscapeIdx],
    landmark: landmarks[landmarkIdx]
  };
};

export const DIRECTION_LABEL: Record<'N' | 'S' | 'E' | 'W', string> = {
  N: 'North', S: 'South', E: 'East', W: 'West'
};

export const generateTreasureHunt = (zoneId?: string) => {
  const zones = [
    'astrub_forest', 'astrub_fields', 'astrub_mines', 'jelly_peninsula', 'frozen_peaks',
    'pandala_pagoda', 'bamboo_grove', 'dragon_pig_sanctuary', 'pandikaze_beach',
    'frigost_village', 'tengu_hideout', 'mush_mush_forest', 'counts_castle',
    'sufokia_reef', 'sufokia_trench', 'sufokia_kelp_forest', 'sufokia_kralamoure_pit',
    'mount_zinit',
    'otomai_mangroves', 'otomai_serpent_swamp', 'otomai_minotoror_lab',
    'wabbit_meadow', 'wabbit_castle_grounds', 'wabbit_dark_warren',
    'brakmar_shadow_plane', 'brakmar_palace', 'bonta_sky_temple', 'bonta_clouds'
  ];
  const finalZoneId = zoneId || zones[Math.floor(Math.random() * zones.length)];

  const startX = Math.floor(Math.random() * 9) - 4; // -4 to 4
  const startY = Math.floor(Math.random() * 9) - 4;

  let curX = startX;
  let curY = startY;

  const clues: {
    dir: 'N' | 'S' | 'E' | 'W';
    distance: number;
    targetCoords: [number, number];
    landmark: string;
    text: string;
  }[] = [];

  const numSteps = 3 + Math.floor(Math.random() * 3); // 3 to 5 steps

  for (let i = 0; i < numSteps; i++) {
    const dirs: ('N' | 'S' | 'E' | 'W')[] = ['N', 'S', 'E', 'W'];
    const lastClue = clues[clues.length - 1];
    let dir = dirs[Math.floor(Math.random() * dirs.length)];
    if (lastClue) {
      const opposites = { 'N': 'S', 'S': 'N', 'E': 'W', 'W': 'E' };
      while (dir === opposites[lastClue.dir]) {
        dir = dirs[Math.floor(Math.random() * dirs.length)];
      }
    }

    const distance = 1 + Math.floor(Math.random() * 4); // 1 to 4 steps

    if (dir === 'N') curY += distance;
    else if (dir === 'S') curY -= distance;
    else if (dir === 'E') curX += distance;
    else if (dir === 'W') curX -= distance;

    const { landmark } = getLandmarksForCoordinate(curX, curY, finalZoneId);
    clues.push({
      dir,
      distance,
      targetCoords: [curX, curY],
      landmark,
      text: `From current marker, go ${dir === 'N' ? 'North' : dir === 'S' ? 'South' : dir === 'E' ? 'East' : 'West'} to find: ${landmark}`
    });
  }

  return {
    zoneId: finalZoneId,
    startCoords: [startX, startY],
    currentCoords: [startX, startY],
    clues,
    currentStep: 0,
    digReady: false
  };
};
