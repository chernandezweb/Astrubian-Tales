// Pure, deterministic Dofus-style Tactical PvE Combat Engine.
import type { MonsterTemplate, ClassTemplate } from './types';
import {
  type ResolvedTacticalSpell,
  type ElementType,
  type MonsterRole,
  ELEMENT_COLORS,
  ELEMENT_EMOJI,
  buildMonsterTacticalProfile,
  resolveClassTacticalSpells,
} from './TacticalSpells';
import { type TacticalMapDef, type GridPos, generateTacticalMap } from './TacticalMaps';

export interface ActiveStatus {
  id: string;
  kind: 'poison' | 'shield' | 'buff' | 'debuff';
  label: string;
  emoji: string;
  stat?: 'damagePct' | 'ap' | 'mp' | 'dodge' | 'lock';
  value: number;
  element?: ElementType;
  remainingTurns: number;
}

export interface CombatEntity {
  id: string;
  name: string;
  team: 'player' | 'enemy';
  isPlayerHero: boolean;
  isSummon: boolean;
  summonOwnerId?: string;
  role: MonsterRole | 'hero' | 'support' | 'pusher';
  img?: string;
  avatar: string;
  color: string;
  level: number;
  pos: GridPos;
  hp: number;
  maxHp: number;
  shield: number;
  ap: number;
  maxAp: number;
  mp: number;
  maxMp: number;
  initiative: number;
  lock: number;
  dodge: number;
  stats: {
    strength: number;
    intelligence: number;
    agility: number;
    chance: number;
    wisdom: number;
    damage: number;
    critChance: number;
    frostResist?: number;
  };
  spells: ResolvedTacticalSpell[];
  cooldowns: Record<string, number>;
  castsThisTurn: Record<string, number>;
  statuses: ActiveStatus[];
  classId?: string;
  monsterTemplate?: MonsterTemplate & { isArchmonster?: boolean; isExplore?: boolean; stars?: number };
  alive: boolean;
}

export interface TacticalFloatEvent {
  id: number;
  pos: GridPos;
  text: string;
  color: string;
  isCrit?: boolean;
}

export interface TacticalCastVfx {
  id: number;
  from: GridPos;
  to: GridPos;
  aoeCells: GridPos[];
  color: string;
  emoji: string;
  kind: 'projectile' | 'aoe' | 'heal' | 'teleport';
  hitEntityIds: string[];
}

export interface TacticalLogEntry {
  id: number;
  round: number;
  text: string;
  color: string;
}

export type BattlePhase = 'placement' | 'active' | 'victory' | 'defeat';

export interface TacticalBattleState {
  id: string;
  phase: BattlePhase;
  map: TacticalMapDef;
  entities: CombatEntity[];
  turnOrder: string[];
  activeTurnIdx: number;
  round: number;
  turnsTakenByPlayer: number;
  playerTookDamage: boolean;
  spellsCastByPlayer: string[];
  log: TacticalLogEntry[];
  lastEvents: TacticalFloatEvent[];
  lastVfx: TacticalCastVfx | null;
  nextEventId: number;
  isDungeon: boolean;
  stars: number;
  enutrofGreedStacks: number;
}

export interface CreateBattleOptions {
  playerName: string;
  playerClass: ClassTemplate;
  playerLevel: number;
  playerCurrentHp: number;
  playerStats: {
    maxHp: number;
    ap: number;
    mp: number;
    strength: number;
    intelligence: number;
    agility: number;
    chance: number;
    wisdom: number;
    damage: number;
    critChance: number;
    frostResist?: number;
  };
  enemies: (MonsterTemplate & { isArchmonster?: boolean; isExplore?: boolean })[];
  isDungeon?: boolean;
  stars?: number;
  idolMonsterDamageBoostPct?: number;
  idolMonsterHpBoostPct?: number;
}

export function posKey(p: GridPos): string {
  return `${p.x},${p.y}`;
}

export function manhattanDist(a: GridPos, b: GridPos): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function isInBounds(map: TacticalMapDef, p: GridPos): boolean {
  return p.x >= 0 && p.x < map.width && p.y >= 0 && p.y < map.height;
}

export function buildOccupancyMap(state: TacticalBattleState): Map<string, CombatEntity> {
  const map = new Map<string, CombatEntity>();
  for (const e of state.entities) {
    if (e.alive) {
      map.set(posKey(e.pos), e);
    }
  }
  return map;
}

export function getEntityAt(
  state: TacticalBattleState,
  p: GridPos,
  occupancy?: Map<string, CombatEntity>
): CombatEntity | undefined {
  if (occupancy) {
    return occupancy.get(posKey(p));
  }
  return state.entities.find(e => e.alive && e.pos.x === p.x && e.pos.y === p.y);
}

export function getActiveEntity(state: TacticalBattleState): CombatEntity | undefined {
  const id = state.turnOrder[state.activeTurnIdx];
  return state.entities.find(e => e.id === id);
}

export function isCellWalkable(
  state: TacticalBattleState,
  p: GridPos,
  ignoreEntityId?: string,
  occupancy?: Map<string, CombatEntity>
): boolean {
  if (!isInBounds(state.map, p)) return false;
  if (state.map.tiles[p.y][p.x] !== 'floor') return false;
  const occ = getEntityAt(state, p, occupancy);
  if (occ && occ.id !== ignoreEntityId) return false;
  return true;
}

// Supercover Bresenham Line of Sight (blocks on 'obstacle' tiles and living entities)
export function hasLineOfSight(
  state: TacticalBattleState,
  from: GridPos,
  to: GridPos,
  occupancy?: Map<string, CombatEntity>
): boolean {
  if (from.x === to.x && from.y === to.y) return true;
  const occ = occupancy ?? buildOccupancyMap(state);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const steps = Math.max(Math.abs(dx), Math.abs(dy)) * 3;
  const visited = new Set<string>();

  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const cx = Math.round(from.x + dx * t);
    const cy = Math.round(from.y + dy * t);
    if ((cx === from.x && cy === from.y) || (cx === to.x && cy === to.y)) continue;
    const key = `${cx},${cy}`;
    if (visited.has(key)) continue;
    visited.add(key);

    if (!isInBounds(state.map, { x: cx, y: cy })) return false;
    if (state.map.tiles[cy][cx] === 'obstacle') return false;
    if (occ.has(key)) return false;
  }
  return true;
}

