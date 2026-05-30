// Onboarding tutorial - 5-step guided overlay for first-time players.
// Stored as `tutorialStep` in the character save. Pure data; UI lives
// in App.tsx as a tooltip + arrow overlay.

export type TutorialStepId =
  | 'welcome' | 'pick_class' | 'first_kill' | 'first_gather' | 'first_equip' | 'prestige_intro' | 'done';

export interface TutorialStep {
  id: TutorialStepId;
  title: string;
  body: string;
  highlightSelector?: string; // CSS selector to spotlight in the UI
  emoji: string;
  /** A test the App can call to determine "did the player complete this step?" */
  completionPredicate?: TutorialPredicate;
}

export type TutorialPredicate =
  | { kind: 'has_class' }
  | { kind: 'monsters_killed_at_least'; count: number }
  | { kind: 'resources_gathered_at_least'; count: number }
  | { kind: 'has_equipped_any' }
  | { kind: 'level_at_least'; level: number };

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Astrubian Tales',
    body: 'A short tour will get you started. You can dismiss this anytime with Settings → Reset Tutorial.',
    emoji: '👋',
  },
  {
    id: 'pick_class',
    title: 'Pick a class',
    body: 'Each class has unique spells and a primary stat. Iop = Strength. Cra = Agility. Eniripsa = Intelligence. Sacrier = Strength + HP. Enutrof = Chance.',
    highlightSelector: '[data-tutorial="class-select"]',
    emoji: '🎓',
    completionPredicate: { kind: 'has_class' },
  },
  {
    id: 'first_kill',
    title: 'Defeat your first monster',
    body: 'The Adventure tab is your main combat surface. Pick a monster, watch the auto-combat resolve, and collect the kamas + XP.',
    highlightSelector: '[data-tutorial="adventure-tab"]',
    emoji: '⚔️',
    completionPredicate: { kind: 'monsters_killed_at_least', count: 1 },
  },
  {
    id: 'first_gather',
    title: 'Gather your first resource',
    body: 'The Gathering tab unlocks farming, mining, and lumberjacking. Resources sell, craft, and feed your pets.',
    highlightSelector: '[data-tutorial="gathering-tab"]',
    emoji: '⛏️',
    completionPredicate: { kind: 'resources_gathered_at_least', count: 5 },
  },
  {
    id: 'first_equip',
    title: 'Equip your first item',
    body: 'Drag any equipable from your Inventory into the matching slot. Stats update instantly.',
    highlightSelector: '[data-tutorial="inventory"]',
    emoji: '🛡️',
    completionPredicate: { kind: 'has_equipped_any' },
  },
  {
    id: 'prestige_intro',
    title: 'Prestige (when you reach lvl 100)',
    body: 'Hitting level 100 lets you prestige: reset to level 1 in exchange for permanent global multipliers. The endgame opens up here.',
    highlightSelector: '[data-tutorial="mastery-tab"]',
    emoji: '✨',
    completionPredicate: { kind: 'level_at_least', level: 100 },
  },
  {
    id: 'done',
    title: 'You are ready',
    body: 'The world is open. Astrub is yours to explore. Visit Pandala once you reach level 80; Sufokia and Frigost beyond.',
    emoji: '🎉',
  },
];

/** Has the player completed the active step? */
export function isStepComplete(
  step: TutorialStep,
  state: {
    hasClass: boolean;
    totalKills: number;
    totalGathered: number;
    hasAnyEquipped: boolean;
    level: number;
  }
): boolean {
  if (!step.completionPredicate) return true;
  const p = step.completionPredicate;
  switch (p.kind) {
    case 'has_class': return state.hasClass;
    case 'monsters_killed_at_least': return state.totalKills >= p.count;
    case 'resources_gathered_at_least': return state.totalGathered >= p.count;
    case 'has_equipped_any': return state.hasAnyEquipped;
    case 'level_at_least': return state.level >= p.level;
  }
}

export function nextStepId(current: TutorialStepId): TutorialStepId {
  const idx = TUTORIAL_STEPS.findIndex(s => s.id === current);
  if (idx < 0 || idx === TUTORIAL_STEPS.length - 1) return 'done';
  return TUTORIAL_STEPS[idx + 1].id;
}
