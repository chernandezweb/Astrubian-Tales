// Multiple prestige paths (N7). At each prestige, pick one of three paths:
// Conqueror (combat focus), Tycoon (gold focus), Sage (XP focus).
// Each path adds a unique passive multiplier that stacks across prestiges.

export type PrestigePath = 'conqueror' | 'tycoon' | 'sage';

export interface PrestigePathPassive {
  /** combat damage multiplier (1.0 = no change). */
  damageMult: number;
  /** kamas drop multiplier. */
  kamasMult: number;
  /** combat XP multiplier. */
  xpMult: number;
  /** drop chance multiplier. */
  dropMult: number;
  /** crit chance flat addition (0.05 = +5%). */
  critFlat: number;
}

export const EMPTY_PASSIVE: PrestigePathPassive = {
  damageMult: 1, kamasMult: 1, xpMult: 1, dropMult: 1, critFlat: 0,
};

const PATH_GAIN: Record<PrestigePath, PrestigePathPassive> = {
  conqueror: { damageMult: 1.05, kamasMult: 1, xpMult: 1, dropMult: 1, critFlat: 0.005 },
  tycoon:    { damageMult: 1, kamasMult: 1.08, xpMult: 1, dropMult: 1.04, critFlat: 0 },
  sage:      { damageMult: 1, kamasMult: 1, xpMult: 1.10, dropMult: 1.02, critFlat: 0 },
};

export const PRESTIGE_PATH_INFO: Record<PrestigePath, { name: string; emoji: string; description: string; gain: PrestigePathPassive }> = {
  conqueror: { name: 'Conqueror', emoji: '⚔️',
    description: 'Per prestige: +5% damage, +0.5% crit chance.', gain: PATH_GAIN.conqueror },
  tycoon: { name: 'Tycoon', emoji: '💰',
    description: 'Per prestige: +8% kamas drop, +4% drop chance.', gain: PATH_GAIN.tycoon },
  sage: { name: 'Sage', emoji: '📚',
    description: 'Per prestige: +10% combat XP, +2% drop chance.', gain: PATH_GAIN.sage },
};

/** Aggregate the multipliers from a sequence of prestige picks. */
export const aggregatePathPassive = (
  picks: PrestigePath[]
): PrestigePathPassive => {
  let dam = 1, kam = 1, xp = 1, drop = 1, crit = 0;
  for (const p of picks) {
    const g = PATH_GAIN[p];
    dam *= g.damageMult;
    kam *= g.kamasMult;
    xp *= g.xpMult;
    drop *= g.dropMult;
    crit += g.critFlat;
  }
  return { damageMult: dam, kamasMult: kam, xpMult: xp, dropMult: drop, critFlat: crit };
};

export const formatPassiveSummary = (p: PrestigePathPassive): string[] => {
  const lines: string[] = [];
  if (p.damageMult !== 1) lines.push(`+${Math.round((p.damageMult - 1) * 100)}% damage`);
  if (p.kamasMult !== 1)  lines.push(`+${Math.round((p.kamasMult - 1) * 100)}% kamas`);
  if (p.xpMult !== 1)     lines.push(`+${Math.round((p.xpMult - 1) * 100)}% XP`);
  if (p.dropMult !== 1)   lines.push(`+${Math.round((p.dropMult - 1) * 100)}% drop`);
  if (p.critFlat !== 0)   lines.push(`+${(p.critFlat * 100).toFixed(1)}% crit`);
  return lines;
};