// BFS reachable cells within entity's remaining MP
export function getReachableCells(
  state: TacticalBattleState,
  entityId: string,
  occupancy?: Map<string, CombatEntity>
): Map<string, GridPos[]> {
  const entity = state.entities.find(e => e.id === entityId && e.alive);
  const paths = new Map<string, GridPos[]>();
  if (!entity || entity.mp <= 0) return paths;

  const occ = occupancy ?? buildOccupancyMap(state);
  const queue: { pos: GridPos; path: GridPos[] }[] = [{ pos: entity.pos, path: [] }];
  let head = 0;
  const visited = new Set<string>([posKey(entity.pos)]);
  const dirs: GridPos[] = [
    { x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 },
  ];

  while (head < queue.length) {
    const cur = queue[head++];
    if (cur.path.length >= entity.mp) continue;

    for (const d of dirs) {
      const next: GridPos = { x: cur.pos.x + d.x, y: cur.pos.y + d.y };
      const key = posKey(next);
      if (visited.has(key)) continue;
      if (!isCellWalkable(state, next, undefined, occ)) continue;

      const nextPath = [...cur.path, next];
      visited.add(key);
      paths.set(key, nextPath);
      queue.push({ pos: next, path: nextPath });
    }
  }

  return paths;
}

// Effective dynamic stats including active buffs/debuffs
export function getEffectiveLock(e: CombatEntity): number {
  const bonus = e.statuses
    .filter(s => s.stat === 'lock')
    .reduce((acc, s) => acc + s.value, 0);
  return Math.max(0, e.lock + bonus);
}

export function getEffectiveDodge(e: CombatEntity): number {
  const bonus = e.statuses
    .filter(s => s.stat === 'dodge')
    .reduce((acc, s) => acc + s.value, 0);
  return Math.max(0, e.dodge + bonus);
}

export function getEffectiveDamagePct(e: CombatEntity): number {
  let pct = e.statuses
    .filter(s => s.stat === 'damagePct')
    .reduce((acc, s) => acc + s.value, 0);

  // Sacrier Berserk passive: up to +45% damage as HP drops
  if (e.classId === 'sacrier') {
    const missingPct = 1 - e.hp / Math.max(1, e.maxHp);
    pct += Math.round(missingPct * 45);
  }
  return pct;
}

// Dofus Tackle / Dodge penalty when moving out of an enemy's adjacent cell
export function computeTacklePenalty(
  state: TacticalBattleState,
  mover: CombatEntity
): { apLoss: number; mpLoss: number; tacklers: string[] } {
  const adjEnemies = state.entities.filter(
    e => e.alive && e.team !== mover.team && manhattanDist(e.pos, mover.pos) === 1
  );
  if (adjEnemies.length === 0) return { apLoss: 0, mpLoss: 0, tacklers: [] };

  const moverDodge = getEffectiveDodge(mover);
  let totalRatio = 1;
  const tacklers: string[] = [];

  for (const enemy of adjEnemies) {
    const enemyLock = getEffectiveLock(enemy);
    if (enemyLock > moverDodge) {
      // Authentic Dofus-inspired dodge formula
      const ratio = (moverDodge + 2) / (2 * (enemyLock + 2));
      totalRatio *= Math.min(1, Math.max(0.15, ratio * 2));
      tacklers.push(enemy.name);
    }
  }

  if (tacklers.length === 0 || totalRatio >= 0.99) {
    return { apLoss: 0, mpLoss: 0, tacklers: [] };
  }

  const lossFraction = 1 - totalRatio;
  const apLoss = Math.min(mover.ap, Math.max(1, Math.floor(mover.maxAp * lossFraction * 0.45)));
  const mpLoss = Math.min(mover.mp, Math.max(1, Math.floor(mover.maxMp * lossFraction * 0.5)));
  return { apLoss, mpLoss, tacklers };
}

export function canCastSpell(
  state: TacticalBattleState,
  caster: CombatEntity,
  spell: ResolvedTacticalSpell
): { ok: boolean; reason?: string } {
  if (state.phase !== 'active') return { ok: false, reason: 'Battle not active' };
  if (caster.ap < spell.apCost) return { ok: false, reason: `Needs ${spell.apCost} AP` };
  const cd = caster.cooldowns[spell.id] || 0;
  if (cd > 0) return { ok: false, reason: `Cooldown: ${cd}t` };
  const casts = caster.castsThisTurn[spell.id] || 0;
  if (casts >= spell.maxCastsPerTurn) return { ok: false, reason: `Max ${spell.maxCastsPerTurn}/turn` };
  return { ok: true };
}

export function isValidSpellTargetCell(
  state: TacticalBattleState,
  caster: CombatEntity,
  spell: ResolvedTacticalSpell,
  target: GridPos,
  occupancy?: Map<string, CombatEntity>
): boolean {
  if (!isInBounds(state.map, target)) return false;
  const dist = manhattanDist(caster.pos, target);
  if (dist < spell.minRange || dist > spell.maxRange) return false;
  if (spell.castInLine && caster.pos.x !== target.x && caster.pos.y !== target.y) return false;

  const terrain = state.map.tiles[target.y][target.x];
  if (terrain === 'obstacle') return false;
  if (spell.targetType === 'empty' && (terrain !== 'floor' || getEntityAt(state, target, occupancy))) return false;
  if (spell.targetType === 'self' && (target.x !== caster.pos.x || target.y !== caster.pos.y)) return false;

  if (spell.lineOfSight && !hasLineOfSight(state, caster.pos, target, occupancy)) return false;
  return true;
}

export function getValidSpellCells(
  state: TacticalBattleState,
  caster: CombatEntity,
  spell: ResolvedTacticalSpell
): GridPos[] {
  const occ = buildOccupancyMap(state);
  const cells: GridPos[] = [];
  for (let y = 0; y < state.map.height; y++) {
    for (let x = 0; x < state.map.width; x++) {
      const p = { x, y };
      if (isValidSpellTargetCell(state, caster, spell, p, occ)) {
        cells.push(p);
      }
    }
  }
  return cells;
}

