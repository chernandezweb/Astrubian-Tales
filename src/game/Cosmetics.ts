// Cosmetic skins - item appearance overlay. Stats stay on the equipped item;
// only the icon/visual is the skin. Players unlock skins from world events,
// season passes, and special vendors.

export interface CosmeticSkin {
  id: string;
  name: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  /** Slot the skin overrides the visual of. */
  slot: 'hat' | 'cape' | 'weapon' | 'boots' | 'amulet';
  /** New icon/emoji to render in place of the equipped item's icon. */
  icon: string;
  /** Optional displayed description (lore tooltip). */
  description?: string;
  /** How the player unlocks it. */
  unlock: 'shop' | 'event' | 'season_pass' | 'achievement' | 'quest';
  /** Cost in kamas if purchasable. */
  costKamas?: number;
  /** Almatoken cost if Almanax season-pass exclusive. */
  costAlmatokens?: number;
}

export const COSMETIC_SKINS: CosmeticSkin[] = [
  // ===== Hats =====
  { id: 'skin_seasonal_hat_1', name: 'Laurel of Season 1', rarity: 'legendary', slot: 'hat', icon: '👑', description: 'Awarded to Season 1 champions.', unlock: 'season_pass' },
  { id: 'skin_seasonal_hat_2', name: 'Laurel of Season 2', rarity: 'legendary', slot: 'hat', icon: '👑', description: 'Awarded to Season 2 champions.', unlock: 'season_pass' },
  { id: 'skin_seasonal_hat_3', name: 'Laurel of Season 3', rarity: 'legendary', slot: 'hat', icon: '👑', description: 'Awarded to Season 3 champions.', unlock: 'season_pass' },
  { id: 'skin_seasonal_hat_4', name: 'Laurel of Season 4', rarity: 'legendary', slot: 'hat', icon: '👑', description: 'Awarded to Season 4 champions.', unlock: 'season_pass' },
  { id: 'skin_seasonal_hat_5', name: 'Laurel of Season 5', rarity: 'legendary', slot: 'hat', icon: '👑', description: 'Awarded to Season 5 champions.', unlock: 'season_pass' },
  { id: 'skin_seasonal_hat_6', name: 'Laurel of Season 6', rarity: 'legendary', slot: 'hat', icon: '🍃', description: 'Awarded to Season 6 champions.', unlock: 'season_pass' },
  { id: 'skin_seasonal_hat_7', name: 'Laurel of Season 7', rarity: 'legendary', slot: 'hat', icon: '👑', description: 'Awarded to Season 7 champions.', unlock: 'season_pass' },
  { id: 'skin_seasonal_hat_8', name: 'Laurel of Season 8', rarity: 'legendary', slot: 'hat', icon: '👑', description: 'Awarded to Season 8 champions.', unlock: 'season_pass' },
  { id: 'skin_seasonal_hat_9', name: 'Laurel of Season 9', rarity: 'legendary', slot: 'hat', icon: '👑', description: 'Awarded to Season 9 champions.', unlock: 'season_pass' },
  { id: 'skin_seasonal_hat_10', name: 'Laurel of Season 10', rarity: 'legendary', slot: 'hat', icon: '👑', description: 'Awarded to Season 10 champions.', unlock: 'season_pass' },
  { id: 'skin_top_hat', name: 'Top Hat', rarity: 'rare', slot: 'hat', icon: '🎩',
    description: 'A formal top hat for the discerning adventurer.', unlock: 'shop', costKamas: 50000 },
  { id: 'skin_witch_hat', name: 'Witch Hat', rarity: 'epic', slot: 'hat', icon: '🧙',
    description: 'A pointy hat dropped during Halouine.', unlock: 'event' },
  { id: 'skin_crown', name: 'Royal Crown', rarity: 'legendary', slot: 'hat', icon: '👑',
    description: 'Worn only by monarchs and dofus collectors.', unlock: 'achievement' },
  { id: 'skin_kwismas_hat', name: 'Kwismas Hat', rarity: 'rare', slot: 'hat', icon: '🎅',
    description: 'A festive red hat. Earned during Kwismas Season.', unlock: 'event' },

  // ===== Capes =====
  { id: 'skin_red_cape', name: 'Hero Cape', rarity: 'rare', slot: 'cape', icon: '🦸',
    description: 'A bright red cape that flutters dramatically.', unlock: 'shop', costKamas: 35000 },
  { id: 'skin_dragon_cape', name: 'Dragon Cape', rarity: 'legendary', slot: 'cape', icon: '🐉',
    description: 'A scaled cape said to be made from a young dragon.', unlock: 'season_pass', costAlmatokens: 50 },
  { id: 'skin_ghost_cape', name: 'Ghost Shroud', rarity: 'epic', slot: 'cape', icon: '👻',
    description: 'A wispy translucent cape. Rumour: it whispers at night.', unlock: 'event' },

  // ===== Weapons =====
  { id: 'skin_giant_sword', name: 'Giant Sword', rarity: 'epic', slot: 'weapon', icon: '⚔️',
    description: 'An oversized sword that always crits in your imagination.', unlock: 'shop', costKamas: 65000 },
  { id: 'skin_glowstaff', name: 'Glowstaff', rarity: 'rare', slot: 'weapon', icon: '🪄',
    description: 'An eniripsa wand that pulses with healing light.', unlock: 'shop', costKamas: 28000 },
  { id: 'skin_axe', name: 'Lumberlord Axe', rarity: 'rare', slot: 'weapon', icon: '🪓',
    description: 'A skin earned by hitting Lumberjack 100.', unlock: 'achievement' },

  // ===== Boots =====
  { id: 'skin_winged_boots', name: 'Winged Boots', rarity: 'epic', slot: 'boots', icon: '👟',
    description: 'Tiny golden wings on each ankle. Purely decorative.', unlock: 'shop', costKamas: 45000 },
  { id: 'skin_diving_fins', name: 'Diving Fins', rarity: 'rare', slot: 'boots', icon: '🤿',
    description: 'Sufokia diver fins. Doesnt actually let you breathe water.', unlock: 'quest' },

  // ===== Amulets =====
  { id: 'skin_pearl_amulet', name: 'Pearl Amulet', rarity: 'rare', slot: 'amulet', icon: '🪙',
    description: 'A glowing pearl on a silver chain.', unlock: 'shop', costKamas: 25000 },
  { id: 'skin_eldritch_pendant', name: 'Eldritch Pendant', rarity: 'legendary', slot: 'amulet', icon: '🔮',
    description: 'Whispers in tongues you almost recognize.', unlock: 'achievement' },
];

