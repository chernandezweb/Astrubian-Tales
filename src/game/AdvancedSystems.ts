/**
 * Astrubian Tales - Advanced Systems Engine (Server-Authoritative)
 * 
 * This module defines the schemas, mathematical models, and offline accrual methods
 * for the 6 core systems: Prospecting Volatility, Kama Exchange Market, Interlocking
 * Hero Profession Queues, Elemental Combat Resolution, Dragoturkey Breeding genetics,
 * and the Zaap Anomaly Ascension layer.
 */

// ==========================================
// SYSTEM 1: THE "PROSPECTING" VOLATILITY MATRIX
// ==========================================

export interface DropItem {
  id: string;
  name: string;
  baseDropRate: number; // e.g., 0.05 for 5%, 0.0001 for 0.01%
  isHighVolatility: boolean;
}

export interface ZoneProfile {
  id: string;
  name: string;
  isHighVolatility: boolean; // High-volatility zones have rare spikes, low-volatility zones have steady drops
  drops: DropItem[];
}

/**
 * Calculates final drop rate scaling with prospecting (PP), using diminishing returns.
 * Formula: P_final = P_base * (1 + (PP / (PP + k)))
 * Where k is the scaling saturation constant (e.g., k = 150).
 */
export function calculatePPAdjustedRate(baseDropRate: number, prospecting: number, k = 150): number {
  const ppBonusMultiplier = 1 + (prospecting / (prospecting + k));
  return Math.min(1.0, baseDropRate * ppBonusMultiplier);
}

/**
 * High-performance offline accrual math for drop counts over a large time delta.
 * Avoids O(N) loops. Uses a Poisson distribution approximation for rare/volatile drops,
 * and expected value / normal distribution approximation for high-frequency drops.
 */
export function calculateOfflineDrops(
  adjustedDropRate: number,
  isHighVolatility: boolean,
  simulatedBattles: number
): number {
  if (simulatedBattles <= 0) return 0;

  // Expected drops over the period
  const expectedLambda = simulatedBattles * adjustedDropRate;

  if (isHighVolatility || adjustedDropRate < 0.01) {
    // For low probability / high-volatility drops, we approximate using Poisson distribution
    // via Knuth's algorithm or Gaussian approximation if lambda is large.
    if (expectedLambda < 30) {
      // Knuth's algorithm for Poisson random variable
      const L = Math.exp(-expectedLambda);
      let k = 0;
      let p = 1.0;
      do {
        k++;
        p *= Math.random();
      } while (p > L && k < 100);
      return k - 1;
    } else {
      // Gaussian approximation to Poisson (mean = lambda, variance = lambda)
      const stdDev = Math.sqrt(expectedLambda);
      // Box-Muller transform for normal distribution
      const u1 = Math.random() || 0.0001;
      const u2 = Math.random() || 0.0001;
      const randNormal = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
      const val = Math.round(expectedLambda + randNormal * stdDev);
      return Math.max(0, val);
    }
  } else {
    // For stable high base rate drops (low volatility), binomial approximated by normal distribution:
    // Mean = n * p, Variance = n * p * (1 - p)
    const variance = simulatedBattles * adjustedDropRate * (1 - adjustedDropRate);
    const stdDev = Math.sqrt(variance);
    
    const u1 = Math.random() || 0.0001;
    const u2 = Math.random() || 0.0001;
    const randNormal = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
    
    const val = Math.round(expectedLambda + randNormal * stdDev);
    return Math.max(0, val);
  }
}


// ==========================================
// SYSTEM 2: ALGORITHMIC KAMA EXCHANGE
// ==========================================

export interface MarketResource {
  id: string;
  name: string;
  basePrice: number;
  currentPrice: number;
  supportLevel: number;
  resistanceLevel: number;
  hourlySupplyFactor: number; // Dynamic modifier based on supply/demand simulation
  priceHistory24h: number[];  // Ring buffer / 24-interval logging
}

/**
 * Simulates a single tick random walk for a resource price.
 * Bounds prices within dynamic support and resistance.
 */
export function tickMarketPrice(resource: MarketResource): MarketResource {
  const drift = (resource.resistanceLevel - resource.currentPrice) / resource.resistanceLevel * 0.02 - 
                (resource.currentPrice - resource.supportLevel) / resource.supportLevel * 0.02;
  const volatility = 0.05; // 5% base fluctuation
  const randomFactor = (Math.random() - 0.5) * 2 * volatility;
  
  // Apply random walk
  let nextPrice = resource.currentPrice * (1 + drift + randomFactor + resource.hourlySupplyFactor);
  
  // Strict boundary clamping
  nextPrice = Math.max(resource.supportLevel, Math.min(resource.resistanceLevel, nextPrice));
  
  // Update price history ring-buffer
  const history = [...resource.priceHistory24h, nextPrice];
  if (history.length > 24) history.shift();
  
  return {
    ...resource,
    currentPrice: Number(nextPrice.toFixed(2)),
    priceHistory24h: history
  };
}