export function getSpellAoECells(
  map: TacticalMapDef,
  casterPos: GridPos,
  targetPos: GridPos,
  spell: ResolvedTacticalSpell
): GridPos[] {
  const { shape, size } = spell.aoe;
  const out: GridPos[] = [];
  const pushIfValid = (p: GridPos) => {
    if (isInBounds(map, p) && map.tiles[p.y][p.x] !== 'obstacle') out.push(p);
  };

  if (shape === 'single' || size <= 0) {
    pushIfValid(targetPos);
    return out;
  }

  if (shape === 'cross') {
    pushIfValid(targetPos);
    for (let i = 1; i <= size; i++) {
      pushIfValid({ x: targetPos.x + i, y: targetPos.y });
      pushIfValid({ x: targetPos.x - i, y: targetPos.y });
      pushIfValid({ x: targetPos.x, y: targetPos.y + i });
      pushIfValid({ x: targetPos.x, y: targetPos.y - i });
    }
    return out;
  }

  if (shape === 'circle') {
    for (let dy = -size; dy <= size; dy++) {
      for (let dx = -size; dx <= size; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= size) {
          pushIfValid({ x: targetPos.x + dx, y: targetPos.y + dy });
        }
      }
    }
    return out;
  }

  if (shape === 'ring') {
    for (let dy = -size; dy <= size; dy++) {
      for (let dx = -size; dx <= size; dx++) {
        if (Math.abs(dx) + Math.abs(dy) === size) {
          pushIfValid({ x: targetPos.x + dx, y: targetPos.y + dy });
        }
      }
    }
    return out;
  }

  if (shape === 'line') {
    const dx = Math.sign(targetPos.x - casterPos.x);
    const dy = Math.sign(targetPos.y - casterPos.y);
    const stepX = dx !== 0 ? dx : (dy === 0 ? 1 : 0);
    const stepY = dx !== 0 ? 0 : dy;
    for (let i = 0; i < size; i++) {
      pushIfValid({ x: targetPos.x + stepX * i, y: targetPos.y + stepY * i });
    }
    return out;
  }

  pushIfValid(targetPos);
  return out;
}

// ================= BATTLE CREATION =================

export function createTacticalBattle(opts: CreateBattleOptions): TacticalBattleState {
  const leadEnemy = opts.enemies[0];
  const map = generateTacticalMap(leadEnemy.type, Boolean(opts.isDungeon));

  const playerSpells = resolveClassTacticalSpells(
    opts.playerClass.spells,
    opts.playerLevel,
    opts.playerStats.damage
  );

  const playerInit =
    100 +
    opts.playerStats.agility +
    opts.playerStats.intelligence +
    opts.playerStats.chance +
    opts.playerStats.strength +
    opts.playerLevel * 5;

  const playerLock = Math.floor(opts.playerStats.agility / 10) + (opts.playerClass.id === 'sacrier' || opts.playerClass.id === 'iop' ? 6 : 2);
  const playerDodge = Math.floor(opts.playerStats.agility / 10) + (opts.playerClass.id === 'cra' || opts.playerClass.id === 'enutrof' ? 6 : 2);

  const hero: CombatEntity = {
    id: 'player_hero',
    name: opts.playerName || opts.playerClass.name,
    team: 'player',
    isPlayerHero: true,
    isSummon: false,
    role: 'hero',
    img: opts.playerClass.img,
    avatar: opts.playerClass.avatar,
    color: opts.playerClass.color,
    level: opts.playerLevel,
    pos: map.playerSpawns[0] || { x: 1, y: 5 },
    hp: Math.max(1, Math.min(opts.playerStats.maxHp, opts.playerCurrentHp)),
    maxHp: Math.max(1, opts.playerStats.maxHp),
    shield: 0,
    ap: Math.max(6, opts.playerStats.ap),
    maxAp: Math.max(6, opts.playerStats.ap),
    mp: Math.max(3, opts.playerStats.mp),
    maxMp: Math.max(3, opts.playerStats.mp),
    initiative: playerInit,
    lock: playerLock,
    dodge: playerDodge,
    stats: {
      strength: opts.playerStats.strength,
      intelligence: opts.playerStats.intelligence,
      agility: opts.playerStats.agility,
      chance: opts.playerStats.chance,
      wisdom: opts.playerStats.wisdom,
      damage: opts.playerStats.damage,
      critChance: opts.playerStats.critChance,
      frostResist: opts.playerStats.frostResist || 0,
    },
    spells: playerSpells,
    cooldowns: {},
    castsThisTurn: {},
    statuses: [],
    classId: opts.playerClass.id,
    alive: true,
  };

  const dmgBoost = 1 + (opts.idolMonsterDamageBoostPct || 0) / 100;
  const hpBoost = 1 + (opts.idolMonsterHpBoostPct || 0) / 100;

  const enemyEntities: CombatEntity[] = opts.enemies.map((mob, idx) => {
    const profile = buildMonsterTacticalProfile(mob, Boolean(mob.isArchmonster || opts.isDungeon));
    const spawn = map.enemySpawns[idx % map.enemySpawns.length] || { x: 9, y: Math.min(10, 3 + idx * 2) };
    const scaledHp = Math.max(10, Math.round(mob.maxHp * hpBoost));
    const scaledSpells = profile.spells.map(sp => ({
      ...sp,
      damageMin: Math.max(1, Math.round(sp.damageMin * dmgBoost)),
      damageMax: Math.max(2, Math.round(sp.damageMax * dmgBoost)),
    }));

    return {
      id: `enemy_${idx}_${mob.type}`,
      name: opts.enemies.length > 1 ? `${mob.name} #${idx + 1}` : mob.name,
      team: 'enemy',
      isPlayerHero: false,
      isSummon: false,
      role: profile.role,
      img: mob.img,
      avatar: mob.avatar,
      color: mob.color,
      level: mob.level,
      pos: { ...spawn },
      hp: scaledHp,
      maxHp: scaledHp,
      shield: 0,
      ap: profile.ap,
      maxAp: profile.ap,
      mp: profile.mp,
      maxMp: profile.mp,
      initiative: profile.initiative - idx * 3,
      lock: profile.lock,
      dodge: profile.dodge,
      stats: {
        strength: mob.level * 2,
        intelligence: mob.level * 2,
        agility: mob.level * 2,
        chance: mob.level * 2,
        wisdom: mob.level * 2,
        damage: 0,
        critChance: 0.1,
      },
      spells: scaledSpells,
      cooldowns: {},
      castsThisTurn: {},
      statuses: [],
      monsterTemplate: { ...mob, stars: opts.stars || 0 },
      alive: true,
    };
  });

  const entities = [hero, ...enemyEntities];
  // Initiative turn order (player goes first on tie)
  const turnOrder = [...entities]
    .sort((a, b) => (b.initiative !== a.initiative ? b.initiative - a.initiative : a.isPlayerHero ? -1 : 1))
    .map(e => e.id);

  return {
    id: `battle_${Date.now()}`,
    phase: 'placement',
    map,
    entities,
    turnOrder,
    activeTurnIdx: 0,
    round: 1,
    turnsTakenByPlayer: 0,
    playerTookDamage: false,
    spellsCastByPlayer: [],
    log: [
      {
        id: 1,
        round: 0,
        text: `⚔️ Placement Phase! Click a blue cell to position ${hero.name}, then press Ready.`,
        color: '#38bdf8',
      },
    ],
    lastEvents: [],
    lastVfx: null,
    nextEventId: 2,
    isDungeon: Boolean(opts.isDungeon),
    stars: opts.stars || 0,
    enutrofGreedStacks: 0,
  };
}