export interface CosmeticState {
  unlocked: string[]; // skin ids the player owns
  /** slot -> equipped skin id (or null for no override). */
  equipped: { hat?: string | null; cape?: string | null; weapon?: string | null; boots?: string | null; amulet?: string | null };
}

export const EMPTY_COSMETIC_STATE: CosmeticState = { unlocked: [], equipped: {} };

/** Resolve the icon to render for an equipped item, considering the cosmetic override. */
export const resolveSkinIcon = (
  state: CosmeticState,
  slot: keyof CosmeticState['equipped'],
  fallbackIcon: string
): string => {
  const equippedSkin = state.equipped[slot];
  if (!equippedSkin) return fallbackIcon;
  if (!state.unlocked.includes(equippedSkin)) return fallbackIcon;
  const skin = COSMETIC_SKINS.find(s => s.id === equippedSkin);
  return skin?.icon || fallbackIcon;
};

export const unlockSkin = (state: CosmeticState, skinId: string): CosmeticState => {
  if (state.unlocked.includes(skinId)) return state;
  return { ...state, unlocked: [...state.unlocked, skinId] };
};

export const equipSkin = (
  state: CosmeticState,
  slot: keyof CosmeticState['equipped'],
  skinId: string | null
): CosmeticState => {
  if (skinId && !state.unlocked.includes(skinId)) return state;
  return { ...state, equipped: { ...state.equipped, [slot]: skinId } };
};
