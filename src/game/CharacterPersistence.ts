import { getSupabase } from './Multiplayer';
import { isSupabaseConfigured } from '../supabaseConfig';
import { Item, ITEMS_DATABASE } from './Items';
import { log } from './Logger';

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
  friends?: any;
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
        log.error('CharacterPersistence', 'Save character error', error);
        return false;
      }
    } else {
      // Insert new character
      const { error } = await client
        .from('characters')
        .insert(rest);
      if (error) {
        log.error('CharacterPersistence', 'Create character error', error);
        return false;
      }
    }
    return true;
  } catch (err) {
    log.error('CharacterPersistence', 'Save character exception', err);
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
      log.error('CharacterPersistence', 'Load characters error', error);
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
    log.error('CharacterPersistence', 'Load characters exception', err);
    return [];
  }
}

// Delete a character (cleans both Supabase and localStorage copies)
export async function deleteCharacter(charId: string): Promise<boolean> {
  // 1. Purge all localStorage entries for this character
  try {
    localStorage.removeItem(`dofus_idle_char_by_id_${charId}`);
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.includes(charId)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach(k => {
      localStorage.removeItem(k);
      lastLocalSavedContent.delete(k);
    });
    lastLocalSavedContent.delete(`dofus_idle_char_by_id_${charId}`);
  } catch (err) {
    log.error('CharacterPersistence', 'Error removing character from localStorage', err);
  }

  // 2. If Supabase is configured, delete from DB
  if (isSupabaseConfigured()) {
    try {
      const client = getSupabase();
      if (client) {
        await client
          .from('characters')
          .delete()
          .eq('id', charId);
      }
    } catch (err) {
      log.error('CharacterPersistence', 'Delete character from Supabase error', err);
    }
  }

  return true;
}

// Hard reset / wipe characters so players can start completely fresh from 0
// When wipeAllServerCharacters is true, wipes all character records across all profiles from Supabase
export async function hardResetAllCharacters(userId?: string, wipeAllServerCharacters: boolean = false): Promise<{ success: boolean; deletedCount?: number; error?: string }> {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (
        k.startsWith('dofus_') ||
        k.includes('char') ||
        k.includes('save') ||
        k.includes('loadout') ||
        (userId && k.includes(userId))
      )) {
        // preserve auth session tokens
        if (k.includes('sb-') || k.includes('auth-token')) continue;
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
    lastLocalSavedContent.clear();
  } catch (err) {
    log.error('CharacterPersistence', 'Error wiping localStorage during hard reset', err);
  }

  if (isSupabaseConfigured()) {
    try {
      const client = getSupabase();
      if (client) {
        if (wipeAllServerCharacters) {
          // Delete all characters across all user profiles
          const { error, count } = await client
            .from('characters')
            .delete({ count: 'exact' })
            .neq('name', '___NON_EXISTENT_ALL_WIPE___');
          if (error) {
            log.error('CharacterPersistence', 'Error wiping all characters from Supabase', error);
            return { success: false, error: error.message };
          }
          return { success: true, deletedCount: count ?? undefined };
        } else if (userId) {
          await client.from('characters').delete().eq('user_id', userId);
        } else {
          const { data: { user } } = await client.auth.getUser();
          if (user) {
            await client.from('characters').delete().eq('user_id', user.id);
          }
        }
      }
    } catch (err: any) {
      log.error('CharacterPersistence', 'Error wiping Supabase characters during hard reset', err);
      return { success: false, error: err?.message || String(err) };
    }
  }

  return { success: true };
}