// ================= STATE MUTATION HELPERS (IMMUTABLE CLONE) =================

function cloneState(state: TacticalBattleState): TacticalBattleState {
  return {
    ...state,
    entities: state.entities.map(e => ({
      ...e,
      pos: { ...e.pos },
      cooldowns: { ...e.cooldowns },
      castsThisTurn: { ...e.castsThisTurn },
      statuses: e.statuses.map(s => ({ ...s })),
    })),
    turnOrder: [...state.turnOrder],
    spellsCastByPlayer: [...state.spellsCastByPlayer],
    log: [...state.log],
    lastEvents: [],
    lastVfx: null,
  };
}

function pushLog(state: TacticalBattleState, text: string, color: string = '#cbd5e1') {
  state.log.push({ id: state.nextEventId++, round: state.round, text, color });
  if (state.log.length > 60) state.log.shift();
}

function pushFloat(state: TacticalBattleState, pos: GridPos, text: string, color: string, isCrit?: boolean) {
  state.lastEvents.push({ id: state.nextEventId++, pos: { ...pos }, text, color, isCrit });
}

function checkBattleOutcome(state: TacticalBattleState) {
  const hero = state.entities.find(e => e.isPlayerHero);
  const enemiesAlive = state.entities.some(e => e.team === 'enemy' && e.alive);
  if (!hero || !hero.alive) {
    state.phase = 'defeat';
    pushLog(state, `💀 ${hero?.name || 'Hero'} was defeated in tactical combat!`, '#ef4444');
  } else if (!enemiesAlive) {
    state.phase = 'victory';
    pushLog(state, `🏆 VICTORY! All enemies have been vanquished in ${state.round} rounds!`, '#fbbf24');
  }
}

function applyDamageToEntity(
  state: TacticalBattleState,
  target: CombatEntity,
  rawDmg: number,
  color: string,
  labelSuffix: string = '',
  isCrit: boolean = false
): number {
  if (!target.alive || rawDmg <= 0) return 0;
  let dmg = Math.max(1, Math.round(rawDmg));

  // Shield absorption first
  if (target.shield > 0) {
    const absorbed = Math.min(target.shield, dmg);
    target.shield -= absorbed;
    dmg -= absorbed;
    if (absorbed > 0) {
      pushFloat(state, target.pos, `🛡️ -${absorbed}`, '#38bdf8');
    }
  }

  if (dmg > 0) {
    target.hp = Math.max(0, target.hp - dmg);
    if (target.isPlayerHero) state.playerTookDamage = true;
    pushFloat(state, target.pos, `-${dmg}${labelSuffix}`, color, isCrit);
    if (target.hp <= 0) {
      target.alive = false;
      pushLog(state, `☠️ ${target.name} has been defeated!`, '#f87171');
      // If a summoner dies, their summons vanish too
      state.entities.forEach(s => {
        if (s.isSummon && s.summonOwnerId === target.id && s.alive) {
          s.alive = false;
          s.hp = 0;
        }
      });
    }
  }

  return dmg;
}

// ================= PLACEMENT & TURN TRANSITIONS =================

export function movePlayerPlacement(state: TacticalBattleState, targetPos: GridPos): TacticalBattleState {
  if (state.phase !== 'placement') return state;
  const isValidSpawn = state.map.playerSpawns.some(p => p.x === targetPos.x && p.y === targetPos.y);
  if (!isValidSpawn) return state;

  const next = cloneState(state);
  const hero = next.entities.find(e => e.isPlayerHero);
  if (hero) {
    hero.pos = { ...targetPos };
  }
  return next;
}

export function startBattle(state: TacticalBattleState): TacticalBattleState {
  if (state.phase !== 'placement') return state;
  const next = cloneState(state);
  next.phase = 'active';
  next.round = 1;
  next.activeTurnIdx = 0;
  const first = getActiveEntity(next);
  pushLog(next, `🔔 Battle started! Round 1 — ${first?.name}'s turn.`, '#fbbf24');
  return next;
}

// ================= MOVEMENT =================

export function executeMove(
  state: TacticalBattleState,
  entityId: string,
  path: GridPos[]
): TacticalBattleState {
  if (state.phase !== 'active' || path.length === 0) return state;
  const next = cloneState(state);
  const mover = next.entities.find(e => e.id === entityId && e.alive);
  if (!mover) return state;

  // Check Tackle when leaving starting cell
  const tackle = computeTacklePenalty(next, mover);
  let effectivePath = path;

  if (tackle.apLoss > 0 || tackle.mpLoss > 0) {
    mover.ap = Math.max(0, mover.ap - tackle.apLoss);
    mover.mp = Math.max(0, mover.mp - tackle.mpLoss);
    pushFloat(next, mover.pos, `🔒 TACKLED! -${tackle.apLoss}AP -${tackle.mpLoss}MP`, '#f59e0b');
    pushLog(
      next,
      `🔒 ${mover.name} was tackled by ${tackle.tacklers.join(', ')} (-${tackle.apLoss} AP, -${tackle.mpLoss} MP)!`,
      '#f59e0b'
    );
    if (mover.mp <= 0) {
      return next;
    }
    effectivePath = path.slice(0, mover.mp);
  }

  if (effectivePath.length === 0 || effectivePath.length > mover.mp) return next;
  const dest = effectivePath[effectivePath.length - 1];
  if (!isCellWalkable(next, dest, mover.id)) return next;

  mover.pos = { ...dest };
  mover.mp = Math.max(0, mover.mp - effectivePath.length);
  return next;
}

