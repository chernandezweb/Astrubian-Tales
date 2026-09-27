// Living Items ("Objivans" & Sentient Shushus) System
// Sentient items that can be fed spare equipment drops to level up (1-20),
// evolve through visual stages, grant bonus stats, and chime in with personality combat dialogue.

export type LivingItemSlot = 'hat' | 'cloak' | 'weapon';

export interface LivingItemData {
  slot: LivingItemSlot;
  name: string;
  personality: 'Arrogant' | 'Bloodthirsty' | 'Sarcastic';
  level: number;       // 1 - 20
  xp: number;
  selectedSkinStage: number; // 1 - 20
  fedItemCount: number;
}

export interface LivingItemDefinition {
  slot: LivingItemSlot;
  name: string;
  personality: 'Arrogant' | 'Bloodthirsty' | 'Sarcastic';
  description: string;
  baseBonusPower: number; // % general damage
  quotes: {
    combatStart: string[];
    criticalHit: string[];
    lowHp: string[];
    victory: string[];
  };
  stages: {
    stage: number;
    icon: string;
    title: string;
  }[];
}

export const LIVING_ITEMS_CONFIG: Record<LivingItemSlot, LivingItemDefinition> = {
  hat: {
    slot: 'hat',
    name: 'Objivan Coiffe',
    personality: 'Arrogant',
    description: 'A haughty living headpiece that critiques your battle technique and feeds on excess headwear and armor.',
    baseBonusPower: 2, // per level
    quotes: {
      combatStart: [
        'Try not to mess up my fabric with your clumsy swings.',
        'Another pathetic opponent? Wake me up when a real dragon arrives.',
      ],
      criticalHit: [
        'Ha! You finally managed to look somewhat competent!',
        'A magnificent blow! Clearly my intellect guided your hand.',
      ],
      lowHp: [
        'Watch the stitches, fool! Do you want us both killed?!',
        'If I die because of your terrible defense, I will haunt your soul.',
      ],
      victory: [
        'Another victory. Naturally, I did all the heavy thinking.',
        'Feast for the worms. Now find me some silk to devour.',
      ],
    },
    stages: Array.from({ length: 20 }, (_, i) => ({
      stage: i + 1,
      icon: ['🎩', '👒', '🧢', '👑', '🪖', '👹', '👺', '🧙', '🦹', '🤴'][i % 10],
      title: `Objivan Hat Stage ${i + 1}`,
    })),
  },
  cloak: {
    slot: 'cloak',
    name: 'Objivan Cape',
    personality: 'Sarcastic',
    description: 'A sentient cloak with razor wit that flaps dramatically behind you and hungers for tailored fabrics.',
    baseBonusPower: 2,
    quotes: {
      combatStart: [
        'Oh good, another round of swinging sticks in the mud.',
        'Please tell me this monster drops something tasty.',
      ],
      criticalHit: [
        'Ooh, someone had their morning cereal today!',
        'Did that hurt them? It certainly looked embarrassing.',
      ],
      lowHp: [
        'I am currently 80% bloodstained. And none of it is theirs.',
        'Any chance you plan to dodge, or is this your new strategy?',
      ],
      victory: [
        'Well, that was unimpressive. But a win is a win.',
        'Dust off my hem and let us get out of here.',
      ],
    },
    stages: Array.from({ length: 20 }, (_, i) => ({
      stage: i + 1,
      icon: ['🧥', '👘', '🦇', '🦅', '🪐', '🌌', '🐉', '🌪️', '🌟', '⚜️'][i % 10],
      title: `Objivan Cloak Stage ${i + 1}`,
    })),
  },
  weapon: {
    slot: 'weapon',
    name: 'Shushu Dagger of Rubilax',
    personality: 'Bloodthirsty',
    description: 'A demonic blade housing an ancient Shushu spirit who thrives on violence, carnage, and consuming weapons.',
    baseBonusPower: 3,
    quotes: {
      combatStart: [
        'BLOOD! GIVE ME MORE BLOOD AND BONES!',
        'Slice them open! Do not leave a single piece intact!',
      ],
      criticalHit: [
        'YES! CARNAGE! SPLIT THEM IN TWO!',
        'A DELICIOUS HIT! AGAIN! HIT THEM AGAIN!',
      ],
      lowHp: [
        'PAIN IS FUEL! STRIKE THEM HARDER!',
        'DO NOT YOU DARE COLLAPSE BEFORE WE MASSACRE THEM!',
      ],
      victory: [
        'AHAHAHA! ANOTHER SOUL DEVOURED!',
        'MORE! Bring me fifty more, or I bite your arm off!',
      ],
    },
    stages: Array.from({ length: 20 }, (_, i) => ({
      stage: i + 1,
      icon: ['🗡️', '⚔️', '🩸', '👁️', '🗡️👁️', '🔱', '🔥🗡️', '💀🗡️', '⚡⚔️', '👑🗡️'][i % 10],
      title: `Shushu Weapon Stage ${i + 1}`,
    })),
  },
};

export const MAX_LIVING_ITEM_LEVEL = 20;

export function getLivingItemXpNeeded(level: number): number {
  return Math.round(50 * Math.pow(level, 1.7));
}

export function feedLivingItem(
  current: LivingItemData,
  itemLevel: number
): { updated: LivingItemData; didLevelUp: boolean; xpGained: number } {
  const xpGained = Math.max(10, itemLevel * 8);
  let newXp = current.xp + xpGained;
  let newLevel = current.level;
  let didLevelUp = false;

  while (newLevel < MAX_LIVING_ITEM_LEVEL) {
    const needed = getLivingItemXpNeeded(newLevel);
    if (newXp >= needed) {
      newXp -= needed;
      newLevel += 1;
      didLevelUp = true;
    } else {
      break;
    }
  }

  return {
    updated: {
      ...current,
      level: newLevel,
      xp: newLevel >= MAX_LIVING_ITEM_LEVEL ? 0 : newXp,
      selectedSkinStage: didLevelUp ? newLevel : current.selectedSkinStage,
      fedItemCount: current.fedItemCount + 1,
    },
    didLevelUp,
    xpGained,
  };
}

export function getRandomLivingQuote(
  slot: LivingItemSlot,
  eventType: 'combatStart' | 'criticalHit' | 'lowHp' | 'victory'
): string {
  const config = LIVING_ITEMS_CONFIG[slot];
  const list = config.quotes[eventType];
  return list[Math.floor(Math.random() * list.length)];
}