export interface IdleCharacterData {
  id?: string;
  user_id: string;
  name: string;
  class_name: string;
  level: number;
  xp: number;
  xp_needed?: number;
  gold: number;
  stat_points: number;
  base_stats: {
    vitality: number;
    strength: number;
    intelligence: number;
    agility: number;
    chance: number;
    wisdom: number;
  };
  equipment: any;
  bag: any[];
  map_x: number;
  updated_at?: string;
  friends: {
    [key: string]: any;
    inventory: Record<string, number>;
    shopUpgrades: {
      wisdomMultiplier: number;
      prospectingMultiplier: number;
      autoHealBread: boolean;
    };
    toolsUpgrade: Record<string, number>;
    purchasedStatsCount?: number;
    prestige?: number;
    prestigeTokens?: number;
    prestigeUpgrades?: Record<string, number>;
    // Paragon Levels (post-200 infinite XP track)
    paragonLevel?: number;
    paragonXp?: number;
    paragonPoints?: number;
    paragonAllocations?: Record<string, number>;
    // Cosmic Rebirth (meta-prestige)
    cosmicLevel?: number;
    cosmicShards?: number;
    cosmicUpgrades?: Record<string, number>;
    // Eternal Spire (infinite tower)
    spireBestFloor?: number;
    spireCurrentFloor?: number;
    spireShards?: number;
    // Polish/retention (#12-#16)
    professionPrestige?: Record<string, number>;
    spellShards?: number;
    spellVariants?: Record<string, 'A' | 'B'>;
    weeklyQuestState?: { weekKey: string; progress: number; claimed: boolean };
    lifetimeXp?: number;
    activeGatherId?: string | null;
    adventurePaused?: boolean;
    mastery?: Record<string, { level: number; xp: number }>;
    pets?: Record<string, { id: string; name: string; level: number; xp: number; active: boolean; isMega?: boolean }>;
    petEggs?: Record<string, number>;
    completedAchievements?: string[];
    activeQuests?: Record<string, number[]>;
    completedQuests?: string[];
    completedBounties?: string[];
    spellLevels?: Record<string, number>;
    spellPriorities?: Record<string, number>;
    activeTitle?: string | null;
    alignment?: 'neutral' | 'bonta' | 'brakmar';
    alignmentLevel?: number;
    alignmentXp?: number;
    alignmentDailyOrder?: {
      targetType: 'gather' | 'hunt';
      targetId: string;
      targetName: string;
      quantityNeeded: number;
      quantityDone: number;
      rewardXp: number;
      rewardGold: number;
      lastGeneratedDate?: string;
      completed?: boolean;
    } | null;
    achievementStats?: {
      monstersKilled?: Record<string, number>;
      resourcesGathered?: Record<string, number>;
      itemsCrafted?: number;
      bestKillStreak?: number;
    };
    combatKillStreak?: number;
    almanaxBuff?: { type: 'xp_bonus' | 'gather_speed' | 'damage_bonus'; name: string; desc: string; timeLeft: number } | null;
    lastAlmanaxClaimedDate?: string | null;
    almatokens?: number;
    zoneControl?: Record<string, number>;
    kolossokens?: number;
    colosseumRating?: number;
    mounts?: Record<string, { id: string; name: string; level: number; xp: number; energy: number; active: boolean }>;
    equippedMount?: string | null;
    hdvListings?: any[];
    guild?: any;
    perceptors?: any[];
    rosesOfSands?: number;
    activeTreasureHunt?: any;
    completedHarvestSouls?: string[];
    runeSockets?: Record<string, string[]>;
    dailyMedals?: number;
    dailyChallenges?: any[];
    lastChallengeResetDate?: string | null;
    purchasedTitles?: string[];
    unlockedLoreCards?: string[];
    unlockedTalents?: string[];
    dofusPity?: Record<string, number>;
    manualFightStreak?: number;
    autoPauseHpThreshold?: number;
    hirelings?: { id: string; name: string; profession: 'gathering' | 'crafting' | 'idle'; targetId: string | null; hiredAt: number }[];
    hirelingLastTickAt?: number;
    loginStreak?: { streak: number; lastClaimedDayKey: string } | null;
    isTemporis?: boolean;
    temporisSeason?: number;
    tempotons?: number;
    temporisMilestonesClaimed?: string[];
    temporisArchived?: boolean;
  };
}

// Helper: read all locally cached characters for a user from localStorage
function loadLocalIdleCharacters(userId: string): IdleCharacterData[] {
  const byId = new Map<string, IdleCharacterData>();
  try {
    const primary = localStorage.getItem(`dofus_idle_char_${userId}`);
    if (primary) {
      const parsed = JSON.parse(primary) as IdleCharacterData;
      if (parsed && parsed.name) {
        byId.set(parsed.id || parsed.name, parsed);
      }
    }
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('dofus_idle_char_by_id_')) {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        const parsed = JSON.parse(raw) as IdleCharacterData;
        if (parsed && parsed.user_id === userId && parsed.name) {
          byId.set(parsed.id || k, parsed);
        }
      }
    }
  } catch { /* ignore */ }
  return Array.from(byId.values()).sort((a, b) => {
    const ta = a.updated_at ? new Date(a.updated_at).getTime() : 0;
    const tb = b.updated_at ? new Date(b.updated_at).getTime() : 0;
    return tb - ta;
  });
}