// ================= PUSH / PULL PHYSICS =================

function applyPushOrPull(
  state: TacticalBattleState,
  caster: CombatEntity,
  target: CombatEntity,
  cells: number,
  isPull: boolean
) {
  if (!target.alive || cells <= 0) return;
  const rawDx = target.pos.x - caster.pos.x;
  const rawDy = target.pos.y - caster.pos.y;
  let stepX = 0;
  let stepY = 0;
  if (Math.abs(rawDx) >= Math.abs(rawDy)) {
    stepX = Math.sign(rawDx) * (isPull ? -1 : 1);
  } else {
    stepY = Math.sign(rawDy) * (isPull ? -1 : 1);
  }
  if (stepX === 0 && stepY === 0) return;

  let remaining = cells;
  while (remaining > 0) {
    const nextPos: GridPos = { x: target.pos.x + stepX, y: target.pos.y + stepY };
    if (!isInBounds(state.map, nextPos) || state.map.tiles[nextPos.y][nextPos.x] !== 'floor') {
      // Wall/obstacle collision! (Pushback only deals collision damage)
      if (!isPull) {
        const collisionDmg = Math.round(remaining * (8 + caster.level * 0.45));
        pushLog(state, `💥 ${target.name} slammed into a wall for ${collisionDmg} pushback damage!`, '#f97316');
        applyDamageToEntity(state, target, collisionDmg, '#f97316', ' 💥');
      }
      break;
    }

    const blocker = getEntityAt(state, nextPos);
    if (blocker) {
      if (!isPull) {
        const collisionDmg = Math.round(remaining * (8 + caster.level * 0.45));
        const splashDmg = Math.round(collisionDmg * 0.5);
        pushLog(
          state,
          `💥 ${target.name} collided with ${blocker.name} (${collisionDmg} / ${splashDmg} pushback dmg)!`,
          '#f97316'
        );
        applyDamageToEntity(state, target, collisionDmg, '#f97316', ' 💥');
        applyDamageToEntity(state, blocker, splashDmg, '#fb923c', ' 💥');
      }
      break;
    }

    target.pos = nextPos;
    remaining--;
  }
}

// ================= SPELL CASTING =================