/**
 * Calculates price slippage from automated bulk sales.
 * depresses asset price according to transaction volume.
 */
export function executeMarketSale(
  resource: MarketResource,
  quantity: number,
  marketLiquidityConstant = 10000
): { kamasEarned: number; newPrice: number } {
  let totalKamas = 0;
  let currentPrice = resource.currentPrice;

  // Slippage integrated over quantity: P(q) = P_0 * e^(-q / L)
  // Integral yields total revenue: R(q) = P_0 * L * (1 - e^(-q / L))
  const l = marketLiquidityConstant;
  totalKamas = currentPrice * l * (1 - Math.exp(-quantity / l));
  
  const depressedPrice = currentPrice * Math.exp(-quantity / l);
  const newPrice = Math.max(resource.supportLevel, depressedPrice);

  return {
    kamasEarned: Math.round(totalKamas),
    newPrice: Number(newPrice.toFixed(2))
  };
}


// ==========================================
// SYSTEM 3: INTERLOCKING HERO PROFESSION QUEUES
// ==========================================

export interface HeroAssignment {
  heroId: string;
  profession: 'Gathering' | 'Crafting' | 'Idle';
  targetRecipeId?: string; // If crafting
  targetGatherId?: string; // If gathering
}

export interface CraftingRecipe {
  id: string;
  ingredients: { resourceId: string; quantity: number }[];
  resultItemId: string;
  craftDurationSeconds: number;
}

/**
 * Simulates interlocking pipelines over large offline duration checks.
 * Gracefully pauses crafting if raw materials fall below requirements,
 * without halting the gathering hero.
 */
export function processInterlockingQueuesOffline(
  inventory: Record<string, number>,
  assignments: HeroAssignment[],
  recipes: Record<string, CraftingRecipe>,
  gatherRates: Record<string, { resourceId: string; amountPerSecond: number }>,
  secondsOffline: number
): { finalInventory: Record<string, number>; logEvents: string[] } {
  const currentInv = { ...inventory };
  const logEvents: string[] = [];
  
  // Identify active Gatherers and active Crafters
  const gatherers = assignments.filter(a => a.profession === 'Gathering' && a.targetGatherId && gatherRates[a.targetGatherId]);
  const crafters = assignments.filter(a => a.profession === 'Crafting' && a.targetRecipeId && recipes[a.targetRecipeId]);
  
  if (crafters.length === 0) {
    // If no crafters, simple linear gathering
    for (const g of gatherers) {
      const rate = gatherRates[g.targetGatherId!];
      const totalAmount = Math.floor(rate.amountPerSecond * secondsOffline);
      currentInv[rate.resourceId] = (currentInv[rate.resourceId] || 0) + totalAmount;
    }
    return { finalInventory: currentInv, logEvents };
  }

  // Interlocking simulation over time chunks (slices) to capture supply depletion safely
  const timeSliceSize = 60; // Simulate in 1-minute blocks
  let remainingTime = secondsOffline;
  
  while (remainingTime > 0) {
    const tickTime = Math.min(timeSliceSize, remainingTime);
    remainingTime -= tickTime;

    // 1. Gatherers feed inventory
    for (const g of gatherers) {
      const rate = gatherRates[g.targetGatherId!];
      const gatheredAmount = rate.amountPerSecond * tickTime;
      currentInv[rate.resourceId] = (currentInv[rate.resourceId] || 0) + gatheredAmount;
    }

    // 2. Crafters consume ingredients and craft
    for (const c of crafters) {
      const recipe = recipes[c.targetRecipeId!];
      const craftSpeedSec = recipe.craftDurationSeconds;
      
      // Maximum number of items the hero could craft in this time slice
      const maxPossibleCrafts = Math.floor(tickTime / craftSpeedSec);
      if (maxPossibleCrafts <= 0) continue;

      // Determine recipe constraint limit based on available materials
      let limitingCrafts = maxPossibleCrafts;
      for (const ingredient of recipe.ingredients) {
        const available = currentInv[ingredient.resourceId] || 0;
        const required = ingredient.quantity;
        if (required <= 0) continue;
        
        const possibleWithThisIngredient = Math.floor(available / required);
        limitingCrafts = Math.min(limitingCrafts, possibleWithThisIngredient);
      }

      if (limitingCrafts > 0) {
        // Deduct ingredients
        for (const ingredient of recipe.ingredients) {
          currentInv[ingredient.resourceId] -= (ingredient.quantity * limitingCrafts);
        }
        // Add craft outputs
        currentInv[recipe.resultItemId] = (currentInv[recipe.resultItemId] || 0) + limitingCrafts;
      } else {
        logEvents.push(`Crafting of recipe '${recipe.id}' was paused due to missing ingredients.`);
      }
    }
  }

  // Floor all fractional resource quantities for inventory presentation
  Object.keys(currentInv).forEach(k => {
    currentInv[k] = Math.floor(currentInv[k]);
  });

  return { finalInventory: currentInv, logEvents };
}