// Circuit-breaker: once a Supabase request fails or times out in this session
// (e.g. paused Supabase project returning ERR_NAME_NOT_RESOLVED), skip further
// network waits and operate instantaneously against localStorage.
let supabaseUnreachable = false;

function isSupabaseAvailable(): boolean {
  return isSupabaseConfigured() && !supabaseUnreachable;
}

// Helper: race a Supabase promise against a short timeout so unreachable/paused
// Supabase projects fall back cleanly to localStorage instead of hanging forever.
function withTimeout<T>(promise: PromiseLike<T>, ms = 2000): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      supabaseUnreachable = true;
      reject(new Error('Supabase request timed out'));
    }, ms);
    Promise.resolve(promise).then(
      val => { clearTimeout(timer); resolve(val); },
      err => {
        clearTimeout(timer);
        supabaseUnreachable = true;
        reject(err);
      }
    );
  });
}

// Keep track of the last database save timestamp per character ID
let lastDbSaveTime: Record<string, number> = {};

// Cache the last serialized character content (excluding `updated_at`) per localStorage key
// so unchanged auto-save ticks skip redundant synchronous localStorage.setItem writes.
const lastLocalSavedContent = new Map<string, string>();

// Save Idle character to Supabase (with automatic localStorage fallback)
export async function saveIdleCharacter(data: IdleCharacterData, force = false): Promise<string | null> {
  const xpNeeded = Math.round(150 * Math.pow(data.level, 2.2));
  const charId = data.id || 'local_' + Math.random().toString(36).substring(2, 12);
  const { updated_at: _prevUpdatedAt, ...restData } = data;
  const contentPayload = {
    ...restData,
    id: charId,
    xp_needed: xpNeeded,
  };

  // Serialize once without `updated_at` to detect unchanged auto-saves cleanly
  const contentSerialized = JSON.stringify(contentPayload);
  const userKey = `dofus_idle_char_${data.user_id}`;
  const byIdKey = `dofus_idle_char_by_id_${charId}`;
  const userChanged = lastLocalSavedContent.get(userKey) !== contentSerialized;
  const byIdChanged = lastLocalSavedContent.get(byIdKey) !== contentSerialized;

  const updatedAt = new Date().toISOString();

  // Only write to localStorage when the serialized payload actually changed for that key
  if (userChanged || byIdChanged) {
    const serialized = `${contentSerialized.slice(0, -1)},"updated_at":${JSON.stringify(updatedAt)}}`;
    try {
      if (userChanged) {
        localStorage.setItem(userKey, serialized);
        lastLocalSavedContent.set(userKey, contentSerialized);
      }
      if (byIdChanged) {
        localStorage.setItem(byIdKey, serialized);
        lastLocalSavedContent.set(byIdKey, contentSerialized);
      }
    } catch (err) {
      log.error('CharacterPersistence', 'Failed to save to localStorage', err);
    }
  }

  const isLocalOnlyUser = data.user_id.startsWith('guest_') || data.user_id.startsWith('local_acct_');
  if (isLocalOnlyUser || !isSupabaseAvailable()) {
    return charId;
  }

  // Throttle database saves unless force is true
  const lastSave = lastDbSaveTime[charId] || 0;
  const now = Date.now();
  const THROTTLE_MS = 60000; // 60 seconds

  if (!force && (now - lastSave < THROTTLE_MS)) {
    // Throttled: return charId immediately and bypass DB write
    return charId;
  }

  const fullData = {
    ...contentPayload,
    updated_at: updatedAt,
  };

  try {
    const client = getSupabase();
    if (!client) return charId;

    const { id, ...rest } = fullData;

    if (id && !id.startsWith('local_')) {
      const { error } = await withTimeout(
        client
          .from('characters')
          .update(rest)
          .eq('id', id)
      );
      if (error) {
        log.error('CharacterPersistence', 'Save idle character error (using local save)', error);
        return charId;
      }
      lastDbSaveTime[charId] = Date.now();
      return id;
    } else {
      // If it's a local ID, strip it before insert so DB assigns a real UUID
      const insertPayload = { ...rest };
      const { data: inserted, error } = await withTimeout(
        client
          .from('characters')
          .insert(insertPayload)
          .select('id')
          .single()
      );
      if (error) {
        log.error('CharacterPersistence', 'Create idle character error (using local save)', error);
        return charId;
      }
      const newId = inserted?.id || charId;
      if (newId) {
        lastDbSaveTime[newId] = Date.now();
        // Update local storage with the new DB ID as well (serialize once)
        const updatedContent = JSON.stringify({ ...contentPayload, id: newId });
        const updatedSerialized = `${updatedContent.slice(0, -1)},"updated_at":${JSON.stringify(updatedAt)}}`;
        const newByIdKey = `dofus_idle_char_by_id_${newId}`;
        try {
          localStorage.setItem(userKey, updatedSerialized);
          localStorage.setItem(newByIdKey, updatedSerialized);
          lastLocalSavedContent.set(userKey, updatedContent);
          lastLocalSavedContent.set(newByIdKey, updatedContent);
        } catch {}
      }
      return newId;
    }
  } catch (err) {
    log.error('CharacterPersistence', 'Save idle character exception (falling back to local save)', err);
    return charId;
  }
}

