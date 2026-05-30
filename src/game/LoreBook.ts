// Lore Book - aggregates the existing LORE_CARDS and quest dialogue into a
// single readable journal. Pure derivation - no new state.

import type { Quest, LoreCard } from './types';
import { QUESTS_DATABASE } from './Quests';
import { LORE_CARDS } from './WorldEvents';

export interface LoreBookEntry {
  id: string;
  title: string;
  emoji: string;
  body: string;
  unlocked: boolean;
}

/** Compose the full lore book for the current player. Cards locked behind
 *  unlock criteria appear as "???" until unlocked. */
export const buildLoreBook = (
  monstersKilled: Record<string, number>,
  almanaxCount: number,
  alignmentLevel: number,
  prestige: number,
  completedQuestIds: string[]
): LoreBookEntry[] => {
  const entries: LoreBookEntry[] = [];

  // Section 1: Lore cards
  for (const card of LORE_CARDS as LoreCard[]) {
    const unlocked = card.checkUnlocked(monstersKilled, almanaxCount, alignmentLevel, prestige);
    entries.push({
      id: `lore_${card.id}`,
      title: card.name,
      emoji: card.emoji,
      body: unlocked ? card.lore : `??? - ${card.unlockDescription}`,
      unlocked,
    });
  }

  // Section 2: Completed quest dialogue
  for (const quest of QUESTS_DATABASE as Quest[]) {
    const completed = completedQuestIds.includes(quest.id);
    if (!completed) continue;
    entries.push({
      id: `quest_${quest.id}`,
      title: `${quest.title} - ${quest.npcName}`,
      emoji: quest.npcEmoji,
      body: `"${quest.introDialogue}"\n\n— Completed —\n\n"${quest.completeDialogue}"`,
      unlocked: true,
    });
  }

  return entries;
};

/** Total unlocked entries vs total possible - for a progress bar. */
export const loreBookProgress = (
  monstersKilled: Record<string, number>,
  almanaxCount: number,
  alignmentLevel: number,
  prestige: number,
  completedQuestIds: string[]
): { unlocked: number; total: number } => {
  const cardsUnlocked = LORE_CARDS.filter(c =>
    c.checkUnlocked(monstersKilled, almanaxCount, alignmentLevel, prestige)
  ).length;
  return {
    unlocked: cardsUnlocked + completedQuestIds.length,
    total: LORE_CARDS.length + QUESTS_DATABASE.length,
  };
};
