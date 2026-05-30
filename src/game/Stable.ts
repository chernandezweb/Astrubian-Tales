// Stable - pets parked in the stable accrue idle XP over real time.
// Capped at level 50 so the stable can't replace active feeding.
//
// Pure functions; the offline simulator in App.tsx calls `tickStable` once
// per game tick (and during offline catch-up) to convert elapsed seconds
// into pet XP.

export interface StablePet {
  id: string;             // matches pets[id] key in App.tsx
  name: string;
  level: number;
  xp: number;
  /** ms epoch of last accrual roll. */
  lastTickAt: number;
}

export const STABLE_LEVEL_CAP = 50;
/** XP per real-time second per stabled pet. ~1 level/8 hours at low levels. */
export const STABLE_XP_PER_SEC = 0.4;
/** Maximum number of pets that can be stabled simultaneously. */
export const STABLE_SLOT_DEFAULT = 3;
/** Slot upgrades cost kamas, allowing 3 -> 5 -> 8 over time. */
export const STABLE_SLOT_UPGRADES: { slots: number; costKamas: number }[] = [
  { slots: 4, costKamas: 50000 },
  { slots: 5, costKamas: 250000 },
  { slots: 6, costKamas: 1000000 },
  { slots: 7, costKamas: 4000000 },
  { slots: 8, costKamas: 15000000 },
];

const xpToNextLevel = (level: number) => Math.round(30 * Math.pow(level, 1.5));

/** Run idle XP accrual on a single stabled pet. */
export const tickStablePet = (
  pet: StablePet,
  now: number = Date.now()
): StablePet => {
  if (pet.level >= STABLE_LEVEL_CAP) return pet;
  const elapsedSec = Math.max(0, (now - pet.lastTickAt) / 1000);
  if (elapsedSec <= 0) return pet;
  let xp = pet.xp + Math.floor(elapsedSec * STABLE_XP_PER_SEC);
  let level = pet.level;
  let need = xpToNextLevel(level);
  while (xp >= need && level < STABLE_LEVEL_CAP) {
    xp -= need;
    level += 1;
    need = xpToNextLevel(level);
  }
  if (level >= STABLE_LEVEL_CAP) xp = 0;
  return { ...pet, level, xp, lastTickAt: now };
};

export const tickStable = (
  pets: StablePet[],
  now: number = Date.now()
): StablePet[] => pets.map(p => tickStablePet(p, now));

/** Move a pet from active to stable. Returns the new StablePet entry. */
export const stablePet = (
  petId: string,
  petName: string,
  petLevel: number,
  petXp: number,
  now: number = Date.now()
): StablePet => ({
  id: petId,
  name: petName,
  level: petLevel,
  xp: petXp,
  lastTickAt: now,
});
