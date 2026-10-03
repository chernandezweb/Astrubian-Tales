// src/game/Forgemagery.ts
// Deep Forgemagery & Exomage System (Concassage & Forgemagie)

export type StatType = 'strength' | 'intelligence' | 'chance' | 'agility' | 'vitality' | 'damage' | 'critical' | 'ap' | 'mp';

export interface ForgemageryRune {
  id: string;
  name: string;
  tier: 'normal' | 'pa' | 'ra' | 'exo';
  stat: StatType;
  value: number; // Stat value added per rune
  weight: number; // Poids (Density) in Dofus formulas
  icon: string;
  count: number;
}

export interface ItemCrushResult {
  runesGained: {
    runeId: string;
    name: string;
    count: number;
    icon: string;
  }[];
  crushedItemName: string;
}

export interface ForgemageAttemptResult {
  outcome: 'critical_success' | 'success_neutral' | 'failure' | 'critical_failure';
  message: string;
  statAdded: StatType;
  amountAdded: number;
  puitsDelta: number; // Sink consumed or generated
}

export const BASE_RUNES_CATALOG: Omit<ForgemageryRune, 'count'>[] = [
  // Strength
  { id: 'rune_fo', name: 'Rune Fo', tier: 'normal', stat: 'strength', value: 1, weight: 1, icon: '🪨' },
  { id: 'rune_pa_fo', name: 'Pa Fo Rune', tier: 'pa', stat: 'strength', value: 3, weight: 3, icon: '🗿' },
  { id: 'rune_ra_fo', name: 'Ra Fo Rune', tier: 'ra', stat: 'strength', value: 10, weight: 10, icon: '⛰️' },

  // Vitality
  { id: 'rune_vi', name: 'Rune Vi', tier: 'normal', stat: 'vitality', value: 5, weight: 1, icon: '❤️' },
  { id: 'rune_pa_vi', name: 'Pa Vi Rune', tier: 'pa', stat: 'vitality', value: 15, weight: 3, icon: '💖' },
  { id: 'rune_ra_vi', name: 'Ra Vi Rune', tier: 'ra', stat: 'vitality', value: 50, weight: 10, icon: '💎' },

  // Intelligence
  { id: 'rune_ine', name: 'Rune Ine', tier: 'normal', stat: 'intelligence', value: 1, weight: 1, icon: '🔥' },
  { id: 'rune_pa_ine', name: 'Pa Ine Rune', tier: 'pa', stat: 'intelligence', value: 3, weight: 3, icon: '✨' },
  { id: 'rune_ra_ine', name: 'Ra Ine Rune', tier: 'ra', stat: 'intelligence', value: 10, weight: 10, icon: '🌟' },

  // Chance
  { id: 'rune_cha', name: 'Rune Cha', tier: 'normal', stat: 'chance', value: 1, weight: 1, icon: '💧' },
  { id: 'rune_pa_cha', name: 'Pa Cha Rune', tier: 'pa', stat: 'chance', value: 3, weight: 3, icon: '🌊' },

  // Agility
  { id: 'rune_agi', name: 'Rune Agi', tier: 'normal', stat: 'agility', value: 1, weight: 1, icon: '🍃' },
  { id: 'rune_pa_agi', name: 'Pa Agi Rune', tier: 'pa', stat: 'agility', value: 3, weight: 3, icon: '🌪️' },

  // Damage & Crits
  { id: 'rune_do', name: 'Rune Do', tier: 'pa', stat: 'damage', value: 1, weight: 5, icon: '⚔️' },
  { id: 'rune_crit', name: 'Rune Crit', tier: 'pa', stat: 'critical', value: 1, weight: 10, icon: '🎯' },

  // Legendary Exo Runes
  { id: 'rune_ga_pa', name: 'Rune Ga PA (Exo AP)', tier: 'exo', stat: 'ap', value: 1, weight: 100, icon: '⭐' },
  { id: 'rune_ra_pm', name: 'Rune Ra PM (Exo MP)', tier: 'exo', stat: 'mp', value: 1, weight: 90, icon: '👟' }
];

export interface ForgemageryState {
  runes: Record<string, number>; // runeId -> count
  puitsReservoir: Record<string, number>; // itemId -> remaining puits (sink)
  totalForgemaged: number;
  exoSuccesses: number;
}

export const INITIAL_FORGEMAGERY_STATE: ForgemageryState = {
  runes: {
    rune_fo: 15,
    rune_pa_fo: 5,
    rune_vi: 25,
    rune_pa_vi: 8,
    rune_ine: 12,
    rune_cha: 10,
    rune_agi: 10,
    rune_do: 3,
    rune_crit: 2,
    rune_ga_pa: 1
  },
  puitsReservoir: {},
  totalForgemaged: 0,
  exoSuccesses: 0
};

