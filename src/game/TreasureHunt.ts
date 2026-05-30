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
  const seed = Math.abs(Math.sin(x * 12.9898 + y * 78.233 + (zoneId === 'astrub_forest' ? 1 : zoneId === 'astrub_fields' ? 2 : zoneId === 'astrub_mines' ? 3 : zoneId === 'jelly_peninsula' ? 4 : 5)) * 43758.5453);
  const landmarks = [
    "Hollow Log", "Broken Wagon", "Glowing Totem", "Skeleton Remains", "Sacred Tomb",
    "Discarded Shield", "Mystic Runestone", "Lost Toy", "Campfire Ashes", "Old Well",
    "Mossy Barrel", "Rusty Anchor", "Wooden Bench", "Weathered Signpost", "Suspicious Sack",
    "Ancient Statue", "Fallen Column", "Giant Mushroom", "Abandoned Cart", "Stray Wheelbarrow"
  ];
  const landscapeTypes = [
    "dense dark foliage", "rocky dirt path", "windy open clearing", "muddy crossroad",
    "quiet sunlit grove", "grassy rolling hill", "misty stone ruins", "barren excavation pit"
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
  const zones = ['astrub_forest', 'astrub_fields', 'astrub_mines', 'jelly_peninsula', 'frozen_peaks'];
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
