// Mythic Pets - the third evolution tier on top of MEGA_PETS.
// Requires the pet to already be a Mega form AND reach level 100.
// Provides +100% additional scaling (so total = base * 2.5x relative to base form),
// plus a unique "ascended" emoji and lore.

export interface MythicPetForm {
  basePetId: string;
  mythicName: string;
  mythicEmoji: string;
  mythicDescription: string;
  /** Multiplier applied on TOP of mega scaling. 2.5 means total = base * 2.5x. */
  bonusMultiplier: number;
  /** Sacrificial cost paid in inventory items. ALL costs required. */
  evolveCost: { itemId: string; qty: number }[];
  /** Minimum pet level (currently 100). */
  evolveAtLevel: number;
}

export const MYTHIC_PETS: Record<string, MythicPetForm> = {
  bow_meow: {
    basePetId: 'bow_meow',
    mythicName: 'Astral Bow Meow',
    mythicEmoji: '🦁✨',
    mythicDescription: 'A mythical lion blessed by the Goddess Cra. Its mane shimmers with starlight. Total +150% scaling on the base passive.',
    bonusMultiplier: 2.5,
    evolveCost: [
      { itemId: 'fish', qty: 500 },
      { itemId: 'kaniger_fur', qty: 50 },
      { itemId: 'royal_horn', qty: 5 },
    ],
    evolveAtLevel: 100,
  },
  baby_tofu: {
    basePetId: 'baby_tofu',
    mythicName: 'Phoenix Tofu',
    mythicEmoji: '🦅🔥',
    mythicDescription: 'A reborn Tofu wreathed in eternal flame. Total +150% Agility & crit scaling.',
    bonusMultiplier: 2.5,
    evolveCost: [
      { itemId: 'wheat', qty: 500 },
      { itemId: 'tofu_feather', qty: 100 },
      { itemId: 'sparkling_pebble', qty: 3 },
    ],
    evolveAtLevel: 100,
  },
  croum: {
    basePetId: 'croum',
    mythicName: 'Titan Croum',
    mythicEmoji: '🗿⚒️',
    mythicDescription: 'A walking mountain forged from primordial ore. Total +150% Strength scaling.',
    bonusMultiplier: 2.5,
    evolveCost: [
      { itemId: 'iron', qty: 500 },
      { itemId: 'sparkling_pebble', qty: 25 },
      { itemId: 'soft_oak_bark', qty: 10 },
    ],
    evolveAtLevel: 100,
  },
  nomoon: {
    basePetId: 'nomoon',
    mythicName: 'Cosmic Nomoon',
    mythicEmoji: '🦧🌌',
    mythicDescription: 'A primate emperor whose fur reflects the Twelve Moons. Total +150% Chance & prospecting.',
    bonusMultiplier: 2.5,
    evolveCost: [
      { itemId: 'sunflower_seed', qty: 500 },
      { itemId: 'coconut', qty: 100 },
      { itemId: 'moon_comb', qty: 5 },
    ],
    evolveAtLevel: 100,
  },
  cawwot: {
    basePetId: 'cawwot',
    mythicName: 'Eternal Cawwot',
    mythicEmoji: '🐉👑',
    mythicDescription: 'An ancient Cawwot dragon-king from a forgotten era. Total +150% Wisdom scaling.',
    bonusMultiplier: 2.5,
    evolveCost: [
      { itemId: 'wheat', qty: 500 },
      { itemId: 'pandala_silk', qty: 50 },
      { itemId: 'sparkling_pebble', qty: 5 },
    ],
    evolveAtLevel: 100,
  },
  red_bow_meow: {
    basePetId: 'red_bow_meow',
    mythicName: 'Solar Red Bow Meow',
    mythicEmoji: '🦁☀️',
    mythicDescription: 'A celestial sun-lion that shines like the dawn. Total +150% Intelligence scaling.',
    bonusMultiplier: 2.5,
    evolveCost: [
      { itemId: 'fish', qty: 500 },
      { itemId: 'sparkling_pebble', qty: 25 },
      { itemId: 'royal_horn', qty: 5 },
    ],
    evolveAtLevel: 100,
  },
  red_dragoone: {
    basePetId: 'red_dragoone',
    mythicName: 'Wyrm Dragoone',
    mythicEmoji: '🐲☄️',
    mythicDescription: 'An ancient elder Dragoone whose breath rends planes. Total +150% Intelligence & Wisdom.',
    bonusMultiplier: 2.5,
    evolveCost: [
      { itemId: 'pandala_silk', qty: 500 },
      { itemId: 'sparkling_pebble', qty: 25 },
      { itemId: 'grozilla_scale', qty: 3 },
    ],
    evolveAtLevel: 100,
  },
};

/** Can the player evolve this pet to its Mythic form right now? */
export const canEvolveMythic = (
  petId: string,
  petLevel: number,
  isMega: boolean,
  inventory: Record<string, number>
): { eligible: boolean; missing?: { itemId: string; needed: number; have: number }[] } => {
  const mythic = MYTHIC_PETS[petId];
  if (!mythic) return { eligible: false };
  if (!isMega) return { eligible: false };
  if (petLevel < mythic.evolveAtLevel) return { eligible: false };
  const missing: { itemId: string; needed: number; have: number }[] = [];
  for (const cost of mythic.evolveCost) {
    const have = inventory[cost.itemId] || 0;
    if (have < cost.qty) missing.push({ itemId: cost.itemId, needed: cost.qty, have });
  }
  if (missing.length > 0) return { eligible: false, missing };
  return { eligible: true };
};