// Load all Idle characters for a user
export async function loadIdleCharacters(userId: string): Promise<IdleCharacterData[]> {
  const isLocalOnlyUser = userId.startsWith('guest_') || userId.startsWith('local_acct_');
  if (isLocalOnlyUser || !isSupabaseAvailable()) {
    return loadLocalIdleCharacters(userId);
  }

  try {
    const client = getSupabase();
    if (!client) return loadLocalIdleCharacters(userId);

    const { data, error } = await withTimeout(
      client
        .from('characters')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false })
    );

    if (error) {
      log.error('CharacterPersistence', 'Load idle characters error (falling back to local)', error);
      return loadLocalIdleCharacters(userId);
    }

    return (data || []).map(row => {
      // Parse friends field, ensuring fallback values if empty/new
      let parsedFriends: any = { inventory: {}, shopUpgrades: { wisdomMultiplier: 0, prospectingMultiplier: 0, autoHealBread: false }, toolsUpgrade: {}, purchasedStatsCount: 0, prestige: 0, prestigeTokens: 0, prestigeUpgrades: { xp: 0, prospecting: 0, kamas: 0, gathering: 0, power: 0 }, activeGatherId: null, adventurePaused: false, mastery: null, pets: {}, petEggs: {}, completedAchievements: [], activeQuests: {}, completedQuests: [], completedBounties: [], spellLevels: {}, spellPriorities: {}, activeTitle: null, achievementStats: { monstersKilled: {}, resourcesGathered: {}, itemsCrafted: 0, bestKillStreak: 0 }, combatKillStreak: 0, almanaxBuff: null, lastAlmanaxClaimedDate: null, alignmentXp: 0, alignmentDailyOrder: null, zoneControl: { astrub_forest: 50, astrub_fields: 50, astrub_mines: 50, jelly_peninsula: 50, frozen_peaks: 50 }, kolossokens: 0, colosseumRating: 1000, mounts: {}, equippedMount: null, hdvListings: [], guild: null, perceptors: [], rosesOfSands: 0, activeTreasureHunt: null, completedHarvestSouls: [], runeSockets: { hat: [], cloak: [], weapon: [], ring: [], ring2: [], shield: [], amulet: [], boots: [], belt: [] }, dailyMedals: 0, dailyChallenges: [], lastChallengeResetDate: null, purchasedTitles: [], unlockedLoreCards: [], unlockedTalents: [], hirelings: [], hirelingLastTickAt: Date.now(), loginStreak: null };
      if (row.friends && typeof row.friends === 'object' && !Array.isArray(row.friends)) {
        parsedFriends = {
          ...row.friends,
          inventory: row.friends.inventory || {},
          shopUpgrades: row.friends.shopUpgrades || { wisdomMultiplier: 0, prospectingMultiplier: 0, autoHealBread: false },
          toolsUpgrade: row.friends.toolsUpgrade || {},
          purchasedStatsCount: row.friends.purchasedStatsCount || 0,
          prestige: row.friends.prestige || 0,
          prestigeTokens: row.friends.prestigeTokens || 0,
          prestigeUpgrades: row.friends.prestigeUpgrades || { xp: 0, prospecting: 0, kamas: 0, gathering: 0, power: 0 },
          lifetimeXp: row.friends.lifetimeXp || 0,
          activeGatherId: row.friends.activeGatherId || null,
          adventurePaused: row.friends.adventurePaused !== undefined ? row.friends.adventurePaused : false,
          mastery: row.friends.mastery || null,
          pets: row.friends.pets || {},
          petEggs: row.friends.petEggs || {},
          completedAchievements: row.friends.completedAchievements || [],
          activeQuests: row.friends.activeQuests || {},
          completedQuests: row.friends.completedQuests || [],
          completedBounties: row.friends.completedBounties || [],
          spellLevels: row.friends.spellLevels || {},
          spellPriorities: row.friends.spellPriorities || {},
          activeTitle: row.friends.activeTitle || null,
          achievementStats: row.friends.achievementStats || { monstersKilled: {}, resourcesGathered: {}, itemsCrafted: 0, bestKillStreak: 0 },
          combatKillStreak: row.friends.combatKillStreak || 0,
          almanaxBuff: row.friends.almanaxBuff || null,
          lastAlmanaxClaimedDate: row.friends.lastAlmanaxClaimedDate || null,
          almatokens: row.friends.almatokens || 0,
          alignment: row.friends.alignment || 'neutral',
          alignmentLevel: row.friends.alignmentLevel || 1,
          alignmentXp: row.friends.alignmentXp || 0,
          alignmentDailyOrder: row.friends.alignmentDailyOrder || null,
          zoneControl: row.friends.zoneControl || { astrub_forest: 50, astrub_fields: 50, astrub_mines: 50, jelly_peninsula: 50, frozen_peaks: 50 },
          kolossokens: row.friends.kolossokens || 0,
          colosseumRating: row.friends.colosseumRating || 1000,
          mounts: row.friends.mounts || {},
          equippedMount: row.friends.equippedMount || null,
          hdvListings: row.friends.hdvListings || [],
          guild: row.friends.guild || null,
          perceptors: row.friends.perceptors || [],
          rosesOfSands: row.friends.rosesOfSands || 0,
          activeTreasureHunt: row.friends.activeTreasureHunt || null,
          completedHarvestSouls: row.friends.completedHarvestSouls || [],
          runeSockets: row.friends.runeSockets || { hat: [], cloak: [], weapon: [], ring: [], ring2: [], shield: [], amulet: [], boots: [], belt: [] },
          dailyMedals: row.friends.dailyMedals || 0,
          dailyChallenges: row.friends.dailyChallenges || [],
          lastChallengeResetDate: row.friends.lastChallengeResetDate || null,
          purchasedTitles: row.friends.purchasedTitles || [],
          unlockedLoreCards: row.friends.unlockedLoreCards || [],
          unlockedTalents: row.friends.unlockedTalents || [],
          hirelings: row.friends.hirelings || [],
          hirelingLastTickAt: row.friends.hirelingLastTickAt || Date.now(),
          loginStreak: row.friends.loginStreak || null,
          isTemporis: Boolean(row.friends.isTemporis),
          temporisSeason: row.friends.temporisSeason || 1,
          tempotons: row.friends.tempotons || 0,
          temporisMilestonesClaimed: row.friends.temporisMilestonesClaimed || [],
          temporisArchived: Boolean(row.friends.temporisArchived)
        };
      } else if (typeof row.friends === 'string') {
        try {
          const parsed = JSON.parse(row.friends);
          parsedFriends = {
            ...parsed,
            inventory: parsed.inventory || {},
            shopUpgrades: parsed.shopUpgrades || { wisdomMultiplier: 0, prospectingMultiplier: 0, autoHealBread: false },
            toolsUpgrade: parsed.toolsUpgrade || {},
            purchasedStatsCount: parsed.purchasedStatsCount || 0,
            prestige: parsed.prestige || 0,
            prestigeTokens: parsed.prestigeTokens || 0,
            prestigeUpgrades: parsed.prestigeUpgrades || { xp: 0, prospecting: 0, kamas: 0, gathering: 0, power: 0 },
            lifetimeXp: parsed.lifetimeXp || 0,
            activeGatherId: parsed.activeGatherId || null,
            adventurePaused: parsed.adventurePaused !== undefined ? parsed.adventurePaused : false,
            mastery: parsed.mastery || null,
            pets: parsed.pets || {},
            petEggs: parsed.petEggs || {},
            completedAchievements: parsed.completedAchievements || [],
            activeQuests: parsed.activeQuests || {},
            completedQuests: parsed.completedQuests || [],
            completedBounties: parsed.completedBounties || [],
            spellLevels: parsed.spellLevels || {},
            spellPriorities: parsed.spellPriorities || {},
            activeTitle: parsed.activeTitle || null,
            achievementStats: parsed.achievementStats || { monstersKilled: {}, resourcesGathered: {}, itemsCrafted: 0, bestKillStreak: 0 },
            combatKillStreak: parsed.combatKillStreak || 0,
            almanaxBuff: parsed.almanaxBuff || null,
            lastAlmanaxClaimedDate: parsed.lastAlmanaxClaimedDate || null,
            almatokens: parsed.almatokens || 0,
            alignment: parsed.alignment || 'neutral',
            alignmentLevel: parsed.alignmentLevel || 1,
            alignmentXp: parsed.alignmentXp || 0,
            alignmentDailyOrder: parsed.alignmentDailyOrder || null,
            zoneControl: parsed.zoneControl || { astrub_forest: 50, astrub_fields: 50, astrub_mines: 50, jelly_peninsula: 50, frozen_peaks: 50 },
            kolossokens: parsed.kolossokens || 0,
            colosseumRating: parsed.colosseumRating || 1000,
            mounts: parsed.mounts || {},
            equippedMount: parsed.equippedMount || null,
            hdvListings: parsed.hdvListings || [],
            guild: parsed.guild || null,
            perceptors: parsed.perceptors || [],
            rosesOfSands: parsed.rosesOfSands || 0,
            activeTreasureHunt: parsed.activeTreasureHunt || null,
            completedHarvestSouls: parsed.completedHarvestSouls || [],
            runeSockets: parsed.runeSockets || { hat: [], cloak: [], weapon: [], ring: [], ring2: [], shield: [], amulet: [], boots: [], belt: [] },
            dailyMedals: parsed.dailyMedals || 0,
            dailyChallenges: parsed.dailyChallenges || [],
            lastChallengeResetDate: parsed.lastChallengeResetDate || null,
            purchasedTitles: parsed.purchasedTitles || [],
            unlockedLoreCards: parsed.unlockedLoreCards || [],
            unlockedTalents: parsed.unlockedTalents || [],
            hirelings: parsed.hirelings || [],
            hirelingLastTickAt: parsed.hirelingLastTickAt || Date.now(),
            loginStreak: parsed.loginStreak || null,
            isTemporis: Boolean(parsed.isTemporis),
            temporisSeason: parsed.temporisSeason || 1,
            tempotons: parsed.tempotons || 0,
            temporisMilestonesClaimed: parsed.temporisMilestonesClaimed || [],
            temporisArchived: Boolean(parsed.temporisArchived)
          };
        } catch {}
      }

      let parsedBag = [];
      if (Array.isArray(row.bag)) {
        parsedBag = row.bag;
      } else if (typeof row.bag === 'string') {
        try {
          parsedBag = JSON.parse(row.bag);
        } catch {}
      }

      let parsedEquipment = { hat: null, cloak: null, weapon: null, ring: null, ring2: null, shield: null, amulet: null, boots: null, belt: null, dofus1: null, dofus2: null, dofus3: null, dofus4: null, dofus5: null, dofus6: null };
      if (row.equipment && typeof row.equipment === 'object') {
        parsedEquipment = row.equipment;
      } else if (typeof row.equipment === 'string') {
        try {
          parsedEquipment = JSON.parse(row.equipment);
        } catch {}
      }

      let parsedBaseStats = { vitality: 0, strength: 0, intelligence: 0, agility: 0, chance: 0, wisdom: 0 };
      if (row.base_stats && typeof row.base_stats === 'object') {
        parsedBaseStats = row.base_stats;
      } else if (typeof row.base_stats === 'string') {
        try {
          parsedBaseStats = JSON.parse(row.base_stats);
        } catch {}
      }

      const dbChar: IdleCharacterData = {
        id: row.id,
        user_id: row.user_id,
        name: row.name,
        class_name: row.class_name,
        level: row.level,
        xp: row.xp,
        xp_needed: row.xp_needed,
        gold: row.gold,
        stat_points: row.stat_points,
        base_stats: parsedBaseStats,
        equipment: parsedEquipment,
        bag: parsedBag,
        map_x: row.map_x || 0,
        friends: parsedFriends,
        updated_at: row.updated_at
      };

      try {
        const localStored = localStorage.getItem(`dofus_idle_char_by_id_${dbChar.id}`);
        if (localStored) {
          const localChar = JSON.parse(localStored) as IdleCharacterData;
          if (localChar && localChar.updated_at && dbChar.updated_at) {
            const localTime = new Date(localChar.updated_at).getTime();
            const dbTime = new Date(dbChar.updated_at).getTime();
            if (localTime > dbTime) {
              log.info('CharacterPersistence', `Loading newer local copy for character ${dbChar.id} (${localChar.name})`);
              // Sync local copy to Supabase in background
              void saveIdleCharacter(localChar, true);
              return localChar;
            }
          }
        }
      } catch (err) {
        log.error('CharacterPersistence', 'Error checking local storage for newer version', err);
      }

      return dbChar;
    });
  } catch (err) {
    log.error('CharacterPersistence', 'Load idle characters exception (falling back to local)', err);
    return loadLocalIdleCharacters(userId);
  }
}

