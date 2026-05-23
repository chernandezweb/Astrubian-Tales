import { getSupabase } from './Multiplayer';
import { isSupabaseConfigured } from '../supabaseConfig';
import { Item, ITEMS_DATABASE } from './Items';

export interface CharacterData {
  id?: string;
  user_id: string;
  name: string;
  class_name: string;
  level: number;
  xp: number;
  xp_needed: number;
  gold: number;
  map_x: number;
  map_y: number;
  base_stats: {
    vitality: number;
    strength: number;
    intelligence: number;
    agility: number;
    chance: number;
    wisdom: number;
  };
  stat_points: number;
  equipment: Record<string, string | null>; // Store item IDs instead of full objects
  bag: { itemId: string; quantity: number }[];
  completed_quests: string[];
  active_quests: Record<string, number>;
  harvested_wheat: string[];
  friends?: string[];
}

// Convert app state equipment (Item objects) to storable format (item IDs)
export function serializeEquipment(equipment: Record<string, Item | null>): Record<string, string | null> {
  const result: Record<string, string | null> = {};
  Object.entries(equipment).forEach(([slot, item]) => {
    result[slot] = item ? item.id : null;
  });
  return result;
}

// Convert stored item IDs back to Item objects
export function deserializeEquipment(stored: Record<string, string | null>): Record<string, Item | null> {
  const result: Record<string, Item | null> = {};
  Object.entries(stored).forEach(([slot, itemId]) => {
    result[slot] = itemId ? (ITEMS_DATABASE[itemId] || null) : null;
  });
  return result;
}

// Convert app bag (Item objects) to storable format
export function serializeBag(bag: { item: Item; quantity: number }[]): { itemId: string; quantity: number }[] {
  return bag.map(entry => ({ itemId: entry.item.id, quantity: entry.quantity }));
}

// Convert stored bag back to Item objects
export function deserializeBag(stored: { itemId: string; quantity: number }[]): { item: Item; quantity: number }[] {
  return stored
    .map(entry => {
      const item = ITEMS_DATABASE[entry.itemId];
      if (!item) return null;
      return { item, quantity: entry.quantity };
    })
    .filter(Boolean) as { item: Item; quantity: number }[];
}

// Save character to Supabase
export async function saveCharacter(data: CharacterData): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    // Fallback: save to localStorage
    try {
      localStorage.setItem(`dofus_char_${data.user_id}`, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  try {
    const client = getSupabase();
    if (!client) return false;

    const { id, ...rest } = data;

    if (id) {
      // Update existing character
      const { error } = await client
        .from('characters')
        .update(rest)
        .eq('id', id);
      if (error) {
        console.error('Save character error:', error);
        return false;
      }
    } else {
      // Insert new character
      const { error } = await client
        .from('characters')
        .insert(rest);
      if (error) {
        console.error('Create character error:', error);
        return false;
      }
    }
    return true;
  } catch (err) {
    console.error('Save character exception:', err);
    return false;
  }
}

// Load all characters for a user
export async function loadCharacters(userId: string): Promise<CharacterData[]> {
  if (!isSupabaseConfigured()) {
    // Fallback: load from localStorage
    try {
      const stored = localStorage.getItem(`dofus_char_${userId}`);
      if (stored) {
        return [JSON.parse(stored)];
      }
    } catch {}
    return [];
  }

  try {
    const client = getSupabase();
    if (!client) return [];

    const { data, error } = await client
      .from('characters')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('Load characters error:', error);
      return [];
    }

    return (data || []).map(row => ({
      id: row.id,
      user_id: row.user_id,
      name: row.name,
      class_name: row.class_name,
      level: row.level,
      xp: row.xp,
      xp_needed: row.xp_needed,
      gold: row.gold,
      map_x: row.map_x,
      map_y: row.map_y,
      base_stats: row.base_stats,
      stat_points: row.stat_points,
      equipment: row.equipment,
      bag: row.bag,
      completed_quests: row.completed_quests || [],
      active_quests: row.active_quests || {},
      harvested_wheat: row.harvested_wheat || [],
      friends: row.friends || [],
    }));
  } catch (err) {
    console.error('Load characters exception:', err);
    return [];
  }
}

// Delete a character
export async function deleteCharacter(charId: string): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;

  try {
    const client = getSupabase();
    if (!client) return false;

    const { error } = await client
      .from('characters')
      .delete()
      .eq('id', charId);

    return !error;
  } catch {
    return false;
  }
}
