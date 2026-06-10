// Mega Pets - evolution tier unlocked once a pet hits level 50.
// Each mega form costs a sacrificial item to evolve and provides +50%
// scaling on top of the base passive bonus.
//
// Stored as a parallel `Record<petId, megaForm>` rather than mutating
// `PetTemplate` in App.tsx, so it can be opted into without breaking the
// existing pet pipeline.

export interface MegaPetForm {
  basePetId: string;        // matches PetTemplate.id in App.tsx
  megaName: string;         // displayed name when evolved
  megaEmoji: string;
  megaDescription: string;
  /** Multiplier applied to the base pet's `applyBonus` results. 1.5 = +50%. */
  bonusMultiplier: number;
  /** Sacrificial cost paid in inventory items. Multiple costs are AND. */
  evolveCost: { itemId: string; qty: number }[];
  /** Minimum pet level (currently 50). */
  evolveAtLevel: number;
}

export const MEGA_PETS: Record<string, MegaPetForm> = {
  bow_meow: {
    basePetId: 'bow_meow',
    megaName: 'Mega Bow Meow',
    megaEmoji: '🦁',
    megaDescription: 'A regal feline that has shed its pink fur for golden mane. +50% Vitality scaling.',
    bonusMultiplier: 1.5,
    evolveCost: [
      { itemId: 'fish', qty: 100 },
      { itemId: 'kaniger_fur', qty: 5 },
    ],
    evolveAtLevel: 50,
  },
  baby_tofu: {
    basePetId: 'baby_tofu',
    megaName: 'Mega Tofu',
    megaEmoji: '🦅',
    megaDescription: 'An adult-sized Tofu with majestic plumage. +50% Agility & crit scaling.',
    bonusMultiplier: 1.5,
    evolveCost: [
      { itemId: 'wheat', qty: 100 },
      { itemId: 'tofu_feather', qty: 25 },
    ],
    evolveAtLevel: 50,
  },
  croum: {
    basePetId: 'croum',
    megaName: 'Mega Croum',
    megaEmoji: '🗿',
    megaDescription: 'A boulder-sized Croum that crushes Iron in a single bite. +50% Strength scaling.',
    bonusMultiplier: 1.5,
    evolveCost: [
      { itemId: 'iron', qty: 100 },
      { itemId: 'sparkling_pebble', qty: 5 },
    ],
    evolveAtLevel: 50,
  },
  nomoon: {
    basePetId: 'nomoon',
    megaName: 'Mega Nomoon',
    megaEmoji: '🦧',
    megaDescription: 'An ape-sized Nomoon with dazzling fur. +50% Chance & prospecting scaling.',
    bonusMultiplier: 1.5,
    evolveCost: [
      { itemId: 'sunflower_seed', qty: 100 },
      { itemId: 'coconut', qty: 25 },
    ],
    evolveAtLevel: 50,
  },
  cawwot: {
    basePetId: 'cawwot',
    megaName: 'Mega Cawwot',
    megaEmoji: '🐉',
    megaDescription: 'A dragonized rabbit that pulses with arcane wisdom. +50% Wisdom scaling.',
    bonusMultiplier: 1.5,
    evolveCost: [
      { itemId: 'wheat', qty: 100 },
      { itemId: 'pandala_silk', qty: 5 },
    ],
    evolveAtLevel: 50,
  },
  red_bow_meow: {
    basePetId: 'red_bow_meow',
    megaName: 'Mega Red Bow Meow',
    megaEmoji: '🦁🔥',
    megaDescription: 'A burning lion of pure fire. +50% Intelligence scaling.',
    bonusMultiplier: 1.5,
    evolveCost: [
      { itemId: 'fish', qty: 100 },
      { itemId: 'sparkling_pebble', qty: 5 },
    ],
    evolveAtLevel: 50,
  },
  red_dragoone: {
    basePetId: 'red_dragoone',
    megaName: 'Mega Red Dragoone',
    megaEmoji: '🐲🔥',
    megaDescription: 'A fully-grown Red Dragon that breathes magma. +50% Intelligence & Wisdom scaling.',
    bonusMultiplier: 1.5,
    evolveCost: [
      { itemId: 'pandala_silk', qty: 100 },
      { itemId: 'sparkling_pebble', qty: 5 },
    ],
    evolveAtLevel: 50,
  },
};

/** Can the player evolve this pet right now? */
export const canEvolveMega = (
  petId: string,
  petLevel: number,
  inventory: Record<string, number>
): { eligible: boolean; missing?: { itemId: string; needed: number; have: number }[] } => {
  const mega = MEGA_PETS[petId];
  if (!mega) return { eligible: false };
  if (petLevel < mega.evolveAtLevel) return { eligible: false };
  const missing: { itemId: string; needed: number; have: number }[] = [];
  for (const cost of mega.evolveCost) {
    const have = inventory[cost.itemId] || 0;
    if (have < cost.qty) missing.push({ itemId: cost.itemId, needed: cost.qty, have });
  }
  if (missing.length > 0) return { eligible: false, missing };
  return { eligible: true };
};

/** Apply a mega-pet's bonus by chaining the existing applyBonus result. */
export const applyMegaPetBonus = (
  petId: string,
  baseApply: (level: number, stats: any) => void,
  level: number,
  stats: any,
  isMega: boolean
): void => {
  // Always apply base.
  baseApply(level, stats);
  if (!isMega) return;
  const mega = MEGA_PETS[petId];
  if (!mega) return;
  // Mega form: re-apply base scaled by (multiplier - 1) so net bonus is base * multiplier.
  const extra = mega.bonusMultiplier - 1;
  if (extra <= 0) return;
  // Apply a fractional pass by feeding a fractional level - works because all
  // PET_TEMPLATES.applyBonus are linear in level.
  baseApply(Math.round(level * extra), stats);
};