export function executeCastSpell(
  state: TacticalBattleState,
  casterId: string,
  spell: ResolvedTacticalSpell,
  targetPos: GridPos
): TacticalBattleState {
  const casterCheck = state.entities.find(e => e.id === casterId && e.alive);
  if (!casterCheck) return state;
  if (!canCastSpell(state, casterCheck, spell).ok) return state;
  if (!isValidSpellTargetCell(state, casterCheck, spell, targetPos)) return state;

  const next = cloneState(state);
  const caster = next.entities.find(e => e.id === casterId && e.alive)!;

  caster.ap = Math.max(0, caster.ap - spell.apCost);
  caster.castsThisTurn[spell.id] = (caster.castsThisTurn[spell.id] || 0) + 1;
  if (spell.cooldown > 0) {
    caster.cooldowns[spell.id] = spell.cooldown;
  }
  if (caster.isPlayerHero) {
    next.spellsCastByPlayer.push(spell.name);
  }

  const effects = spell.effects || {};

  // 1. Teleport spell (e.g. Iop Jump Blast)
  if (effects.teleport) {
    if (isCellWalkable(next, targetPos, caster.id)) {
      caster.pos = { ...targetPos };
      pushFloat(next, caster.pos, `${spell.emoji} JUMP!`, spell.color);
      pushLog(next, `✨ ${caster.name} used ${spell.name} to teleport!`, spell.color);
    }
  }

  // 2. Summon spell (e.g. Living Shovel, Coney, Flying Sword, Tactical Beacon)
  if (effects.summon && isCellWalkable(next, targetPos)) {
    const tmpl = effects.summon;
    const existingSummons = next.entities.filter(e => e.isSummon && e.summonOwnerId === caster.id && e.alive);
    if (existingSummons.length >= 2) {
      // Despawn oldest summon to keep board clean
      existingSummons[0].alive = false;
      existingSummons[0].hp = 0;
    }
    const summonId = `summon_${tmpl.id}_${next.nextEventId++}`;
    const summonHp = Math.max(25, Math.round(caster.maxHp * tmpl.hpPct));
    const scaleFactor = 1 + caster.level * 0.04;
    const summonSpell: ResolvedTacticalSpell = {
      id: `${summonId}_act`,
      name: tmpl.role === 'support' ? 'Coney Heal' : tmpl.role === 'pusher' ? 'Shovel Shove' : 'Summon Strike',
      emoji: tmpl.emoji,
      damageMin: Math.round(tmpl.damageMin * scaleFactor),
      damageMax: Math.round(tmpl.damageMax * scaleFactor),
      healMin: tmpl.healMin ? Math.round(tmpl.healMin * scaleFactor) : undefined,
      healMax: tmpl.healMax ? Math.round(tmpl.healMax * scaleFactor) : undefined,
      critChance: 0.15,
      color: tmpl.color,
      levelRequired: 1,
      element: 'neutral',
      apCost: 4,
      minRange: 1,
      maxRange: tmpl.range,
      lineOfSight: true,
      castInLine: false,
      aoe: { shape: 'single', size: 0 },
      maxCastsPerTurn: 1,
      cooldown: 0,
      targetType: tmpl.role === 'support' ? 'ally' : 'enemy',
      effects: tmpl.push ? { push: tmpl.push } : undefined,
      description: 'Summon signature action.',
    };

    const summonEntity: CombatEntity = {
      id: summonId,
      name: tmpl.name,
      team: caster.team,
      isPlayerHero: false,
      isSummon: true,
      summonOwnerId: caster.id,
      role: tmpl.role,
      avatar: tmpl.emoji,
      color: tmpl.color,
      level: caster.level,
      pos: { ...targetPos },
      hp: summonHp,
      maxHp: summonHp,
      shield: 0,
      ap: tmpl.ap,
      maxAp: tmpl.ap,
      mp: tmpl.mp,
      maxMp: tmpl.mp,
      initiative: caster.initiative - 1,
      lock: 4,
      dodge: 4,
      stats: { ...caster.stats, damage: Math.round(caster.stats.damage * 0.5) },
      spells: [summonSpell],
      cooldowns: {},
      castsThisTurn: {},
      statuses: [],
      alive: true,
    };

    next.entities.push(summonEntity);
    // Insert right after caster in turnOrder
    const casterOrderIdx = next.turnOrder.indexOf(caster.id);
    next.turnOrder.splice(casterOrderIdx + 1, 0, summonId);
    pushFloat(next, targetPos, `${tmpl.emoji} SUMMON!`, tmpl.color);
    pushLog(next, `✨ ${caster.name} summoned ${tmpl.emoji} ${tmpl.name}!`, tmpl.color);
  }

  // 3. Self buffs & shields
  if (effects.shield) {
    const shieldAmt = Math.max(10, Math.round(caster.maxHp * effects.shield.amountPct));
    caster.shield += shieldAmt;
    caster.statuses.push({
      id: `st_${next.nextEventId++}`,
      kind: 'shield',
      label: `Shield`,
      emoji: '🛡️',
      value: shieldAmt,
      remainingTurns: effects.shield.duration,
    });
    pushFloat(next, caster.pos, `+${shieldAmt} 🛡️`, '#38bdf8');
  }

  if (effects.buff) {
    caster.statuses.push({
      id: `st_${next.nextEventId++}`,
      kind: 'buff',
      label: `+${effects.buff.value} ${effects.buff.stat}`,
      emoji: '⬆️',
      stat: effects.buff.stat,
      value: effects.buff.value,
      remainingTurns: effects.buff.duration,
    });
    if (effects.buff.stat === 'mp') caster.mp += effects.buff.value;
    pushFloat(next, caster.pos, `⬆️ +${effects.buff.value} ${effects.buff.stat.toUpperCase()}`, '#fbbf24');
  }

  // 4. Compute AoE cells and resolve damage / heal / displacement / status effects
  const aoeCells = getSpellAoECells(next.map, caster.pos, targetPos, spell);
  const elemColor = ELEMENT_COLORS[spell.element];
  const elemEmoji = ELEMENT_EMOJI[spell.element];

  // Stat scaling multiplier
  const statVal =
    spell.scalingStat === 'strength' ? caster.stats.strength :
    spell.scalingStat === 'intelligence' ? caster.stats.intelligence :
    spell.scalingStat === 'agility' ? caster.stats.agility :
    spell.scalingStat === 'chance' ? caster.stats.chance :
    spell.scalingStat === 'wisdom' ? caster.stats.wisdom :
    0;

  const casterDmgPct = getEffectiveDamagePct(caster);
  const dmgStatMult = caster.team === 'player'
    ? (1 + statVal * 0.012) * (1 + casterDmgPct / 100)
    : (1 + casterDmgPct / 100);

  // Swap positions (e.g. Sacrier Assault)
  if (effects.swap) {
    const swapTarget = getEntityAt(next, targetPos);
    if (swapTarget && swapTarget.id !== caster.id) {
      const oldCasterPos = { ...caster.pos };
      caster.pos = { ...swapTarget.pos };
      swapTarget.pos = oldCasterPos;
      pushFloat(next, caster.pos, '🔄 SWAP!', '#a78bfa');
    }
  }

  let totalDamageDealt = 0;
  const hitEntityIds: string[] = [];
  const originPos = { ...caster.pos };

  for (const cell of aoeCells) {
    const target = getEntityAt(next, cell);
    if (!target) continue;

    // Ally / Self healing
    if (target.team === caster.team && spell.healMin && spell.healMax) {
      const rawHeal = spell.healMin + Math.random() * (spell.healMax - spell.healMin);
      const healAmt = Math.max(1, Math.round(rawHeal * (1 + caster.stats.intelligence * 0.012)));
      target.hp = Math.min(target.maxHp, target.hp + healAmt);
      pushFloat(next, target.pos, `+${healAmt} 💚`, '#10b981');
      pushLog(next, `💚 ${caster.name} healed ${target.name} for ${healAmt} HP with ${spell.name}.`, '#10b981');
      continue;
    }

    // Enemy targeting
    if (target.team !== caster.team && spell.damageMax > 0) {
      hitEntityIds.push(target.id);
      const baseRoll = spell.damageMin + Math.random() * (spell.damageMax - spell.damageMin);
      const critRate = Math.min(0.85, spell.critChance + (caster.team === 'player' ? caster.stats.critChance : 0));
      const isCrit = Math.random() < critRate;

      let scaled = (baseRoll + (caster.team === 'player' ? caster.stats.damage * 0.6 : 0)) * dmgStatMult;
      // Punishment bonus near <= 55% HP
      if (spell.name === 'Punishment' && caster.hp / caster.maxHp <= 0.55) {
        scaled *= 1.55;
      }
      if (isCrit) {
        scaled *= 1.4;
        if (caster.classId === 'enutrof') {
          next.enutrofGreedStacks = Math.min(100, next.enutrofGreedStacks + 1);
        }
      }

      // Strength / Frost mitigation for player hero
      if (target.isPlayerHero) {
        const strMit = Math.min(0.32, (target.stats.strength / (target.stats.strength + 1000)) * 0.32);
        scaled *= (1 - strMit);
      }

      const dealt = applyDamageToEntity(
        next,
        target,
        scaled,
        elemColor,
        ` ${elemEmoji}${isCrit ? '!' : ''}`,
        isCrit
      );
      totalDamageDealt += dealt;

      pushLog(
        next,
        `${spell.emoji} ${caster.name} cast ${spell.name} on ${target.name} for ${dealt} dmg${isCrit ? ' (CRIT!)' : ''}.`,
        elemColor
      );

      // Push / Pull
      if (target.alive && effects.push) {
        applyPushOrPull(next, caster, target, effects.push, false);
      }
      if (target.alive && effects.pull) {
        applyPushOrPull(next, caster, target, effects.pull, true);
      }

      // AP / MP Drain (Wisdom resist check)
      if (target.alive && effects.apDrain) {
        const resistChance = Math.min(0.65, target.stats.wisdom / (target.stats.wisdom + 200 + caster.stats.wisdom));
        let drained = 0;
        for (let i = 0; i < effects.apDrain; i++) {
          if (Math.random() > resistChance) drained++;
        }
        if (drained > 0) {
          target.ap = Math.max(0, target.ap - drained);
          pushFloat(next, target.pos, `-${drained} AP ⏳`, '#60a5fa');
          pushLog(next, `⏳ ${target.name} lost ${drained} AP!`, '#60a5fa');
        } else {
          pushFloat(next, target.pos, `DODGED AP`, '#94a3b8');
        }
      }

      if (target.alive && effects.mpDrain) {
        const resistChance = Math.min(0.65, target.stats.wisdom / (target.stats.wisdom + 200 + caster.stats.wisdom));
        let drained = 0;
        for (let i = 0; i < effects.mpDrain; i++) {
          if (Math.random() > resistChance) drained++;
        }
        if (drained > 0) {
          target.mp = Math.max(0, target.mp - drained);
          pushFloat(next, target.pos, `-${drained} MP ❄️`, '#34d399');
          pushLog(next, `❄️ ${target.name} lost ${drained} MP!`, '#34d399');
        } else {
          pushFloat(next, target.pos, `DODGED MP`, '#94a3b8');
        }
      }

      // Poison application
      if (target.alive && effects.poison) {
        const tickDmg = Math.max(3, Math.round(dealt * effects.poison.damagePct));
        target.statuses.push({
          id: `st_${next.nextEventId++}`,
          kind: 'poison',
          label: 'Poison',
          emoji: '☠️',
          value: tickDmg,
          element: effects.poison.element,
          remainingTurns: effects.poison.duration,
        });
        pushFloat(next, target.pos, `☠️ POISONED`, '#a855f7');
      }

      // Debuff application
      if (target.alive && effects.debuff) {
        target.statuses.push({
          id: `st_${next.nextEventId++}`,
          kind: 'debuff',
          label: `${effects.debuff.value}% Dmg`,
          emoji: '⬇️',
          stat: effects.debuff.stat,
          value: effects.debuff.value,
          remainingTurns: effects.debuff.duration,
        });
        pushFloat(next, target.pos, `⬇️ ${effects.debuff.value}% DMG`, '#f43f5e');
      }
    }
  }

  // Self heal from hybrid damage+heal spells (e.g. Eniripsa Revitalizing Word) when cast on enemy
  if (caster.alive && spell.healMin && spell.healMax && totalDamageDealt > 0) {
    const rawHeal = spell.healMin + Math.random() * (spell.healMax - spell.healMin);
    const healAmt = Math.max(1, Math.round(rawHeal * (1 + caster.stats.intelligence * 0.012)));
    caster.hp = Math.min(caster.maxHp, caster.hp + healAmt);
    pushFloat(next, caster.pos, `+${healAmt} 💚`, '#10b981');
  }

  // Life-steal
  if (caster.alive && effects.lifeStealPct && totalDamageDealt > 0) {
    const steal = Math.max(1, Math.round(totalDamageDealt * effects.lifeStealPct));
    caster.hp = Math.min(caster.maxHp, caster.hp + steal);
    pushFloat(next, caster.pos, `+${steal} 🩸`, '#fb7185');
  }

  // Emit directional Spell VFX for the arena animator
  next.lastVfx = {
    id: next.nextEventId++,
    from: originPos,
    to: { ...targetPos },
    aoeCells,
    color: elemColor,
    emoji: spell.emoji,
    kind: effects.teleport ? 'teleport' : spell.healMax && !spell.damageMax ? 'heal' : aoeCells.length > 1 ? 'aoe' : 'projectile',
    hitEntityIds,
  };

  checkBattleOutcome(next);
  return next;
}

