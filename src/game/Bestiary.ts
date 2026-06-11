// Bestiary Zone Mastery - 100% completion of a zone's monster roster grants a
// permanent in-zone damage buff. "Completion" is defined as having killed every
// monster type in the zone at least N times (default 50).
//
// This module owns the zone-to-monster mapping in one place so combat code,
// the encyclopedia UI, and reward calc all stay in sync.

export type ZoneId = 'astrub_fields' | 'astrub_mines' | 'astrub_forest' | 'jelly_peninsula' | 'frozen_peaks';

/** Authoritative map: which monster types (matching MonsterTemplate.type) live in each zone. */
export const ZONE_BESTIARY: Record<ZoneId, string[]> = {
  astrub_fields:    ['tofu', 'gobball', 'wild_prespic', 'alpha_prespic'],
  astrub_mines:     ['crackler', 'royal_crackler', 'bwork', 'kaniger'],
  astrub_forest:    ['blop', 'soft_oak', 'kokoko'],
  jelly_peninsula:  ['moon', 'kralove', 'grozilla'],
  frozen_peaks:     ['kimbo', 'royal_gobball', 'dark_vlad'],
};

/** Per-zone display name (capitalized from the id). */
export const getZoneDisplayName = (zoneId: ZoneId): string => {
  return zoneId.replace(/_/g, ' ').replace(/(^\w|\s\w)/g, m => m.toUpperCase());
};

export const KILLS_PER_MONSTER_FOR_MASTERY = 50;

/** Bonus granted while inside a mastered zone: +10% damage. */
export const MASTERY_DAMAGE_BONUS = 0.10;

export interface ZoneMasteryProgress {
  zoneId: ZoneId;
  totalNeeded: number;
  totalProgress: number;
  perMonster: { type: string; killed: number; needed: number; done: boolean }[];
  mastered: boolean;
  /** Fraction in [0..1]. */
  fraction: number;
}

export const computeZoneMastery = (
  zoneId: ZoneId,
  monstersKilled: Record<string, number>
): ZoneMasteryProgress => {
  const monsters = ZONE_BESTIARY[zoneId] || [];
  let totalProgress = 0;
  const perMonster = monsters.map(type => {
    const killed = Math.min(KILLS_PER_MONSTER_FOR_MASTERY, monstersKilled[type] || 0);
    totalProgress += killed;
    return {
      type,
      killed,
      needed: KILLS_PER_MONSTER_FOR_MASTERY,
      done: (monstersKilled[type] || 0) >= KILLS_PER_MONSTER_FOR_MASTERY,
    };
  });
  const totalNeeded = monsters.length * KILLS_PER_MONSTER_FOR_MASTERY;
  const mastered = monsters.length > 0 && perMonster.every(m => m.done);
  return {
    zoneId,
    totalNeeded,
    totalProgress,
    perMonster,
    mastered,
    fraction: totalNeeded > 0 ? totalProgress / totalNeeded : 0,
  };
};

export const getAllZoneMastery = (
  monstersKilled: Record<string, number>
): ZoneMasteryProgress[] => {
  return (Object.keys(ZONE_BESTIARY) as ZoneId[]).map(z => computeZoneMastery(z, monstersKilled));
};

export const getMasteredZoneIds = (
  monstersKilled: Record<string, number>
): Set<string> => {
  const set = new Set<string>();
  for (const z of Object.keys(ZONE_BESTIARY) as ZoneId[]) {
    if (computeZoneMastery(z, monstersKilled).mastered) set.add(z);
  }
  return set;
};
