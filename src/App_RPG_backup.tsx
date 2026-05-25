import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { GridCell, Position, generateMapGrid, findPath, getDistance, isCellWalkableRectangle } from './game/Grid';
import { Spell, CHARACTER_CLASSES, getAoECells } from './game/Spells';
import { Item, ITEMS_DATABASE, MONSTER_LOOT } from './game/Items';
import { MonsterInstance, MONSTER_TEMPLATES, getMonsterAction } from './game/MonsterAI';
import { CharacterData, saveCharacter, loadCharacters, serializeEquipment, deserializeEquipment, serializeBag, deserializeBag } from './game/CharacterPersistence';
import GameCanvas from './components/GameCanvas';
import BottomBar from './components/BottomBar';
import ChatWindow, { ChatMessage, useFakeChatBot } from './components/ChatWindow';
import Timeline from './components/Timeline';
import CharacterSheet from './components/CharacterSheet';
import Inventory from './components/Inventory';
import ShopPanel from './components/ShopPanel';
import QuestLog from './components/QuestLog';
import SocialPanel from './components/SocialPanel';
import { NetworkPlayer, NetworkBattle, subscribeMultiplayer, trackPlayerPresence, broadcastEvent, unsubscribeMultiplayer, getSupabase } from './game/Multiplayer';
import { isSupabaseConfigured } from './supabaseConfig';
import { Shield, Sparkles, Swords, Play, LogOut, Key, Mail, Volume2, VolumeX, Trash2, Settings } from 'lucide-react';
import logoImg from './assets/logo.png';


// Maps system config
const MAP_GRID_SIZE = 24; // 24x24 isometric grid
const MAX_MAP_X = 2;
const MIN_MAP_X = -2;
const MAX_MAP_Y = 2;
const MIN_MAP_Y = -2;

interface BaseStats {
  vitality: number;
  strength: number;
  intelligence: number;
  agility: number;
  chance: number;
  wisdom: number;
}

export interface MobGroup {
  id: string;
  x: number;
  y: number;
  monsters: string[]; // templates keys
  level: number;
  avatar: string;
}

