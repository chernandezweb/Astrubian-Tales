// src/game/ArmoryLoadouts.ts
// Armory Quick-Equip Presets & Loadout System

export interface SavedLoadout {
  id: string;
  name: string;
  icon: string;
  color: string;
  // slot -> equipped item id
  equipment: {
    hat?: string | null;
    cloak?: string | null;
    amulet?: string | null;
    ring?: string | null;
    belt?: string | null;
    boots?: string | null;
    weapon?: string | null;
    shield?: string | null;
    dofus?: string | null;
  };
}

export const DEFAULT_LOADOUTS: SavedLoadout[] = [
  {
    id: 'loadout_1',
    name: 'PvE Farming (Wisdom & Drops)',
    icon: '🌾',
    color: '#10b981',
    equipment: {}
  },
  {
    id: 'loadout_2',
    name: 'Heavy DPS (Power & AP)',
    icon: '⚔️',
    color: '#ef4444',
    equipment: {}
  },
  {
    id: 'loadout_3',
    name: 'Gladiator Tank (Vitality & Resists)',
    icon: '🛡️',
    color: '#3b82f6',
    equipment: {}
  }
];

export interface ArmoryState {
  loadouts: SavedLoadout[];
  activeLoadoutId: string | null;
}

export const INITIAL_ARMORY_STATE: ArmoryState = {
  loadouts: DEFAULT_LOADOUTS,
  activeLoadoutId: null
};