export function crushItemForRunes(itemName: string, itemSlot: string, itemStats: any): ItemCrushResult {
  const gained: { runeId: string; name: string; count: number; icon: string }[] = [];

  // Determine runes based on item slot and stats
  const keys = Object.keys(itemStats || {});
  
  if (itemStats?.strength || keys.some(k => k.includes('str'))) {
    const qty = Math.floor(Math.random() * 3) + 2;
    gained.push({ runeId: 'rune_fo', name: 'Rune Fo', count: qty, icon: '🪨' });
    if (Math.random() < 0.4) gained.push({ runeId: 'rune_pa_fo', name: 'Pa Fo Rune', count: 1, icon: '🗿' });
  }

  if (itemStats?.vitality || itemStats?.hp || keys.some(k => k.includes('vit') || k.includes('hp'))) {
    const qty = Math.floor(Math.random() * 4) + 3;
    gained.push({ runeId: 'rune_vi', name: 'Rune Vi', count: qty, icon: '❤️' });
    if (Math.random() < 0.5) gained.push({ runeId: 'rune_pa_vi', name: 'Pa Vi Rune', count: 1, icon: '💖' });
  }

  if (itemStats?.intelligence || keys.some(k => k.includes('intel'))) {
    const qty = Math.floor(Math.random() * 3) + 2;
    gained.push({ runeId: 'rune_ine', name: 'Rune Ine', count: qty, icon: '🔥' });
  }

  if (itemStats?.agility || keys.some(k => k.includes('agi'))) {
    const qty = Math.floor(Math.random() * 3) + 2;
    gained.push({ runeId: 'rune_agi', name: 'Rune Agi', count: qty, icon: '🍃' });
  }

  if (itemStats?.chance || keys.some(k => k.includes('cha'))) {
    const qty = Math.floor(Math.random() * 3) + 2;
    gained.push({ runeId: 'rune_cha', name: 'Rune Cha', count: qty, icon: '💧' });
  }

  // Small chance for Exo AP / MP rune fragments on high tier items
  if (Math.random() < 0.08) {
    gained.push({ runeId: 'rune_do', name: 'Rune Do', count: 1, icon: '⚔️' });
  }
  if (Math.random() < 0.02) {
    gained.push({ runeId: 'rune_ga_pa', name: 'Rune Ga PA (Exo AP)', count: 1, icon: '⭐' });
  }

  // Fallback if no specific stat detected
  if (gained.length === 0) {
    gained.push({ runeId: 'rune_vi', name: 'Rune Vi', count: 2, icon: '❤️' });
    gained.push({ runeId: 'rune_fo', name: 'Rune Fo', count: 1, icon: '🪨' });
  }

  return {
    runesGained: gained,
    crushedItemName: itemName
  };
}

export function attemptForgemage(
  runeId: string,
  currentPuits: number
): ForgemageAttemptResult {
  const rune = BASE_RUNES_CATALOG.find(r => r.id === runeId) || BASE_RUNES_CATALOG[0];
  const isExo = rune.tier === 'exo';

  // Base success chances
  const roll = Math.random() * 100;

  if (isExo) {
    // 1% exact Dofus Exo PA / PM success rate!
    if (roll <= 1.5) {
      return {
        outcome: 'critical_success',
        message: `✨ MIRACULOUS CRITICAL SUCCESS! EXOTIC +1 ${rune.stat.toUpperCase()} ADDED!`,
        statAdded: rune.stat,
        amountAdded: rune.value,
        puitsDelta: 0
      };
    } else if (roll <= 50) {
      // Normal failure, consumes 50-100 puits
      const puitsLost = Math.min(currentPuits, rune.weight);
      return {
        outcome: 'failure',
        message: `Exo attempt failed: The power was too immense and dissolved into the ether (-${puitsLost} Puits).`,
        statAdded: rune.stat,
        amountAdded: 0,
        puitsDelta: -puitsLost
      };
    } else {
      return {
        outcome: 'critical_failure',
        message: `Critical Failure! The magical resonance shattered (-100 Puits).`,
        statAdded: rune.stat,
        amountAdded: 0,
        puitsDelta: -currentPuits
      };
    }
  }

  // Normal runes
  if (roll <= 45) {
    return {
      outcome: 'critical_success',
      message: `Critical Success! +${rune.value} ${rune.stat} applied cleanly!`,
      statAdded: rune.stat,
      amountAdded: rune.value,
      puitsDelta: 0
    };
  } else if (roll <= 80) {
    const puitsDrawn = Math.min(currentPuits, rune.weight);
    return {
      outcome: 'success_neutral',
      message: `Success (Neutral): +${rune.value} ${rune.stat} added (${puitsDrawn > 0 ? `consumed ${puitsDrawn} Puits` : 'slight stat drain'}).`,
      statAdded: rune.stat,
      amountAdded: rune.value,
      puitsDelta: -puitsDrawn
    };
  } else {
    // Failure generates Puits (Sink)!
    const puitsGenerated = Math.round(rune.weight * 0.7);
    return {
      outcome: 'failure',
      message: `Failure: Rune shattered, but accumulated +${puitsGenerated} Puits (Sink reserve) for subsequent passes.`,
      statAdded: rune.stat,
      amountAdded: 0,
      puitsDelta: puitsGenerated
    };
  }
}