// ==========================================
// SYSTEM 4: ELEMENTAL STAT COMBAT VARIANCE ENGINE
// ==========================================

export interface CombatStats {
  hp: number;
  maxHp: number;
  strength: number;      // Earth
  intelligence: number;  // Fire (Regen flat hp per tick)
  agility: number;       // Air (Crit rate & crit damage multipliers)
  chance: number;        // Water (Increases drop volatility / Prospecting)
  baseDamage: number;
  prospecting: number;
}

export interface CombatOutcome {
  turnsPlayed: number;
  winner: 'hero' | 'enemy';
  heroFinalHp: number;
  enemyFinalHp: number;
  wasCriticalHit: boolean;
}

/**
 * Pure combat simulation resolver evaluating combat ticks with elemental factors.
 */
export function resolveCombatTick(hero: CombatStats, enemy: CombatStats): CombatOutcome {
  let heroHp = hero.hp;
  let enemyHp = enemy.hp;
  let turns = 0;
  let critOccurred = false;

  // Resolve until death or turn limit
  while (heroHp > 0 && enemyHp > 0 && turns < 100) {
    turns++;

    // Fire Regen Phase (Flat Health Regen per turn)
    const heroRegen = Math.floor(hero.intelligence * 0.15);
    heroHp = Math.min(hero.maxHp, heroHp + heroRegen);
    const enemyRegen = Math.floor(enemy.intelligence * 0.15);
    enemyHp = Math.min(enemy.maxHp, enemyHp + enemyRegen);

    // 1. Hero Attack Turn
    const baseHeroDmg = hero.baseDamage + (hero.strength * 0.5); // Strength scaling
    const critChance = Math.min(0.8, 0.05 + (hero.agility / 1000)); // Agility scaled crit chance (max 80%)
    const isHeroCrit = Math.random() < critChance;
    
    let finalHeroDmg = baseHeroDmg;
    if (isHeroCrit) {
      critOccurred = true;
      const critMultiplier = 1.5 + (hero.agility / 2000); // Agility scales crit multiplier
      finalHeroDmg = baseHeroDmg * critMultiplier;
    }
    enemyHp -= Math.round(finalHeroDmg);
    if (enemyHp <= 0) break;

    // 2. Enemy Attack Turn
    const baseEnemyDmg = enemy.baseDamage + (enemy.strength * 0.5);
    const enemyCritChance = Math.min(0.8, 0.05 + (enemy.agility / 1000));
    const isEnemyCrit = Math.random() < enemyCritChance;

    let finalEnemyDmg = baseEnemyDmg;
    if (isEnemyCrit) {
      const critMultiplier = 1.5 + (enemy.agility / 2000);
      finalEnemyDmg = baseEnemyDmg * critMultiplier;
    }
    heroHp -= Math.round(finalEnemyDmg);
  }

  return {
    turnsPlayed: turns,
    winner: heroHp > 0 ? 'hero' : 'enemy',
    heroFinalHp: Math.max(0, heroHp),
    enemyFinalHp: Math.max(0, enemyHp),
    wasCriticalHit: critOccurred
  };
}


// ==========================================
// SYSTEM 5: ASYNCHRONOUS DRAGOTURKEY BREEDING
// ==========================================

export type TurkeyGenotype = 'Dominant' | 'Recessive';

export interface Dragoturkey {
  id: string;
  generation: number; // 1-10
  color: string;
  maturity: number; // 0 to 100
  lastFedTimestamp: number;
  genes: {
    color: { primary: string; secondary: string };
    genotype: { primary: TurkeyGenotype; secondary: TurkeyGenotype };
  };
  globalPassives: {
    gatheringSpeedMultiplier?: number;
    combatXPMultiplier?: number;
    prospectingBonus?: number;
  };
}

/**
 * Breeds parent Dragoturkeys using Mendelian genetics and random color mutation metrics.
 */
