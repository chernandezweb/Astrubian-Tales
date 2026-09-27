// Dragoturkey breeding - genome + crossbreeding helpers. UI lives in a future
// Paddock subtab. Self-contained: pure functions and no React state.

export type DragoColor =
  | 'amber' | 'crimson' | 'emerald' | 'ivory' | 'midnight' | 'orchid' | 'rose' | 'sapphire' | 'violet';

export interface DragoturkeyGenome {
  color: DragoColor;
  speed: number;       // 1-100
  stamina: number;     // 1-100
  fertility: number;   // 1-100
  prestige: number;    // 0-5, pure-bred lineage trait
}

export interface DragoturkeyInstance {
  id: string;
  name: string;
  genome: DragoturkeyGenome;
  ageMs: number;       // ms since birth
  ridable: boolean;    // true once mature (~24h)
  parents?: [string, string];
}

export const DRAGO_MATURATION_MS = 24 * 60 * 60 * 1000;
export const DRAGO_GESTATION_MS  = 12 * 60 * 60 * 1000;

const COLOR_INHERITANCE: Record<DragoColor, DragoColor[]> = {
  amber: ['amber', 'rose', 'orchid'],
  crimson: ['crimson', 'rose', 'amber'],
  emerald: ['emerald', 'sapphire', 'orchid'],
  ivory: ['ivory', 'rose', 'amber'],
  midnight: ['midnight', 'violet', 'sapphire'],
  orchid: ['orchid', 'violet', 'rose'],
  rose: ['rose', 'amber', 'crimson'],
  sapphire: ['sapphire', 'emerald', 'midnight'],
  violet: ['violet', 'orchid', 'midnight'],
};

/** Produce a child genome from two parents using weighted-random inheritance. */
export function crossbreed(
  a: DragoturkeyGenome,
  b: DragoturkeyGenome,
  rng: () => number = Math.random
): DragoturkeyGenome {
  const colorPool = [...COLOR_INHERITANCE[a.color], ...COLOR_INHERITANCE[b.color]];
  const childColor = colorPool[Math.floor(rng() * colorPool.length)];

  // Stat: take the higher-parent value with a 20% probability each side; else
  // a Gaussian-ish pull toward the average. Add a small mutation in [-5, +5].
  const inheritStat = (av: number, bv: number) => {
    const r = rng();
    let base: number;
    if (r < 0.20) base = Math.max(av, bv);
    else if (r < 0.40) base = Math.min(av, bv);
    else base = (av + bv) / 2;
    const mutation = (rng() * 10) - 5;
    return Math.max(1, Math.min(100, Math.round(base + mutation)));
  };

  // Pure-bred prestige bumps when same color; resets to 0 otherwise.
  const childPrestige = a.color === b.color
    ? Math.min(5, Math.max(a.prestige, b.prestige) + 1)
    : 0;

  return {
    color: childColor,
    speed: inheritStat(a.speed, b.speed),
    stamina: inheritStat(a.stamina, b.stamina),
    fertility: inheritStat(a.fertility, b.fertility),
    prestige: childPrestige,
  };
}

/** Mount-stat bonuses applied while riding a dragoturkey. */
export function dragoMountStats(g: DragoturkeyGenome): {
  speedBonusPct: number;
  hpBonus: number;
  fertilityCooldownReductionPct: number;
} {
  const prestigeMult = 1 + g.prestige * 0.05;
  return {
    speedBonusPct: Math.round((g.speed / 2) * prestigeMult), // up to ~50% sprint
    hpBonus: Math.round(g.stamina * 2 * prestigeMult),       // up to ~200 hp
    fertilityCooldownReductionPct: Math.round((g.fertility / 4) * prestigeMult),
  };
}

/** Roll a starter wild-caught dragoturkey for the player. */
export function rollWildDragoturkey(rng: () => number = Math.random): DragoturkeyGenome {
  const colors: DragoColor[] = ['amber', 'crimson', 'emerald', 'ivory', 'midnight', 'orchid', 'rose', 'sapphire', 'violet'];
  return {
    color: colors[Math.floor(rng() * colors.length)],
    speed: 20 + Math.floor(rng() * 30),
    stamina: 20 + Math.floor(rng() * 30),
    fertility: 20 + Math.floor(rng() * 30),
    prestige: 0,
  };
}

export interface BreedingPaddockSlot {
  id: string;
  parentAId: string;
  parentBId: string;
  startedAt: number;
  gestationDurationMs: number;
  ready: boolean;
}

export const PADDOCK_FAST_GESTATION_MS = 3 * 60 * 1000; // 3 minutes for idle game pacing