export default function App() {
  // --- CORE SCREEN STATE ---
  const [screen, setScreen] = useState<'login' | 'creation' | 'game'>('login');
  const [selectedClass, setSelectedClass] = useState<string>('iop');
  const [playerName, setPlayerName] = useState<string>(() => {
    const saved = sessionStorage.getItem('dofus_playerName');
    if (saved) return saved;
    return `Hero-${Math.floor(Math.random() * 900) + 100}`;
  });

  // --- AUTHENTICATION STATE ---
  const [sessionUser, setSessionUser] = useState<any>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [guestMode, setGuestMode] = useState(() => {
    return localStorage.getItem('dofus_guestMode') === 'true';
  });

  // --- CHARACTER PERSISTENCE ---
  const [savedCharacters, setSavedCharacters] = useState<CharacterData[]>([]);
  const [activeCharId, setActiveCharId] = useState<string | null>(null);
  const [loadingChars, setLoadingChars] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // --- BACKGROUND MUSIC ---
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicVolume, setMusicVolume] = useState(0.25);

  // --- RPG PLAYER STATS ---
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const [xpNeeded, setXpNeeded] = useState(100);
  const [gold, setGold] = useState(100);
  const [baseStats, setBaseStats] = useState<BaseStats>({
    vitality: 0,
    strength: 0,
    intelligence: 0,
    agility: 0,
    chance: 0,
    wisdom: 0,
  });
  const [statPoints, setStatPoints] = useState(0);
  const [bag, setBag] = useState<{ item: Item; quantity: number }[]>([
    { item: ITEMS_DATABASE.adventurer_hat, quantity: 1 },
    { item: ITEMS_DATABASE.adventurer_boots, quantity: 1 },
    { item: ITEMS_DATABASE.wooden_staff, quantity: 1 },
    { item: ITEMS_DATABASE.gobball_wool, quantity: 3 },
  ]);
  const [equipment, setEquipment] = useState<Record<string, Item | null>>({
    hat: null,
    cape: null,
    amulet: null,
    weapon: null,
    ring: null,
    belt: null,
    boots: null,
  });

  // Compiled gear statistics
  const [gearStats, setGearStats] = useState<BaseStats>({
    vitality: 0,
    strength: 0,
    intelligence: 0,
    agility: 0,
    chance: 0,
    wisdom: 0,
  });
  const [extraAP, setExtraAP] = useState(0);
  const [extraMP, setExtraMP] = useState(0);
  const [extraRange, setExtraRange] = useState(0);

  // Recalculate stats from equipped gear
  const recalculateGearStats = useCallback(() => {
    const stats: BaseStats = {
      vitality: 0,
      strength: 0,
      intelligence: 0,
      agility: 0,
      chance: 0,
      wisdom: 0,
    };
    let apBonus = 0;
    let mpBonus = 0;
    let rangeBonus = 0;

    Object.values(equipment).forEach(item => {
      if (item) {
        if (item.stats.hp) stats.vitality += item.stats.hp;
        if (item.stats.strength) stats.strength += item.stats.strength;
        if (item.stats.intelligence) stats.intelligence += item.stats.intelligence;
        if (item.stats.agility) stats.agility += item.stats.agility;
        if (item.stats.chance) stats.chance += item.stats.chance;
        if (item.stats.wisdom) stats.wisdom += item.stats.wisdom;
        if (item.stats.ap) apBonus += item.stats.ap;
        if (item.stats.mp) mpBonus += item.stats.mp;
        if (item.stats.range) rangeBonus += item.stats.range;
      }
    });

    setGearStats(stats);
    setExtraAP(apBonus);
    setExtraMP(mpBonus);
    setExtraRange(rangeBonus);
  }, [equipment]);

  useEffect(() => {
    recalculateGearStats();
  }, [recalculateGearStats]);

  // Check active Supabase Auth session on mount + restore guest session
  useEffect(() => {
    // Restore guest mode session on mount
    if (guestMode && screen === 'login') {
      setScreen('creation');
      return;
    }

    const client = getSupabase();
    if (client) {
      client.auth.getSession().then(({ data: { session } }) => {
        if (session && session.user) {
          setSessionUser(session.user);
          // Only go to creation if we're still on login (don't interrupt game)
          setScreen(prev => prev === 'login' ? 'creation' : prev);
        }
      });

      const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
        if (session && session.user) {
          setSessionUser(session.user);
          // Only go to creation if we're still on login (don't interrupt game)
          setScreen(prev => prev === 'login' ? 'creation' : prev);
        } else {
          setSessionUser(null);
          if (!guestMode) {
            setScreen('login');
          }
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthMessage('');
    if (!authEmail || !authPassword) {
      setAuthError('Please fill in all fields.');
      return;
    }
    setAuthLoading(true);
    try {
      const client = getSupabase();
      if (!client) {
        setAuthError('Supabase is not configured yet. Play as guest instead!');
        setAuthLoading(false);
        return;
      }
      const { data, error } = await client.auth.signInWithPassword({
        email: authEmail,
        password: authPassword,
      });
      if (error) {
        setAuthError(error.message);
      } else if (data.user) {
        setSessionUser(data.user);
        setScreen('creation');
      }
    } catch (err: any) {
      setAuthError(err.message || 'An error occurred during sign-in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthMessage('');
    if (!authEmail || !authPassword) {
      setAuthError('Please fill in all fields.');
      return;
    }
    if (authPassword.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    setAuthLoading(true);
    try {
      const client = getSupabase();
      if (!client) {
        setAuthError('Supabase is not configured yet. Play as guest instead!');
        setAuthLoading(false);
        return;
      }
      const { data, error } = await client.auth.signUp({
        email: authEmail,
        password: authPassword,
      });
      if (error) {
        setAuthError(error.message);
      } else if (data.session) {
        setSessionUser(data.user);
        setScreen('creation');
      } else {
        setAuthMessage('Account created! Please log in now. (Note: You can turn off email confirmation in the Supabase Dashboard under Auth > Providers > Email to skip validation).');
      }
    } catch (err: any) {
      setAuthError(err.message || 'An error occurred during account creation.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePlayAsGuest = () => {
    setGuestMode(true);
    localStorage.setItem('dofus_guestMode', 'true');
    setScreen('creation');
  };

  const handleLogout = async () => {
    const client = getSupabase();
    if (client) {
      await client.auth.signOut();
    }
    setSessionUser(null);
    setGuestMode(false);
    localStorage.removeItem('dofus_guestMode');
    setScreen('login');
  };

  // Compute total attributes (Base + Gear)
  const totalHp = CHARACTER_CLASSES[selectedClass]?.baseHp + (baseStats.vitality + gearStats.vitality) * 2;
  const totalMaxHp = totalHp;
  const totalAp = CHARACTER_CLASSES[selectedClass]?.baseAp + extraAP;
  const totalMp = CHARACTER_CLASSES[selectedClass]?.baseMp + extraMP;

  // --- MAP / EXPLORATION STATE ---
  const [mapX, setMapX] = useState(0);
  const [mapY, setMapY] = useState(0);
  const [mapGrid, setMapGrid] = useState<GridCell[][]>([]);
  const [explorationPos, setExplorationPos] = useState<Position>({ x: 12, y: 12 });
  const [wanderingMobs, setWanderingMobs] = useState<MobGroup[]>([]);
  const [activeShopNPC, setActiveShopNPC] = useState<Position | null>(null); // NPC position if present

  // --- COMBAT SYSTEM STATE ---
  const [gameState, setGameState] = useState<'exploration' | 'placement' | 'combat'>('exploration');
  const [combatPlayer, setCombatPlayer] = useState({
    x: 0,
    y: 0,
    hp: totalMaxHp,
    maxHp: totalMaxHp,
    ap: totalAp,
    mp: totalMp,
  });
  const [monstersCombat, setMonstersCombat] = useState<MonsterInstance[]>([]);
  const [placementCells, setPlacementCells] = useState<Position[]>([]);
  const [isReady, setIsReady] = useState(false);

  // Turn orchestration
  const [turnOrder, setTurnOrder] = useState<string[]>([]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [combatTurn, setCombatTurn] = useState<'player' | string | null>(null); // 'player' or monsterInstanceId
  const [combatCooldowns, setCombatCooldowns] = useState<Record<string, number>>({});
  const [combatTimer, setCombatTimer] = useState<number>(30);
  const [placementTimer, setPlacementTimer] = useState<number>(30);
  
  // Spell active buffs
  const [playerBuffs, setPlayerBuffs] = useState<{ name: string; statName?: string; type: string; value: number; duration: number }[]>([]);
  const [monsterBuffs, setMonsterBuffs] = useState<Record<string, { name: string; type: string; value: number; duration: number }[]>>({});

  // Canvas visual variables
  const [hoveredCell, setHoveredCell] = useState<Position | null>(null);
  const [selectedSpell, setSelectedSpell] = useState<Spell | null>(null);
  const [activePath, setActivePath] = useState<Position[]>([]);
  const [isWalking, setIsWalking] = useState(false);
  const [aiTrigger, setAiTrigger] = useState(0);
  const [validSpellTargets, setValidSpellTargets] = useState<Position[]>([]);
  const [floatingTexts, setFloatingTexts] = useState<{ id: string; gridX: number; gridY: number; text: string; color: string; x?: number; y?: number; age?: number; vy?: number }[]>([]);
  const [spellVFXs, setSpellVFXs] = useState<{ id: string; startX: number; startY: number; endX: number; endY: number; color: string; progress: number; size: number }[]>([]);

  // Victory / Defeat modals
  const [combatResult, setCombatResult] = useState<{ type: 'victory' | 'defeat'; xp: number; gold: number; loot: Item[] } | null>(null);

  // --- UI PANELS ---
  const [activePanel, setActivePanel] = useState<'stats' | 'inventory' | 'shop' | 'quests' | 'social' | null>(null);

  // --- MULTIPLAYER & EXPANSION STATES ---
  const playerIdRef = useRef<string>(Math.random().toString(36).substring(2, 9));
  const [playerId] = useState<string>(() => playerIdRef.current);
  const [otherPlayers, setOtherPlayers] = useState<NetworkPlayer[]>([]);
  const [activeBattles, setActiveBattles] = useState<NetworkBattle[]>([]);
  const [currentBattleLobby, setCurrentBattleLobby] = useState<NetworkBattle | null>(null);
  const [harvestedWheat, setHarvestedWheat] = useState<string[]>([]);
  const [activeQuests, setActiveQuests] = useState<Record<string, number>>({});
  const [completedQuests, setCompletedQuests] = useState<string[]>([]);
  const [friends, setFriends] = useState<string[]>([]);
  const [party, setParty] = useState<string[]>([]);
  const [isPresenceSynced, setIsPresenceSynced] = useState(false);
  const groupLastUpdatedRef = useRef<number>(0);
  const [partyInviteReceivedFrom, setPartyInviteReceivedFrom] = useState<string | null>(null);
  const [combatInviteReceived, setCombatInviteReceived] = useState<{ battleId: string; mapX: number; mapY: number; inviter: string; mobGroup: any } | null>(null);
  const [combatInvitees, setCombatInvitees] = useState<string[]>([]);
  const [activeNPCDialogue, setActiveNPCDialogue] = useState<boolean>(false);
  const [harvestingTime, setHarvestingTime] = useState<boolean>(false);
  const [dungeonRoom, setDungeonRoom] = useState<number | null>(null);
  const [combatReadyPlayers, setCombatReadyPlayers] = useState<Record<string, boolean>>({});
  const [followedPlayerName, setFollowedPlayerName] = useState<string | null>(null);
  const [levelUpPopup, setLevelUpPopup] = useState<{ oldLevel: number; newLevel: number; unlockedSpells: Spell[] } | null>(null);
  const [showSettingsPanel, setShowSettingsPanel] = useState(false);

  // --- MULTIPLAYER REALTIME SYNCHRONIZATION OVERRIDES & REFS ---
  const [combatPlayerOverrides, setCombatPlayerOverrides] = useState<Record<string, { hp: number; ap: number; mp: number; x: number; y: number }>>({});
  const combatPlayerOverridesRef = useRef(combatPlayerOverrides);
  useEffect(() => {
    combatPlayerOverridesRef.current = combatPlayerOverrides;
  }, [combatPlayerOverrides]);
  
  const otherPlayersRef = useRef<NetworkPlayer[]>([]);
  const realtimePlayerPositionsRef = useRef<Record<string, { mapX: number; mapY: number; x: number; y: number }>>({});
  const monstersCombatRef = useRef<MonsterInstance[]>([]);
  const currentBattleLobbyRef = useRef<NetworkBattle | null>(null);
  const gameStateRef = useRef<'exploration' | 'placement' | 'combat'>('exploration');
  const playerNameRef = useRef<string>(playerName);
  useEffect(() => { playerNameRef.current = playerName; }, [playerName]);
  const mapXRef = useRef(0);
  const mapYRef = useRef(0);
  const lastTurnTransitionTimeRef = useRef<number>(0);
  const combatPlayerRef = useRef(combatPlayer);
  const partyRef = useRef<string[]>([]);
  const pendingInteractionRef = useRef<{
    type: 'battle_lobby' | 'npc' | 'well' | 'dungeon' | 'wheat';
    x: number;
    y: number;
    extra?: any;
  } | null>(null);

  useEffect(() => { otherPlayersRef.current = otherPlayers; }, [otherPlayers]);
  useEffect(() => { monstersCombatRef.current = monstersCombat; }, [monstersCombat]);
  useEffect(() => { currentBattleLobbyRef.current = currentBattleLobby; }, [currentBattleLobby]);
  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);
  useEffect(() => { playerNameRef.current = playerName; }, [playerName]);
  useEffect(() => { mapXRef.current = mapX; }, [mapX]);
  useEffect(() => { mapYRef.current = mapY; }, [mapY]);
  useEffect(() => { combatPlayerRef.current = combatPlayer; }, [combatPlayer]);
  useEffect(() => { partyRef.current = party; }, [party]);

  const screenRef = useRef(screen);
  useEffect(() => { screenRef.current = screen; }, [screen]);
  const mapGridRef = useRef(mapGrid);
  useEffect(() => { mapGridRef.current = mapGrid; }, [mapGrid]);

  const turnIndexRef = useRef(turnIndex);
  const combatTurnRef = useRef(combatTurn);
  const turnOrderRef = useRef(turnOrder);
  const playerBuffsRef = useRef(playerBuffs);
  const monsterBuffsRef = useRef(monsterBuffs);
  const totalApRef = useRef(totalAp);
  const totalMpRef = useRef(totalMp);

  useEffect(() => { turnIndexRef.current = turnIndex; }, [turnIndex]);
  useEffect(() => { combatTurnRef.current = combatTurn; }, [combatTurn]);
  useEffect(() => { turnOrderRef.current = turnOrder; }, [turnOrder]);
  useEffect(() => { playerBuffsRef.current = playerBuffs; }, [playerBuffs]);
  useEffect(() => { monsterBuffsRef.current = monsterBuffs; }, [monsterBuffs]);
  useEffect(() => { totalApRef.current = totalAp; }, [totalAp]);
  useEffect(() => { totalMpRef.current = totalMp; }, [totalMp]);

  useEffect(() => {
    if (gameState === 'exploration') {
      setCombatPlayerOverrides({});
    } else if (gameState === 'placement') {
      setCombatReadyPlayers({});
    }
  }, [gameState]);

  useEffect(() => {
    // Removed sessionStorage save to prevent cloned tabs from sharing the same player ID
  }, []);

  // Auto-leave group on tab close / refresh
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (partyRef.current.length > 0) {
        broadcastEvent('group_leave', { member: playerNameRef.current });
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  // --- CHAT WINDOW MESSAGES ---
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // Helper to push chat messages
  const addChatMessage = useCallback((sender: string, text: string, channel: 'general' | 'combat' | 'system', color?: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setChatMessages(prev => [
      ...prev,
      {
        id: Math.random().toString(),
        sender,
        text,
        channel,
        timestamp,
        color,
      },
    ]);
  }, []);

  // Set up fake chatter
  useFakeChatBot(addChatMessage, gameState);

  // Trigger floating numbers on canvas
  const triggerFloatingText = useCallback((gridX: number, gridY: number, text: string, color: string) => {
    const id = Math.random().toString();
    setFloatingTexts(prev => [
      ...prev,
      {
        id,
        gridX,
        gridY,
        text,
        color,
        age: 0,
        vy: -1.5,
      },
    ]);

    // Automatically remove from parent state after 2.5 seconds to prevent accumulation / memory leak
    setTimeout(() => {
      setFloatingTexts(prev => prev.filter(t => t.id !== id));
    }, 2500);
  }, []);

  // Trigger Spell VFX lines
  const triggerSpellVFX = useCallback((startX: number, startY: number, endX: number, endY: number, color: string) => {
    const id = Math.random().toString();
    setSpellVFXs(prev => [
      ...prev,
      {
        id,
        startX,
        startY,
        endX,
        endY,
        color,
        progress: 0,
        size: 8,
      },
    ]);

    // Automatically remove from parent state after 2.5 seconds to prevent accumulation / memory leak
    setTimeout(() => {
      setSpellVFXs(prev => prev.filter(v => v.id !== id));
    }, 2500);
  }, []);

  const spawnWanderingMob = useCallback((gx: number, gy: number): MobGroup => {
    const isBossZone = gx === 1 && gy === 1;
    const monstersList = ['gobball', 'tofu', 'sunflower'];
    
    let mx = 12;
    let my = 12;
    let attempts = 0;
    do {
      mx = 3 + Math.floor(Math.random() * (MAP_GRID_SIZE - 6));
      my = 3 + Math.floor(Math.random() * (MAP_GRID_SIZE - 6));
      attempts++;
    } while (!isCellWalkableRectangle(mx, my) && attempts < 100);
    
    if (mx === 10 && my === 10 && gx === 0 && gy === 0) mx += 1;
    
    const groupMonsters: string[] = [];
    if (isBossZone) {
      groupMonsters.push('boss_gobball', 'gobball');
    } else {
      const difficulty = Math.max(1, Math.abs(gx) + Math.abs(gy));
      for (let j = 0; j < Math.min(3, difficulty); j++) {
        groupMonsters.push(monstersList[Math.floor(Math.random() * monstersList.length)]);
      }
      if (groupMonsters.length === 0) groupMonsters.push('tofu');
    }

    const totalLvl = groupMonsters.reduce((acc, name) => acc + (name === 'boss_gobball' ? 12 : name === 'gobball' ? 5 : 2), 0);
    const isBoss = groupMonsters.includes('boss_gobball');

    return {
      id: `mob-${gx}-${gy}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      x: mx,
      y: my,
      monsters: groupMonsters,
      level: totalLvl,
      avatar: isBoss ? '👑🐑' : groupMonsters.includes('gobball') ? '🐑' : '🐤',
    };
  }, []);

  // --- INITIALIZE EXPLORATION MAP ---
  const loadMap = useCallback((gx: number, gy: number, entrySide?: 'left' | 'right' | 'top' | 'bottom') => {
    // Close overlays/dialogues on map transition
    setActivePanel(null);
    setActiveNPCDialogue(false);

    // Generate seeded grid
    const seed = gx * 100 + gy * 7;
    const grid = generateMapGrid(MAP_GRID_SIZE, MAP_GRID_SIZE, seed);
    
    // NPC Albert only appears in Astrub Center (0, 0) at cell (10, 10)
    if (gx === 0 && gy === 0) {
      grid[10][10].isObstacle = true;
      grid[10][10].walkable = false;
      grid[10][10].type = 'wood';
      setActiveShopNPC({ x: 10, y: 10 });
    } else {
      setActiveShopNPC(null);
    }

    setMapGrid(grid);

    // Set player coordinate entering the map
    if (entrySide) {
      if (entrySide === 'left') setExplorationPos({ x: 7, y: 15 });
      if (entrySide === 'right') setExplorationPos({ x: 15, y: 7 });
      if (entrySide === 'top') setExplorationPos({ x: 7, y: 7 });
      if (entrySide === 'bottom') setExplorationPos({ x: 16, y: 16 });
    }

    // Spawn wandering monster mobs
    const monstersList = ['gobball', 'tofu', 'sunflower'];
    // High level zones have Boss royal gobball
    const isBossZone = gx === 1 && gy === 1;

    let seedValue = seed;
    const seededRandom = () => {
      const x = Math.sin(seedValue++) * 10000;
      return x - Math.floor(x);
    };

    const mobs: MobGroup[] = [];
    const mobCount = isBossZone ? 1 : 2;

    for (let i = 0; i < mobCount; i++) {
      let mx = 12;
      let my = 12;
      let attempts = 0;
      do {
        mx = 3 + Math.floor(seededRandom() * (MAP_GRID_SIZE - 6));
        my = 3 + Math.floor(seededRandom() * (MAP_GRID_SIZE - 6));
        attempts++;
      } while (!isCellWalkableRectangle(mx, my) && attempts < 100);
      
      // Don't spawn on player or merchant
      if (mx === 10 && my === 10 && gx === 0 && gy === 0) mx += 1;
      
      // Make cell walkable if it wasn't
      grid[mx][my].isObstacle = false;
      grid[mx][my].walkable = true;

      const groupMonsters: string[] = [];
      if (isBossZone) {
        groupMonsters.push('boss_gobball', 'gobball');
      } else {
        const difficulty = Math.max(1, Math.abs(gx) + Math.abs(gy));
        for (let j = 0; j < Math.min(3, difficulty); j++) {
          groupMonsters.push(monstersList[Math.floor(seededRandom() * monstersList.length)]);
        }
        if (groupMonsters.length === 0) groupMonsters.push('tofu');
      }

      const totalLvl = groupMonsters.reduce((acc, name) => acc + (name === 'boss_gobball' ? 12 : name === 'gobball' ? 5 : 2), 0);
      const isBoss = groupMonsters.includes('boss_gobball');

      mobs.push({
        id: `mob-${gx}-${gy}-${i}`,
        x: mx,
        y: my,
        monsters: groupMonsters,
        level: totalLvl,
        avatar: isBoss ? '👑🐑' : groupMonsters.includes('gobball') ? '🐑' : '🐤',
      });
    }

    setWanderingMobs(mobs);
    addChatMessage('System', `Entered zone [${gx}, ${gy}]: ${gx===0 && gy===0 ? 'Astrub Square (Merchant Square)' : isBossZone ? 'Royal Meadow (Danger!)' : 'Astrub Fields'}`, 'system');
  }, [addChatMessage]);

  // Initial load
  useEffect(() => {
    loadMap(0, 0);
    addChatMessage('System', 'Welcome to Dofus Isometric Tactical RPG! Pick your class and start your adventure.', 'system');
  }, [loadMap, addChatMessage]);

  // --- MULTIPLAYER REALTIME SYNCHRONIZATION ---
  const handlePlayersChange = useCallback((players: NetworkPlayer[]) => {
    setIsPresenceSynced(true);
    const filtered = players.filter(p => p.id !== playerIdRef.current);
    const updated = filtered.map(p => {
      const realtimePos = realtimePlayerPositionsRef.current[p.id];
      if (realtimePos) {
        if (realtimePos.mapX !== p.mapX || realtimePos.mapY !== p.mapY || p.isCombat) {
          // Player changed maps or entered combat, remove real-time override
          delete realtimePlayerPositionsRef.current[p.id];
          return p;
        }
        return {
          ...p,
          x: realtimePos.x,
          y: realtimePos.y,
        };
      }
      return p;
    });
    setOtherPlayers(updated);

    // Gather active battles from all players' presences (including self) who have a battleInfo on the same map
    const lobbies: NetworkBattle[] = [];
    const seenBattleIds = new Set<string>();
    
    players.forEach(p => {
      const presencePayload = p as any;
      if (presencePayload.battleInfo && presencePayload.mapX === mapXRef.current && presencePayload.mapY === mapYRef.current) {
        const info = presencePayload.battleInfo;
        if (!seenBattleIds.has(info.battleId)) {
          seenBattleIds.add(info.battleId);
          
          // Reconstruct monsters using the host's exact starting positions to prevent out-of-sync bugs
          const infoMonsters = info.monsterKeys.map((mKey: string, index: number) => {
            const template = MONSTER_TEMPLATES[mKey];
            const mPos = info.monsterPositions?.[index] || { x: 2, y: 7 };
            return {
              id: `mob-inst-${index}-${info.battleId}`,
              type: template.type,
              name: template.name,
              hp: template.maxHp,
              maxHp: template.maxHp,
              ap: template.baseAp,
              mp: template.baseMp,
              x: mPos.x,
              y: mPos.y,
              avatar: template.avatar,
              color: template.color,
              spells: template.spells,
              xpReward: template.xpReward,
              goldReward: template.goldReward,
              cooldowns: {},
            };
          });

          lobbies.push({
            battleId: info.battleId,
            mapX: presencePayload.mapX,
            mapY: presencePayload.mapY,
            x: info.x,
            y: info.y,
            creatorId: info.creatorId,
            creatorName: info.creatorName,
            mobGroup: {
              id: `mob-${info.battleId}`,
              x: info.x,
              y: info.y,
              monsters: info.monsterKeys,
              level: info.monsterKeys.reduce((acc: number, name: string) => acc + (name === 'boss_gobball' ? 12 : name === 'gobball' ? 5 : 2), 0),
              avatar: info.monsterKeys.includes('boss_gobball') ? '👑🐑' : info.monsterKeys.includes('gobball') ? '🐑' : '🐤',
            },
            playersList: [info.creatorId],
            monsters: infoMonsters,
            hasStarted: info.turnIndex !== undefined,
          });
        }
      }
    });

    // Sync combat turn state from host presence if we are guest in a co-op battle
    if (gameStateRef.current === 'combat' && currentBattleLobbyRef.current) {
      const isHost = currentBattleLobbyRef.current.creatorId === playerIdRef.current;
      if (!isHost) {
        // Rely strictly on instant realtime WebSocket broadcasts for active turn progression to prevent stale presence rollbacks!
      }
    }

    setActiveBattles(prev => {
      const newBattles = [...prev];
      lobbies.forEach(lobby => {
        if (!newBattles.some(b => b.battleId === lobby.battleId)) {
          newBattles.push(lobby);
        }
      });
      return newBattles;
    });
  }, []);

  // Construct latest self player presence object on every render to ensure always up-to-date refs
  const classTemplateForPresence = CHARACTER_CLASSES[selectedClass];
  const currentSelfPlayer: NetworkPlayer & {
    hp: number;
    maxHp: number;
    ap: number;
    mp: number;
    isReady: boolean;
    onlineAt: string;
    battleInfo?: any;
  } = {
    id: playerIdRef.current,
    name: playerName,
    className: selectedClass,
    avatar: classTemplateForPresence?.avatar || '🛡️',
    color: classTemplateForPresence?.color || '#ef4444',
    mapX,
    mapY,
    x: gameState === 'combat' || gameState === 'placement' ? combatPlayer.x : explorationPos.x,
    y: gameState === 'combat' || gameState === 'placement' ? combatPlayer.y : explorationPos.y,
    level,
    isCombat: gameState !== 'exploration',
    combatId: currentBattleLobby?.battleId || undefined,
    hp: gameState === 'combat' ? combatPlayer.hp : totalMaxHp,
    maxHp: totalMaxHp,
    ap: gameState === 'combat' ? combatPlayer.ap : totalAp,
    mp: gameState === 'combat' ? combatPlayer.mp : totalMp,
    isReady: isReady,
    party: party,
    onlineAt: new Date().toISOString(),
    battleInfo: currentBattleLobby ? {
      battleId: currentBattleLobby.battleId,
      x: currentBattleLobby.x,
      y: currentBattleLobby.y,
      creatorId: currentBattleLobby.creatorId,
      creatorName: currentBattleLobby.creatorName,
      monsterKeys: currentBattleLobby.mobGroup?.monsters || [],
      monsterPositions: monstersCombat.map(m => ({ x: m.x, y: m.y })),
      turnIndex: currentBattleLobby.creatorId === playerIdRef.current ? turnIndex : undefined,
      combatTurn: currentBattleLobby.creatorId === playerIdRef.current ? combatTurn : undefined,
      // Only include turnOrder if it's non-empty to prevent intermediate state updates from broadcasting empty arrays
      turnOrder: (currentBattleLobby.creatorId === playerIdRef.current && turnOrder && turnOrder.length > 0) ? turnOrder : undefined,
    } : undefined,
  };
  const latestSelfPlayerRef = useRef<any>(null);
  latestSelfPlayerRef.current = currentSelfPlayer;

  useEffect(() => {
    if (screen === 'game') {
      trackPlayerPresence(latestSelfPlayerRef.current);
    }
  }, [
    mapX,
    mapY,
    level,
    gameState,
    screen,
    playerName,
    selectedClass,
    currentBattleLobby,
    isReady,
    party,
    turnIndex,
    combatTurn,
    turnOrder
  ]);

  // Handle tab visibility changes to instantly restore presence and sync when returning to the game tab
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && screenRef.current === 'game') {
        setIsPresenceSynced(false); // Reset presence synced state before tracking again
        const playerObj = latestSelfPlayerRef.current;
        if (playerObj) {
          trackPlayerPresence(playerObj);
          // Also broadcast player move to let others know we are back on the map
          broadcastEvent('player_move', {
            playerId: playerObj.id,
            name: playerObj.name,
            className: playerObj.className,
            avatar: playerObj.avatar,
            color: playerObj.color,
            mapX: playerObj.mapX,
            mapY: playerObj.mapY,
            x: playerObj.x,
            y: playerObj.y,
            isCombat: playerObj.isCombat,
          });
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Broadcast our placement coordinates automatically during placement phase
  // Re-broadcasts when other players join/leave the playersList so newcomer clients immediately get coords
  useEffect(() => {
    if (gameState === 'placement' && currentBattleLobby) {
      broadcastEvent('battle_placement', {
        battleId: currentBattleLobby.battleId,
        playerId: playerIdRef.current,
        x: combatPlayer.x,
        y: combatPlayer.y,
      });
    }
  }, [gameState, currentBattleLobby?.battleId, combatPlayer.x, combatPlayer.y, currentBattleLobby?.playersList?.join(',')]);

  // Host battle start sync when all participants in the lobby are ready
  useEffect(() => {
    if (gameState === 'placement' && currentBattleLobby && currentBattleLobby.creatorId === playerIdRef.current && isReady) {
      const hasPendingInvitees = combatInvitees.length > 0;
      // Check all other players in playersList are ready (host readiness is checked by isReady above)
      const otherPlayerIds = currentBattleLobby.playersList.filter(id => id !== playerIdRef.current);
      const allOthersReady = otherPlayerIds.length > 0 
        ? otherPlayerIds.every(id => combatReadyPlayers[id] === true)
        : true; // Solo fight, just host needs to be ready

      const shouldStart = !hasPendingInvitees && allOthersReady;

      if (shouldStart) {
        // Build timeline using Initiative (AP+HP ratio determines order)
        const participants = [
          { id: playerIdRef.current, ini: totalAp * 10 + totalMaxHp, name: playerName },
          ...otherPlayerIds.map(id => {
            const p = otherPlayers.find(op => op.id === id);
            return {
              id,
              ini: ((p as any)?.ap || 6) * 10 + ((p as any)?.maxHp || 100),
              name: p?.name || 'Player'
            };
          }),
          ...monstersCombat.map(m => ({ id: m.id, ini: m.ap * 10 + m.maxHp, name: m.name })),
        ];

        // Sort descending
        participants.sort((a, b) => b.ini - a.ini);
        const order = participants.map(p => p.id);

        // Broadcast battle_start
        broadcastEvent('battle_start', {
          battleId: currentBattleLobby.battleId,
          creatorId: currentBattleLobby.creatorId,
          turnOrder: order,
        });

        // Host transitions to combat state locally
        setGameState('combat');
        setTurnOrder(order);
        setTurnIndex(0);
        setCombatTurn(order[0]);
        setCombatCooldowns({});
        setPlayerBuffs([]);
        setMonsterBuffs({});
        setCombatTimer(30);

        addChatMessage('Combat', `Fight started! Turn order: ${participants.map(p => p.name).join(' ➔ ')}`, 'combat');

        if (order[0] === playerIdRef.current) {
          addChatMessage('Combat', `Your turn! You have ${totalAp} AP and ${totalMp} MP.`, 'combat');
        }
      }
    }
  }, [
    otherPlayers,
    isReady,
    gameState,
    currentBattleLobby,
    totalAp,
    totalMp,
    totalMaxHp,
    playerName,
    monstersCombat,
    addChatMessage,
    combatInvitees,
    combatReadyPlayers
  ]);

  // --- HARVESTING, NPC, DUNGEON, AND SHORTCUTS SYSTEM ---
  const handleHarvestWheat = (x: number, y: number) => {
    if (harvestingTime) return;
    setHarvestingTime(true);
    triggerFloatingText(x, y, 'Harvesting... 🌾', '#fbbf24');
    
    setTimeout(() => {
      setHarvestingTime(false);
      setBag(prev => {
        const next = [...prev];
        const idx = next.findIndex(slot => slot.item.id === 'wheat');
        if (idx !== -1) {
          next[idx].quantity += 1;
        } else {
          next.push({ item: ITEMS_DATABASE.wheat, quantity: 1 });
        }
        return next;
      });

      setHarvestedWheat(prev => [...prev, `${x},${y}`]);
      addChatMessage('System', 'Harvested 1x Wheat stalk.', 'system', '#fbbf24');
      
      // Progress Quest Wheat
      setActiveQuests(prev => {
        if (prev.quest_wheat !== undefined) {
          return { ...prev, quest_wheat: prev.quest_wheat + 1 };
        }
        return prev;
      });

      // Regenerate wheat after 15 seconds
      setTimeout(() => {
        setHarvestedWheat(prev => prev.filter(coord => coord !== `${x},${y}`));
      }, 15000);

    }, 1500);
  };

  const handleEnterDungeon = () => {
    const keySlotIdx = bag.findIndex(slot => slot.item.id === 'dungeon_key' && slot.quantity > 0);
    if (keySlotIdx === -1) {
      addChatMessage('System', '❌ The Dungeon Gate is locked. You need a Gobball Dungeon Key to enter! Get one by defeating Gobballs or buying it from the merchant.', 'system', '#ef4444');
      return;
    }

    setBag(prev => {
      const next = [...prev];
      if (next[keySlotIdx].quantity > 1) {
        next[keySlotIdx].quantity -= 1;
      } else {
        next.splice(keySlotIdx, 1);
      }
      return next;
    });

    addChatMessage('System', '🔑 You unlocked the gate using a Gobball Dungeon Key! Entering Room 1...', 'system', '#10b981');
    loadDungeonRoom(1);
  };

  const loadDungeonRoom = (roomNum: number) => {
    setDungeonRoom(roomNum);
    setActivePanel(null);
    setGameState('exploration');

    const grid = generateMapGrid(MAP_GRID_SIZE, MAP_GRID_SIZE, 999 + roomNum);
    
    // Close the grid borders with stone walls to make it a dungeon room
    for (let x = 0; x < MAP_GRID_SIZE; x++) {
      for (let y = 0; y < MAP_GRID_SIZE; y++) {
        const isBorder = x === 0 || x === MAP_GRID_SIZE - 1 || y === 0 || y === MAP_GRID_SIZE - 1;
        if (isBorder) {
          grid[x][y].isObstacle = true;
          grid[x][y].walkable = false;
          grid[x][y].type = 'stone';
        } else {
          grid[x][y].isObstacle = false;
          grid[x][y].walkable = true;
          grid[x][y].type = 'stone';
        }
      }
    }

    setMapGrid(grid);
    setExplorationPos({ x: 7, y: 12 });

    let roomMonsters: string[] = [];
    let groupAvatar = '🐤';
    let totalLvl = 4;

    if (roomNum === 1) {
      roomMonsters = ['tofu', 'tofu'];
      groupAvatar = '🐤🐤';
      totalLvl = 4;
    } else if (roomNum === 2) {
      roomMonsters = ['gobball', 'gobball', 'sunflower'];
      groupAvatar = '🐑🐑🌻';
      totalLvl = 13;
    } else if (roomNum === 3) {
      roomMonsters = ['boss_gobball', 'gobball', 'gobball'];
      groupAvatar = '👑🐑🐑';
      totalLvl = 22;
    }

    setWanderingMobs([
      {
        id: `dungeon-mob-${roomNum}`,
        x: 7,
        y: 4,
        monsters: roomMonsters,
        level: totalLvl,
        avatar: groupAvatar,
      }
    ]);
  };

  // Keyboard Shortcuts Hook
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        return;
      }

      const key = e.key.toLowerCase();
      
      if (key === 'c') {
        handleTogglePanel('stats');
      } else if (key === 'i') {
        handleTogglePanel('inventory');
      } else if (key === 'q') {
        handleTogglePanel('quests');
      } else if (key === 'o') {
        handleTogglePanel('social');
      }
      
      if (gameState === 'combat') {
        const isMyTurn = combatTurn === 'player' || (playerIdRef.current && combatTurn === playerIdRef.current);
        if (isMyTurn) {
          const index = parseInt(e.key) - 1;
          const classTemplate = CHARACTER_CLASSES[selectedClass];
          if (index >= 0 && index < (classTemplate?.spells?.length || 0)) {
            const spell = classTemplate.spells[index];
            const reqs = [1, 3, 6];
            const reqLevel = reqs[index] || 1;
            if (level >= reqLevel) {
              setSelectedSpell(prev => prev?.id === spell.id ? null : spell);
            }
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, combatTurn, selectedClass, level]);

  const getNPCDialogueText = () => {
    if (completedQuests.includes('quest_dungeon')) {
      return "Thank you again, legend! You saved Astrub from the Royal Gobball Overlord. The town is safe, and we will sing songs of your bravery!";
    }

    if (activeQuests.quest_dungeon !== undefined) {
      const isReady = activeQuests.quest_dungeon >= 1;
      if (isReady) {
        return "By the gods, you actually did it! You defeated the Royal Gobball! You are a true champion. Take this legendary Gelano ring as a symbol of our appreciation.";
      } else {
        return "The Royal Gobball resides deep in the Gobball Dungeon at map (1,1). Use the key I gave you to enter the gate, and bring me back the crown of the overlord!";
      }
    }

    if (activeQuests.quest_gobballs !== undefined) {
      const isReady = activeQuests.quest_gobballs >= 3;
      if (isReady) {
        return "Excellent job! The wild Gobball numbers have been thinned. Here is your reward. But the ultimate threat remains... the Royal Gobball in the Gobball Dungeon at map (1,1). Here is a Gobball Dungeon Key! Go defeat him!";
      } else {
        return `Please defeat 3 Gobballs to secure our town borders. You have defeated ${activeQuests.quest_gobballs}/3. You can find them in the surrounding Astrub fields!`;
      }
    }

    if (activeQuests.quest_wheat !== undefined) {
      const isReady = activeQuests.quest_wheat >= 10;
      if (isReady) {
        return "Ah, magnificent! This fresh golden wheat is perfect. Our bakers can feed the town now! Here are some Kamas and experience. Let's see if you are ready for a bigger challenge...";
      } else {
        return `The town needs 10 wheat stalks. Please harvest them from fields at map (0,1) or (-1,0). You have gathered ${activeQuests.quest_wheat}/10 wheat.`;
      }
    }

    return "Greetings, traveler! Astrub is in need of assistance. Will you help the local citizens with some tasks?";
  };

  const getNPCDialogueOptions = () => {
    const options = [];

    if (completedQuests.length === 0 && activeQuests.quest_wheat === undefined) {
      options.push(
        <button 
          key="accept_wheat"
          className="confirm-result-btn" 
          style={{ margin: 0, background: '#ca8a04', color: '#000' }}
          onClick={() => {
            setActiveQuests(prev => ({ ...prev, quest_wheat: 0 }));
            addChatMessage('System', 'Quest Accepted: "Harvesting Essentials" (Harvest 10 Wheat)', 'system', '#fbbf24');
            setActiveNPCDialogue(false);
          }}
        >
          Accept: "Harvesting Essentials" (Gather 10 Wheat)
        </button>
      );
    }

    if (activeQuests.quest_wheat !== undefined && activeQuests.quest_wheat >= 10) {
      options.push(
        <button 
          key="complete_wheat"
          className="confirm-result-btn" 
          style={{ margin: 0, background: '#10b981', color: '#fff' }}
          onClick={() => {
            setGold(prev => prev + 30);
            let nextXp = xp + 50;
            let nextLvl = level;
            let nextXpNeeded = xpNeeded;
            while (nextXp >= nextXpNeeded) {
              nextXp -= nextXpNeeded;
              nextLvl += 1;
              nextXpNeeded = Math.round(nextXpNeeded * 1.5);
              setStatPoints(prev => prev + 5);
              addChatMessage('System', `✨ LEVEL UP! You reached Level ${nextLvl}!`, 'system');
            }
            setXp(nextXp);
            setLevel(nextLvl);
            setXpNeeded(nextXpNeeded);

            setCompletedQuests(prev => [...prev, 'quest_wheat']);
            setActiveQuests(prev => {
              const next = { ...prev };
              delete next.quest_wheat;
              next.quest_gobballs = 0;
              return next;
            });

            addChatMessage('System', 'Quest Completed: "Harvesting Essentials"! Gained 30 Kamas and 50 XP.', 'system', '#10b981');
            addChatMessage('System', 'Quest Accepted: "Wild Gobball Hunt" (Defeat 3 Gobballs)', 'system', '#fbbf24');
            setActiveNPCDialogue(false);
          }}
        >
          Complete Quest & Claim Rewards
        </button>
      );
    }

    if (activeQuests.quest_gobballs !== undefined && activeQuests.quest_gobballs >= 3) {
      options.push(
        <button 
          key="complete_gobballs"
          className="confirm-result-btn" 
          style={{ margin: 0, background: '#10b981', color: '#fff' }}
          onClick={() => {
            setGold(prev => prev + 80);
            setBag(prev => {
              const nextBag = [...prev];
              const idx = nextBag.findIndex(slot => slot.item.id === 'dungeon_key');
              if (idx !== -1) {
                nextBag[idx].quantity += 1;
              } else {
                nextBag.push({ item: ITEMS_DATABASE.dungeon_key, quantity: 1 });
              }
              return nextBag;
            });

            let nextXp = xp + 100;
            let nextLvl = level;
            let nextXpNeeded = xpNeeded;
            while (nextXp >= nextXpNeeded) {
              nextXp -= nextXpNeeded;
              nextLvl += 1;
              nextXpNeeded = Math.round(nextXpNeeded * 1.5);
              setStatPoints(prev => prev + 5);
              addChatMessage('System', `✨ LEVEL UP! You reached Level ${nextLvl}!`, 'system');
            }
            setXp(nextXp);
            setLevel(nextLvl);
            setXpNeeded(nextXpNeeded);

            setCompletedQuests(prev => [...prev, 'quest_gobballs']);
            setActiveQuests(prev => {
              const next = { ...prev };
              delete next.quest_gobballs;
              next.quest_dungeon = 0;
              return next;
            });

            addChatMessage('System', 'Quest Completed: "Wild Gobball Hunt"! Gained 80 Kamas, 100 XP and 1 Gobball Dungeon Key.', 'system', '#10b981');
            addChatMessage('System', 'Quest Accepted: "The Gobball Overlord" (Defeat Royal Gobball in Dungeon)', 'system', '#fbbf24');
            setActiveNPCDialogue(false);
          }}
        >
          Complete Quest & Claim Rewards
        </button>
      );
    }

    if (activeQuests.quest_dungeon !== undefined && activeQuests.quest_dungeon >= 1) {
      options.push(
        <button 
          key="complete_dungeon"
          className="confirm-result-btn" 
          style={{ margin: 0, background: '#10b981', color: '#fff' }}
          onClick={() => {
            setGold(prev => prev + 300);
            setBag(prev => {
              const nextBag = [...prev];
              const idx = nextBag.findIndex(slot => slot.item.id === 'ring_of_ap');
              if (idx !== -1) {
                nextBag[idx].quantity += 1;
              } else {
                nextBag.push({ item: ITEMS_DATABASE.ring_of_ap, quantity: 1 });
              }
              return nextBag;
            });

            let nextXp = xp + 600;
            let nextLvl = level;
            let nextXpNeeded = xpNeeded;
            while (nextXp >= nextXpNeeded) {
              nextXp -= nextXpNeeded;
              nextLvl += 1;
              nextXpNeeded = Math.round(nextXpNeeded * 1.5);
              setStatPoints(prev => prev + 5);
              addChatMessage('System', `✨ LEVEL UP! You reached Level ${nextLvl}!`, 'system');
            }
            setXp(nextXp);
            setLevel(nextLvl);
            setXpNeeded(nextXpNeeded);

            setCompletedQuests(prev => [...prev, 'quest_dungeon']);
            setActiveQuests(prev => {
              const next = { ...prev };
              delete next.quest_dungeon;
              return next;
            });

            addChatMessage('System', 'Quest Completed: "The Gobball Overlord"! Gained 300 Kamas, 600 XP and the legendary Gelano (AP Ring)! You are the protector of Astrub!', 'system', '#10b981');
            setActiveNPCDialogue(false);
          }}
        >
          Complete Quest & Claim Rewards
        </button>
      );
    }

    return options;
  };

  // --- TRANSITION MAP ZONE ON BORDER CLICK/WALK ---
  const checkMapTransition = useCallback((x: number, y: number) => {
    if (dungeonRoom !== null) return false; // Block edge travel inside dungeon rooms
    let nextX = mapX;
    let nextY = mapY;
    let side: 'left' | 'right' | 'top' | 'bottom' | undefined;

    const diff = x - y;
    const sum = x + y;

    // Check if player is on any rectangular boundary cell
    if (sum <= 13) {
      // Visual Top -> North (Up on minimap)
      if (mapY > MIN_MAP_Y) {
        nextY = mapY - 1;
        side = 'bottom';
      }
    } else if (sum >= 33) {
      // Visual Bottom -> South (Down on minimap)
      if (mapY < MAX_MAP_Y) {
        nextY = mapY + 1;
        side = 'top';
      }
    } else if (diff <= -9) {
      // Visual Left -> West (Left on minimap)
      if (mapX > MIN_MAP_X) {
        nextX = mapX - 1;
        side = 'right';
      }
    } else if (diff >= 9) {
      // Visual Right -> East (Right on minimap)
      if (mapX < MAX_MAP_X) {
        nextX = mapX + 1;
        side = 'left';
      }
    }

    if (nextX !== mapX || nextY !== mapY) {
      setMapX(nextX);
      setMapY(nextY);
      loadMap(nextX, nextY, side);
      return true;
    }
    return false;
  }, [mapX, mapY, loadMap]);

  // --- CHARACTER PERSISTENCE: SAVE/LOAD ---
  const getUserId = useCallback(() => {
    if (sessionUser?.id) return sessionUser.id;
    // Guest mode: use a stable session-based ID
    let guestId = sessionStorage.getItem('dofus_guestId');
    if (!guestId) {
      guestId = 'guest_' + Math.random().toString(36).substring(2, 12);
      sessionStorage.setItem('dofus_guestId', guestId);
    }
    return guestId;
  }, [sessionUser]);

  // Load saved characters when entering creation screen
  useEffect(() => {
    if (screen === 'creation') {
      setLoadingChars(true);
      const userId = getUserId();
      loadCharacters(userId).then(chars => {
        setSavedCharacters(chars);
        setLoadingChars(false);
      });
    }
  }, [screen, getUserId]);

  // Auto-save character every 30 seconds while in game
  const doSaveCharacter = useCallback(async (overrides?: Partial<CharacterData>) => {
    if (screen !== 'game') return;
    const userId = getUserId();
    const charData: CharacterData = {
      id: activeCharId || undefined,
      user_id: userId,
      name: playerName,
      class_name: selectedClass,
      level: overrides?.level !== undefined ? overrides.level : level,
      xp: overrides?.xp !== undefined ? overrides.xp : xp,
      xp_needed: overrides?.xp_needed !== undefined ? overrides.xp_needed : xpNeeded,
      gold: overrides?.gold !== undefined ? overrides.gold : gold,
      map_x: overrides?.map_x !== undefined ? overrides.map_x : mapX,
      map_y: overrides?.map_y !== undefined ? overrides.map_y : mapY,
      base_stats: overrides?.base_stats !== undefined ? overrides.base_stats : baseStats,
      stat_points: overrides?.stat_points !== undefined ? overrides.stat_points : statPoints,
      equipment: overrides?.equipment !== undefined ? overrides.equipment : serializeEquipment(equipment),
      bag: overrides?.bag !== undefined ? overrides.bag : serializeBag(bag),
      completed_quests: overrides?.completed_quests !== undefined ? overrides.completed_quests : completedQuests,
      active_quests: overrides?.active_quests !== undefined ? overrides.active_quests : activeQuests,
      harvested_wheat: overrides?.harvested_wheat !== undefined ? overrides.harvested_wheat : harvestedWheat,
      friends: overrides?.friends !== undefined ? overrides.friends : friends,
    };
    const success = await saveCharacter(charData);
    if (success && !activeCharId) {
      // After first save, reload to get the ID
      const chars = await loadCharacters(userId);
      const found = chars.find(c => c.name === playerName && c.class_name === selectedClass);
      if (found?.id) setActiveCharId(found.id);
    }
  }, [screen, activeCharId, getUserId, playerName, selectedClass, level, xp, xpNeeded, gold, mapX, mapY, baseStats, statPoints, equipment, bag, completedQuests, activeQuests, harvestedWheat, friends]);

  const doSaveCharacterRef = useRef(doSaveCharacter);
  useEffect(() => {
    doSaveCharacterRef.current = doSaveCharacter;
  }, [doSaveCharacter]);

  // Auto-save timer
  useEffect(() => {
    if (screen === 'game') {
      const interval = setInterval(() => {
        doSaveCharacterRef.current();
      }, 15000); // Save every 15 seconds
      return () => clearInterval(interval);
    }
  }, [screen]);

  // Auto-remove offline group members feature removed (was causing false positives when presence sync lagged)

  // Save on map change or combat end
  useEffect(() => {
    if (screen === 'game' && gameState === 'exploration') {
      // Debounced save on map change
      const timer = setTimeout(() => doSaveCharacter(), 2000);
      return () => clearTimeout(timer);
    }
  }, [mapX, mapY, screen, gameState, doSaveCharacter]);

  // Load a saved character
  const handleLoadCharacter = (char: CharacterData) => {
    setActiveCharId(char.id || null);
    setPlayerName(char.name);
    setSelectedClass(char.class_name);
    setLevel(char.level);
    setXp(char.xp);
    setXpNeeded(char.xp_needed);
    setGold(char.gold);
    setMapX(char.map_x);
    setMapY(char.map_y);
    setBaseStats(char.base_stats);
    setStatPoints(char.stat_points);
    setEquipment(deserializeEquipment(char.equipment));
    setBag(deserializeBag(char.bag));
    setCompletedQuests(char.completed_quests || []);
    setActiveQuests(char.active_quests || {});
    setHarvestedWheat(char.harvested_wheat || []);
    setFriends(char.friends || []);
    loadMap(char.map_x, char.map_y);
    sessionStorage.setItem('dofus_playerName', char.name);
    setScreen('game');
    addChatMessage('System', `Welcome back, ${char.name}! Your adventure continues.`, 'system');
    
    // Auto-start music on load
    if (musicPlaying) {
      setTimeout(() => startAmbientMusic(gameState === 'exploration' ? 'exploration' : 'combat'), 500);
    }
  };

  // --- CHARACTER CREATION SUBMIT ---
  const handleCreateHero = async () => {
    if (!playerName.trim()) return;
    sessionStorage.setItem('dofus_playerName', playerName);
    setActiveCharId(null); // New character, no ID yet
    setScreen('game');
    setFriends([]);
    addChatMessage('System', `Greetings, ${playerName} the ${selectedClass.toUpperCase()}! Walk around, equip your items in the Bag, and defeat monsters to level up.`, 'system');
    // Save the new character immediately
    const userId = getUserId();
    const charData: CharacterData = {
      user_id: userId,
      name: playerName,
      class_name: selectedClass,
      level: 1,
      xp: 0,
      xp_needed: 100,
      gold: 100,
      map_x: 0,
      map_y: 0,
      base_stats: { vitality: 0, strength: 0, intelligence: 0, agility: 0, chance: 0, wisdom: 0 },
      stat_points: 0,
      equipment: serializeEquipment(equipment),
      bag: serializeBag(bag),
      completed_quests: [],
      active_quests: {},
      harvested_wheat: [],
      friends: [],
    };
    const success = await saveCharacter(charData);
    if (success) {
      const chars = await loadCharacters(userId);
      const found = chars.find(c => c.name === playerName && c.class_name === selectedClass);
      if (found?.id) setActiveCharId(found.id);
    }
    
    // Auto-start music on creation
    if (musicPlaying) {
      setTimeout(() => startAmbientMusic('exploration'), 500);
    }
  };

  // --- BACKGROUND MUSIC (Web Audio API procedural ambient) ---
  const audioCtxRef = useRef<AudioContext | null>(null);
  const musicGainRef = useRef<GainNode | null>(null);
  const musicNodesRef = useRef<OscillatorNode[]>([]);
  const currentThemeRef = useRef<'exploration' | 'combat' | null>(null);

  const startAmbientMusic = useCallback((theme: 'exploration' | 'combat' = 'exploration') => {
    if (audioCtxRef.current) {
      if (currentThemeRef.current === theme) return; // Already playing this theme
      stopAmbientMusic(); // Stop old theme to transition
    }
    try {
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      currentThemeRef.current = theme;

      const masterGain = ctx.createGain();
      masterGain.gain.value = musicVolume * 0.4;
      masterGain.connect(ctx.destination);
      musicGainRef.current = masterGain;

      // Create reverb-like effect with delay
      const delay = ctx.createDelay();
      delay.delayTime.value = theme === 'exploration' ? 0.35 : 0.25;
      const feedback = ctx.createGain();
      feedback.gain.value = theme === 'exploration' ? 0.4 : 0.25;
      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = theme === 'exploration' ? 1500 : 800;
      delay.connect(feedback);
      feedback.connect(delayFilter);
      delayFilter.connect(delay);
      delay.connect(masterGain);

      const activeOscillators: OscillatorNode[] = [];

      let step = 0;
      const tempo = theme === 'exploration' ? 110 : 130;
      const beatDuration = 60 / tempo;

      const explorationChords = [
        [130.81, 164.81, 196.00, 261.63], // C3, E3, G3, C4
        [174.61, 220.00, 261.63, 349.23], // F3, A3, C4, F4
        [196.00, 246.94, 293.66, 392.00], // G3, B3, D4, G4
        [130.81, 164.81, 196.00, 261.63]  // C3, E3, G3, C4
      ];
      
      const combatChords = [
        [146.83, 174.61, 220.00, 293.66], // D3, F3, A3, D4
        [116.54, 146.83, 174.61, 233.08], // Bb2, D3, F3, Bb3
        [98.00, 146.83, 196.00, 293.66],  // G2, D3, G3, D4
        [110.00, 138.61, 164.81, 220.00]  // A2, C#3, E3, A3
      ];

      const chords = theme === 'exploration' ? explorationChords : combatChords;

      const tick = () => {
        if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') return;
        const now = ctx.currentTime;

        const chordIdx = Math.floor(step / 8) % chords.length;
        const currentChord = chords[chordIdx];

        if (theme === 'exploration') {
          if (step % 8 === 0) {
            currentChord.forEach((freq, idx) => {
              const osc = ctx.createOscillator();
              const gainNode = ctx.createGain();
              osc.type = 'sine';
              osc.frequency.setValueAtTime(freq, now);

              gainNode.gain.setValueAtTime(0, now);
              gainNode.gain.linearRampToValueAtTime(0.06, now + 1.0);
              gainNode.gain.linearRampToValueAtTime(0.04, now + 3.0);
              gainNode.gain.linearRampToValueAtTime(0, now + 4.0);

              osc.connect(gainNode);
              gainNode.connect(masterGain);
              gainNode.connect(delay);
              
              osc.start(now);
              osc.stop(now + 4.0);
              activeOscillators.push(osc);
            });
          }

          if (step % 1 === 0) {
            const arpPattern = [0, 2, 1, 3, 2, 1, 3, 2];
            const noteIdx = arpPattern[step % arpPattern.length];
            const baseFreq = currentChord[noteIdx];
            const freq = baseFreq * (step % 4 === 3 ? 2 : 1);

            const osc = ctx.createOscillator();
            const gainNode = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);

            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(0.07, now + 0.05);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

            osc.connect(gainNode);
            gainNode.connect(masterGain);
            gainNode.connect(delay);

            osc.start(now);
            osc.stop(now + 0.4);
            activeOscillators.push(osc);
          }
        } else {
          if (step % 2 === 0) {
            const rootFreq = currentChord[0];

            const osc = ctx.createOscillator();
            const gainNode = ctx.createGain();
            osc.type = 'sawtooth';
            const lp = ctx.createBiquadFilter();
            lp.type = 'lowpass';
            lp.frequency.setValueAtTime(250, now);

            osc.frequency.setValueAtTime(rootFreq / 2, now);

            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(0.12, now + 0.02);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

            osc.connect(lp);
            lp.connect(gainNode);
            gainNode.connect(masterGain);

            osc.start(now);
            osc.stop(now + 0.5);
            activeOscillators.push(osc);
          }

          if (step % 2 === 1) {
            const melPattern = [2, 1, 3, 2];
            const noteIdx = melPattern[Math.floor(step / 2) % melPattern.length];
            const freq = currentChord[noteIdx] * 2;

            const osc = ctx.createOscillator();
            const gainNode = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);

            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(0.05, now + 0.1);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

            osc.connect(gainNode);
            gainNode.connect(masterGain);
            gainNode.connect(delay);

            osc.start(now);
            osc.stop(now + 0.9);
            activeOscillators.push(osc);
          }

          if (step % 4 === 2) {
            const bufferSize = ctx.sampleRate * 0.1;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
              data[i] = Math.random() * 2 - 1;
            }
            const noise = ctx.createBufferSource();
            noise.buffer = buffer;

            const noiseFilter = ctx.createBiquadFilter();
            noiseFilter.type = 'highpass';
            noiseFilter.frequency.setValueAtTime(6000, now);

            const noiseGain = ctx.createGain();
            noiseGain.gain.setValueAtTime(0.015, now);
            noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

            noise.connect(noiseFilter);
            noiseFilter.connect(noiseGain);
            noiseGain.connect(masterGain);

            noise.start(now);
            noise.stop(now + 0.1);
          }
        }

        if (activeOscillators.length > 50) {
          activeOscillators.splice(0, 20);
        }
        step++;
      };

      const tickIntervalMs = beatDuration * 1000;
      tick();
      const intervalId = setInterval(tick, tickIntervalMs);

      musicNodesRef.current = activeOscillators;
      (audioCtxRef.current as any)._intervalId = intervalId;
    } catch (e) {
      console.warn('Web Audio not supported:', e);
    }
  }, [musicVolume]);

  const stopAmbientMusic = useCallback(() => {
    if (audioCtxRef.current) {
      const intervalId = (audioCtxRef.current as any)._intervalId;
      if (intervalId) clearInterval(intervalId);
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
      musicGainRef.current = null;
      musicNodesRef.current = [];
      currentThemeRef.current = null;
    }
  }, []);

  const playSpellHitSFX = (element: string = 'neutral') => {
    try {
      const ctx = audioCtxRef.current || new AudioContext();
      const now = ctx.currentTime;
      
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      
      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      if (element === 'fire' || element === 'intelligence') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(450, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.15);
        filter.frequency.setValueAtTime(2000, now);
        filter.frequency.exponentialRampToValueAtTime(100, now + 0.15);
        gainNode.gain.setValueAtTime(0.15, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.16);
      } else if (element === 'earth' || element === 'strength') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.linearRampToValueAtTime(40, now + 0.2);
        filter.frequency.setValueAtTime(300, now);
        filter.frequency.linearRampToValueAtTime(50, now + 0.2);
        gainNode.gain.setValueAtTime(0.25, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.21);
      } else if (element === 'air' || element === 'agility') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.12);
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1000, now);
        filter.frequency.exponentialRampToValueAtTime(300, now + 0.12);
        gainNode.gain.setValueAtTime(0.15, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.13);
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.15);
        filter.frequency.setValueAtTime(1200, now);
        filter.frequency.exponentialRampToValueAtTime(200, now + 0.15);
        gainNode.gain.setValueAtTime(0.2, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.16);
      }
    } catch (e) {
      console.warn('Hit SFX exception:', e);
    }
  };

  const playLevelUpSFX = () => {
    try {
      const ctx = audioCtxRef.current || new AudioContext();
      const now = ctx.currentTime;
      
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C major arpeggio
      notes.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + index * 0.08);
        
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.15, now + index * 0.08 + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + index * 0.08 + 0.5);
        
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        osc.start(now + index * 0.08);
        osc.stop(now + index * 0.08 + 0.65);
      });
      
      const chimeOsc = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chimeOsc.type = 'triangle';
      chimeOsc.frequency.setValueAtTime(1318.51, now + 0.56); // E6
      chimeGain.gain.setValueAtTime(0, now);
      chimeGain.gain.linearRampToValueAtTime(0.1, now + 0.56 + 0.02);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.56 + 0.8);
      chimeOsc.connect(chimeGain);
      chimeGain.connect(ctx.destination);
      chimeOsc.start(now + 0.56);
      chimeOsc.stop(now + 1.4);
    } catch (e) {
      console.warn('Level up SFX exception:', e);
    }
  };

  useEffect(() => {
    if (musicGainRef.current) {
      musicGainRef.current.gain.value = musicVolume * 0.4;
    }
  }, [musicVolume]);

  useEffect(() => {
    return () => stopAmbientMusic();
  }, [stopAmbientMusic]);

  const toggleMusic = () => {
    if (musicPlaying) {
      stopAmbientMusic();
      setMusicPlaying(false);
    } else {
      const targetTheme = gameState === 'exploration' ? 'exploration' : 'combat';
      startAmbientMusic(targetTheme);
      setMusicPlaying(true);
    }
  };

  // Auto-switch themes during gameplay
  useEffect(() => {
    if (screen === 'game' && musicPlaying) {
      const targetTheme = gameState === 'exploration' ? 'exploration' : 'combat';
      if (currentThemeRef.current !== targetTheme) {
        startAmbientMusic(targetTheme);
      }
    }
  }, [screen, gameState, musicPlaying, startAmbientMusic]);


  // --- COMBAT STATS GETTERS ---
  // Get active stats of player including buffs
  const getActivePlayerStats = useCallback(() => {
    const powerBuff = playerBuffs
      .filter(b => b.type === 'buff_stats' && b.statName === 'strength')
      .reduce((acc, b) => acc + b.value, 0);
    const apBuff = playerBuffs
      .filter(b => b.type === 'buff_ap')
      .reduce((acc, b) => acc + b.value, 0);
    const mpBuff = playerBuffs
      .filter(b => b.type === 'buff_mp')
      .reduce((acc, b) => acc + b.value, 0);
    const rangeBuff = playerBuffs
      .filter(b => b.type === 'buff_range')
      .reduce((acc, b) => acc + b.value, 0);

    return {
      strength: baseStats.strength + gearStats.strength + powerBuff,
      intelligence: baseStats.intelligence + gearStats.intelligence,
      agility: baseStats.agility + gearStats.agility,
      chance: baseStats.chance + gearStats.chance,
      wisdom: baseStats.wisdom + gearStats.wisdom,
      ap: combatPlayer.ap + apBuff, // not used directly since currentAp is consumed, but max turn calculations use it
      mp: combatPlayer.mp + mpBuff,
      range: extraRange + rangeBuff,
    };
  }, [baseStats, gearStats, playerBuffs, combatPlayer, extraRange]);

  // Get active stats of monster including buffs
  const getActiveMonsterStats = useCallback((monsterId: string) => {
    const buffs = monsterBuffs[monsterId] || [];
    const apBuff = buffs.filter(b => b.type === 'buff_ap').reduce((acc, b) => acc + b.value, 0);
    const mpBuff = buffs.filter(b => b.type === 'buff_mp').reduce((acc, b) => acc + b.value, 0);
    
    return {
      apBuff,
      mpBuff,
    };
  }, [monsterBuffs]);

  // --- PATH HIGHLIGHT & HOVER OVERLAY ---
  useEffect(() => {
    if (!hoveredCell) {
      setActivePath([]);
      return;
    }

    const occupied: Position[] = [];
    let startPos = explorationPos;

    if (gameState === 'placement') {
      // Just check if hovered cell is in placement cells
      return;
    }

    if (gameState === 'combat') {
      startPos = { x: combatPlayer.x, y: combatPlayer.y };
      monstersCombat.forEach(m => {
        if (m.hp > 0) occupied.push({ x: m.x, y: m.y });
      });
    }

    // A* calculations
    const path = findPath(startPos, hoveredCell, mapGrid, occupied);
    if (path) {
      setActivePath(path);
    } else {
      setActivePath([]);
    }
  }, [hoveredCell, explorationPos, combatPlayer, monstersCombat, gameState, mapGrid]);

  // --- SPELL TARGET HIGHLIGHT ---
  useEffect(() => {
    if (!selectedSpell || gameState !== 'combat') {
      setValidSpellTargets([]);
      return;
    }

    const targets: Position[] = [];
    const activeStats = getActivePlayerStats();
    
    // Spell max range is adjusted by player's range stat
    // Range can only be modified for spells that are alterable (in Dofus, maxRange > 1 allows ranges buffs)
    const spellMaxRange = selectedSpell.maxRange > 1 
      ? Math.max(selectedSpell.minRange, selectedSpell.maxRange + activeStats.range)
      : selectedSpell.maxRange;

    for (let x = 0; x < MAP_GRID_SIZE; x++) {
      for (let y = 0; y < MAP_GRID_SIZE; y++) {
        const testPos = { x, y };
        const dist = getDistance({ x: combatPlayer.x, y: combatPlayer.y }, testPos);
        
        if (dist >= selectedSpell.minRange && dist <= spellMaxRange) {
          // Line of Sight check
          const hasLoS = !selectedSpell.needLoS || checkLoSApp(
            { x: combatPlayer.x, y: combatPlayer.y },
            testPos,
            mapGrid
          );
          if (hasLoS) {
            targets.push(testPos);
          }
        }
      }
    }
    setValidSpellTargets(targets);
  }, [selectedSpell, combatPlayer, gameState, mapGrid, getActivePlayerStats]);

  function checkLoSApp(start: Position, end: Position, grid: GridCell[][]): boolean {
    const dist = getDistance(start, end);
    if (dist <= 1) return true;
    const steps = dist * 5;
    
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const rx = Math.round(start.x + (end.x - start.x) * t);
      const ry = Math.round(start.y + (end.y - start.y) * t);
      
      if ((rx !== start.x || ry !== start.y) && (rx !== end.x || ry !== end.y)) {
        if (grid[rx] && grid[rx][ry] && grid[rx][ry].isObstacle) {
          return false;
        }
      }
    }
    return true;
  }

  // --- INITIATE COMBAT FROM PACKS ---
  const handleInitiateCombat = (mob: MobGroup) => {
    // Open panel transitions to combat
    setActivePanel(null);
    setGameState('placement');
    setIsReady(false);

    // Create unique deterministic battleId
    const battleId = `battle-${playerIdRef.current}-${Date.now()}`;

    addChatMessage('System', `Initiating combat with Level ${mob.level} group! Choose your starting spot and press READY.`, 'system');

    // Get valid monster positions (left side of rectangle, diff in [-9, -5])
    const mCells: Position[] = [];
    for (let x = 0; x < MAP_GRID_SIZE; x++) {
      for (let y = 0; y < MAP_GRID_SIZE; y++) {
        const diff = x - y;
        const sum = x + y;
        if (diff >= -9 && diff <= -5 && sum >= 14 && sum <= 32) {
          if (mapGrid[x] && mapGrid[x][y] && mapGrid[x][y].walkable && !mapGrid[x][y].isObstacle) {
            mCells.push({ x, y });
          }
        }
      }
    }

    // Create monster instances on grid with deterministic ID based on battleId
    const placedMonsters: MonsterInstance[] = mob.monsters.map((mKey, index) => {
      const template = MONSTER_TEMPLATES[mKey];
      const mPos = mCells[index % mCells.length] || { x: 2, y: 7 };

      // Set cell walkable if it was blocked
      mapGrid[mPos.x][mPos.y].isObstacle = false;
      mapGrid[mPos.x][mPos.y].walkable = true;

      return {
        id: `mob-inst-${index}-${battleId}`,
        type: template.type,
        name: template.name,
        hp: template.maxHp,
        maxHp: template.maxHp,
        ap: template.baseAp,
        mp: template.baseMp,
        x: mPos.x,
        y: mPos.y,
        avatar: template.avatar,
        color: template.color,
        spells: template.spells,
        xpReward: template.xpReward,
        goldReward: template.goldReward,
        cooldowns: {},
      };
    });

    setMonstersCombat(placedMonsters);

    // Setup player placements: cells on the right side of the rectangle (diff in [5, 9])
    const pCells: Position[] = [];
    for (let x = 0; x < MAP_GRID_SIZE; x++) {
      for (let y = 0; y < MAP_GRID_SIZE; y++) {
        const diff = x - y;
        const sum = x + y;
        if (diff >= 5 && diff <= 9 && sum >= 14 && sum <= 32) {
          if (mapGrid[x] && mapGrid[x][y] && mapGrid[x][y].walkable && !mapGrid[x][y].isObstacle) {
            pCells.push({ x, y });
          }
        }
      }
    }
    setPlacementCells(pCells);

    // Set initial player position on one placement cell
    if (pCells.length > 0) {
      setCombatPlayer({
        x: pCells[0].x,
        y: pCells[0].y,
        hp: totalMaxHp,
        maxHp: totalMaxHp,
        ap: totalAp,
        mp: totalMp,
      });
    }

    // Set the lobby info so presence updates it immediately
    const lobby: NetworkBattle = {
      battleId,
      mapX,
      mapY,
      x: mob.x,
      y: mob.y,
      creatorId: playerIdRef.current,
      creatorName: playerName,
      mobGroup: mob,
      playersList: [playerIdRef.current],
      monsters: placedMonsters,
    };
    setCurrentBattleLobby(lobby);
    currentBattleLobbyRef.current = lobby;

    // Broadcast battle initiation for immediate responsiveness
    broadcastEvent('battle_init', lobby);

    // Remove wandering mob from exploration map
    setWanderingMobs(prev => prev.filter(m => m.id !== mob.id));

    // Automatically invite group members to combat
    if (party.length > 1) {
      const invitees = party.filter(m => m.toLowerCase() !== playerName.toLowerCase());
      setCombatInvitees(invitees);
      broadcastEvent('group_combat_invite', {
        battleId,
        mapX,
        mapY,
        inviter: playerName,
        mobGroup: mob,
        invitees,
      });
      addChatMessage('Combat', `📢 Automatically invited group members (${invitees.join(', ')}) to join your combat.`, 'combat', '#c084fc');
    }
  };

  // --- JOIN AN EXISTING COMBAT ---
  const handleJoinBattle = useCallback((battle: NetworkBattle) => {
    setIsReady(false);
    setGameState('placement');

    // Ensure the host/creator and local player are in the playersList from the beginning
    const updatedPlayersList = Array.from(new Set([
      ...(battle.playersList || []),
      battle.creatorId,
      playerIdRef.current
    ]));

    const joinedBattle = {
      ...battle,
      playersList: updatedPlayersList
    };

    setCurrentBattleLobby(joinedBattle);
    currentBattleLobbyRef.current = joinedBattle;

    // Ensure guest loads monster data from battle_init cache
    const battleData = activeBattles.find(b => b.battleId === battle.battleId);
    if (battleData && battleData.monsters) {
      setMonstersCombat(battleData.monsters);
      monstersCombatRef.current = battleData.monsters;
    }

    // Broadcast join to other peers
    broadcastEvent('battle_join', {
      battleId: battle.battleId,
      playerId: playerIdRef.current,
      playerName: playerName,
    });

    addChatMessage('System', `Joining ${battle.creatorName}'s fight! Choose starting spot and press READY.`, 'system');

    // Get valid monster positions (left side of rectangle, diff in [-9, -5])
    const mCells: Position[] = [];
    for (let x = 0; x < MAP_GRID_SIZE; x++) {
      for (let y = 0; y < MAP_GRID_SIZE; y++) {
        const diff = x - y;
        const sum = x + y;
        if (diff >= -9 && diff <= -5 && sum >= 14 && sum <= 32) {
          if (mapGrid[x] && mapGrid[x][y] && mapGrid[x][y].walkable && !mapGrid[x][y].isObstacle) {
            mCells.push({ x, y });
          }
        }
      }
    }

    // Create same deterministic monster instances
    if (battle.mobGroup && battle.mobGroup.monsters) {
      const placedMonsters: MonsterInstance[] = battle.mobGroup.monsters.map((mKey: string, index: number) => {
        const template = MONSTER_TEMPLATES[mKey];
        const mPos = mCells[index % mCells.length] || { x: 2, y: 7 };

        mapGrid[mPos.x][mPos.y].isObstacle = false;
        mapGrid[mPos.x][mPos.y].walkable = true;

        return {
          id: `mob-inst-${index}-${battle.battleId}`,
          type: template.type,
          name: template.name,
          hp: template.maxHp,
          maxHp: template.maxHp,
          ap: template.baseAp,
          mp: template.baseMp,
          x: mPos.x,
          y: mPos.y,
          avatar: template.avatar,
          color: template.color,
          spells: template.spells,
          xpReward: template.xpReward,
          goldReward: template.goldReward,
          cooldowns: {},
        };
      });
      setMonstersCombat(placedMonsters);
    }

    // Setup player placements: cells on the right side of the rectangle (diff in [5, 9])
    const pCells: Position[] = [];
    for (let x = 0; x < MAP_GRID_SIZE; x++) {
      for (let y = 0; y < MAP_GRID_SIZE; y++) {
        const diff = x - y;
        const sum = x + y;
        if (diff >= 5 && diff <= 9 && sum >= 14 && sum <= 32) {
          if (mapGrid[x] && mapGrid[x][y] && mapGrid[x][y].walkable && !mapGrid[x][y].isObstacle) {
            pCells.push({ x, y });
          }
        }
      }
    }
    setPlacementCells(pCells);

    // Set initial player position on one placement cell (staggered if host is already there)
    const hostPresence = otherPlayersMapped.find(p => p.id === battle.creatorId);
    let chosenCell = pCells[0];
    if (hostPresence) {
      const freeCells = pCells.filter(c => c.x !== hostPresence.x || c.y !== hostPresence.y);
      if (freeCells.length > 0) chosenCell = freeCells[0];
    }

    setCombatPlayer({
      x: chosenCell.x,
      y: chosenCell.y,
      hp: totalMaxHp,
      maxHp: totalMaxHp,
      ap: totalAp,
      mp: totalMp,
    });
  }, [activeBattles, totalMaxHp, totalAp, totalMp, otherPlayers]);

  // --- ABANDON COMBAT ---
  const handleAbandonCombat = () => {
    if (gameState !== 'combat' && gameState !== 'placement') return;

    if (currentBattleLobby) {
      broadcastEvent('battle_end', {
        battleId: currentBattleLobby.battleId,
      });
    }

    setCombatResult({
      type: 'defeat',
      xp: 0,
      gold: 0,
      loot: [],
    });
    addChatMessage('System', 'You abandoned the fight!', 'system', '#f87171');
    setCurrentBattleLobby(null);
    setIsReady(false);

    // Force presence update immediately so others see we left
    trackPlayerPresence({
      ...currentSelfPlayer,
      x: explorationPos.x,
      y: explorationPos.y,
      isCombat: false,
      combatId: undefined,
    });
  };

  // --- READY TO FIGHT START ---
  const handleReadyToFight = () => {
    setIsReady(true);

    if (currentBattleLobby) {
      broadcastEvent('battle_ready', {
        battleId: currentBattleLobby.battleId,
        playerId: playerIdRef.current,
        isReady: true,
      });
      addChatMessage('System', 'Ready! Waiting for other players...', 'system');
      return;
    }

    // Solo mode: start battle immediately
    setGameState('combat');

    // Build timeline using Initiative (AP+HP ratio determines order)
    const participants = [
      { id: 'player', ini: totalAp * 10 + totalMaxHp },
      ...monstersCombat.map(m => ({ id: m.id, ini: m.ap * 10 + m.maxHp })),
    ];

    // Sort descending
    participants.sort((a, b) => b.ini - a.ini);
    const order = participants.map(p => p.id);

    setTurnOrder(order);
    setTurnIndex(0);
    setCombatTurn(order[0]);
    setCombatCooldowns({});
    setPlayerBuffs([]);
    setMonsterBuffs({});
    setCombatTimer(30);

    addChatMessage('Combat', `Fight started! Turn order: ${order.map(id => id === 'player' ? playerName : monstersCombat.find(m => m.id === id)?.name).join(' ➔ ')}`, 'combat');

    if (order[0] === 'player') {
      addChatMessage('Combat', `Your turn! You have ${totalAp} AP and ${totalMp} MP.`, 'combat');
    }
  };

  // --- ADVANCE COMBAT TURN ORCHESTRATION ---
  const advanceTurn = useCallback((nextIdx: number) => {
    if (!turnOrder || turnOrder.length === 0) {
      console.warn('[Multiplayer] Cannot advance turn, turnOrder is empty!');
      return;
    }
    const safeIdx = isNaN(nextIdx) ? 0 : nextIdx;
    lastTurnTransitionTimeRef.current = Date.now();
    setTurnIndex(safeIdx);
    const nextActor = turnOrder[safeIdx];
    setCombatTurn(nextActor);
    setCombatTimer(30);

    if (nextActor === 'player' || nextActor === playerIdRef.current) {
      // 1. Tick player buffs
      setPlayerBuffs(prev => {
        return prev
          .map(b => ({ ...b, duration: b.duration - 1 }))
          .filter(b => b.duration > 0);
      });

      // 2. Clear spell cooldowns
      setCombatCooldowns(prev => {
        const nextCd: Record<string, number> = {};
        Object.entries(prev).forEach(([key, val]) => {
          if (val > 1) nextCd[key] = val - 1;
        });
        return nextCd;
      });

      // 3. Restore stats (AP/MP)
      const buffs = playerBuffs;
      const updatedBuffs = buffs
        .map(b => ({ ...b, duration: b.duration - 1 }))
        .filter(b => b.duration > 0);
      const extraApBuff = updatedBuffs.filter(b => b.type === 'buff_ap').reduce((acc, b) => acc + b.value, 0);
      const extraMpBuff = updatedBuffs.filter(b => b.type === 'buff_mp').reduce((acc, b) => acc + b.value, 0);

      setCombatPlayer(prev => ({
        ...prev,
        ap: totalAp + extraApBuff,
        mp: totalMp + extraMpBuff,
      }));

      setSelectedSpell(null);
      addChatMessage('Combat', `Your turn started! AP: ${totalAp + extraApBuff}, MP: ${totalMp + extraMpBuff}.`, 'combat');
    } else if (nextActor && nextActor.startsWith('mob-inst')) {
      // It is a monster's turn
      // 1. Tick monster buffs
      setMonsterBuffs(prev => {
        const nextBuffs = { ...prev };
        if (nextBuffs[nextActor]) {
          nextBuffs[nextActor] = nextBuffs[nextActor]
            .map(b => ({ ...b, duration: b.duration - 1 }))
            .filter(b => b.duration > 0);
        }
        return nextBuffs;
      });

      // 2. Tick monster cooldowns
      setMonstersCombat(prev => prev.map(m => {
        if (m.id === nextActor) {
          const nextCd: Record<string, number> = {};
          Object.entries(m.cooldowns).forEach(([key, val]) => {
            if (val > 1) nextCd[key] = val - 1;
          });
          
          const activeBuffs = monsterBuffs[nextActor] || [];
          const updatedMBuffs = activeBuffs
            .map(b => ({ ...b, duration: b.duration - 1 }))
            .filter(b => b.duration > 0);

          const mApBuff = updatedMBuffs.filter(b => b.type === 'buff_ap').reduce((acc, b) => acc + b.value, 0);
          const mMpBuff = updatedMBuffs.filter(b => b.type === 'buff_mp').reduce((acc, b) => acc + b.value, 0);
          
          const template = MONSTER_TEMPLATES[m.type];
          return {
            ...m,
            ap: template.baseAp + mApBuff,
            mp: template.baseMp + mMpBuff,
            cooldowns: nextCd,
          };
        }
        return m;
      }));

      const monster = monstersCombatRef.current.find(m => m.id === nextActor);
      if (monster) {
        addChatMessage('Combat', `${monster.name}'s turn.`, 'combat');
      }
    } else {
      // It is another player's turn
      setCombatPlayerOverrides(prev => {
        const prevVal = prev[nextActor] || { hp: 100, ap: 6, mp: 3, x: 0, y: 0 };
        const baseP = otherPlayersRef.current.find(p => p.id === nextActor) as any;
        return {
          ...prev,
          [nextActor]: {
            ...prevVal,
            ap: baseP?.ap || 6,
            mp: baseP?.mp || 3,
          }
        };
      });

      const otherP = otherPlayersRef.current.find(p => p.id === nextActor);
      if (otherP) {
        addChatMessage('Combat', `${otherP.name}'s turn.`, 'combat');
      }
    }
  }, [turnOrder, totalAp, totalMp, playerBuffs, monsterBuffs, addChatMessage]);

  // --- PASS TURN ACTION ---
  const handleEndTurn = useCallback((isManual: boolean = false) => {
    if (gameState !== 'combat') return;
    if (!turnOrder || turnOrder.length === 0) {
      console.warn('[Multiplayer] Cannot handle end turn, turnOrder is empty!');
      return;
    }

    if (isManual) {
      const isMyTurn = combatTurn === 'player' || (playerIdRef.current && combatTurn === playerIdRef.current);
      if (!isMyTurn) {
        console.warn('[Multiplayer] Prevented manual turn end because it is not our turn!', { combatTurn, playerId: playerIdRef.current });
        return;
      }
    }

    const nextIdx = (turnIndex + 1) % turnOrder.length;

    if (currentBattleLobby) {
      broadcastEvent('battle_turn_end', {
        battleId: currentBattleLobby.battleId,
        nextTurnIndex: nextIdx,
      });
    }
    
    advanceTurn(nextIdx);
  }, [gameState, turnIndex, turnOrder, currentBattleLobby, advanceTurn, combatTurn]);

  // Combat turn timer countdown (Task 3.3)
  useEffect(() => {
    const isMyTurn = combatTurn === 'player' || (playerIdRef.current && combatTurn === playerIdRef.current);
    if (gameState !== 'combat' || !isMyTurn) {
      return;
    }

    const timer = setInterval(() => {
      setCombatTimer(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          addChatMessage('Combat', '⏰ Turn time limit reached (30s)! Forcing turn to pass.', 'combat', '#ef4444');
          triggerFloatingText(combatPlayer.x, combatPlayer.y, 'Time Out!', '#ef4444');
          handleEndTurn();
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, combatTurn, handleEndTurn, combatPlayer.x, combatPlayer.y, addChatMessage, triggerFloatingText]);

  // Placement phase timer countdown
  useEffect(() => {
    let timer: any;
    if (gameState === 'placement') {
      timer = setInterval(() => {
        setPlacementTimer(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setPlacementTimer(30);
    }
    return () => clearInterval(timer);
  }, [gameState]);

  // Auto-ready when placement timer reaches 0
  useEffect(() => {
    if (gameState === 'placement' && placementTimer === 0 && !isReady) {
      addChatMessage('System', '⏳ Placement time is up! Auto-readying.', 'system', '#fbbf24');
      handleReadyToFight();
    }
  }, [gameState, placementTimer, isReady, handleReadyToFight]);

  // --- KEYBOARD SHORTCUTS ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        return;
      }

      if (e.code === 'Space') {
        if (gameState === 'combat') {
          const isMyTurn = combatTurn === 'player' || combatTurn === playerIdRef.current;
          if (isMyTurn && !isWalking) {
            e.preventDefault();
            handleEndTurn(true);
          }
        } else if (gameState === 'placement') {
          e.preventDefault();
          handleReadyToFight();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, combatTurn, isWalking, handleEndTurn, handleReadyToFight]);

  // --- COMBAT REWARDS & XP CALCULATION ---
  const handleVictory = useCallback((mobs: MonsterInstance[]) => {
    const xpEarned = Math.round(mobs.reduce((acc, m) => acc + m.xpReward, 0) * (1 + (baseStats.wisdom + gearStats.wisdom) / 100));
    const goldEarned = mobs.reduce((acc, m) => acc + m.goldReward, 0);
    
    // Loot items drops calculations
    const itemsLooted: Item[] = [];
    mobs.forEach(mob => {
      const dropRates = MONSTER_LOOT[mob.type] || [];
      dropRates.forEach(rate => {
        if (Math.random() < rate.chance) {
          itemsLooted.push(ITEMS_DATABASE[rate.itemId]);
        }
      });
    });

    setCombatResult({
      type: 'victory',
      xp: xpEarned,
      gold: goldEarned,
      loot: itemsLooted,
    });
  }, [baseStats.wisdom, gearStats.wisdom]);

  const checkVictoryDefeat = useCallback(() => {
    const allDead = monstersCombat.every(m => m.hp <= 0);
    if (allDead) {
      handleVictory(monstersCombat);
      return;
    }

    if (combatPlayer.hp <= 0) {
      setCombatResult({
        type: 'defeat',
        xp: 0,
        gold: 0,
        loot: [],
      });
    }
  }, [monstersCombat, combatPlayer.hp, handleVictory]);

  // --- CAST SPELL ACTION (PLAYER ON TARGET CELL) ---
  // --- APPLY SPELL EFFECTS ACTION UPDATES ---
  const applySpellEffects = useCallback((updates: any[], element: string = 'neutral') => {
    if (updates.some(upd => upd.hpDiff !== undefined && upd.hpDiff < 0)) {
      playSpellHitSFX(element);
    }

    updates.forEach(upd => {
      const isLocalPlayer = upd.id === 'player' || upd.id === playerIdRef.current;
      
      if (isLocalPlayer) {
        setCombatPlayer(prev => {
          let nextHp = prev.hp;
          if (upd.hp !== undefined) nextHp = upd.hp;
          else if (upd.hpDiff !== undefined) nextHp = Math.max(0, Math.min(prev.maxHp, prev.hp + upd.hpDiff));
          
          let nextX = prev.x;
          let nextY = prev.y;
          if (upd.x !== undefined) nextX = upd.x;
          if (upd.y !== undefined) nextY = upd.y;

          return {
            ...prev,
            hp: nextHp,
            x: nextX,
            y: nextY,
          };
        });

        if (upd.buffs) {
          setPlayerBuffs(prev => [...prev, ...upd.buffs]);
        }
      } else if (upd.id.startsWith('mob-inst')) {
        setMonstersCombat(prev => prev.map(m => {
          if (m.id === upd.id) {
            let nextHp = m.hp;
            if (upd.hp !== undefined) nextHp = upd.hp;
            else if (upd.hpDiff !== undefined) nextHp = Math.max(0, m.hp + upd.hpDiff);
            
            let nextX = m.x;
            let nextY = m.y;
            if (upd.x !== undefined) nextX = upd.x;
            if (upd.y !== undefined) nextY = upd.y;

            return {
              ...m,
              hp: nextHp,
              x: nextX,
              y: nextY,
            };
          }
          return m;
        }));

        if (upd.buffs) {
          setMonsterBuffs(prev => {
            const nextBuffs = { ...prev };
            if (!nextBuffs[upd.id]) nextBuffs[upd.id] = [];
            nextBuffs[upd.id] = [...nextBuffs[upd.id], ...upd.buffs];
            return nextBuffs;
          });
        }
      } else {
        // Other player override update
        setCombatPlayerOverrides(prev => {
          const baseP = otherPlayersRef.current.find(p => p.id === upd.id) as any;
          const maxHp = baseP?.maxHp || 100;
          const currentOverride = prev[upd.id] || {
            hp: maxHp,
            ap: baseP?.ap || 6,
            mp: baseP?.mp || 3,
            x: 0,
            y: 0,
          };

          let nextHp = currentOverride.hp ?? maxHp;
          if (upd.hp !== undefined) nextHp = upd.hp;
          else if (upd.hpDiff !== undefined) nextHp = Math.max(0, Math.min(maxHp, nextHp + upd.hpDiff));

          let nextX = currentOverride.x;
          let nextY = currentOverride.y;
          if (upd.x !== undefined) nextX = upd.x;
          if (upd.y !== undefined) nextY = upd.y;

          return {
            ...prev,
            [upd.id]: {
              ...currentOverride,
              hp: nextHp,
              x: nextX,
              y: nextY,
            }
          };
        });
      }

      if (upd.floatingText && upd.floatingColor) {
        let tx = upd.x;
        let ty = upd.y;
        if (tx === undefined || ty === undefined) {
          if (isLocalPlayer) {
            tx = combatPlayer.x;
            ty = combatPlayer.y;
          } else if (upd.id.startsWith('mob-inst')) {
            const m = monstersCombatRef.current.find(mob => mob.id === upd.id);
            if (m) {
              tx = m.x;
              ty = m.y;
            }
          } else {
            // Update peer player HP in overrides
            setCombatPlayerOverrides(prev => {
              const prevVal = prev[upd.id] || { hp: 100, ap: 6, mp: 3, x: 0, y: 0 };
              let nextHp = prevVal.hp;
              if (upd.hp !== undefined) nextHp = upd.hp;
              else if (upd.hpDiff !== undefined) nextHp = Math.max(0, nextHp + upd.hpDiff);
              
              let nextX = prevVal.x;
              let nextY = prevVal.y;
              if (upd.x !== undefined) nextX = upd.x;
              if (upd.y !== undefined) nextY = upd.y;
              return {
                ...prev,
                [upd.id]: {
                  ...prevVal,
                  hp: nextHp,
                  x: nextX,
                  y: nextY,
                }
              };
            });

            const op = otherPlayersRef.current.find(p => p.id === upd.id);
            if (op) {
              tx = op.x;
              ty = op.y;
            }
          }
        }
        if (tx !== undefined && ty !== undefined) {
          triggerFloatingText(tx, ty, upd.floatingText, upd.floatingColor);
        }
      }

      if (upd.chatLog) {
        addChatMessage('Combat', upd.chatLog, 'combat');
      }
    });

    // Check victory/defeat using look-ahead calculated state
    let nextPlayerHp = combatPlayer.hp;
    const nextMonstersMap = new Map(monstersCombatRef.current.map(m => [m.id, { ...m }]));
    
    updates.forEach(upd => {
      const isLocalPlayer = upd.id === 'player' || upd.id === playerIdRef.current;
      if (isLocalPlayer) {
        if (upd.hp !== undefined) nextPlayerHp = upd.hp;
        else if (upd.hpDiff !== undefined) nextPlayerHp = Math.max(0, Math.min(combatPlayer.maxHp, nextPlayerHp + upd.hpDiff));
      } else if (upd.id.startsWith('mob-inst')) {
        const m = nextMonstersMap.get(upd.id);
        if (m) {
          if (upd.hp !== undefined) m.hp = upd.hp;
          else if (upd.hpDiff !== undefined) m.hp = Math.max(0, m.hp + upd.hpDiff);
        }
      }
    });

    const allDead = Array.from(nextMonstersMap.values()).every(m => m.hp <= 0);
    if (allDead) {
      handleVictory(Array.from(nextMonstersMap.values()));
    } else if (nextPlayerHp <= 0) {
      setCombatResult({
        type: 'defeat',
        xp: 0,
        gold: 0,
        loot: [],
      });
    }
  }, [combatPlayer, triggerFloatingText, addChatMessage, handleVictory]);

  // --- CAST SPELL ACTION (PLAYER ON TARGET CELL) ---
  const handleCastSpell = (spell: Spell, targetPos: Position) => {
    // 1. AP Check
    if (combatPlayer.ap < spell.apCost) {
      addChatMessage('System', 'Not enough Action Points (AP)!', 'system');
      return;
    }

    // 2. Range validation
    const dist = getDistance({ x: combatPlayer.x, y: combatPlayer.y }, targetPos);
    const activeStats = getActivePlayerStats();
    const maxR = spell.maxRange > 1 ? spell.maxRange + activeStats.range : spell.maxRange;
    if (dist < spell.minRange || dist > maxR) {
      addChatMessage('System', 'Target cell out of Range!', 'system');
      return;
    }

    // 3. Cooldown check
    if (combatCooldowns[spell.id] && combatCooldowns[spell.id] > 0) {
      addChatMessage('System', 'Spell is on cooldown!', 'system');
      return;
    }

    // Deduct AP & trigger visual effects locally
    setCombatPlayer(prev => ({ ...prev, ap: prev.ap - spell.apCost }));
    if (spell.cooldownMax > 0) {
      setCombatCooldowns(prev => ({ ...prev, [spell.id]: spell.cooldownMax }));
    }

    // Projectile VFX
    triggerSpellVFX(combatPlayer.x, combatPlayer.y, targetPos.x, targetPos.y, spell.color);
    addChatMessage('Combat', `${playerName} casts ${spell.name} on cell [${targetPos.x}, ${targetPos.y}].`, 'combat');

    // Calculate all updates for the targeted cells (AoE-aware)
    const updates: any[] = [];
    const aoeCells = getAoECells(targetPos, { x: combatPlayer.x, y: combatPlayer.y }, spell.aoeType, spell.aoeSize);

    aoeCells.forEach(cell => {
      // A. Monsters on target cell
      monstersCombat.forEach(m => {
        if (m.hp > 0 && m.x === cell.x && m.y === cell.y) {
          let nextHp = m.hp;
          let mX = m.x;
          let mY = m.y;
          const monsterUpdates: any = { id: m.id, type: 'monster' };

          spell.effects.forEach(eff => {
            if (eff.type === 'damage') {
              let elementStat = 0;
              if (eff.element === 'earth') elementStat = activeStats.strength;
              if (eff.element === 'fire') elementStat = activeStats.intelligence;
              if (eff.element === 'water') elementStat = activeStats.chance;
              if (eff.element === 'air') elementStat = activeStats.agility;

              const baseDamage = eff.value + Math.floor(Math.random() * ((eff.valueMax || eff.value) - eff.value + 1));
              const finalDamage = Math.round(baseDamage * (1 + elementStat / 100));

              nextHp = Math.max(0, nextHp - finalDamage);
              
              if (!monsterUpdates.hpDiff) monsterUpdates.hpDiff = 0;
              monsterUpdates.hpDiff -= finalDamage;
              monsterUpdates.floatingText = `-${finalDamage} HP`;
              monsterUpdates.floatingColor = '#ef4444';
              monsterUpdates.chatLog = `${m.name} loses ${finalDamage} HP (${eff.element}).`;
            }

            if (eff.type === 'push') {
              const pushDist = eff.value;
              const dx = Math.sign(m.x - combatPlayer.x);
              const dy = Math.sign(m.y - combatPlayer.y);
              
              let curX = m.x;
              let curY = m.y;
              let collided = false;
              let collDmg = 0;
              
              for (let step = 0; step < pushDist; step++) {
                const tx = curX + dx;
                const ty = curY + dy;
                
                if (tx >= 0 && tx < MAP_GRID_SIZE && ty >= 0 && ty < MAP_GRID_SIZE && mapGrid[tx][ty].walkable && !mapGrid[tx][ty].isObstacle) {
                  const isOcc = monstersCombat.some(otherM => otherM.id !== m.id && otherM.hp > 0 && otherM.x === tx && otherM.y === ty);
                  const isPlayerOcc = combatPlayer.x === tx && combatPlayer.y === ty;
                  const isOtherPlayerOcc = otherPlayers.some(p => p.combatId === currentBattleLobby?.battleId && p.x === tx && p.y === ty);
                  
                  if (!isOcc && !isPlayerOcc && !isOtherPlayerOcc) {
                    curX = tx;
                    curY = ty;
                  } else {
                    collided = true;
                    collDmg = (pushDist - step) * 8;
                    break;
                  }
                } else {
                  collided = true;
                  collDmg = (pushDist - step) * 8;
                  break;
                }
              }

              mX = curX;
              mY = curY;
              monsterUpdates.x = mX;
              monsterUpdates.y = mY;

              if (collided && collDmg > 0) {
                nextHp = Math.max(0, nextHp - collDmg);
                if (!monsterUpdates.hpDiff) monsterUpdates.hpDiff = 0;
                monsterUpdates.hpDiff -= collDmg;
                monsterUpdates.floatingText = `-${collDmg} Collision`;
                monsterUpdates.floatingColor = '#f43f5e';
                monsterUpdates.chatLog = `${m.name} hits obstacle! Takes ${collDmg} collision damage.`;
              }
            }
          });

          if (monsterUpdates.hpDiff || monsterUpdates.x !== undefined) {
            updates.push(monsterUpdates);
          }
        }
      });

      // B. Self player
      if (combatPlayer.x === cell.x && combatPlayer.y === cell.y) {
        const selfUpdates: any = { id: playerIdRef.current, type: 'player' };
        spell.effects.forEach(eff => {
          if (eff.type === 'heal') {
            const baseHeal = eff.value + Math.floor(Math.random() * ((eff.valueMax || eff.value) - eff.value + 1));
            const finalHeal = Math.round(baseHeal * (1 + activeStats.intelligence / 100));

            if (!selfUpdates.hpDiff) selfUpdates.hpDiff = 0;
            selfUpdates.hpDiff += finalHeal;
            selfUpdates.floatingText = `+${finalHeal} HP`;
            selfUpdates.floatingColor = '#22c55e';
            selfUpdates.chatLog = `Healed yourself for ${finalHeal} HP.`;
          }

          if (eff.type === 'buff_ap') {
            if (!selfUpdates.buffs) selfUpdates.buffs = [];
            selfUpdates.buffs.push({ name: spell.name, type: 'buff_ap', value: eff.value, duration: eff.duration || 3 });
            selfUpdates.chatLog = `Gained +${eff.value} AP buff for ${eff.duration} turns.`;
          }
        });

        if (selfUpdates.hpDiff || selfUpdates.buffs || selfUpdates.chatLog) {
          updates.push(selfUpdates);
        }
      }

      // C. Other players
      otherPlayers.forEach(p => {
        const isPeerInOurBattle = p.combatId === currentBattleLobby?.battleId || (p as any).battleLobby?.battleId === currentBattleLobby?.battleId;
        if (isPeerInOurBattle && p.x === cell.x && p.y === cell.y) {
          const peerUpdates: any = { id: p.id, type: 'other_player' };
          
          spell.effects.forEach(eff => {
            if (eff.type === 'damage') {
              let elementStat = 0;
              if (eff.element === 'earth') elementStat = activeStats.strength;
              if (eff.element === 'fire') elementStat = activeStats.intelligence;
              if (eff.element === 'water') elementStat = activeStats.chance;
              if (eff.element === 'air') elementStat = activeStats.agility;

              const baseDamage = eff.value + Math.floor(Math.random() * ((eff.valueMax || eff.value) - eff.value + 1));
              const finalDamage = Math.round(baseDamage * (1 + elementStat / 100));

              if (!peerUpdates.hpDiff) peerUpdates.hpDiff = 0;
              peerUpdates.hpDiff -= finalDamage;
              peerUpdates.floatingText = `-${finalDamage} HP`;
              peerUpdates.floatingColor = '#ef4444';
              peerUpdates.chatLog = `${p.name} loses ${finalDamage} HP (${eff.element}).`;
            }

            if (eff.type === 'heal') {
              const baseHeal = eff.value + Math.floor(Math.random() * ((eff.valueMax || eff.value) - eff.value + 1));
              const finalHeal = Math.round(baseHeal * (1 + activeStats.intelligence / 100));

              if (!peerUpdates.hpDiff) peerUpdates.hpDiff = 0;
              peerUpdates.hpDiff += finalHeal;
              peerUpdates.floatingText = `+${finalHeal} HP`;
              peerUpdates.floatingColor = '#22c55e';
              peerUpdates.chatLog = `Healed ${p.name} for ${finalHeal} HP.`;
            }

            if (eff.type === 'buff_ap') {
              if (!peerUpdates.buffs) peerUpdates.buffs = [];
              peerUpdates.buffs.push({ name: spell.name, type: 'buff_ap', value: eff.value, duration: eff.duration || 3 });
              peerUpdates.chatLog = `${p.name} gained +${eff.value} AP buff for ${eff.duration} turns.`;
            }
          });

          if (peerUpdates.hpDiff || peerUpdates.buffs || peerUpdates.chatLog) {
            updates.push(peerUpdates);
          }
        }
      });
    });

    // D. Teleport & Buff stats on self
    spell.effects.forEach(eff => {
      if (eff.type === 'teleport') {
        const isMonsterOcc = monstersCombat.some(m => m.hp > 0 && m.x === targetPos.x && m.y === targetPos.y);
        const isPlayerOcc = combatPlayer.x === targetPos.x && combatPlayer.y === targetPos.y;
        const isOtherPlayerOcc = otherPlayers.some(p => p.combatId === currentBattleLobby?.battleId && p.x === targetPos.x && p.y === targetPos.y);
        
        if (mapGrid[targetPos.x][targetPos.y].walkable && !mapGrid[targetPos.x][targetPos.y].isObstacle && !isMonsterOcc && !isPlayerOcc && !isOtherPlayerOcc) {
          let selfUpd = updates.find(u => u.id === playerIdRef.current);
          if (!selfUpd) {
            selfUpd = { id: playerIdRef.current, type: 'player' };
            updates.push(selfUpd);
          }
          selfUpd.x = targetPos.x;
          selfUpd.y = targetPos.y;
          selfUpd.floatingText = 'Teleport!';
          selfUpd.floatingColor = '#facc15';
        }
      }

      if (eff.type === 'buff_stats' && eff.statName === 'strength') {
        let selfUpd = updates.find(u => u.id === playerIdRef.current);
        if (!selfUpd) {
          selfUpd = { id: playerIdRef.current, type: 'player' };
          updates.push(selfUpd);
        }
        if (!selfUpd.buffs) selfUpd.buffs = [];
        selfUpd.buffs.push({ name: spell.name, type: 'buff_stats', statName: 'strength', value: eff.value, duration: eff.duration || 1 });
        selfUpd.chatLog = `Gained +${eff.value} Strength power buff.`;
      }
    });

    // Apply updates locally after 300ms delay to align with projectile VFX
    setTimeout(() => {
      const spellElement = spell.effects?.[0]?.element || 'neutral';
      applySpellEffects(updates, spellElement);

      // Broadcast action if multiplayer
      if (currentBattleLobby) {
        broadcastEvent('battle_action', {
          battleId: currentBattleLobby.battleId,
          actorId: playerIdRef.current,
          type: 'spell',
          spell,
          casterPos: { x: combatPlayer.x, y: combatPlayer.y },
          targetPos,
          updates,
        });
      }
    }, 300);

    // Clear selection
    setSelectedSpell(null);
  };

  const handleBroadcastEvent = useCallback((event: string, payload: any) => {
    // Filter out our own broadcast messages (senderId is injected by Multiplayer.ts)
    if (payload && payload.senderId === playerIdRef.current) {
      return;
    }

    if (event === 'chat') {
      addChatMessage(payload.sender, payload.text, 'general', payload.color);
    } else if (event === 'group_invite') {
      if (payload.invitee.toLowerCase() === playerName.toLowerCase()) {
        setPartyInviteReceivedFrom(payload.inviter);
        addChatMessage('System', `👥 ${payload.inviter} has invited you to join their group.`, 'system', '#c084fc');
      }
    } else if (event === 'group_accept') {
      if (payload.inviter.toLowerCase() === playerName.toLowerCase() || payload.invitee.toLowerCase() === playerName.toLowerCase()) {
        const isInviter = payload.inviter.toLowerCase() === playerName.toLowerCase();
        groupLastUpdatedRef.current = Date.now();
        setParty(prev => {
          const next = new Set([...prev, payload.inviter, payload.invitee]);
          return Array.from(next);
        });
        if (isInviter) {
          const newParty = Array.from(new Set([...partyRef.current, payload.inviter, payload.invitee]));
          broadcastEvent('group_update', { members: newParty });
        }
        addChatMessage('System', `👥 Group formed: ${payload.inviter} and ${payload.invitee} are now in a group!`, 'system', '#10b981');
      }
    } else if (event === 'group_update') {
      if (payload.members.map((m: string) => m.toLowerCase()).includes(playerName.toLowerCase())) {
        groupLastUpdatedRef.current = Date.now();
        setParty(payload.members);
      } else {
        setParty([]);
      }
    } else if (event === 'group_leave') {
      setParty(prev => {
        const next = prev.filter(m => m.toLowerCase() !== payload.member.toLowerCase());
        const containsMe = next.map(m => m.toLowerCase()).includes(playerName.toLowerCase());
        if (next.length <= 1 || !containsMe) {
          return [];
        }
        return next;
      });
      addChatMessage('System', `👥 ${payload.member} has left the group.`, 'system', '#f87171');
    } else if (event === 'group_combat_invite') {
      const inParty = party.some(m => m.toLowerCase() === playerName.toLowerCase());
      if (inParty && gameState === 'exploration' && payload.invitees.map((n: string) => n.toLowerCase()).includes(playerName.toLowerCase())) {
        setCombatInviteReceived({
          battleId: payload.battleId,
          mapX: payload.mapX,
          mapY: payload.mapY,
          inviter: payload.inviter,
          mobGroup: payload.mobGroup,
        });
        addChatMessage('Combat', `⚔️ Group member ${payload.inviter} invites you to join their combat in zone [${payload.mapX}, ${payload.mapY}]!`, 'combat', '#fbbf24');
      }
    } else if (event === 'player_move') {
      // Record real-time position in ref
      realtimePlayerPositionsRef.current[payload.playerId] = {
        mapX: payload.mapX,
        mapY: payload.mapY,
        x: payload.x,
        y: payload.y,
      };

      setOtherPlayers(prev => {
        const exists = prev.some(p => p.id === payload.playerId);
        if (exists) {
          return prev.map(p => {
            if (p.id === payload.playerId) {
              return {
                ...p,
                mapX: payload.mapX,
                mapY: payload.mapY,
                x: payload.x,
                y: payload.y,
                isCombat: p.isCombat || (payload.isCombat ?? false),
              };
            }
            return p;
          });
        } else {
          const newPlayer: NetworkPlayer = {
            id: payload.playerId,
            name: payload.name || 'Player',
            className: payload.className || 'iop',
            avatar: payload.avatar || '🛡️',
            color: payload.color || '#ef4444',
            mapX: payload.mapX,
            mapY: payload.mapY,
            x: payload.x,
            y: payload.y,
            level: payload.level || 1,
            isCombat: payload.isCombat || false,
          };
          return [...prev, newPlayer];
        }
      });
    } else if (event === 'battle_init') {
      setActiveBattles(prev => {
        if (prev.some(b => b.battleId === payload.battleId)) return prev;
        return [...prev, { ...payload, hasStarted: false }];
      });
      if (payload.mobGroup?.id) {
        setWanderingMobs(prev => prev.filter(m => m.id !== payload.mobGroup.id));
      }
    } else if (event === 'battle_join') {
      if (currentBattleLobbyRef.current && currentBattleLobbyRef.current.battleId === payload.battleId) {
        const isHost = currentBattleLobbyRef.current.creatorId === playerIdRef.current;
        const updatedList = Array.from(new Set([...currentBattleLobbyRef.current.playersList, payload.playerId]));
        
        setCurrentBattleLobby(prev => {
          if (!prev) return null;
          return { ...prev, playersList: updatedList };
        });

        // Perform side-effects outside React state updater to avoid stale refs or double invokes in strict mode
        if (isHost) {
          // Host broadcasts the updated playersList to the lobby
          broadcastEvent('battle_lobby_update', {
            battleId: payload.battleId,
            playersList: updatedList,
          });
          // Host also broadcasts their own placement position so B has it immediately
          broadcastEvent('battle_placement', {
            battleId: payload.battleId,
            playerId: playerIdRef.current,
            x: combatPlayerRef.current.x,
            y: combatPlayerRef.current.y,
          });
        }
        
        setCombatInvitees(prev => prev.filter(name => name.toLowerCase() !== payload.playerName.toLowerCase()));
        addChatMessage('Combat', `⚔️ ${payload.playerName} has joined the combat lobby!`, 'combat', '#10b981');
      }
    } else if (event === 'battle_lobby_update') {
      if (currentBattleLobbyRef.current && currentBattleLobbyRef.current.battleId === payload.battleId) {
        setCurrentBattleLobby(prev => {
          if (!prev) return null;
          return { ...prev, playersList: payload.playersList };
        });
      }
    } else if (event === 'battle_placement') {
      if (currentBattleLobbyRef.current && currentBattleLobbyRef.current.battleId === payload.battleId) {
        setCombatPlayerOverrides(prev => {
          const baseP = otherPlayersRef.current.find(p => p.id === payload.playerId) as any;
          const maxHp = baseP?.maxHp || 100;
          const baseAp = baseP?.ap || 6;
          const baseMp = baseP?.mp || 3;
          
          return {
            ...prev,
            [payload.playerId]: {
              ...prev[payload.playerId],
              hp: prev[payload.playerId]?.hp ?? maxHp,
              ap: prev[payload.playerId]?.ap ?? baseAp,
              mp: prev[payload.playerId]?.mp ?? baseMp,
              x: payload.x,
              y: payload.y,
            }
          };
        });
      }
    } else if (event === 'group_combat_decline') {
      if (currentBattleLobbyRef.current && currentBattleLobbyRef.current.battleId === payload.battleId) {
        setCombatInvitees(prev => prev.filter(name => name.toLowerCase() !== payload.playerName.toLowerCase()));
        addChatMessage('Combat', `❌ Group member ${payload.playerName} declined the combat invitation.`, 'combat', '#ef4444');
      }
    } else if (event === 'battle_start') {
      // Note: Keep battle in activeBattles so the sword icon remains visible on exploration map for other players
      setActiveBattles(prev => prev.map(b => b.battleId === payload.battleId ? { ...b, hasStarted: true } : b));
      if (currentBattleLobbyRef.current?.battleId === payload.battleId || payload.turnOrder?.includes(playerIdRef.current)) {
        const creatorId = payload.creatorId || payload.senderId || 'unknown';
        if (!currentBattleLobbyRef.current || currentBattleLobbyRef.current.battleId !== payload.battleId || currentBattleLobbyRef.current.creatorId !== creatorId) {
          const newLobby: NetworkBattle = {
            battleId: payload.battleId,
            mapX: mapXRef.current,
            mapY: mapYRef.current,
            x: explorationPos.x,
            y: explorationPos.y,
            creatorId: creatorId,
            creatorName: 'Host',
            mobGroup: { monsters: [] },
            playersList: payload.turnOrder || [],
          };
          setCurrentBattleLobby(newLobby);
          currentBattleLobbyRef.current = newLobby;
        }

        setGameState('combat');
        setTurnOrder(payload.turnOrder || []);
        setTurnIndex(0);
        setCombatTurn(payload.turnOrder[0]);
        setCombatCooldowns({});
        setPlayerBuffs([]);
        setMonsterBuffs({});
        setCombatTimer(30);

        // Resolve names for timeline chat message
        const names = payload.turnOrder.map((id: string) => {
          if (id === playerIdRef.current) return playerNameRef.current;
          if (id.startsWith('mob-inst')) {
            return monstersCombatRef.current.find(m => m.id === id)?.name || 'Monster';
          }
          return otherPlayersRef.current.find(p => p.id === id)?.name || 'Player';
        });
        addChatMessage('Combat', `Fight started! Turn order: ${names.join(' ➔ ')}`, 'combat');

        if (payload.turnOrder[0] === playerIdRef.current) {
          addChatMessage('Combat', `Your turn! You have ${totalAp} AP and ${totalMp} MP.`, 'combat');
        }
      }
    } else if (event === 'battle_turn_end') {
      console.log('[Multiplayer] Received battle_turn_end payload:', payload, 'currentBattleLobby:', currentBattleLobbyRef.current);
      if (currentBattleLobbyRef.current && currentBattleLobbyRef.current.battleId === payload.battleId) {
        console.log('[Multiplayer] Battle ID match! Advancing turn to index:', payload.nextTurnIndex);
        advanceTurn(payload.nextTurnIndex);
      } else {
        console.warn('[Multiplayer] Battle ID mismatch or lobby null in battle_turn_end. Lobby battleId:', currentBattleLobbyRef.current?.battleId, 'Payload battleId:', payload.battleId);
      }
    } else if (event === 'battle_action') {
      if (currentBattleLobbyRef.current && currentBattleLobbyRef.current.battleId === payload.battleId) {
        if (payload.type === 'move') {
          const path = payload.path;
          if (path && path.length > 0) {
            if (payload.actorId.startsWith('mob-inst')) {
              // Move monster step-by-step
              setIsWalking(true);
              let stepIdx = 0;
              const walkInterval = setInterval(() => {
                const nextStep = path[stepIdx];
                setMonstersCombat(prev => prev.map(m => {
                  if (m.id === payload.actorId) {
                    return {
                      ...m,
                      x: nextStep.x,
                      y: nextStep.y,
                      mp: Math.max(0, m.mp - 1),
                    };
                  }
                  return m;
                }));
                if (stepIdx === path.length - 1) {
                  clearInterval(walkInterval);
                  setIsWalking(false);
                  const monster = monstersCombatRef.current.find(m => m.id === payload.actorId);
                  addChatMessage('Combat', `${monster?.name || 'Monster'} moved closer.`, 'combat');
                }
                stepIdx++;
              }, 150);
            } else {
              // Move peer player step-by-step
              setIsWalking(true);
              let stepIdx = 0;
              const walkInterval = setInterval(() => {
                const nextStep = path[stepIdx];
                setCombatPlayerOverrides(prev => {
                  const baseP = otherPlayersRef.current.find(p => p.id === payload.actorId) as any;
                  const prevVal = prev[payload.actorId] || {
                    hp: baseP?.maxHp || 100,
                    ap: baseP?.ap || 6,
                    mp: baseP?.mp || 3,
                    x: 0,
                    y: 0,
                  };
                  return {
                    ...prev,
                    [payload.actorId]: {
                      ...prevVal,
                      hp: prevVal.hp ?? baseP?.maxHp ?? 100,
                      x: nextStep.x,
                      y: nextStep.y,
                      mp: Math.max(0, (prevVal.mp ?? baseP?.mp ?? 3) - 1),
                    }
                  };
                });
                if (stepIdx === path.length - 1) {
                  clearInterval(walkInterval);
                  setIsWalking(false);
                  // Apply lock penalty
                  if (payload.tackled && (payload.apLoss > 0 || payload.mpLoss > 0)) {
                    setCombatPlayerOverrides(prev => {
                      const prevVal = prev[payload.actorId] || { hp: 100, ap: 6, mp: 3, x: 0, y: 0 };
                      return {
                        ...prev,
                        [payload.actorId]: {
                          ...prevVal,
                          ap: Math.max(0, prevVal.ap - payload.apLoss),
                          mp: Math.max(0, prevVal.mp - payload.mpLoss),
                        }
                      };
                    });
                    const op = otherPlayersRef.current.find(p => p.id === payload.actorId);
                    addChatMessage('Combat', `⚠️ ${op?.name || 'Player'} tackled by adjacent enemy! Lost ${payload.apLoss} AP and ${payload.mpLoss} MP.`, 'combat', '#f43f5e');
                  } else {
                    const op = otherPlayersRef.current.find(p => p.id === payload.actorId);
                    addChatMessage('Combat', `${op?.name || 'Player'} moved ${path.length} cells.`, 'combat');
                  }
                }
                stepIdx++;
              }, 150);
            }
          }
        } else if (payload.type === 'spell') {
          // Projectile VFX
          triggerSpellVFX(payload.casterPos.x, payload.casterPos.y, payload.targetPos.x, payload.targetPos.y, payload.spell.color);
          
          // Print caster name log
          let casterName = 'Someone';
          if (payload.actorId.startsWith('mob-inst')) {
            casterName = monstersCombatRef.current.find(m => m.id === payload.actorId)?.name || 'Monster';
          } else {
            casterName = otherPlayersRef.current.find(p => p.id === payload.actorId)?.name || 'Player';
          }
          addChatMessage('Combat', `${casterName} casts ${payload.spell.name} on cell [${payload.targetPos.x}, ${payload.targetPos.y}].`, 'combat');
          
          setTimeout(() => {
            const spellElement = payload.spell?.effects?.[0]?.element || 'neutral';
            applySpellEffects(payload.updates, spellElement);
          }, 300);
        }
      }
    } else if (event === 'battle_ready') {
      if (currentBattleLobbyRef.current && currentBattleLobbyRef.current.battleId === payload.battleId) {
        setCombatReadyPlayers(prev => ({
          ...prev,
          [payload.playerId]: payload.isReady,
        }));
      }
    } else if (event === 'mob_spawn') {
      if (payload.mapX === mapXRef.current && payload.mapY === mapYRef.current) {
        setWanderingMobs(prev => {
          if (prev.some(m => m.id === payload.mob.id)) return prev;
          const limit = (payload.mapX === 1 && payload.mapY === 1) ? 1 : 2;
          if (prev.length >= limit) return prev;
          
          if (mapGridRef.current && mapGridRef.current[payload.mob.x] && mapGridRef.current[payload.mob.x][payload.mob.y]) {
            mapGridRef.current[payload.mob.x][payload.mob.y].isObstacle = false;
            mapGridRef.current[payload.mob.x][payload.mob.y].walkable = true;
          }
          return [...prev, payload.mob];
        });
      }
    } else if (event === 'battle_end') {
      setActiveBattles(prev => prev.filter(b => b.battleId !== payload.battleId));
      if (currentBattleLobbyRef.current && currentBattleLobbyRef.current.battleId === payload.battleId) {
        setCombatResult({
          type: 'defeat',
          xp: 0,
          gold: 0,
          loot: [],
        });
        addChatMessage('System', 'The battle has ended or was disbanded by the host/player.', 'system', '#ef4444');
        setCurrentBattleLobby(null);
        setIsReady(false);
        setCombatPlayerOverrides({});
        setGameState('exploration');

        // Force presence update immediately so others see we returned
        trackPlayerPresence({
          ...currentSelfPlayer,
          x: explorationPos.x,
          y: explorationPos.y,
          isCombat: false,
          combatId: undefined,
        });
      }
    }
  }, [addChatMessage, triggerSpellVFX, applySpellEffects, totalAp, totalMp, advanceTurn, party, gameState, playerName, setCombatReadyPlayers, setWanderingMobs]);

  const handlePlayersChangeRef = useRef(handlePlayersChange);
  const handleBroadcastEventRef = useRef(handleBroadcastEvent);

  useEffect(() => {
    handlePlayersChangeRef.current = handlePlayersChange;
  }, [handlePlayersChange]);

  useEffect(() => {
    handleBroadcastEventRef.current = handleBroadcastEvent;
  }, [handleBroadcastEvent]);

  useEffect(() => {
    if (screen === 'game') {
      const classTemplate = CHARACTER_CLASSES[selectedClass];
      const selfPlayer: NetworkPlayer = {
        id: playerIdRef.current,
        name: playerName,
        className: selectedClass,
        avatar: classTemplate?.avatar || '🛡️',
        color: classTemplate?.color || '#ef4444',
        mapX,
        mapY,
        x: explorationPos.x,
        y: explorationPos.y,
        level,
        isCombat: gameState !== 'exploration',
      };

      const success = subscribeMultiplayer(
        selfPlayer,
        (players) => handlePlayersChangeRef.current(players),
        (event, payload) => handleBroadcastEventRef.current(event, payload)
      );
      if (success) {
        addChatMessage('System', '🌐 Connected to Astrub Multiplayer Realtime Server!', 'system', '#10b981');
      } else {
        addChatMessage('System', '⚠️ Supabase credentials missing. Solo Offline Mode enabled.', 'system', '#fbbf24');
      }

      return () => {
        unsubscribeMultiplayer();
        setIsPresenceSynced(false);
      };
    }
  }, [screen]);

  // Handle Victory screen confirm (adds loot, updates level)
  const confirmCombatResult = () => {
    const lobby = currentBattleLobby;
    const isHost = !lobby || lobby.creatorId === playerIdRef.current;
    const isRegularMapCombat = dungeonRoom === null;

    if (combatResult) {
      if (combatResult.type === 'victory') {
        const nextGold = gold + combatResult.gold;
        
        // Add items to bag
        const nextBag = [...bag];
        combatResult.loot.forEach(item => {
          const index = nextBag.findIndex(slot => slot.item.id === item.id);
          if (index !== -1) {
            nextBag[index] = { ...nextBag[index], quantity: nextBag[index].quantity + 1 };
          } else {
            nextBag.push({ item, quantity: 1 });
          }
        });

        // Quest progress update (Kills)
        const nextActiveQuests = { ...activeQuests };
        const gobballKills = monstersCombat.filter(m => m.type === 'gobball').length;
        if (gobballKills > 0 && nextActiveQuests.quest_gobballs !== undefined) {
          nextActiveQuests.quest_gobballs += gobballKills;
        }
        const bossKills = monstersCombat.filter(m => m.type === 'boss_gobball').length;
        if (bossKills > 0 && nextActiveQuests.quest_dungeon !== undefined) {
          nextActiveQuests.quest_dungeon += bossKills;
        }

        // XP progression
        let nextXp = xp + combatResult.xp;
        let nextLvl = level;
        let nextXpNeeded = xpNeeded;
        let leveledUp = false;
        const oldLvl = level;

        while (nextXp >= nextXpNeeded) {
          nextXp -= nextXpNeeded;
          nextLvl += 1;
          nextXpNeeded = Math.round(nextXpNeeded * 1.5);
          leveledUp = true;
        }

        const nextStatPoints = statPoints + (leveledUp ? (nextLvl - oldLvl) * 5 : 0);

        setGold(nextGold);
        setBag(nextBag);
        setActiveQuests(nextActiveQuests);
        setXp(nextXp);
        setLevel(nextLvl);
        setXpNeeded(nextXpNeeded);
        setStatPoints(nextStatPoints);

        if (leveledUp) {
          addChatMessage('System', `✨ LEVEL UP! You reached Level ${nextLvl}! Gained ${(nextLvl - oldLvl) * 5} stat capital points.`, 'system', '#fbbf24');
          const classSpells = CHARACTER_CLASSES[selectedClass]?.spells || [];
          const levelReqs = [1, 3, 6];
          const unlocked = classSpells.filter((_, idx) => {
            const req = levelReqs[idx] || 1;
            return req > oldLvl && req <= nextLvl;
          });
          
          setLevelUpPopup({
            oldLevel: oldLvl,
            newLevel: nextLvl,
            unlockedSpells: unlocked,
          });
          playLevelUpSFX();
        }

        // Save character immediately with overrides
        doSaveCharacter({
          level: nextLvl,
          xp: nextXp,
          xp_needed: nextXpNeeded,
          gold: nextGold,
          bag: serializeBag(nextBag),
          active_quests: nextActiveQuests,
          stat_points: nextStatPoints,
        });

      } else {
        // Defeat: lose 10% Gold, restore max HP, return to Astrub Square
        const nextGold = Math.max(0, Math.floor(gold * 0.9));
        setGold(nextGold);
        setDungeonRoom(null);
        setMapX(0);
        setMapY(0);
        loadMap(0, 0);

        doSaveCharacter({
          gold: nextGold,
          map_x: 0,
          map_y: 0,
        });
        addChatMessage('System', 'You were defeated! Safely returned to Astrub Square and lost 10% Kamas.', 'system', '#f87171');
      }
    }

    // Clean states & return to exploration
    const isVictorious = combatResult?.type === 'victory';
    setCombatResult(null);
    setMonstersCombat([]);
    setTurnOrder([]);
    setSelectedSpell(null);
    setCombatPlayerOverrides({});

    if (dungeonRoom !== null && isVictorious) {
      if (dungeonRoom === 3) {
        addChatMessage('System', '🏆 Congratulations! You have cleared all rooms of the Gobball Dungeon and defeated the Royal Gobball!', 'system', '#ca8a04');
        setDungeonRoom(null);
        setGameState('exploration');
        setMapX(0);
        setMapY(0);
        loadMap(0, 0);
      } else {
        const nextRoom = dungeonRoom + 1;
        loadDungeonRoom(nextRoom);
      }
    } else {
      setGameState('exploration');
    }

    if (isHost && currentBattleLobby) {
      broadcastEvent('battle_end', {
        battleId: currentBattleLobby.battleId,
      });
    }

    setCurrentBattleLobby(null);
    setIsReady(false);

    setCombatPlayer(prev => ({
      ...prev,
      hp: totalMaxHp,
      maxHp: totalMaxHp,
      ap: totalAp,
      mp: totalMp,
    }));

    // Trigger wandering mob respawn after delay if we are host/solo and it's exploration zone
    if (isHost && isRegularMapCombat && (!lobby || !lobby.battleId.includes('dungeon'))) {
      const currentMapX = mapX;
      const currentMapY = mapY;
      const respawnDelay = 8000 + Math.random() * 7000; // 8-15 seconds
      
      setTimeout(() => {
        setWanderingMobs(prev => {
          if (mapXRef.current !== currentMapX || mapYRef.current !== currentMapY || screenRef.current !== 'game') {
            return prev;
          }
          const limit = (currentMapX === 1 && currentMapY === 1) ? 1 : 2;
          if (prev.length >= limit) return prev;
          
          const newMob = spawnWanderingMob(currentMapX, currentMapY);
          
          if (mapGridRef.current && mapGridRef.current[newMob.x] && mapGridRef.current[newMob.x][newMob.y]) {
            mapGridRef.current[newMob.x][newMob.y].isObstacle = false;
            mapGridRef.current[newMob.x][newMob.y].walkable = true;
          }
          
          // Always broadcast to other players on the same map
          broadcastEvent('mob_spawn', { mapX: currentMapX, mapY: currentMapY, mob: newMob });
          return [...prev, newMob];
        });
      }, respawnDelay);
    }
  };

  // --- MONSTER AI TURN LOGIC INTERACTION ---
  useEffect(() => {
    const isMonsterTurn = combatTurn && combatTurn.startsWith('mob-inst');
    if (gameState !== 'combat' || !isMonsterTurn || isWalking) return;

    // Isolate AI execution to the host only
    const isHost = !currentBattleLobby || currentBattleLobby.creatorId === playerIdRef.current;
    if (!isHost) return;

    // AI is running
    const monster = monstersCombatRef.current.find(m => m.id === combatTurn);
    if (!monster || monster.hp <= 0) {
      // Monster is dead, end its turn
      handleEndTurn();
      return;
    }

    const timer = setTimeout(() => {
      // Get AI command
      const otherMonsters = monstersCombatRef.current
        .filter(m => m.id !== monster.id && m.hp > 0)
        .map(m => ({ x: m.x, y: m.y }));

      // Find all active target players in this battle (host and peers)
      const activePlayers: { id: string; x: number; y: number; hp: number }[] = [];
      if (combatPlayerRef.current.hp > 0) {
        activePlayers.push({
          id: playerIdRef.current,
          x: combatPlayerRef.current.x,
          y: combatPlayerRef.current.y,
          hp: combatPlayerRef.current.hp,
        });
      }
      if (currentBattleLobby) {
        otherPlayersRef.current.forEach(p => {
          const isInBattle = currentBattleLobby.playersList?.includes(p.id) || 
                             p.combatId === currentBattleLobby.battleId || 
                             (p as any).battleLobby?.battleId === currentBattleLobby.battleId;
          if (isInBattle) {
            const override = combatPlayerOverridesRef.current[p.id];
            const hp = override ? override.hp : (p as any).hp || 100;
            const x = override ? override.x : p.x;
            const y = override ? override.y : p.y;
            if (hp > 0) {
              activePlayers.push({ id: p.id, x, y, hp });
            }
          }
        });
      }

      // Find closest active player target
      let closestPlayer: { id: string; x: number; y: number; hp: number } | null = null;
      let minDist = Infinity;
      for (const p of activePlayers) {
        const dist = getDistance({ x: monster.x, y: monster.y }, { x: p.x, y: p.y });
        if (dist < minDist) {
          minDist = dist;
          closestPlayer = p;
        }
      }

      const targetPos = closestPlayer ? { x: closestPlayer.x, y: closestPlayer.y } : { x: combatPlayerRef.current.x, y: combatPlayerRef.current.y };

      const action = getMonsterAction(
        monster,
        targetPos,
        mapGridRef.current,
        otherMonsters,
        activePlayers.map(p => ({ x: p.x, y: p.y }))
      );

      if (action.type === 'move' && action.path && action.path.length > 0) {
        // Move monster along the path step-by-step
        const path = action.path;
        const mpCost = path.length;
        setIsWalking(true);

        // Broadcast movement if multiplayer
        if (currentBattleLobby) {
          broadcastEvent('battle_action', {
            battleId: currentBattleLobby.battleId,
            actorId: monster.id,
            type: 'move',
            path,
            tackled: false,
            apLoss: 0,
            mpLoss: 0,
          });
        }

        let stepIdx = 0;
        const walkInterval = setInterval(() => {
          const nextStep = path[stepIdx];

          setMonstersCombat(prev => prev.map(m => {
            if (m.id === monster.id) {
              return {
                ...m,
                x: nextStep.x,
                y: nextStep.y,
                mp: Math.max(0, m.mp - 1),
              };
            }
            return m;
          }));

          if (stepIdx === path.length - 1) {
            clearInterval(walkInterval);
            setIsWalking(false);
            // Step finished: schedule next AI action
            setAiTrigger(prev => prev + 1);
          }

          stepIdx++;
        }, 150);

        addChatMessage('Combat', `${monster.name} moves closer by ${mpCost} cells.`, 'combat');
      } else if (action.type === 'cast' && action.spell && action.targetPos) {
        const spell = action.spell;
        const targetPos = action.targetPos;
        
        // Deduct monster AP and update cooldowns
        setMonstersCombat(prev => prev.map(m => {
          if (m.id === monster.id) {
            const nextCd = { ...m.cooldowns };
            if (spell.cooldownMax > 0) {
              nextCd[spell.id] = spell.cooldownMax;
            }
            return {
              ...m,
              ap: m.ap - spell.apCost,
              cooldowns: nextCd,
            };
          }
          return m;
        }));

        // Cast spell projectile effect locally
        triggerSpellVFX(monster.x, monster.y, targetPos.x, targetPos.y, spell.color);
        addChatMessage('Combat', `${monster.name} casts ${spell.name} on cell [${targetPos.x}, ${targetPos.y}].`, 'combat');

        // Calculate updates for all entities in the targeted AoE cells
        const updates: any[] = [];
        const aoeCells = getAoECells(targetPos, { x: monster.x, y: monster.y }, spell.aoeType, spell.aoeSize);

        // A. Host player
        if (aoeCells.some(cell => cell.x === combatPlayerRef.current.x && cell.y === combatPlayerRef.current.y)) {
          const selfUpdates: any = { id: playerIdRef.current, type: 'player' };
          spell.effects.forEach(eff => {
            if (eff.type === 'damage') {
              const baseDamage = eff.value + Math.floor(Math.random() * ((eff.valueMax || eff.value) - eff.value + 1));
              const finalDamage = baseDamage;
              selfUpdates.hpDiff = -(selfUpdates.hpDiff ? Math.abs(selfUpdates.hpDiff) + finalDamage : finalDamage);
              selfUpdates.floatingText = `-${finalDamage} HP`;
              selfUpdates.floatingColor = '#ef4444';
              selfUpdates.chatLog = `You lose ${finalDamage} HP.`;
            }
          });
          if (selfUpdates.hpDiff) updates.push(selfUpdates);
        }

        // B. Peer players
        otherPlayers.forEach(p => {
          const isInBattle = currentBattleLobby?.playersList?.includes(p.id) || 
                             p.combatId === currentBattleLobby?.battleId || 
                             (p as any).battleLobby?.battleId === currentBattleLobby?.battleId;
          if (isInBattle && aoeCells.some(cell => cell.x === p.x && cell.y === p.y)) {
            const peerUpdates: any = { id: p.id, type: 'other_player' };
            spell.effects.forEach(eff => {
              if (eff.type === 'damage') {
                const baseDamage = eff.value + Math.floor(Math.random() * ((eff.valueMax || eff.value) - eff.value + 1));
                const finalDamage = baseDamage;
                peerUpdates.hpDiff = -(peerUpdates.hpDiff ? Math.abs(peerUpdates.hpDiff) + finalDamage : finalDamage);
                peerUpdates.floatingText = `-${finalDamage} HP`;
                peerUpdates.floatingColor = '#ef4444';
                peerUpdates.chatLog = `${p.name} loses ${finalDamage} HP.`;
              }
            });
            if (peerUpdates.hpDiff) updates.push(peerUpdates);
          }
        });

        // C. Monsters in combat
        monstersCombatRef.current.forEach(m => {
          if (m.hp > 0 && aoeCells.some(cell => cell.x === m.x && cell.y === m.y)) {
            const mobUpdates: any = { id: m.id, type: 'monster' };
            spell.effects.forEach(eff => {
              if (eff.type === 'damage') {
                const baseDamage = eff.value + Math.floor(Math.random() * ((eff.valueMax || eff.value) - eff.value + 1));
                const finalDamage = baseDamage;
                mobUpdates.hpDiff = -(mobUpdates.hpDiff ? Math.abs(mobUpdates.hpDiff) + finalDamage : finalDamage);
                mobUpdates.floatingText = `-${finalDamage} HP`;
                mobUpdates.floatingColor = '#ef4444';
                mobUpdates.chatLog = `${m.name} loses ${finalDamage} HP.`;
              }
            });
            if (mobUpdates.hpDiff) updates.push(mobUpdates);
          }
        });

        // Apply spell effects locally and broadcast to peers
        setTimeout(() => {
          const spellElement = spell.effects?.[0]?.element || 'neutral';
          applySpellEffects(updates, spellElement);

          if (currentBattleLobby) {
            broadcastEvent('battle_action', {
              battleId: currentBattleLobby.battleId,
              actorId: monster.id,
              type: 'spell',
              spell,
              casterPos: { x: monster.x, y: monster.y },
              targetPos: action.targetPos,
              updates,
            });
          }
          // Spell cast complete: schedule next AI action
          setAiTrigger(prev => prev + 1);
        }, 300);
      } else {
        // AI ends turn
        addChatMessage('Combat', `${monster.name} passes turn.`, 'combat');
        handleEndTurn();
      }
    }, 1200); // 1.2s delay for AI steps to make tactical flow readable and polished

    return () => clearTimeout(timer);
  }, [gameState, combatTurn, isWalking, aiTrigger, handleEndTurn, addChatMessage, triggerFloatingText, triggerSpellVFX, currentBattleLobby, applySpellEffects, otherPlayers]);

  const walkToAndInteract = (targetX: number, targetY: number, interaction: {
    type: 'battle_lobby' | 'npc' | 'well' | 'dungeon' | 'wheat';
    x: number;
    y: number;
    extra?: any;
  }) => {
    const adjacent = [
      { x: targetX + 1, y: targetY },
      { x: targetX - 1, y: targetY },
      { x: targetX, y: targetY + 1 },
      { x: targetX, y: targetY - 1 }
    ];

    const validNeighbors = adjacent.filter(pos => {
      if (pos.x < 0 || pos.x >= MAP_GRID_SIZE || pos.y < 0 || pos.y >= MAP_GRID_SIZE) return false;
      const cell = mapGrid[pos.x][pos.y];
      return cell.walkable && !cell.isObstacle;
    });

    if (validNeighbors.length === 0) {
      addChatMessage('System', 'Cannot find a path to walk closer.', 'system');
      return;
    }

    let shortestPath: Position[] | null = null;
    validNeighbors.forEach(pos => {
      const path = findPath(explorationPos, pos, mapGrid, []);
      if (path) {
        if (!shortestPath || path.length < shortestPath.length) {
          shortestPath = path;
        }
      }
    });

    if (!shortestPath) {
      addChatMessage('System', 'No clear path to reach that object.', 'system');
      return;
    }

    pendingInteractionRef.current = interaction;
    const actualPath = shortestPath as Position[];
    setActivePath(actualPath);
    
    setIsWalking(true);
    let stepIdx = 0;
    const walkInterval = setInterval(() => {
      const nextStep = actualPath[stepIdx];
      setExplorationPos(nextStep);

      const hitMob = wanderingMobs.find(mob => mob.x === nextStep.x && mob.y === nextStep.y);
      if (hitMob) {
        clearInterval(walkInterval);
        setIsWalking(false);
        pendingInteractionRef.current = null;
        handleInitiateCombat(hitMob);
        return;
      }

      if (activeShopNPC && getDistance(nextStep, activeShopNPC) <= 1) {
        setActivePanel('shop');
      }

      if (stepIdx === actualPath.length - 1) {
        clearInterval(walkInterval);
        setIsWalking(false);

        const currentInteract = pendingInteractionRef.current;
        pendingInteractionRef.current = null;

        if (currentInteract) {
          const finalDistance = getDistance(nextStep, { x: currentInteract.x, y: currentInteract.y });
          if (finalDistance <= 2) {
            if (currentInteract.type === 'battle_lobby') {
              handleJoinBattle(currentInteract.extra);
            } else if (currentInteract.type === 'npc') {
              setActiveNPCDialogue(true);
            } else if (currentInteract.type === 'well') {
              setCombatPlayer(prev => ({ ...prev, hp: totalMaxHp }));
              triggerFloatingText(nextStep.x, nextStep.y, 'Full Heal! ❤️', '#22c55e');
              addChatMessage('System', 'You drank well water and fully recovered your health!', 'system', '#10b981');
            } else if (currentInteract.type === 'dungeon') {
              handleEnterDungeon();
            } else if (currentInteract.type === 'wheat') {
              if (harvestedWheat.includes(`${currentInteract.x},${currentInteract.y}`)) {
                addChatMessage('System', 'This wheat stalk is currently regenerating.', 'system');
              } else {
                handleHarvestWheat(currentInteract.x, currentInteract.y);
              }
            }
          }
        }
        
        checkMapTransition(nextStep.x, nextStep.y);
      }

      stepIdx++;
    }, 120);
  };

  // --- GRID INTERACTION CELL CLICKED (WALK / PLACEMENT / CAST) ---
  const handleCellClick = (x: number, y: number) => {
    if (isWalking) return;
    const isMyTurn = combatTurn === 'player' || (playerIdRef.current && combatTurn === playerIdRef.current);

    // 0. Exploration Interactive Clicks
    if (gameState === 'exploration') {
      const distance = getDistance(explorationPos, { x, y });

      // Check battle lobby click first
      const clickedBattle = activeBattles.find(b => b.mapX === mapX && b.mapY === mapY && b.x === x && b.y === y);
      if (clickedBattle) {
        if (clickedBattle.hasStarted) {
          addChatMessage('System', 'This fight has already started, you cannot join it anymore.', 'system', '#ef4444');
          return;
        }
        if (distance <= 2) {
          handleJoinBattle(clickedBattle);
        } else {
          walkToAndInteract(x, y, { type: 'battle_lobby', x, y, extra: clickedBattle });
        }
        return;
      }

      // Check NPC (shifted by +5)
      const isNPC = mapX === 0 && mapY === 0 && x === 11 && y === 9;
      if (isNPC) {
        if (distance <= 2) {
          setActiveNPCDialogue(true);
        } else {
          walkToAndInteract(x, y, { type: 'npc', x, y });
        }
        return;
      }

      // Check Well (shifted by +5)
      const isWell = mapX === 0 && mapY === 0 && x === 10 && y === 10;
      if (isWell) {
        if (distance <= 2) {
          setCombatPlayer(prev => ({ ...prev, hp: totalMaxHp }));
          triggerFloatingText(explorationPos.x, explorationPos.y, 'Full Heal! ❤️', '#22c55e');
          addChatMessage('System', 'You drank well water and fully recovered your health!', 'system', '#10b981');
        } else {
          walkToAndInteract(x, y, { type: 'well', x, y });
        }
        return;
      }

      // Check Dungeon Gate (shifted by +5)
      const isDungeonGate = mapX === 1 && mapY === 1 && x === 10 && y === 7;
      if (isDungeonGate) {
        if (distance <= 2) {
          handleEnterDungeon();
        } else {
          walkToAndInteract(x, y, { type: 'dungeon', x, y });
        }
        return;
      }

      // Check Wheat (shifted by +5)
      const isWheat = (mapX === 0 && mapY === 1 && ((x === 7 && y === 8) || (x === 8 && y === 11) || (x === 12 && y === 9) || (x === 11 && y === 13))) ||
                      (mapX === 0 && mapY === 0 && ((x === 13 && y === 7) || (x === 14 && y === 7))) ||
                      (mapX === -1 && mapY === 0 && ((x === 9 && y === 9) || (x === 10 && y === 12) || (x === 7 && y === 13)));
      if (isWheat) {
        if (distance <= 2) {
          if (harvestedWheat.includes(`${x},${y}`)) {
            addChatMessage('System', 'This wheat stalk is currently regenerating.', 'system');
          } else {
            handleHarvestWheat(x, y);
          }
        } else {
          walkToAndInteract(x, y, { type: 'wheat', x, y });
        }
        return;
      }
    }

    // 1. Placement phase: click starting cells
    if (gameState === 'placement') {
      const isValidStart = placementCells.some(p => p.x === x && p.y === y);
      if (isValidStart) {
        setCombatPlayer(prev => ({ ...prev, x, y }));
      }
      return;
    }

    // 2. Active Spell target cast
    if (gameState === 'combat' && isMyTurn && selectedSpell) {
      const isValidTarget = validSpellTargets.some(p => p.x === x && p.y === y);
      if (isValidTarget) {
        handleCastSpell(selectedSpell, { x, y });
      } else {
        setSelectedSpell(null);
      }
      return;
    }

    // 3. Normal Walk/Move (Combat or Exploration)
    if (activePath.length > 0) {
      // Limit path steps by MP in combat
      const maxSteps = gameState === 'combat' ? combatPlayer.mp : activePath.length;
      if (maxSteps <= 0) return;

      const actualPath = activePath.slice(0, maxSteps);

      // Check transitions in exploration
      if (gameState === 'exploration') {
        pendingInteractionRef.current = null;
        setIsWalking(true);
        let stepIdx = 0;
        const walkInterval = setInterval(() => {
          const nextStep = actualPath[stepIdx];
          setExplorationPos(nextStep);

          // Broadcast real-time position update for multiplayer
          const classTemplate = CHARACTER_CLASSES[selectedClass];
          broadcastEvent('player_move', {
            playerId: playerIdRef.current,
            name: playerName,
            className: selectedClass,
            avatar: classTemplate?.avatar || '🛡️',
            color: classTemplate?.color || '#ef4444',
            level,
            mapX,
            mapY,
            x: nextStep.x,
            y: nextStep.y,
            isCombat: false,
          });

          // Check if player walked into a wandering mob
          const hitMob = wanderingMobs.find(mob => mob.x === nextStep.x && mob.y === nextStep.y);
          if (hitMob) {
            clearInterval(walkInterval);
            setIsWalking(false);
            handleInitiateCombat(hitMob);
            return;
          }

          // Check shop NPC
          if (activeShopNPC && getDistance(nextStep, activeShopNPC) <= 1) {
            setActivePanel('shop');
          }

          // Transition check at the end of path
          if (stepIdx === actualPath.length - 1) {
            clearInterval(walkInterval);
            setIsWalking(false);
            checkMapTransition(nextStep.x, nextStep.y);
          }

          stepIdx++;
        }, 120); // 120ms per step
      } else if (gameState === 'combat' && isMyTurn) {
        // Walk combat check tackle first
        const startPos = { x: combatPlayer.x, y: combatPlayer.y };
        const adjacentMonsters = monstersCombat.filter(m => getDistance(startPos, m) === 1 && m.hp > 0);
        let tackled = false;
        let apLoss = 0;
        let mpLoss = 0;

        if (adjacentMonsters.length > 0) {
          let highestMonsterAgility = 10;
          adjacentMonsters.forEach(m => {
            let mAgility = 10;
            if (m.type === 'tofu') mAgility = 25;
            if (m.type === 'boss_gobball') mAgility = 30;
            if (m.type === 'sunflower') mAgility = 12;
            if (mAgility > highestMonsterAgility) highestMonsterAgility = mAgility;
          });

          const playerAgility = baseStats.agility + gearStats.agility;
          const ratio = (playerAgility + 2) / (highestMonsterAgility + playerAgility + 4);

          if (ratio < 1.0) {
            tackled = true;
            apLoss = Math.floor(combatPlayer.ap * (1 - ratio));
            mpLoss = Math.floor(combatPlayer.mp * (1 - ratio));
          }
        }

        // Broadcast player movement if in multiplayer
        if (currentBattleLobby) {
          broadcastEvent('battle_action', {
            battleId: currentBattleLobby.battleId,
            actorId: playerIdRef.current,
            type: 'move',
            path: actualPath,
            tackled,
            apLoss,
            mpLoss,
          });
        }

        setIsWalking(true);
        let stepIdx = 0;
        const walkInterval = setInterval(() => {
          const nextStep = actualPath[stepIdx];
          
          setCombatPlayer(prev => ({
            ...prev,
            x: nextStep.x,
            y: nextStep.y,
            mp: prev.mp - 1, // Deduct 1 MP per step
          }));

          if (stepIdx === actualPath.length - 1) {
            clearInterval(walkInterval);
            setIsWalking(false);

            // Apply lock penalty at the end of path
            if (tackled && (apLoss > 0 || mpLoss > 0)) {
              setCombatPlayer(prev => ({
                ...prev,
                ap: Math.max(0, prev.ap - apLoss),
                mp: Math.max(0, prev.mp - mpLoss),
              }));
              triggerFloatingText(nextStep.x, nextStep.y, `Tackled! -${apLoss} AP -${mpLoss} MP`, '#f43f5e');
              addChatMessage('Combat', `⚠️ Tackled by adjacent enemy! Lost ${apLoss} AP and ${mpLoss} MP (Agility Dodge Check failed).`, 'combat', '#f43f5e');
            } else {
              addChatMessage('Combat', `You moved ${actualPath.length} cells. Remaining MP: ${combatPlayer.mp - actualPath.length}`, 'combat');
            }
          }

          stepIdx++;
        }, 150); // 150ms per step
      }
    }
  };

  // --- STAT CAPITAL ALLOCATIONS ---
  const handleAllocateStat = (statName: keyof BaseStats) => {
    if (statPoints <= 0) return;
    const nextStatPoints = statPoints - 1;
    const nextBaseStats = {
      ...baseStats,
      [statName]: baseStats[statName] + 1,
    };

    setStatPoints(nextStatPoints);
    setBaseStats(nextBaseStats);

    if (statName === 'vitality') {
      // Instant hp increase
      setCombatPlayer(prev => ({
        ...prev,
        hp: prev.hp + 2,
        maxHp: prev.maxHp + 2,
      }));
    }

    doSaveCharacter({
      stat_points: nextStatPoints,
      base_stats: nextBaseStats,
    });
  };

  // --- BAG EQUIPMENT INTERACTIONS ---
  const handleEquipItem = (item: Item) => {
    // Check level required
    if (level < item.levelRequired) {
      addChatMessage('System', `Requires Level ${item.levelRequired} to equip!`, 'system');
      return;
    }

    // Don't try to equip resources
    if (item.type === 'resource') return;

    const slot = item.type;
    const alreadyEquipped = equipment[slot];

    let nextBag = [...bag];
    
    // Remove item being equipped from bag
    const eqIdx = nextBag.findIndex(slotItem => slotItem.item.id === item.id);
    if (eqIdx !== -1) {
      if (nextBag[eqIdx].quantity > 1) {
        nextBag[eqIdx] = { ...nextBag[eqIdx], quantity: nextBag[eqIdx].quantity - 1 };
      } else {
        nextBag.splice(eqIdx, 1);
      }
    }

    // Return old equipped item to bag
    if (alreadyEquipped) {
      const oldIdx = nextBag.findIndex(slotItem => slotItem.item.id === alreadyEquipped.id);
      if (oldIdx !== -1) {
        nextBag[oldIdx] = { ...nextBag[oldIdx], quantity: nextBag[oldIdx].quantity + 1 };
      } else {
        nextBag.push({ item: alreadyEquipped, quantity: 1 });
      }
    }

    const nextEquipment = {
      ...equipment,
      [slot]: item,
    };

    setBag(nextBag);
    setEquipment(nextEquipment);
    addChatMessage('System', `Equipped ${item.name}.`, 'system');

    doSaveCharacter({
      equipment: serializeEquipment(nextEquipment),
      bag: serializeBag(nextBag),
    });
  };

  const handleUnequipItem = (type: string) => {
    const item = equipment[type];
    if (!item) return;

    const nextEquipment = {
      ...equipment,
      [type]: null,
    };

    const nextBag = [...bag];
    const index = nextBag.findIndex(slotItem => slotItem.item.id === item.id);
    if (index !== -1) {
      nextBag[index] = { ...nextBag[index], quantity: nextBag[index].quantity + 1 };
    } else {
      nextBag.push({ item, quantity: 1 });
    }

    setEquipment(nextEquipment);
    setBag(nextBag);
    addChatMessage('System', `Unequipped ${item.name}.`, 'system');

    doSaveCharacter({
      equipment: serializeEquipment(nextEquipment),
      bag: serializeBag(nextBag),
    });
  };

  // --- MERCHANT SHOP ACTIONS ---
  const handleBuyItem = (item: Item) => {
    if (gold < item.price) return;
    setGold(prev => prev - item.price);
    setBag(prev => {
      const nextBag = [...prev];
      const index = nextBag.findIndex(slotItem => slotItem.item.id === item.id);
      if (index !== -1) {
        nextBag[index].quantity += 1;
      } else {
        nextBag.push({ item, quantity: 1 });
      }
      return nextBag;
    });
    addChatMessage('System', `Bought ${item.name} for 💰 ${item.price} Kamas.`, 'system');
  };

  const handleSellItem = (itemId: string) => {
    setBag(prev => {
      const nextBag = [...prev];
      const index = nextBag.findIndex(slotItem => slotItem.item.id === itemId);
      if (index !== -1) {
        const item = nextBag[index].item;
        setGold(goldPrev => goldPrev + item.price);
        addChatMessage('System', `Sold ${item.name} for 💰 ${item.price} Kamas.`, 'system');

        if (nextBag[index].quantity > 1) {
          nextBag[index].quantity -= 1;
        } else {
          nextBag.splice(index, 1);
        }
      }
      return nextBag;
    });
  };

  // --- CORE UI ACTIONS ---
  const handleTogglePanel = (panelName: 'stats' | 'inventory' | 'shop' | 'quests' | 'social') => {
    setActivePanel(prev => prev === panelName ? null : panelName);
  };

  const handleResetStats = useCallback(() => {
    const allocatedPoints = Object.values(baseStats).reduce((sum, val) => sum + val, 0);
    if (allocatedPoints === 0) {
      addChatMessage('System', "No stat points allocated to reset.", 'system', '#fbbf24');
      return;
    }

    const resetStats = {
      vitality: 0,
      strength: 0,
      intelligence: 0,
      agility: 0,
      chance: 0,
      wisdom: 0,
    };
    const nextStatPoints = statPoints + allocatedPoints;

    setBaseStats(resetStats);
    setStatPoints(nextStatPoints);
    addChatMessage('System', `Your stats have been reset! Gained back ${allocatedPoints} stat points.`, 'system', '#10b981');

    doSaveCharacter({
      base_stats: resetStats,
      stat_points: nextStatPoints,
    });
  }, [baseStats, statPoints, addChatMessage, doSaveCharacter]);

  const handleInviteToGroup = useCallback((targetName: string) => {
    broadcastEvent('group_invite', { inviter: playerName, invitee: targetName });
    addChatMessage('System', `👥 Sent group invitation to ${targetName}.`, 'system', '#c084fc');
  }, [playerName]);

  const handleAcceptGroupInvite = useCallback((inviterName: string) => {
    setPartyInviteReceivedFrom(null);
    groupLastUpdatedRef.current = Date.now();
    broadcastEvent('group_accept', { inviter: inviterName, invitee: playerName });
    setParty(prev => Array.from(new Set([...prev, inviterName, playerName])));
  }, [playerName]);

  const handleLeaveGroup = useCallback(() => {
    broadcastEvent('group_leave', { member: playerName });
    setParty([]);
    addChatMessage('System', '👥 You have left the group.', 'system', '#f87171');
  }, [playerName]);

  const handleKickMember = useCallback((memberName: string) => {
    broadcastEvent('group_leave', { member: memberName });
    setParty(prev => {
      const next = prev.filter(m => m.toLowerCase() !== memberName.toLowerCase());
      if (next.length <= 1) return [];
      broadcastEvent('group_update', { members: next });
      return next;
    });
    addChatMessage('System', `👥 You kicked ${memberName} from the group.`, 'system', '#f87171');
  }, [addChatMessage]);

  const handleInvitePartyToCombat = useCallback(() => {
    if (!currentBattleLobby || party.length <= 1) return;
    const invitees = party.filter(m => m.toLowerCase() !== playerName.toLowerCase());
    
    setCombatInvitees(invitees);
    
    broadcastEvent('group_combat_invite', {
      battleId: currentBattleLobby.battleId,
      mapX,
      mapY,
      inviter: playerName,
      mobGroup: currentBattleLobby.mobGroup,
      invitees,
    });
    
    addChatMessage('Combat', `📢 Invited group members (${invitees.join(', ')}) to join your combat.`, 'combat', '#c084fc');
  }, [currentBattleLobby, party, playerName, mapX, mapY]);

  const handleAcceptCombatInvite = useCallback(() => {
    if (!combatInviteReceived) return;
    const { mapX: tx, mapY: ty, battleId, mobGroup } = combatInviteReceived;
    setCombatInviteReceived(null);

    if (mapX !== tx || mapY !== ty) {
      setMapX(tx);
      setMapY(ty);
      loadMap(tx, ty);
    }

    const hostPlayer = otherPlayers.find(p => p.name.toLowerCase() === combatInviteReceived.inviter.toLowerCase());
    const info = (hostPlayer as any)?.battleInfo || (hostPlayer as any)?.battleLobby;

    let activeLobby: NetworkBattle;
    if (info) {
      activeLobby = {
        battleId: info.battleId,
        creatorId: info.creatorId,
        creatorName: info.creatorName || combatInviteReceived.inviter,
        mapX: tx,
        mapY: ty,
        x: info.x,
        y: info.y,
        mobGroup: {
          id: `mob-${info.battleId}`,
          x: info.x,
          y: info.y,
          monsters: info.monsterKeys || [],
          level: (info.monsterKeys || []).reduce((acc: number, name: string) => acc + (name === 'boss_gobball' ? 12 : name === 'gobball' ? 5 : 2), 0),
          avatar: (info.monsterKeys || []).includes('boss_gobball') ? '👑🐑' : (info.monsterKeys || []).includes('gobball') ? '🐑' : '🐤',
        },
        playersList: [info.creatorId, playerIdRef.current],
      };
    } else {
      activeLobby = {
        battleId,
        creatorId: hostPlayer?.id || 'unknown',
        creatorName: combatInviteReceived.inviter,
        mapX: tx,
        mapY: ty,
        x: mobGroup.x,
        y: mobGroup.y,
        mobGroup,
        playersList: hostPlayer?.id ? [hostPlayer.id, playerIdRef.current] : [playerIdRef.current],
      };
    }

    handleJoinBattle(activeLobby);
  }, [combatInviteReceived, mapX, mapY, otherPlayers, loadMap, handleJoinBattle]);

  const handleDeclineCombatInvite = useCallback(() => {
    if (!combatInviteReceived) return;
    broadcastEvent('group_combat_decline', {
      battleId: combatInviteReceived.battleId,
      playerName: playerName,
    });
    setCombatInviteReceived(null);
  }, [combatInviteReceived, playerName]);

  const handleAddFriend = useCallback((name: string) => {
    if (name.toLowerCase() === playerName.toLowerCase()) {
      addChatMessage('System', "You cannot add yourself as a friend.", 'system', '#ef4444');
      return;
    }
    setFriends(prev => {
      if (prev.some(f => f.toLowerCase() === name.toLowerCase())) {
        addChatMessage('System', `${name} is already your friend.`, 'system', '#ef4444');
        return prev;
      }
      const updated = [...prev, name];
      addChatMessage('System', `${name} has been added to your friends list.`, 'system', '#10b981');
      setTimeout(() => {
        doSaveCharacter();
      }, 100);
      return updated;
    });
  }, [playerName, addChatMessage, doSaveCharacter]);

  const handleRemoveFriend = useCallback((name: string) => {
    setFriends(prev => {
      const updated = prev.filter(f => f.toLowerCase() !== name.toLowerCase());
      addChatMessage('System', `${name} has been removed from your friends list.`, 'system', '#f97316');
      setTimeout(() => {
        doSaveCharacter();
      }, 100);
      return updated;
    });
  }, [addChatMessage, doSaveCharacter]);

  const handleSendMessage = (text: string) => {
    addChatMessage(playerName, text, 'general', '#a855f7'); // purple user text
    broadcastEvent('chat', { sender: playerName, text, color: '#c084fc' });
  };

  const classTemplate = CHARACTER_CLASSES[selectedClass];

  const otherPlayersMapped = otherPlayers.map(p => {
    const override = combatPlayerOverrides[p.id];
    const classKey = (p.className || 'iop').toLowerCase();
    const baseClass = CHARACTER_CLASSES[classKey] || CHARACTER_CLASSES['iop'];
    const maxHp = baseClass ? baseClass.baseHp + p.level * 10 : 100;
    return {
      ...p,
      x: override ? override.x : p.x,
      y: override ? override.y : p.y,
      hp: override ? override.hp : maxHp,
      maxHp,
      ap: override ? override.ap : (baseClass?.baseAp || 6),
      mp: override ? override.mp : (baseClass?.baseMp || 3),
    };
  });

  const otherPlayersInBattle = useMemo(() => {
    return otherPlayersMapped.filter(p => {
      if (currentBattleLobby?.playersList?.includes(p.id)) return true;
      return p.combatId === currentBattleLobby?.battleId || 
             (p as any).battleLobby?.battleId === currentBattleLobby?.battleId;
    });
  }, [otherPlayersMapped, currentBattleLobby]);

  return (
    <div className="game-container">
      {/* SCREEN 0: LOGIN & REGISTRATION */}
      {screen === 'login' && (
        <div className="creation-screen">
          <div className="creation-box">
            <div style={{ textAlign: 'center', marginBottom: '15px' }}>
              <img src={logoImg} alt="Astrubian Tales Logo" style={{ maxWidth: '340px', width: '100%', height: 'auto', filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.6))' }} />
            </div>
            <h2 className="creation-title" style={{ fontSize: '1.3rem', color: '#f59e0b', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px', textAlign: 'center' }}>
              Account Login / Creation
            </h2>
            <p className="creation-subtitle" style={{ marginBottom: '20px', fontSize: '0.85rem' }}>
              Sign in to save your multiplayer character and presence, or create a new account!
            </p>

            <form onSubmit={handleSignIn} style={{ width: '100%' }}>
              <div className="input-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Mail size={14} /> Email Address
                </label>
                <input
                  type="email"
                  value={authEmail}
                  onChange={e => setAuthEmail(e.target.value)}
                  placeholder="name@domain.com"
                  required
                />
              </div>

              <div className="input-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Key size={14} /> Password
                </label>
                <input
                  type="password"
                  value={authPassword}
                  onChange={e => setAuthPassword(e.target.value)}
                  placeholder="Min. 6 characters..."
                  required
                />
              </div>

              {authError && (
                <div style={{ color: '#ef4444', fontSize: '0.85rem', marginBottom: '15px', fontWeight: 'bold', width: '100%', textAlign: 'center' }}>
                  ❌ {authError}
                </div>
              )}

              {authMessage && (
                <div style={{ color: '#10b981', fontSize: '0.85rem', marginBottom: '15px', fontWeight: 'bold', width: '100%', textAlign: 'center' }}>
                  ✉️ {authMessage}
                </div>
              )}

              <div style={{ display: 'flex', gap: '12px', width: '100%', marginBottom: '20px' }}>
                <button 
                  type="submit" 
                  disabled={authLoading}
                  className="create-submit-btn" 
                  style={{ flex: 1, padding: '12px', fontSize: '1rem' }}
                >
                  {authLoading ? 'Signing in...' : 'Sign In'}
                </button>
                <button 
                  type="button" 
                  onClick={handleSignUp}
                  disabled={authLoading}
                  className="create-submit-btn" 
                  style={{ flex: 1, padding: '12px', fontSize: '1rem', background: '#3b82f6', color: '#fff' }}
                >
                  Create Account
                </button>
              </div>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', width: '100%', margin: '10px 0 20px 0' }}>
              <div style={{ flex: 1, height: '1px', background: '#334155' }}></div>
              <span style={{ padding: '0 10px', fontSize: '0.75rem', color: '#475569', fontWeight: 'bold' }}>OR</span>
              <div style={{ flex: 1, height: '1px', background: '#334155' }}></div>
            </div>

            <button 
              type="button" 
              onClick={handlePlayAsGuest}
              className="create-submit-btn"
              style={{ padding: '12px', fontSize: '0.95rem', background: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', width: '100%' }}
            >
              Play as Guest (Online Multiplayer Enabled)
            </button>
            <p style={{ fontSize: '0.75rem', color: '#94a3b8', textAlign: 'center', marginTop: '8px', lineHeight: '1.4' }}>
              Play immediately! Online multiplayer features (realtime channels, guest-to-guest co-op battles, and global chat) are fully active and do not require email verification.
            </p>
          </div>
        </div>
      )}

      {/* SCREEN 1: CHARACTER SELECT CREATION */}
      {screen === 'creation' && (
        <div className="creation-screen">
          <div className="creation-box">
            <div style={{ textAlign: 'center', marginBottom: '10px' }}>
              <img src={logoImg} alt="Astrubian Tales" style={{ maxWidth: '350px', width: '100%', height: 'auto', filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.6))' }} />
            </div>
            <p className="creation-subtitle">Choose your tactical class and start your RPG adventure</p>

            {sessionUser ? (
              <div className="auth-status" style={{ fontSize: '0.85rem', color: '#94a3b8', margin: '-10px 0 20px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>Logged in as: <strong style={{ color: '#fbbf24' }}>{sessionUser.email}</strong></span>
                <span style={{ color: '#475569' }}>|</span>
                <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: '#f43f5e', cursor: 'pointer', padding: 0, textDecoration: 'underline', fontStyle: 'italic', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <LogOut size={12} /> Sign Out
                </button>
              </div>
            ) : (
              <div className="auth-status" style={{ fontSize: '0.85rem', color: '#94a3b8', margin: '-10px 0 20px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>Playing in <strong style={{ color: '#10b981' }}>Guest Mode</strong></span>
                <span style={{ color: '#475569' }}>|</span>
                <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', padding: 0, textDecoration: 'underline', fontStyle: 'italic', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  Back to Sign In
                </button>
              </div>
            )}

            {/* SAVED CHARACTERS SECTION */}
            {savedCharacters.length > 0 && (
              <div style={{ marginBottom: '24px', width: '100%' }}>
                <h3 style={{ color: '#fbbf24', fontSize: '0.9rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Shield size={16} /> Your Saved Characters
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {savedCharacters.map(char => {
                    const cls = CHARACTER_CLASSES[char.class_name];
                    return (
                      <button
                        key={char.id || char.name}
                        onClick={() => handleLoadCharacter(char)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '14px',
                          padding: '12px 16px',
                          background: 'rgba(30, 41, 59, 0.8)',
                          border: '2px solid #334155',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          color: '#e2e8f0',
                          textAlign: 'left',
                          transition: 'all 0.2s',
                          width: '100%',
                        }}
                        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#f59e0b'; (e.currentTarget as HTMLButtonElement).style.background = 'rgba(30, 41, 59, 1)'; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#334155'; (e.currentTarget as HTMLButtonElement).style.background = 'rgba(30, 41, 59, 0.8)'; }}
                      >
                        <div style={{ width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px', background: 'rgba(0,0,0,0.3)', border: `2px solid ${cls?.color || '#555'}`, flexShrink: 0 }}>
                          <img src={`/assets/${char.class_name}.png`} alt={char.class_name} style={{ maxHeight: '40px', maxWidth: '40px', objectFit: 'contain' }} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: '1rem', color: '#fff' }}>{char.name}</div>
                          <div style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                            <span style={{ color: cls?.color || '#ccc' }}>{cls?.name || char.class_name}</span>
                            <span>⭐ Level {char.level}</span>
                            <span>💰 {char.gold} Kamas</span>
                          </div>
                        </div>
                        <div style={{ color: '#10b981', fontSize: '0.8rem', fontWeight: 600, flexShrink: 0 }}>
                          ▶ Continue
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', width: '100%', margin: '20px 0 12px 0' }}>
                  <div style={{ flex: 1, height: '1px', background: '#334155' }}></div>
                  <span style={{ padding: '0 12px', fontSize: '0.75rem', color: '#475569', fontWeight: 'bold', textTransform: 'uppercase' }}>Or Create New</span>
                  <div style={{ flex: 1, height: '1px', background: '#334155' }}></div>
                </div>
              </div>
            )}

            {loadingChars && (
              <div style={{ textAlign: 'center', padding: '16px', color: '#94a3b8', fontSize: '0.9rem' }}>
                Loading saved characters...
              </div>
            )}

            <div className="input-group">
              <label>Hero Name</label>
              <input
                type="text"
                value={playerName}
                onChange={e => setPlayerName(e.target.value)}
                placeholder="Enter character name..."
                maxLength={14}
              />
            </div>

            <div className="class-selectors">
              {Object.entries(CHARACTER_CLASSES).map(([key, cls]) => (
                <button
                  key={key}
                  className={`class-card ${selectedClass === key ? 'active' : ''}`}
                  onClick={() => setSelectedClass(key)}
                  style={{ borderTopColor: cls.color }}
                >
                  <div className="class-avatar-select" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '64px', marginBottom: '8px' }}>
                    <img src={`/assets/${key}.png`} alt={cls.name} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} />
                  </div>
                  <div className="class-card-name">{cls.name}</div>
                  <p className="class-card-desc">{cls.description}</p>
                </button>
              ))}
            </div>

            <button className="create-submit-btn" onClick={handleCreateHero}>
              <Sparkles size={18} />
              <span>CREATE NEW CHARACTER</span>
            </button>

            {/* Background Music Control */}
            <div style={{
              position: 'fixed', bottom: '20px', left: '20px', zIndex: 10000,
              display: 'flex', alignItems: 'center', background: 'rgba(15, 23, 42, 0.9)',
              padding: '8px 16px', borderRadius: '24px', border: '1px solid #334155', gap: '10px'
            }}>
              <button
                onClick={toggleMusic}
                style={{
                  background: 'none', border: 'none', color: musicPlaying ? '#10b981' : '#64748b',
                  cursor: 'pointer', padding: '0', display: 'flex', alignItems: 'center',
                }}
                title={musicPlaying ? 'Mute music' : 'Play music'}
              >
                {musicPlaying ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </button>
              <input
                type="range" min="0" max="1" step="0.05"
                value={musicVolume}
                onChange={e => setMusicVolume(parseFloat(e.target.value))}
                style={{ width: '80px', accentColor: '#f59e0b', height: '4px', cursor: 'pointer' }}
              />
            </div>
          </div>
        </div>
      )}

      {/* SCREEN 2: GAME SCREEN CORE LAYOUT */}
      {screen === 'game' && (
        <div className="game-layout">
          {/* Settings gear button with toggleable music controls */}
          <div style={{ position: 'fixed', bottom: '110px', right: '10px', zIndex: 300 }}>
            {showSettingsPanel && (
              <div style={{
                position: 'absolute', bottom: '40px', right: '0',
                display: 'flex', alignItems: 'center', gap: '8px',
                background: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(8px)',
                padding: '8px 14px', borderRadius: '12px', border: '1px solid #334155',
                whiteSpace: 'nowrap' as const,
              }}>
                <button
                  onClick={toggleMusic}
                  style={{
                    background: 'none', border: 'none', color: musicPlaying ? '#10b981' : '#64748b',
                    cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center',
                  }}
                  title={musicPlaying ? 'Mute music' : 'Play music'}
                >
                  {musicPlaying ? <Volume2 size={16} /> : <VolumeX size={16} />}
                </button>
                <input
                  type="range" min="0" max="1" step="0.05"
                  value={musicVolume}
                  onChange={e => setMusicVolume(parseFloat(e.target.value))}
                  style={{ width: '60px', accentColor: '#f59e0b', height: '4px' }}
                />
              </div>
            )}
            <button
              onClick={() => setShowSettingsPanel(s => !s)}
              style={{
                background: showSettingsPanel ? 'rgba(99, 102, 241, 0.8)' : 'rgba(15, 23, 42, 0.85)',
                backdropFilter: 'blur(8px)',
                border: '1px solid #334155', borderRadius: '50%',
                width: '36px', height: '36px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: '#e2e8f0',
                transition: 'background 0.2s',
              }}
              title="Settings"
            >
              <Settings size={18} />
            </button>
          </div>

          {/* Main Visual Arena Grid */}
          <div className="arena-grid">
            <div className="game-canvas-area">
              <GameCanvas
                grid={mapGrid}
                player={{
                  x: gameState === 'combat' || gameState === 'placement' ? combatPlayer.x : explorationPos.x,
                  y: gameState === 'combat' || gameState === 'placement' ? combatPlayer.y : explorationPos.y,
                  hp: gameState === 'combat' ? combatPlayer.hp : totalMaxHp,
                  maxHp: totalMaxHp,
                  ap: gameState === 'combat' ? combatPlayer.ap : totalAp,
                  mp: gameState === 'combat' ? combatPlayer.mp : totalMp,
                  color: classTemplate?.color,
                  avatar: classTemplate?.avatar,
                  className: selectedClass,
                  name: playerName,
                }}
                monsters={monstersCombat}
                gameState={gameState}
                combatTurn={combatTurn}
                selectedSpell={selectedSpell}
                onCellClick={handleCellClick}
                hoveredCell={hoveredCell}
                setHoveredCell={setHoveredCell}
                placementCells={placementCells}
                activePath={activePath}
                validSpellTargets={validSpellTargets}
                floatingTexts={floatingTexts}
                spellVFXs={spellVFXs}
                otherPlayers={
                  gameState === 'exploration'
                    ? otherPlayersMapped.filter(p => 
                        !p.isCombat && 
                        !(currentBattleLobby?.playersList || []).includes(p.id) &&
                        !activeBattles.some(b => (b.playersList || []).includes(p.id) && b.mapX === mapX && b.mapY === mapY)
                      )
                    : otherPlayersMapped.filter(p => 
                        p.combatId === currentBattleLobby?.battleId || 
                        (p as any).battleLobby?.battleId === currentBattleLobby?.battleId ||
                        (currentBattleLobby?.playersList || []).includes(p.id)
                      )
                }
                activeBattles={activeBattles}
                playerMapX={mapX}
                playerMapY={mapY}
                harvestedWheat={harvestedWheat}
                completedQuests={completedQuests}
                wanderingMobs={wanderingMobs}
                localPlayerId={playerId}
                isWalking={isWalking}
                party={party}
                followedPlayerName={followedPlayerName}
              />
            </div>

            {/* Turn Timeline on Right side in combat */}
            {(gameState === 'combat' || gameState === 'placement') && (
              <div className="timeline-sidebar">
                <Timeline
                  player={{
                    hp: combatPlayer.hp,
                    maxHp: totalMaxHp,
                    ap: combatPlayer.ap,
                    mp: combatPlayer.mp,
                    className: selectedClass || 'player',
                    name: playerName,
                    avatar: classTemplate?.avatar || '👤',
                    color: classTemplate?.color || '#3b82f6',
                  }}
                  monsters={monstersCombat}
                  combatTurn={combatTurn}
                  turnOrder={turnOrder}
                  otherPlayersInBattle={otherPlayersInBattle}
                  localPlayerId={playerId}
                />
              </div>
            )}
          </div>

          {/* Floating UI Sheets/Modals */}
          {activePanel === 'stats' && (
            <div className="panel-overlay">
              <CharacterSheet
                player={{
                  className: playerName,
                  level,
                  xp,
                  xpNeeded,
                  hp: gameState === 'combat' ? combatPlayer.hp : totalMaxHp,
                  maxHp: totalMaxHp,
                  ap: totalAp,
                  mp: totalMp,
                  gold,
                  avatar: classTemplate?.avatar,
                  baseStats,
                  gearStats,
                  statPoints,
                }}
                onClose={() => setActivePanel(null)}
                onAllocateStat={handleAllocateStat}
                onResetStats={handleResetStats}
              />
            </div>
          )}

          {activePanel === 'inventory' && (
            <div className="panel-overlay">
              <Inventory
                bag={bag}
                equipment={equipment}
                onEquipItem={handleEquipItem}
                onUnequipItem={handleUnequipItem}
                onClose={() => setActivePanel(null)}
              />
            </div>
          )}

          {activePanel === 'shop' && (
            <div className="panel-overlay">
              <ShopPanel
                playerGold={gold}
                bag={bag}
                onBuyItem={handleBuyItem}
                onSellItem={handleSellItem}
                onClose={() => setActivePanel(null)}
              />
            </div>
          )}

          {activePanel === 'quests' && (
            <div className="panel-overlay">
              <QuestLog
                activeQuests={activeQuests}
                completedQuests={completedQuests}
                onClose={() => setActivePanel(null)}
              />
            </div>
          )}

          {activePanel === 'social' && (
            <div className="panel-overlay">
              <SocialPanel
                friends={friends}
                otherPlayers={otherPlayers}
                party={party}
                onAddFriend={handleAddFriend}
                onRemoveFriend={handleRemoveFriend}
                onInviteToGroup={handleInviteToGroup}
                onLeaveGroup={handleLeaveGroup}
                onClose={() => setActivePanel(null)}
              />
            </div>
          )}

          {/* NPC Dialogue Modal */}
          {activeNPCDialogue && (
            <div className="combat-result-modal">
              <div className="result-box" style={{ borderColor: '#a7f3d0', maxWidth: '420px', padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                  <span style={{ fontSize: '2.5rem' }}>🧙</span>
                  <div style={{ textAlign: 'left' }}>
                    <h3 style={{ margin: 0, color: '#fff', fontSize: '1.1rem', fontWeight: 'bold' }}>Astrub Citizen</h3>
                    <span style={{ fontSize: '0.75rem', color: '#10b981' }}>Astrub Guide & Quests</span>
                  </div>
                </div>

                <div style={{ color: '#cbd5e1', fontSize: '0.85rem', lineHeight: '1.5', marginBottom: '20px', textAlign: 'left', background: 'rgba(15, 23, 42, 0.4)', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
                  {getNPCDialogueText()}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {getNPCDialogueOptions()}
                  <button 
                    className="confirm-result-btn" 
                    style={{ margin: 0, background: '#475569', color: '#fff' }}
                    onClick={() => setActiveNPCDialogue(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Victory / Defeat Popup Dialog */}
          {combatResult && (
            <div className="combat-result-modal">
              <div className="result-box" style={{ borderColor: combatResult.type === 'victory' ? '#eab308' : '#ef4444' }}>
                <h2 className={combatResult.type}>
                  {combatResult.type === 'victory' ? '🏆 VICTORY!' : '💀 DEFEATED'}
                </h2>
                
                {combatResult.type === 'victory' ? (
                  <div className="rewards-list">
                    <p className="r-item">Experience Gained: <strong>+{combatResult.xp} XP</strong></p>
                    <p className="r-item">Kamas Found: <strong>💰 +{combatResult.gold}</strong></p>
                    {combatResult.loot.length > 0 && (
                      <div className="loot-items">
                        <p>Loot Dropped:</p>
                        <div className="loot-grid">
                          {combatResult.loot.map((lootItem, idx) => (
                            <span key={idx} className="loot-badge" title={lootItem.name}>
                              {lootItem.icon} {lootItem.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p>You fell in battle. Albert the Merchant rescued you and brought you back to Astrub Square. You lost 10% of your Kamas.</p>
                )}

                <button className="confirm-result-btn" onClick={confirmCombatResult}>
                  Return to Field
                </button>
              </div>
            </div>
          )}

          {/* Group & Combat Invitations Popups */}
          {partyInviteReceivedFrom && (
            <div className="combat-result-modal" style={{ zIndex: 9999 }}>
              <div className="result-box" style={{ borderColor: '#c084fc', maxWidth: '360px', padding: '24px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#fff', fontSize: '1.1rem', textAlign: 'center' }}>👥 Group Invitation</h3>
                <p style={{ color: '#cbd5e1', fontSize: '0.85rem', marginBottom: '20px', textAlign: 'center' }}>
                  <strong>{partyInviteReceivedFrom}</strong> has invited you to join their group!
                </p>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                  <button
                    className="confirm-result-btn"
                    onClick={() => handleAcceptGroupInvite(partyInviteReceivedFrom)}
                    style={{ background: '#10b981', margin: 0, padding: '8px 20px', height: 'auto', width: 'auto' }}
                  >
                    Accept
                  </button>
                  <button
                    className="confirm-result-btn"
                    onClick={() => setPartyInviteReceivedFrom(null)}
                    style={{ background: '#ef4444', margin: 0, padding: '8px 20px', height: 'auto', width: 'auto' }}
                  >
                    Decline
                  </button>
                </div>
              </div>
            </div>
          )}

          {combatInviteReceived && (
            <div className="combat-result-modal" style={{ zIndex: 9999 }}>
              <div className="result-box" style={{ borderColor: '#fbbf24', maxWidth: '380px', padding: '24px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#fff', fontSize: '1.1rem', textAlign: 'center' }}>⚔️ Combat Invitation</h3>
                <p style={{ color: '#cbd5e1', fontSize: '0.85rem', marginBottom: '20px', textAlign: 'center' }}>
                  Your group member <strong>{combatInviteReceived.inviter}</strong> invites you to join their combat in zone [{combatInviteReceived.mapX}, {combatInviteReceived.mapY}]!
                </p>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                  <button
                    className="confirm-result-btn"
                    onClick={() => handleAcceptCombatInvite()}
                    style={{ background: '#10b981', margin: 0, padding: '8px 20px', height: 'auto', width: 'auto' }}
                  >
                    Join Fight
                  </button>
                  <button
                    className="confirm-result-btn"
                    onClick={handleDeclineCombatInvite}
                    style={{ background: '#ef4444', margin: 0, padding: '8px 20px', height: 'auto', width: 'auto' }}
                  >
                    Decline
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Right-Hand Group Overlay Panel */}
          {gameState === 'exploration' && party.length > 0 && (
            <div className="group-overlay-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '6px' }}>
                <span style={{ fontWeight: 'bold', fontSize: '0.85rem', color: '#fbbf24' }}>👥 Group ({party.length})</span>
                <button
                  onClick={handleLeaveGroup}
                  style={{
                    background: 'rgba(239, 68, 68, 0.2)',
                    border: 'none',
                    borderRadius: '4px',
                    color: '#fca5a5',
                    fontSize: '0.7rem',
                    padding: '2px 6px',
                    cursor: 'pointer'
                  }}
                >
                  Leave
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '300px', overflowY: 'auto' }}>
                {party.map(member => {
                  const presence = otherPlayers.find(p => p.name.toLowerCase() === member.toLowerCase());
                  const isMe = member.toLowerCase() === playerName.toLowerCase();
                  const isOnline = isMe || !!presence;
                  const lvl = isMe ? level : (presence?.level || 1);
                  const mX = isMe ? mapX : (presence?.mapX ?? null);
                  const mY = isMe ? mapY : (presence?.mapY ?? null);
                  const avatar = isMe ? classTemplate?.avatar : (presence?.avatar || '👤');
                  const isLeader = party[0] === member;
                  const isFollowing = followedPlayerName === member;

                  return (
                    <div key={member} className={`group-member-card ${isLeader ? 'leader' : ''}`}>
                      <div className="group-member-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '1.1rem' }}>{avatar}</span>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span className="group-member-name" title={member} style={{ color: isMe ? '#fbbf24' : '#fff' }}>
                              {member}
                            </span>
                            <span style={{ fontSize: '0.65rem', color: '#94a3b8' }}>
                              Lvl {lvl}
                            </span>
                          </div>
                        </div>
                        <div className="group-member-actions">
                          {!isMe && isOnline && (
                            <button
                              className="group-action-btn"
                              onClick={() => setFollowedPlayerName(prev => prev === member ? null : member)}
                              title={isFollowing ? "Stop following" : "Follow on map"}
                              style={{ color: isFollowing ? '#fbbf24' : '#64748b', fontSize: '0.75rem' }}
                            >
                              🧭
                            </button>
                          )}
                          {!isMe && party[0] === playerName && (
                            <button
                              className="group-action-btn"
                              onClick={() => handleKickMember(member)}
                              title="Kick member"
                              style={{ color: '#ef4444', fontSize: '0.75rem' }}
                            >
                              ❌
                            </button>
                          )}
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px', fontSize: '0.7rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span style={{
                            display: 'inline-block',
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            background: isOnline ? '#10b981' : '#64748b'
                          }} />
                          <span style={{ color: isOnline ? '#10b981' : '#64748b' }}>
                            {isOnline ? 'Online' : 'Offline'}
                          </span>
                        </span>
                        {isOnline && mX !== null && mY !== null && (
                          <span style={{ color: '#94a3b8', fontWeight: '500' }}>
                            [{mX}, {mY}]
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Level Up Popup Overlay */}
          {levelUpPopup && (
            <div className="level-up-modal">
              <div className="level-up-box">
                <div className="level-up-glow" />
                <h2 className="level-up-title">Level Up!</h2>
                <div className="level-up-subtitle">Congratulations! You reached Level {levelUpPopup.newLevel}!</div>
                
                <div className="level-up-section">
                  <div className="level-up-section-title">Statistical Gains</div>
                  <div className="level-up-stat-item">
                    <span style={{ color: '#10b981' }}>❤️</span>
                    <span>Vitality (Max HP): <strong>+5 HP</strong></span>
                  </div>
                  <div className="level-up-stat-item">
                    <span style={{ color: '#fbbf24' }}>⭐</span>
                    <span>Stat Points: <strong>+5 Points</strong></span>
                  </div>
                </div>

                {levelUpPopup.unlockedSpells.length > 0 && (
                  <div className="level-up-section">
                    <div className="level-up-section-title">Spells Unlocked</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {levelUpPopup.unlockedSpells.map(spell => (
                        <div key={spell.id} className="level-up-spell-item">
                          <span style={{ fontSize: '1.5rem' }}>{spell.icon || '✨'}</span>
                          <div style={{ textAlign: 'left' }}>
                            <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#fff' }}>{spell.name}</div>
                            <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Cost: {spell.apCost} AP | Range: {spell.maxRange}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button 
                  className="confirm-result-btn"
                  style={{ position: 'relative', zIndex: 10, marginTop: '8px' }}
                  onClick={() => setLevelUpPopup(null)}
                >
                  Fermer
                </button>
              </div>
            </div>
          )}

          {/* Layout Bottom Area: Chat on Left, Controls in Middle/Right */}
          <div className="bottom-area">
            <div className="chat-area">
              <ChatWindow messages={chatMessages} onSendMessage={handleSendMessage} />
            </div>

            <div className="bottom-bar-area">
              <BottomBar
                player={{
                  hp: gameState === 'combat' ? combatPlayer.hp : totalMaxHp,
                  maxHp: totalMaxHp,
                  ap: gameState === 'combat' ? combatPlayer.ap : totalAp,
                  mp: gameState === 'combat' ? combatPlayer.mp : totalMp,
                  level,
                  xp,
                  xpNeeded,
                  gold,
                  className: playerName,
                }}
                spells={classTemplate?.spells || []}
                selectedSpell={selectedSpell}
                onSelectSpell={setSelectedSpell}
                gameState={gameState}
                combatTurn={combatTurn}
                cooldowns={combatCooldowns}
                onReady={handleReadyToFight}
                onEndTurn={() => handleEndTurn(true)}
                onAbandon={handleAbandonCombat}
                isReady={isReady}
                onToggleStats={() => handleTogglePanel('stats')}
                onToggleInventory={() => handleTogglePanel('inventory')}
                onToggleShop={() => handleTogglePanel('shop')}
                onToggleQuests={() => handleTogglePanel('quests')}
                onToggleSocial={() => handleTogglePanel('social')}
                onGroupInvite={handleInvitePartyToCombat}
                showGroupInviteButton={party.length > 1}
                activePanel={activePanel}
                combatTimer={combatTimer}
                placementTimer={placementTimer}
                localPlayerId={playerId}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