export function breedMounts(parentA: Dragoturkey, parentB: Dragoturkey): Dragoturkey {
  const childGen = Math.max(parentA.generation, parentB.generation) + (Math.random() < 0.2 ? 1 : 0);
  const clampedGen = Math.min(10, childGen);

  // Mendelian inheritance for color genes
  const colorOptions = [
    parentA.genes.color.primary,
    parentA.genes.color.secondary,
    parentB.genes.color.primary,
    parentB.genes.color.secondary
  ];

  // Pick primary & secondary color from parents
  let primaryColor = colorOptions[Math.floor(Math.random() * colorOptions.length)];
  let secondaryColor = colorOptions[Math.floor(Math.random() * colorOptions.length)];

  // 3% mutation rate to breed higher generation colors
  const isMutated = Math.random() < 0.03;
  if (isMutated) {
    const mutationColors = ['Golden', 'Emerald', 'Plum', 'Amande', 'Orchid'];
    primaryColor = mutationColors[Math.floor(Math.random() * mutationColors.length)];
    secondaryColor = 'Wild';
  }

  // Genotypes
  const dominantChance = 0.75;
  const childGenePrimary: TurkeyGenotype = Math.random() < dominantChance ? 'Dominant' : 'Recessive';
  const childGeneSecondary: TurkeyGenotype = Math.random() < dominantChance ? 'Dominant' : 'Recessive';

  // Apply Mount Global Passives based on generation and colors
  const gatheringBonus = 1.0 + (clampedGen * 0.02); // +2% per gen
  const prospectingBonus = clampedGen * 5;           // +5 PP per gen

  return {
    id: 'dt_' + Math.random().toString(36).substring(2, 12),
    generation: clampedGen,
    color: primaryColor + '-' + secondaryColor,
    maturity: 0,
    lastFedTimestamp: Date.now(),
    genes: {
      color: { primary: primaryColor, secondary: secondaryColor },
      genotype: { primary: childGenePrimary, secondary: childGeneSecondary }
    },
    globalPassives: {
      gatheringSpeedMultiplier: Number(gatheringBonus.toFixed(2)),
      prospectingBonus: prospectingBonus
    }
  };
}


// ==========================================
// SYSTEM 6: THE "ZAAP ANOMALY" ASCENSION LAYER
// ==========================================

export interface AscensionUpgrade {
  id: string;
  name: string;
  cost: number;
  level: number;
  multiplierPerLevel: number;
  statAffected: 'xp' | 'gathering' | 'kamas' | 'prospecting';
}

/**
 * Calculates Zaap anomaly prestige tokens earned upon ascension reset.
 * Formula: Tokens = c * sqrt(TotalKamasEarned) * (HighestHeroLevel^1.5)
 */
export function calculateAscensionTokens(
  totalKamasEarned: number,
  highestHeroLevel: number,
  c = 0.001
): number {
  if (totalKamasEarned < 0 || highestHeroLevel < 1) return 0;
  
  const kamasFactor = Math.sqrt(totalKamasEarned);
  const levelFactor = Math.pow(highestHeroLevel, 1.5);
  
  return Math.round(c * kamasFactor * levelFactor);
}

export interface AscensionSaveState {
  ascensionTokens: number;
  totalAscensions: number;
  upgrades: Record<string, number>; // Maps upgrade ID to level purchased
}

/**
 * Triggers server-validated Ascension. Resets characters, inventory, currencies
 * but preserves Dragoturkeys, Achievements, and permanent Ascension upgrades.
 */
export function performAscension(
  currentSave: {
    gold: number;
    level: number;
    bag: any[];
    friends: any;
  },
  ascensionState: AscensionSaveState
): { newSave: any; newAscensionState: AscensionSaveState } {
  // 1. Calculate tokens earned
  const totalKamas = currentSave.gold || 0;
  const level = currentSave.level || 1;
  const tokensEarned = calculateAscensionTokens(totalKamas, level);

  // 2. Clone and reset characters, currencies, and items
  const cleanFriends = {
    ...currentSave.friends,
    inventory: {}, // Wipe inventory
    toolsUpgrade: {}, // Wipe tools
  };

  const newSave = {
    ...currentSave,
    gold: 0,            // Reset currency
    level: 1,           // Reset level
    xp: 0,              // Reset xp
    stat_points: 0,     // Reset allocation points
    base_stats: {       // Reset baseline
      vitality: 0,
      strength: 0,
      intelligence: 0,
      agility: 0,
      wisdom: 0
    },
    bag: [],            // Wipe general bag items
    friends: cleanFriends
  };

  // 3. Update Ascension Permanent Data
  const updatedAscensionState: AscensionSaveState = {
    ...ascensionState,
    ascensionTokens: ascensionState.ascensionTokens + tokensEarned,
    totalAscensions: ascensionState.totalAscensions + 1
  };

  return {
    newSave,
    newAscensionState: updatedAscensionState
  };
}