// ================= END TURN & START-OF-TURN RESOLUTION =================

export function endCurrentTurn(state: TacticalBattleState): TacticalBattleState {
  if (state.phase !== 'active') return state;
  const next = cloneState(state);

  const ending = getActiveEntity(next);
  if (ending) {
    if (ending.isPlayerHero) {
      next.turnsTakenByPlayer += 1;
    }
    // Tick down cooldowns at end of actor's turn
    for (const key of Object.keys(ending.cooldowns)) {
      if (ending.cooldowns[key] > 0) ending.cooldowns[key] -= 1;
    }
    ending.castsThisTurn = {};
  }

  // Advance to next living entity
  const len = next.turnOrder.length;
  for (let step = 1; step <= len; step++) {
    const candidateIdx = (next.activeTurnIdx + step) % len;
    if (candidateIdx <= next.activeTurnIdx) {
      next.round += 1;
    }
    const ent = next.entities.find(e => e.id === next.turnOrder[candidateIdx]);
    if (ent && ent.alive) {
      next.activeTurnIdx = candidateIdx;
      // Start-of-turn refresh for ent
      ent.ap = ent.maxAp;
      ent.mp = ent.maxMp;
      ent.castsThisTurn = {};

      // Apply start-of-turn AP/MP buffs and Poison ticks, tick durations
      const remainingStatuses: ActiveStatus[] = [];
      let expiredShield = 0;
      for (const st of ent.statuses) {
        if (st.kind === 'poison') {
          const pColor = ELEMENT_COLORS[st.element || 'air'];
          pushLog(next, `☠️ ${ent.name} took ${st.value} poison damage!`, pColor);
          applyDamageToEntity(next, ent, st.value, pColor, ' ☠️');
        } else if (st.kind === 'buff' && st.stat === 'ap') {
          ent.ap += st.value;
        } else if (st.kind === 'buff' && st.stat === 'mp') {
          ent.mp += st.value;
        }
        const left = st.remainingTurns - 1;
        if (left > 0) {
          remainingStatuses.push({ ...st, remainingTurns: left });
        } else if (st.kind === 'shield') {
          expiredShield += st.value;
        }
      }
      ent.statuses = remainingStatuses;
      if (expiredShield > 0) {
        ent.shield = Math.max(0, ent.shield - expiredShield);
      }

      checkBattleOutcome(next);
      if (next.phase !== 'active') return next;

      // If poison killed the actor at start of their turn, skip immediately to next actor
      if (!ent.alive) {
        return endCurrentTurn(next);
      }

      return next;
    }
  }

  checkBattleOutcome(next);
  return next;
}