export interface LeaderboardEntry {
  name: string;
  class_name: string;
  level: number;
  xp: number;
  gold: number;
  friends?: any;
  base_stats?: any;
  equipment?: any;
  updated_at?: string;
}

export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  if (!isSupabaseAvailable()) {
    return [];
  }
  try {
    const client = getSupabase();
    if (!client) return [];
    const { data, error } = await client
      .from('characters')
      .select('name, class_name, level, xp, gold, map_x, friends, base_stats, equipment, updated_at')
      .not('user_id', 'like', 'guest_%')
      .limit(100);
    if (error) {
      log.error('CharacterPersistence', 'Fetch leaderboard error', error);
      return [];
    }
    // XP required for one full prestige cycle (levels 1 → 100)
    const xpPerPrestigeCycle = (() => {
      let t = 0;
      for (let i = 1; i < 100; i++) t += Math.round(150 * Math.pow(i, 2.2));
      return t;
    })();
    const computeTotalXp = (lvl: number, xp: number, lifetimeXp: number = 0, prestige: number = 0) => {
      const prestigeFloor = prestige * xpPerPrestigeCycle;
      let total = Math.max(lifetimeXp, prestigeFloor);
      for (let i = 1; i < lvl; i++) total += Math.round(150 * Math.pow(i, 2.2));
      return total + xp;
    };
    const sorted = (data || []).sort((a: any, b: any) => {
      const prestigeA = a.friends?.prestige || 0;
      const prestigeB = b.friends?.prestige || 0;
      if (prestigeB !== prestigeA) return prestigeB - prestigeA;
      if (b.level !== a.level) return b.level - a.level;
      return b.xp - a.xp;
    });
    return sorted;
  } catch (err) {
    log.error('CharacterPersistence', 'Fetch leaderboard exception', err);
    return [];
  }
}

export async function checkCharacterNameExists(name: string): Promise<boolean> {
  if (!isSupabaseAvailable()) return false;
  try {
    const client = getSupabase();
    if (!client) return false;
    const { data, error } = await withTimeout(
      client
        .from('characters')
        .select('id')
        .ilike('name', name.trim())
        .limit(1)
    );
    if (error) {
      log.error('CharacterPersistence', 'Check character name exists error', error);
      return false;
    }
    return data && data.length > 0;
  } catch (err) {
    log.error('CharacterPersistence', 'Check character name exists exception', err);
    return false;
  }
}