// ================= SMART TACTICAL AI (ENEMIES & SUMMONS) =================

export type AIAction =
  | { type: 'move'; path: GridPos[] }
  | { type: 'cast'; spell: ResolvedTacticalSpell; targetPos: GridPos }
  | { type: 'end_turn' };

export function computeNextAIAction(state: TacticalBattleState, actorId: string): AIAction {
  const actor = state.entities.find(e => e.id === actorId && e.alive);
  if (!actor || state.phase !== 'active') return { type: 'end_turn' };

  const enemies = state.entities.filter(e => e.alive && e.team !== actor.team);
  const allies = state.entities.filter(e => e.alive && e.team === actor.team);
  if (enemies.length === 0) return { type: 'end_turn' };

  const occ = buildOccupancyMap(state);

  // Prefer closest enemy
  const sortedEnemies = [...enemies].sort(
    (a, b) => manhattanDist(actor.pos, a.pos) - manhattanDist(actor.pos, b.pos)
  );
  const primaryTarget = sortedEnemies[0];

  // 1. Support AI (e.g. Healing Coney): heal injured ally first
  if (actor.role === 'support') {
    const injuredAlly = [...allies]
      .filter(a => a.hp < a.maxHp)
      .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (injuredAlly) {
      const healSpell = actor.spells.find(s => s.healMin && canCastSpell(state, actor, s).ok);
      if (healSpell) {
        if (isValidSpellTargetCell(state, actor, healSpell, injuredAlly.pos, occ)) {
          return { type: 'cast', spell: healSpell, targetPos: injuredAlly.pos };
        }
        // Move closer to injured ally
        const reachable = getReachableCells(state, actor.id, occ);
        let bestPath: GridPos[] | null = null;
        let bestDist = manhattanDist(actor.pos, injuredAlly.pos);
        reachable.forEach(path => {
          const end = path[path.length - 1];
          const d = manhattanDist(end, injuredAlly.pos);
          if (d < bestDist) {
            bestDist = d;
            bestPath = path;
          }
        });
        if (bestPath) return { type: 'move', path: bestPath };
      }
    }
  }

  // 2. Self-buff / shield check (for tanks & bosses when low or opening)
  const selfSpell = actor.spells.find(
    s =>
      s.targetType === 'self' &&
      canCastSpell(state, actor, s).ok &&
      (actor.shield === 0 && (actor.hp < actor.maxHp * 0.85 || state.round === 1))
  );
  if (selfSpell && isValidSpellTargetCell(state, actor, selfSpell, actor.pos, occ)) {
    return { type: 'cast', spell: selfSpell, targetPos: actor.pos };
  }

  // 3. Can we cast an offensive spell right now from our current position?
  const castableOffensive = actor.spells
    .filter(s => s.targetType !== 'self' && s.targetType !== 'empty' && canCastSpell(state, actor, s).ok)
    .sort((a, b) => b.damageMax - a.damageMax);

  for (const sp of castableOffensive) {
    for (const enemy of sortedEnemies) {
      if (isValidSpellTargetCell(state, actor, sp, enemy.pos, occ)) {
        return { type: 'cast', spell: sp, targetPos: enemy.pos };
      }
    }
  }

  // 4. Move to get into spell range + LoS (if we have MP and an offensive spell we could afford)
  if (actor.mp > 0 && castableOffensive.length > 0) {
    const reachable = getReachableCells(state, actor.id, occ);
    const bestSpell = castableOffensive[0];

    let bestAttackMove: { path: GridPos[]; score: number } | null = null;
    let bestApproachMove: { path: GridPos[]; dist: number } | null = null;
    const currentDist = manhattanDist(actor.pos, primaryTarget.pos);

    reachable.forEach(path => {
      const end = path[path.length - 1];
      // Simulate standing at `end`
      const fakeActor = { ...actor, pos: end };
      const d = manhattanDist(end, primaryTarget.pos);

      if (isValidSpellTargetCell(state, fakeActor, bestSpell, primaryTarget.pos, occ)) {
        // Ranged prefers staying further back; melee prefers closer
        const score = actor.role === 'ranged' ? d * 10 - path.length : -d * 10 - path.length;
        if (!bestAttackMove || score > bestAttackMove.score) {
          bestAttackMove = { path, score };
        }
      }

      if (d < currentDist && (!bestApproachMove || d < bestApproachMove.dist)) {
        bestApproachMove = { path, dist: d };
      }
    });

    if (bestAttackMove) {
      return { type: 'move', path: (bestAttackMove as { path: GridPos[] }).path };
    }
    if (bestApproachMove) {
      return { type: 'move', path: (bestApproachMove as { path: GridPos[] }).path };
    }
  }

  // 5. Post-attack kiting for ranged & skirmishers: if out of AP (or can't cast) and still have MP, back away!
  if (actor.mp > 0 && (actor.role === 'ranged' || actor.role === 'skirmisher')) {
    const curDist = manhattanDist(actor.pos, primaryTarget.pos);
    const idealDist = actor.role === 'ranged' ? 5 : 4;
    if (curDist < idealDist) {
      const reachable = getReachableCells(state, actor.id, occ);
      let bestRetreat: { path: GridPos[]; dist: number } | null = null;
      reachable.forEach(path => {
        const end = path[path.length - 1];
        const d = manhattanDist(end, primaryTarget.pos);
        if (d > curDist && (!bestRetreat || d > bestRetreat.dist)) {
          bestRetreat = { path, dist: d };
        }
      });
      if (bestRetreat) {
        return { type: 'move', path: (bestRetreat as { path: GridPos[] }).path };
      }
    }
  }

  return { type: 'end_turn' };
}
