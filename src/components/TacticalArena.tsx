import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  type TacticalBattleState,
  type CombatEntity,
  type TacticalFloatEvent,
  type TacticalCastVfx,
  posKey,
  getActiveEntity,
  getReachableCells,
  getValidSpellCells,
  getSpellAoECells,
  canCastSpell,
  computeTacklePenalty,
  movePlayerPlacement,
  startBattle,
  executeMove,
  executeCastSpell,
  endCurrentTurn,
  computeNextAIAction,
  getEffectiveLock,
  getEffectiveDodge,
  getEffectiveDamagePct,
} from '../game/TacticalCombat';
import {
  type ResolvedTacticalSpell,
  ELEMENT_COLORS,
  ELEMENT_EMOJI,
} from '../game/TacticalSpells';
import type { GridPos } from '../game/TacticalMaps';

export interface TacticalArenaProps {
  battle: TacticalBattleState;
  onUpdateBattle: (next: TacticalBattleState) => void;
  onBattleFinished: (result: 'victory' | 'defeat' | 'flee', finalState: TacticalBattleState) => void;
  activeChallenge?: { name: string; description: string; emoji: string; bonus: number; status?: string } | null;
  inventory?: Record<string, number>;
  onUseFood?: (foodId: 'bread' | 'gudgeon_soup' | 'fried_gudgeon' | 'tofu_omelette' | 'prespic_bristle_stew') => void;
  foodCooldownRemainingMs?: number;
  foodUsesThisCombat?: number;
  maxFoodPerFight?: number;
  syncPlayerHp?: (hp: number) => void;
}

// Isometric projection constants (11x11 diamond fits cleanly in ~760x440 SVG viewBox)
const TILE_W = 62;
const TILE_H = 31;
const ORIGIN_X = 380;
const ORIGIN_Y = 58;

function gridToIso(x: number, y: number): { sx: number; sy: number } {
  return {
    sx: ORIGIN_X + (x - y) * (TILE_W / 2),
    sy: ORIGIN_Y + (x + y) * (TILE_H / 2),
  };
}

function diamondPoints(sx: number, sy: number, inset: number = 1.5): string {
  const hw = TILE_W / 2 - inset;
  const hh = TILE_H / 2 - inset * 0.5;
  return `${sx},${sy - hh} ${sx + hw},${sy} ${sx},${sy + hh} ${sx - hw},${sy}`;
}

export const TacticalArena: React.FC<TacticalArenaProps> = React.memo(({
  battle,
  onUpdateBattle,
  onBattleFinished,
  activeChallenge,
  inventory,
  onUseFood,
  foodCooldownRemainingMs = 0,
  foodUsesThisCombat = 0,
  maxFoodPerFight = 3,
  syncPlayerHp,
}) => {
  const [selectedSpellId, setSelectedSpellId] = useState<string | null>(null);
  const [hoveredCell, setHoveredCell] = useState<GridPos | null>(null);
  const [inspectedEntityId, setInspectedEntityId] = useState<string | null>(null);
  const [fastAI, setFastAI] = useState<boolean>(false);
  const [floats, setFloats] = useState<(TacticalFloatEvent & { createdAt: number })[]>([]);
  const [activeVfx, setActiveVfx] = useState<(TacticalCastVfx & { createdAt: number }) | null>(null);
  const [showLog, setShowLog] = useState<boolean>(false);
  const resolvedRef = useRef<boolean>(false);
  const lastSyncedHpRef = useRef<number | null>(null);
  const vfxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Lock document scroll while fullscreen tactical arena is open (eliminates useless page scrollbar)
  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, []);

  // Trigger directional Spell VFX + entity hit flash whenever a spell is cast.
  // Use a ref timer so subsequent turn-end state updates (which reset battle.lastVfx to null)
  // never cancel the cleanup timeout and leave a beam stuck on screen.
  useEffect(() => {
    if (!battle.lastVfx) return;
    if (vfxTimerRef.current) clearTimeout(vfxTimerRef.current);
    setActiveVfx({ ...battle.lastVfx, createdAt: Date.now() });
    vfxTimerRef.current = setTimeout(() => {
      setActiveVfx(null);
      vfxTimerRef.current = null;
    }, 450);
  }, [battle.lastVfx?.id]);

  useEffect(() => {
    return () => {
      if (vfxTimerRef.current) clearTimeout(vfxTimerRef.current);
    };
  }, []);

  const hero = useMemo(() => battle.entities.find(e => e.isPlayerHero)!, [battle.entities]);
  const activeEntity = useMemo(() => getActiveEntity(battle), [battle]);
  const isPlayerTurn = battle.phase === 'active' && Boolean(activeEntity?.isPlayerHero);

  const selectedSpell: ResolvedTacticalSpell | null = useMemo(() => {
    if (!selectedSpellId || !hero) return null;
    return hero.spells.find(s => s.id === selectedSpellId) || null;
  }, [selectedSpellId, hero]);

  // Only sync hero HP back to parent App when HP value actually changes (prevents 21k-line App re-renders on tile hover!)
  useEffect(() => {
    if (hero && syncPlayerHp && lastSyncedHpRef.current !== hero.hp) {
      lastSyncedHpRef.current = hero.hp;
      syncPlayerHp(hero.hp);
    }
  }, [hero?.hp, syncPlayerHp]);

  const handleHoverCell = useCallback((x: number, y: number) => {
    setHoveredCell(prev => (prev && prev.x === x && prev.y === y ? prev : { x, y }));
  }, []);

  // Push new floating combat numbers whenever battle.lastEvents changes
  useEffect(() => {
    if (battle.lastEvents && battle.lastEvents.length > 0) {
      const now = Date.now();
      setFloats(prev => [
        ...prev.filter(f => now - f.createdAt < 1100),
        ...battle.lastEvents.map(ev => ({ ...ev, createdAt: now })),
      ]);
    }
  }, [battle.lastEvents]);

  // Prune expired floating combat texts
  useEffect(() => {
    if (floats.length === 0) return;
    const t = setTimeout(() => {
      const now = Date.now();
      setFloats(prev => prev.filter(f => now - f.createdAt < 1100));
    }, 600);
    return () => clearTimeout(t);
  }, [floats]);

  // Reset finished guard when battle id changes
  useEffect(() => {
    resolvedRef.current = false;
    setSelectedSpellId(null);
  }, [battle.id]);

  // Automated AI step driver for Enemies & Player Summons
  useEffect(() => {
    if (battle.phase !== 'active') return;
    if (!activeEntity || activeEntity.isPlayerHero) return;

    const delayMs = fastAI ? 260 : 520;
    const timer = setTimeout(() => {
      const action = computeNextAIAction(battle, activeEntity.id);
      if (action.type === 'move') {
        onUpdateBattle(executeMove(battle, activeEntity.id, action.path));
      } else if (action.type === 'cast') {
        onUpdateBattle(executeCastSpell(battle, activeEntity.id, action.spell, action.targetPos));
      } else {
        onUpdateBattle(endCurrentTurn(battle));
      }
    }, delayMs);

    return () => clearTimeout(timer);
  }, [battle, activeEntity, fastAI, onUpdateBattle]);

  // Computed tactical overlays
  const reachablePaths = useMemo(() => {
    if (!isPlayerTurn || selectedSpell || !hero) return new Map<string, GridPos[]>();
    return getReachableCells(battle, hero.id);
  }, [battle, isPlayerTurn, selectedSpell, hero]);

  const validSpellCellSet = useMemo(() => {
    const s = new Set<string>();
    if (!isPlayerTurn || !selectedSpell || !hero) return s;
    if (!canCastSpell(battle, hero, selectedSpell).ok) return s;
    for (const p of getValidSpellCells(battle, hero, selectedSpell)) {
      s.add(posKey(p));
    }
    return s;
  }, [battle, isPlayerTurn, selectedSpell, hero]);

  const hoveredAoESet = useMemo(() => {
    const s = new Set<string>();
    if (!isPlayerTurn || !selectedSpell || !hoveredCell || !hero) return s;
    if (!validSpellCellSet.has(posKey(hoveredCell))) return s;
    for (const p of getSpellAoECells(battle.map, hero.pos, hoveredCell, selectedSpell)) {
      s.add(posKey(p));
    }
    return s;
  }, [battle.map, isPlayerTurn, selectedSpell, hoveredCell, hero, validSpellCellSet]);

  const hoveredMovePath = useMemo(() => {
    if (!isPlayerTurn || selectedSpell || !hoveredCell) return [];
    return reachablePaths.get(posKey(hoveredCell)) || [];
  }, [isPlayerTurn, selectedSpell, hoveredCell, reachablePaths]);

  const hoveredMovePathSet = useMemo(() => new Set(hoveredMovePath.map(posKey)), [hoveredMovePath]);

  const tacklePreview = useMemo(() => {
    if (!isPlayerTurn || !hero) return { apLoss: 0, mpLoss: 0, tacklers: [] };
    return computeTacklePenalty(battle, hero);
  }, [battle, isPlayerTurn, hero]);

  const playerSpawnSet = useMemo(
    () => new Set(battle.map.playerSpawns.map(posKey)),
    [battle.map.playerSpawns]
  );
  const enemySpawnSet = useMemo(
    () => new Set(battle.map.enemySpawns.map(posKey)),
    [battle.map.enemySpawns]
  );

  // Cell click handler
  const handleCellClick = useCallback((x: number, y: number) => {
    const target: GridPos = { x, y };

    // Placement phase: reposition hero
    if (battle.phase === 'placement') {
      if (playerSpawnSet.has(posKey(target))) {
        onUpdateBattle(movePlayerPlacement(battle, target));
      }
      return;
    }

    if (!isPlayerTurn || !hero) return;

    // Spell targeting mode
    if (selectedSpell) {
      if (validSpellCellSet.has(posKey(target))) {
        const next = executeCastSpell(battle, hero.id, selectedSpell, target);
        onUpdateBattle(next);
        // Deselect if out of AP or max casts reached
        const updatedHero = next.entities.find(e => e.isPlayerHero);
        if (!updatedHero || !canCastSpell(next, updatedHero, selectedSpell).ok) {
          setSelectedSpellId(null);
        }
      } else {
        // Clicking invalid cell cancels spell selection
        setSelectedSpellId(null);
      }
      return;
    }

    // Movement mode
    const path = reachablePaths.get(posKey(target));
    if (path && path.length > 0) {
      onUpdateBattle(executeMove(battle, hero.id, path));
    }
  }, [battle, isPlayerTurn, hero, selectedSpell, validSpellCellSet, reachablePaths, playerSpawnSet, onUpdateBattle]);

  const handleEndTurn = useCallback(() => {
    if (!isPlayerTurn) return;
    setSelectedSpellId(null);
    onUpdateBattle(endCurrentTurn(battle));
  }, [isPlayerTurn, battle, onUpdateBattle]);

  // Keyboard shortcuts: 1-9/0 select spells, Space ends turn (or starts fight in placement), Esc deselects spell
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape') {
        setSelectedSpellId(null);
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        if (battle.phase === 'placement') {
          onUpdateBattle(startBattle(battle));
        } else if (isPlayerTurn) {
          handleEndTurn();
        }
        return;
      }
      if (isPlayerTurn && hero && /^[0-9]$/.test(e.key)) {
        const idx = e.key === '0' ? 9 : parseInt(e.key, 10) - 1;
        const sp = hero.spells[idx];
        if (sp && canCastSpell(battle, hero, sp).ok) {
          setSelectedSpellId(prev => (prev === sp.id ? null : sp.id));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [battle, isPlayerTurn, hero, handleEndTurn, onUpdateBattle]);

  // Best available food for quick combat heal
  const quickFood = useMemo(() => {
    if (!inventory) return null;
    const foods = [
      { id: 'prespic_bristle_stew' as const, name: 'Stew', emoji: '🍲' },
      { id: 'tofu_omelette' as const, name: 'Omelette', emoji: '🍳' },
      { id: 'gudgeon_soup' as const, name: 'Soup', emoji: '🥣' },
      { id: 'bread' as const, name: 'Bread', emoji: '🍞' },
      { id: 'fried_gudgeon' as const, name: 'Fish', emoji: '🍤' },
    ];
    return foods.find(f => (inventory[f.id] || 0) > 0) || null;
  }, [inventory]);

  const handleQuickHeal = () => {
    if (!quickFood || !onUseFood || !isPlayerTurn || !hero) return;
    if (foodCooldownRemainingMs > 0 || foodUsesThisCombat >= maxFoodPerFight) return;
    onUseFood(quickFood.id);
    // Also reflect heal in tactical hero HP immediately (approx 35% maxHp)
    const healAmt = Math.round(hero.maxHp * 0.35);
    const cloned: TacticalBattleState = {
      ...battle,
      entities: battle.entities.map(e =>
        e.isPlayerHero ? { ...e, hp: Math.min(e.maxHp, e.hp + healAmt) } : e
      ),
      lastEvents: [{ id: battle.nextEventId, pos: { ...hero.pos }, text: `+${healAmt} ${quickFood.emoji}`, color: '#10b981' }],
      nextEventId: battle.nextEventId + 1,
    };
    onUpdateBattle(cloned);
  };

  // Entities sorted back-to-front by isometric depth (x + y)
  const sortedLivingEntities = useMemo(
    () => battle.entities.filter(e => e.alive).sort((a, b) => (a.pos.x + a.pos.y) - (b.pos.x + b.pos.y)),
    [battle.entities]
  );

  const inspectedEntity: CombatEntity | undefined = useMemo(() => {
    if (inspectedEntityId) {
      return battle.entities.find(e => e.id === inspectedEntityId && e.alive);
    }
    if (hoveredCell) {
      return battle.entities.find(e => e.alive && e.pos.x === hoveredCell.x && e.pos.y === hoveredCell.y);
    }
    return undefined;
  }, [inspectedEntityId, hoveredCell, battle.entities]);

  const handleFinishClick = (outcome: 'victory' | 'defeat' | 'flee') => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    onBattleFinished(outcome, battle);
  };

  const arenaContent = (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 5000,
        background: battle.map.palette.bgGradient,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        contain: 'strict',
      }}
    >
      {/* Inline keyframes + strict viewport scroll lock (overrides App.css !important scrollbar) */}
      <style>{`
        html, body, #root {
          overflow: hidden !important;
          scrollbar-width: none !important;
        }
        html::-webkit-scrollbar, body::-webkit-scrollbar {
          display: none !important;
          width: 0 !important;
          height: 0 !important;
        }
        @keyframes dofusIdleBob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-3px); }
        }
        @keyframes dofusHitShake {
          0% { transform: translate(0, 0); filter: brightness(2.2) saturate(2); }
          25% { transform: translate(-5px, -2px); filter: brightness(1.8); }
          50% { transform: translate(5px, 1px); }
          75% { transform: translate(-3px, 0); }
          100% { transform: translate(0, 0); filter: none; }
        }
        @keyframes dofusFloatUp {
          0% { opacity: 0; transform: translateY(8px) scale(0.75); }
          18% { opacity: 1; transform: translateY(-6px) scale(1.15); }
          100% { opacity: 0; transform: translateY(-34px) scale(1); }
        }
        @keyframes dofusPulseRing {
          0%, 100% { opacity: 0.95; stroke-width: 2.5; }
          50% { opacity: 0.45; stroke-width: 4; }
        }
        @keyframes dofusShockwave {
          0% { r: 6; opacity: 0.95; stroke-width: 5; }
          100% { r: 30; opacity: 0; stroke-width: 1; }
        }
        @keyframes dofusWaterRipple {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.7; }
        }
        @keyframes dofusBeamFade {
          0% { opacity: 0.95; stroke-width: 5; }
          100% { opacity: 0; stroke-width: 1; }
        }
      `}</style>
      {/* TOP BAR: Turn Order Timeline + Round + Challenge + Controls */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          padding: '10px 14px',
          background: 'rgba(10, 14, 22, 0.82)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span
            style={{
              background: 'rgba(251, 191, 36, 0.16)',
              color: '#fbbf24',
              border: '1px solid rgba(251, 191, 36, 0.4)',
              borderRadius: '8px',
              padding: '3px 9px',
              fontSize: '0.75rem',
              fontWeight: 800,
              letterSpacing: '0.03em',
            }}
          >
            {battle.phase === 'placement' ? '📍 PLACEMENT' : `⏳ ROUND ${battle.round}`}
          </span>
          <span style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: 600 }}>
            {battle.map.name}
          </span>
          {battle.stars > 0 && (
            <span style={{ fontSize: '0.75rem', color: '#fbbf24' }} title={`+${battle.stars * 20}% XP & Drops`}>
              {'⭐'.repeat(battle.stars)}
            </span>
          )}
          {activeChallenge && (
            <span
              title={activeChallenge.description}
              style={{
                fontSize: '0.72rem',
                padding: '2px 8px',
                borderRadius: '6px',
                background: 'rgba(168, 85, 247, 0.18)',
                border: '1px solid rgba(168, 85, 247, 0.4)',
                color: '#e9d5ff',
              }}
            >
              {activeChallenge.emoji} {activeChallenge.name} (+{Math.round(activeChallenge.bonus * 100)}%)
            </span>
          )}
        </div>

        {/* Turn Order Timeline */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflowX: 'auto', maxWidth: '100%' }}>
          {battle.turnOrder.map((id) => {
            const ent = battle.entities.find(e => e.id === id);
            if (!ent || !ent.alive) return null;
            const isActive = battle.phase === 'active' && activeEntity?.id === ent.id;
            const hpPct = Math.max(0, Math.min(100, (ent.hp / Math.max(1, ent.maxHp)) * 100));
            return (
              <button
                key={ent.id}
                onClick={() => setInspectedEntityId(prev => (prev === ent.id ? null : ent.id))}
                title={`${ent.name} (Lvl ${ent.level}) — ${ent.hp}/${ent.maxHp} HP`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '3px 6px',
                  borderRadius: '8px',
                  background: isActive
                    ? 'rgba(251, 191, 36, 0.25)'
                    : ent.team === 'player'
                      ? 'rgba(59, 130, 246, 0.16)'
                      : 'rgba(239, 68, 68, 0.16)',
                  border: isActive
                    ? '2px solid #fbbf24'
                    : `1px solid ${ent.team === 'player' ? 'rgba(96,165,250,0.45)' : 'rgba(248,113,113,0.45)'}`,
                  cursor: 'pointer',
                  minWidth: '46px',
                  transform: isActive ? 'scale(1.06)' : 'none',
                  transition: 'all 0.15s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '0.85rem' }}>
                  {ent.img ? (
                    <img src={ent.img} alt={ent.name} loading="lazy" decoding="async" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
                  ) : (
                    <span>{ent.avatar}</span>
                  )}
                </div>
                <div style={{ width: '34px', height: '4px', background: 'rgba(0,0,0,0.6)', borderRadius: '2px', marginTop: '2px', overflow: 'hidden' }}>
                  <div style={{ width: `${hpPct}%`, height: '100%', background: ent.team === 'player' ? '#22c55e' : '#ef4444' }} />
                </div>
              </button>
            );
          })}
        </div>

        {/* Utility controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            onClick={() => setFastAI(f => !f)}
            style={{
              padding: '4px 9px',
              borderRadius: '7px',
              border: '1px solid rgba(255,255,255,0.15)',
              background: fastAI ? 'rgba(251,191,36,0.22)' : 'rgba(255,255,255,0.06)',
              color: fastAI ? '#fbbf24' : '#cbd5e1',
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
            title="Toggle Enemy AI Speed"
          >
            {fastAI ? '⏩ 2x AI' : '▶️ 1x AI'}
          </button>
          <button
            onClick={() => setShowLog(v => !v)}
            style={{
              padding: '4px 9px',
              borderRadius: '7px',
              border: '1px solid rgba(255,255,255,0.15)',
              background: 'rgba(255,255,255,0.06)',
              color: '#cbd5e1',
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            📜 Log
          </button>
          <button
            onClick={() => handleFinishClick('flee')}
            style={{
              padding: '4px 9px',
              borderRadius: '7px',
              border: '1px solid rgba(239,68,68,0.4)',
              background: 'rgba(239,68,68,0.14)',
              color: '#fca5a5',
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            🏳️ Flee
          </button>
        </div>
      </div>

      {/* MAIN TACTICAL BOARD + OPTIONAL FLOATING LOG DRAWER */}
      <div style={{ display: 'flex', position: 'relative', flex: 1, minHeight: 0, overflow: 'hidden' }}>
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            padding: '8px 16px',
            userSelect: 'none',
            minHeight: 0,
          }}
        >
          {/* Placement Banner */}
          {battle.phase === 'placement' && (
            <div
              style={{
                position: 'absolute',
                top: '10px',
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 10,
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                background: 'rgba(15, 23, 42, 0.92)',
                border: '1px solid #38bdf8',
                borderRadius: '10px',
                padding: '7px 14px',
                boxShadow: '0 6px 20px rgba(0,0,0,0.5)',
              }}
            >
              <span style={{ fontSize: '0.8rem', color: '#e0f2fe', fontWeight: 600 }}>
                📍 Click a <strong style={{ color: '#38bdf8' }}>blue tile</strong> to position your hero
              </span>
              <button
                onClick={() => onUpdateBattle(startBattle(battle))}
                style={{
                  padding: '6px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #f59e0b, #ea580c)',
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  boxShadow: '0 2px 10px rgba(245, 158, 11, 0.45)',
                }}
              >
                ⚔️ Ready — Start Fight (Space)
              </button>
            </div>
          )}

          {/* Tackle warning badge when hovering movement while locked */}
          {isPlayerTurn && !selectedSpell && hoveredMovePath.length > 0 && (tacklePreview.apLoss > 0 || tacklePreview.mpLoss > 0) && (
            <div
              style={{
                position: 'absolute',
                top: '10px',
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 10,
                background: 'rgba(120, 53, 15, 0.94)',
                border: '1px solid #f59e0b',
                borderRadius: '8px',
                padding: '5px 12px',
                fontSize: '0.76rem',
                color: '#fef3c7',
                fontWeight: 700,
              }}
            >
              🔒 Tackle Warning ({tacklePreview.tacklers.join(', ')}): Moving will cost -{tacklePreview.apLoss} AP & -{tacklePreview.mpLoss} MP!
            </div>
          )}

          {/* ISOMETRIC SVG BOARD */}
          <svg
            viewBox="0 0 760 470"
            preserveAspectRatio="xMidYMid meet"
            style={{ width: '100%', height: '100%', maxWidth: '1280px', maxHeight: '100%', display: 'block' }}
            onMouseLeave={() => setHoveredCell(null)}
          >
            <defs>
              <radialGradient id="arenaSpotlight" cx="50%" cy="46%" r="54%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.10)" />
                <stop offset="100%" stopColor="rgba(0,0,0,0)" />
              </radialGradient>
              <filter id="vfxGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Ambient Island Shadow + 3D Floating Platform Cliff Rim */}
            {(() => {
              const top = gridToIso(0, 0);
              const right = gridToIso(battle.map.width - 1, 0);
              const bottom = gridToIso(battle.map.width - 1, battle.map.height - 1);
              const left = gridToIso(0, battle.map.height - 1);
              const hw = TILE_W / 2;
              const hh = TILE_H / 2;
              const pTop = `${top.sx},${top.sy - hh}`;
              const pRight = `${right.sx + hw},${right.sy}`;
              const pBottom = `${bottom.sx},${bottom.sy + hh}`;
              const pLeft = `${left.sx - hw},${left.sy}`;
              const rimDepth = 26;
              return (
                <g pointerEvents="none">
                  {/* Soft ambient drop shadow beneath island */}
                  <polygon
                    points={`${top.sx},${top.sy - hh + 38} ${right.sx + hw + 10},${right.sy + 38} ${bottom.sx},${bottom.sy + hh + 42} ${left.sx - hw - 10},${left.sy + 38}`}
                    fill="rgba(0,0,0,0.42)"
                  />
                  {/* Left cliff wall */}
                  <polygon
                    points={`${pLeft} ${pBottom} ${bottom.sx},${bottom.sy + hh + rimDepth} ${left.sx - hw},${left.sy + rimDepth}`}
                    fill={battle.map.palette.obstacleSide}
                    stroke="rgba(0,0,0,0.45)"
                    strokeWidth="1.5"
                  />
                  {/* Right cliff wall (slightly darker for 3D lighting) */}
                  <polygon
                    points={`${pBottom} ${pRight} ${right.sx + hw},${right.sy + rimDepth} ${bottom.sx},${bottom.sy + hh + rimDepth}`}
                    fill="rgba(10,14,22,0.72)"
                    stroke="rgba(0,0,0,0.45)"
                    strokeWidth="1.5"
                  />
                  {/* Subtle golden top border rim */}
                  <polygon
                    points={`${pTop} ${pRight} ${pBottom} ${pLeft}`}
                    fill="none"
                    stroke="rgba(251,191,36,0.28)"
                    strokeWidth="2.5"
                  />
                </g>
              );
            })()}

            {/* 1. Ground Tiles */}
            {battle.map.tiles.map((row, y) =>
              row.map((terrain, x) => {
                const { sx, sy } = gridToIso(x, y);
                const key = `${x},${y}`;
                const isChecker = (x + y) % 2 === 0;
                let fill = isChecker ? battle.map.palette.floorA : battle.map.palette.floorB;
                let stroke = 'rgba(0,0,0,0.28)';
                let strokeWidth = 1;

                if (terrain === 'water') {
                  fill = battle.map.palette.water;
                } else if (terrain === 'obstacle') {
                  fill = battle.map.palette.obstacleSide;
                }

                // Placement overlays
                if (battle.phase === 'placement') {
                  if (playerSpawnSet.has(key)) {
                    fill = '#2563eb';
                    stroke = '#93c5fd';
                    strokeWidth = 1.6;
                  } else if (enemySpawnSet.has(key)) {
                    fill = '#991b1b';
                    stroke = '#fca5a5';
                    strokeWidth = 1.4;
                  }
                } else if (isPlayerTurn) {
                  // Spell range & AoE overlay
                  if (selectedSpell) {
                    if (hoveredAoESet.has(key)) {
                      fill = 'rgba(239, 68, 68, 0.85)';
                      stroke = '#fef08a';
                      strokeWidth = 2;
                    } else if (validSpellCellSet.has(key)) {
                      fill = 'rgba(59, 130, 246, 0.55)';
                      stroke = '#93c5fd';
                      strokeWidth = 1.4;
                    }
                  } else {
                    // Movement overlay
                    if (hoveredMovePathSet.has(key)) {
                      fill = 'rgba(74, 222, 128, 0.82)';
                      stroke = '#ecfccb';
                      strokeWidth = 1.8;
                    } else if (reachablePaths.has(key)) {
                      fill = 'rgba(34, 197, 94, 0.42)';
                      stroke = '#86efac';
                      strokeWidth = 1.2;
                    }
                  }
                }

                const isHovered = hoveredCell?.x === x && hoveredCell?.y === y;
                const tileSeed = (x * 17 + y * 31) % 7;

                return (
                  <g
                    key={key}
                    onMouseEnter={() => handleHoverCell(x, y)}
                    onClick={() => handleCellClick(x, y)}
                    style={{ cursor: terrain === 'floor' ? 'pointer' : 'default' }}
                  >
                    <polygon
                      points={diamondPoints(sx, sy, 0.8)}
                      fill={fill}
                      stroke={isHovered ? '#fbbf24' : stroke}
                      strokeWidth={isHovered ? 2.2 : strokeWidth}
                    />
                    {/* Subtle handcrafted floor details (pebbles / grass tufts / runes) */}
                    {terrain === 'floor' && tileSeed === 0 && (
                      <g pointerEvents="none" opacity="0.22">
                        <circle cx={sx - 6} cy={sy + 2} r="1.5" fill="#fff" />
                        <circle cx={sx + 5} cy={sy - 1} r="1.1" fill="#000" />
                      </g>
                    )}
                    {/* 3D Sculpted Biome Obstacle (Tree / Stone Pillar / Ice Crystal / Sanctum Obelisk) */}
                    {terrain === 'obstacle' && (
                      <g pointerEvents="none">
                        {/* Ground shadow */}
                        <ellipse cx={sx + 4} cy={sy + 2} rx="18" ry="8" fill="rgba(0,0,0,0.4)" />
                        {(battle.map.biome === 'forest' || battle.map.biome === 'plains' || battle.map.biome === 'jungle') ? (
                          <>
                            {/* Tree trunk */}
                            <rect x={sx - 4} y={sy - 14} width="8" height="16" rx="2" fill="#5c3a21" />
                            {/* Layered 3D foliage */}
                            <polygon points={`${sx},${sy - 44} ${sx + 18},${sy - 14} ${sx - 18},${sy - 14}`} fill="#14532d" />
                            <polygon points={`${sx},${sy - 48} ${sx + 15},${sy - 22} ${sx - 15},${sy - 22}`} fill="#166534" />
                            <polygon points={`${sx},${sy - 52} ${sx + 11},${sy - 30} ${sx - 11},${sy - 30}`} fill="#22c55e" opacity="0.85" />
                          </>
                        ) : (
                          <>
                            {/* 3D Beveled Stone / Ice / Crystal Pillar */}
                            <polygon
                              points={`${sx - 16},${sy - 2} ${sx},${sy + 6} ${sx},${sy - 22} ${sx - 16},${sy - 30}`}
                              fill={battle.map.palette.obstacleSide}
                              stroke="rgba(0,0,0,0.35)"
                              strokeWidth="1"
                            />
                            <polygon
                              points={`${sx + 16},${sy - 2} ${sx},${sy + 6} ${sx},${sy - 22} ${sx + 16},${sy - 30}`}
                              fill="rgba(15,23,42,0.55)"
                              stroke="rgba(0,0,0,0.35)"
                              strokeWidth="1"
                            />
                            <polygon
                              points={`${sx},${sy - 38} ${sx + 16},${sy - 30} ${sx},${sy - 22} ${sx - 16},${sy - 30}`}
                              fill={battle.map.palette.obstacleTop}
                              stroke="rgba(255,255,255,0.28)"
                              strokeWidth="1"
                            />
                          </>
                        )}
                      </g>
                    )}
                    {/* Animated Water Ripples */}
                    {terrain === 'water' && (
                      <g pointerEvents="none" style={{ animation: 'dofusWaterRipple 2.4s ease-in-out infinite' }}>
                        <ellipse cx={sx} cy={sy} rx="11" ry="5" fill="none" stroke="rgba(186,230,253,0.55)" strokeWidth="1.2" />
                        <ellipse cx={sx} cy={sy} rx="5" ry="2.2" fill="none" stroke="rgba(224,242,254,0.75)" strokeWidth="1" />
                      </g>
                    )}
                  </g>
                );
              })
            )}

            {/* Soft top spotlight over the arena */}
            <rect x="0" y="0" width="760" height="470" fill="url(#arenaSpotlight)" pointerEvents="none" />

            {/* 2. Living Entities (depth-sorted + animated breathing + hit shake) */}
            {sortedLivingEntities.map(ent => {
              const { sx, sy } = gridToIso(ent.pos.x, ent.pos.y);
              const isActive = battle.phase === 'active' && activeEntity?.id === ent.id;
              const isHit = Boolean(activeVfx?.hitEntityIds.includes(ent.id));
              const hpPct = Math.max(0, Math.min(100, (ent.hp / Math.max(1, ent.maxHp)) * 100));
              const ringColor = ent.team === 'player' ? '#38bdf8' : '#ef4444';

              return (
                <g
                  key={ent.id}
                  transform={`translate(${sx}, ${sy})`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCellClick(ent.pos.x, ent.pos.y);
                  }}
                  onMouseEnter={() => handleHoverCell(ent.pos.x, ent.pos.y)}
                  style={{ cursor: 'pointer', transition: 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)' }}
                >
                  {/* Active turn pulsing golden ring */}
                  {isActive && (
                    <ellipse
                      cx="0"
                      cy="2"
                      rx="25"
                      ry="12.5"
                      fill="rgba(251,191,36,0.12)"
                      stroke="#fbbf24"
                      strokeWidth="2.6"
                      strokeDasharray="6 3"
                      style={{ animation: 'dofusPulseRing 1.3s ease-in-out infinite' }}
                    />
                  )}
                  {/* Team base shadow & ring */}
                  <ellipse
                    cx="0"
                    cy="2"
                    rx="18"
                    ry="9"
                    fill="rgba(0,0,0,0.48)"
                    stroke={ringColor}
                    strokeWidth="2"
                  />

                  {/* Animated Sprite Group (idle breathing OR hit recoil shake) */}
                  <g
                    style={{
                      animation: isHit
                        ? 'dofusHitShake 0.36s ease-out'
                        : 'dofusIdleBob 2.2s ease-in-out infinite',
                    }}
                  >
                    {ent.img ? (
                      <image
                        href={ent.img}
                        x="-26"
                        y="-49"
                        width="52"
                        height="52"
                        preserveAspectRatio="xMidYMid meet"
                      />
                    ) : (
                      <text x="0" y="-12" textAnchor="middle" fontSize="28">
                        {ent.avatar}
                      </text>
                    )}
                  </g>

                  {/* HP + Shield Bar above head */}
                  <g transform="translate(-22, -57)">
                    <rect x="0" y="0" width="44" height="6.5" rx="3" fill="rgba(0,0,0,0.85)" stroke="rgba(255,255,255,0.28)" strokeWidth="0.8" />
                    <rect
                      x="0.5"
                      y="0.5"
                      width={Math.max(0, (43 * hpPct) / 100)}
                      height="5.5"
                      rx="2.5"
                      fill={ent.team === 'player' ? '#22c55e' : '#ef4444'}
                      style={{ transition: 'width 0.25s ease-out' }}
                    />
                    {ent.shield > 0 && (
                      <rect
                        x="0.5"
                        y="0.5"
                        width={Math.min(43, Math.max(4, (43 * ent.shield) / Math.max(1, ent.maxHp)))}
                        height="2.4"
                        rx="1"
                        fill="#38bdf8"
                      />
                    )}
                  </g>

                  {/* Status icons */}
                  {ent.statuses.length > 0 && (
                    <text x="0" y="-62" textAnchor="middle" fontSize="11">
                      {ent.statuses.slice(0, 3).map(s => s.emoji).join('')}
                    </text>
                  )}
                </g>
              );
            })}

            {/* 3. Directional Spell VFX (Projectile Beam + Elemental Impact Shockwaves) */}
            {activeVfx && (() => {
              const fromIso = gridToIso(activeVfx.from.x, activeVfx.from.y);
              const toIso = gridToIso(activeVfx.to.x, activeVfx.to.y);
              const showBeam = activeVfx.from.x !== activeVfx.to.x || activeVfx.from.y !== activeVfx.to.y;
              return (
                <g key={activeVfx.id} pointerEvents="none" filter="url(#vfxGlow)">
                  {showBeam && (
                    <line
                      x1={fromIso.sx}
                      y1={fromIso.sy - 20}
                      x2={toIso.sx}
                      y2={toIso.sy - 16}
                      stroke={activeVfx.color}
                      strokeWidth="4"
                      strokeLinecap="round"
                      style={{ animation: 'dofusBeamFade 0.42s ease-out forwards' }}
                    />
                  )}
                  {activeVfx.aoeCells.map((cell, i) => {
                    const cIso = gridToIso(cell.x, cell.y);
                    return (
                      <circle
                        key={i}
                        cx={cIso.sx}
                        cy={cIso.sy - 6}
                        r="8"
                        fill="none"
                        stroke={activeVfx.color}
                        style={{ animation: 'dofusShockwave 0.48s ease-out forwards' }}
                      />
                    );
                  })}
                  <text x={toIso.sx} y={toIso.sy - 22} textAnchor="middle" fontSize="22">
                    {activeVfx.emoji}
                  </text>
                </g>
              );
            })()}

            {/* 4. Animated Floating Combat Text */}
            {floats.map((fl, idx) => {
              const { sx, sy } = gridToIso(fl.pos.x, fl.pos.y);
              return (
                <g key={fl.id} transform={`translate(${sx}, ${sy - 56 - (idx % 3) * 14})`} pointerEvents="none">
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    fill={fl.color}
                    stroke="#000"
                    strokeWidth="3.2"
                    paintOrder="stroke"
                    fontWeight="900"
                    fontSize={fl.isCrit ? '18' : '14'}
                    style={{ animation: 'dofusFloatUp 1.05s ease-out forwards' }}
                  >
                    {fl.text}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* RIGHT FLOATING DRAWER: Entity Inspector + Tactical Log */}
        {showLog && (
          <div
            style={{
              position: 'absolute',
              right: '12px',
              top: '12px',
              bottom: '12px',
              width: '280px',
              background: 'rgba(10, 14, 22, 0.9)',
              border: '1px solid rgba(255,255,255,0.14)',
              borderRadius: '12px',
              display: 'flex',
              flexDirection: 'column',
              padding: '10px',
              gap: '10px',
              zIndex: 15,
              boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
            }}
          >
            {/* Entity Inspector */}
            <div
              style={{
                background: 'rgba(30, 41, 59, 0.65)',
                borderRadius: '10px',
                padding: '9px',
                border: '1px solid rgba(255,255,255,0.08)',
                fontSize: '0.75rem',
              }}
            >
              {inspectedEntity ? (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <strong style={{ color: inspectedEntity.team === 'player' ? '#38bdf8' : '#f87171' }}>
                      {inspectedEntity.avatar} {inspectedEntity.name}
                    </strong>
                    <span style={{ color: '#94a3b8' }}>Lvl {inspectedEntity.level}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', color: '#e2e8f0', marginBottom: '4px' }}>
                    <span>❤️ {inspectedEntity.hp}/{inspectedEntity.maxHp}</span>
                    {inspectedEntity.shield > 0 && <span style={{ color: '#38bdf8' }}>🛡️ {inspectedEntity.shield}</span>}
                    <span style={{ color: '#60a5fa' }}>⭐ {inspectedEntity.ap}/{inspectedEntity.maxAp} AP</span>
                    <span style={{ color: '#34d399' }}>🥾 {inspectedEntity.mp}/{inspectedEntity.maxMp} MP</span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', color: '#94a3b8', fontSize: '0.7rem' }}>
                    <span>🔒 Lock: {getEffectiveLock(inspectedEntity)}</span>
                    <span>💨 Dodge: {getEffectiveDodge(inspectedEntity)}</span>
                    <span>⚔️ {getEffectiveDamagePct(inspectedEntity) >= 0 ? '+' : ''}{getEffectiveDamagePct(inspectedEntity)}%</span>
                  </div>
                  {inspectedEntity.statuses.length > 0 && (
                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '6px' }}>
                      {inspectedEntity.statuses.map(st => (
                        <span
                          key={st.id}
                          style={{
                            padding: '1px 5px',
                            borderRadius: '4px',
                            background: 'rgba(0,0,0,0.45)',
                            color: '#f8fafc',
                            fontSize: '0.67rem',
                          }}
                        >
                          {st.emoji} {st.label} ({st.remainingTurns}t)
                        </span>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div style={{ color: '#94a3b8', fontSize: '0.73rem' }}>
                  Hover or click a combatant on the timeline to inspect HP, AP/MP, Lock/Dodge & active statuses.
                </div>
              )}
            </div>

            {/* Tactical Combat Log */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.72rem' }}>
              <div style={{ color: '#94a3b8', fontWeight: 700, fontSize: '0.68rem', textTransform: 'uppercase' }}>
                Tactical Log
              </div>
              {[...battle.log].reverse().slice(0, 22).map(entry => (
                <div key={entry.id} style={{ color: entry.color, lineHeight: 1.3 }}>
                  <span style={{ color: '#64748b', marginRight: '4px' }}>[R{entry.round}]</span>
                  {entry.text}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM DOFUS MEDALLION & SPELL HOTBAR */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          padding: '10px 14px',
          background: 'rgba(10, 14, 22, 0.92)',
          borderTop: '1px solid rgba(251, 191, 36, 0.25)',
          flexWrap: 'wrap',
        }}
      >
        {/* Left: Hero Medallion (HP / AP / MP) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              background: `linear-gradient(to top, #dc2626 ${Math.round((hero.hp / Math.max(1, hero.maxHp)) * 100)}%, #1e293b ${Math.round((hero.hp / Math.max(1, hero.maxHp)) * 100)}%)`,
              border: '2px solid #fbbf24',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontWeight: 900,
              fontSize: '0.74rem',
              lineHeight: 1.1,
              boxShadow: '0 0 12px rgba(220,38,38,0.4)',
            }}
            title={`Vitality: ${hero.hp} / ${hero.maxHp}${hero.shield > 0 ? ` (+${hero.shield} Shield)` : ''}`}
          >
            <span>❤️</span>
            <span>{hero.hp}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', gap: '6px' }}>
              <span
                style={{
                  background: 'rgba(37, 99, 235, 0.25)',
                  border: '1px solid #60a5fa',
                  color: '#93c5fd',
                  borderRadius: '7px',
                  padding: '2px 8px',
                  fontWeight: 800,
                  fontSize: '0.8rem',
                }}
              >
                ⭐ {hero.ap}/{hero.maxAp} AP
              </span>
              <span
                style={{
                  background: 'rgba(16, 185, 129, 0.22)',
                  border: '1px solid #34d399',
                  color: '#6ee7b7',
                  borderRadius: '7px',
                  padding: '2px 8px',
                  fontWeight: 800,
                  fontSize: '0.8rem',
                }}
              >
                🥾 {hero.mp}/{hero.maxMp} MP
              </span>
            </div>
            <div style={{ fontSize: '0.68rem', color: '#94a3b8' }}>
              {battle.phase === 'placement'
                ? 'Choose your starting cell'
                : isPlayerTurn
                  ? selectedSpell
                    ? `Targeting: ${selectedSpell.name} (Esc to cancel)`
                    : 'Click green tile to move or pick a spell'
                  : `⏳ ${activeEntity?.name || 'Enemy'} is acting...`}
            </div>
          </div>
        </div>

        {/* Center: Spell Hotbar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', flex: 1, justifyContent: 'center' }}>
          {hero.spells.map((sp, idx) => {
            const check = canCastSpell(battle, hero, sp);
            const isSelected = selectedSpellId === sp.id;
            const cd = hero.cooldowns[sp.id] || 0;
            const elemCol = ELEMENT_COLORS[sp.element];
            const hotkey = idx === 9 ? '0' : `${idx + 1}`;
            const tooltip = [
              `${sp.name} (${sp.apCost} AP | Range ${sp.minRange}-${sp.maxRange}${sp.castInLine ? ' Line' : ''}${!sp.lineOfSight ? ' No-LoS' : ''})`,
              sp.damageMax > 0 ? `Damage: ${sp.damageMin}-${sp.damageMax} ${ELEMENT_EMOJI[sp.element]}` : null,
              sp.healMax ? `Heal: ${sp.healMin}-${sp.healMax} 💚` : null,
              sp.aoe.shape !== 'single' ? `AoE: ${sp.aoe.shape} (${sp.aoe.size})` : null,
              sp.description,
              !check.ok && battle.phase === 'active' ? `⚠️ ${check.reason}` : null,
            ].filter(Boolean).join('\n');

            return (
              <button
                key={sp.id}
                disabled={!isPlayerTurn || !check.ok}
                onClick={() => setSelectedSpellId(prev => (prev === sp.id ? null : sp.id))}
                title={tooltip}
                style={{
                  position: 'relative',
                  width: '54px',
                  height: '54px',
                  borderRadius: '10px',
                  border: isSelected ? '2px solid #fbbf24' : `1.5px solid ${check.ok && isPlayerTurn ? elemCol : 'rgba(255,255,255,0.12)'}`,
                  background: isSelected
                    ? 'rgba(251, 191, 36, 0.25)'
                    : check.ok && isPlayerTurn
                      ? 'rgba(30, 41, 59, 0.9)'
                      : 'rgba(15, 23, 42, 0.5)',
                  opacity: check.ok && isPlayerTurn ? 1 : 0.62,
                  cursor: check.ok && isPlayerTurn ? 'pointer' : 'not-allowed',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '2px',
                  transition: 'transform 0.12s',
                  transform: isSelected ? 'translateY(-3px)' : 'none',
                }}
              >
                <span style={{ position: 'absolute', top: '2px', left: '4px', fontSize: '0.6rem', color: '#94a3b8', fontWeight: 700 }}>
                  {hotkey}
                </span>
                <span
                  style={{
                    position: 'absolute',
                    top: '2px',
                    right: '3px',
                    fontSize: '0.62rem',
                    fontWeight: 900,
                    color: '#93c5fd',
                  }}
                >
                  {sp.apCost}
                </span>
                <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>{sp.emoji}</span>
                <span
                  style={{
                    fontSize: '0.68rem',
                    color: check.ok && isPlayerTurn ? '#e2e8f0' : '#cbd5e1',
                    maxWidth: '50px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    marginTop: '2px',
                  }}
                >
                  {sp.name.split(' ')[0]}
                </span>
                {cd > 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'rgba(0,0,0,0.72)',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fbbf24',
                      fontWeight: 900,
                      fontSize: '0.9rem',
                    }}
                  >
                    {cd}t
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Right: Quick Heal + End Turn Button (padded left of floating music button) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingRight: '58px' }}>
          {quickFood && onUseFood && (
            <button
              disabled={!isPlayerTurn || foodCooldownRemainingMs > 0 || foodUsesThisCombat >= maxFoodPerFight}
              onClick={handleQuickHeal}
              title={`Eat ${quickFood.name} (${foodUsesThisCombat}/${maxFoodPerFight} used this fight)`}
              style={{
                padding: '9px 11px',
                borderRadius: '10px',
                border: '1px solid rgba(16, 185, 129, 0.5)',
                background: 'rgba(16, 185, 129, 0.18)',
                color: '#6ee7b7',
                fontWeight: 700,
                fontSize: '0.78rem',
                cursor: isPlayerTurn && foodCooldownRemainingMs <= 0 && foodUsesThisCombat < maxFoodPerFight ? 'pointer' : 'not-allowed',
                opacity: isPlayerTurn && foodCooldownRemainingMs <= 0 && foodUsesThisCombat < maxFoodPerFight ? 1 : 0.45,
              }}
            >
              {quickFood.emoji} Heal ({inventory?.[quickFood.id] || 0})
            </button>
          )}

          {battle.phase === 'active' && (
            <button
              disabled={!isPlayerTurn}
              onClick={handleEndTurn}
              style={{
                padding: '10px 18px',
                borderRadius: '10px',
                border: 'none',
                background: isPlayerTurn
                  ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                  : 'rgba(51, 65, 85, 0.7)',
                color: isPlayerTurn ? '#000' : '#94a3b8',
                fontWeight: 900,
                fontSize: '0.84rem',
                cursor: isPlayerTurn ? 'pointer' : 'not-allowed',
                minWidth: '126px',
              }}
            >
              {isPlayerTurn ? '⏭️ End Turn' : '⏳ Enemy Turn'}
            </button>
          )}
        </div>
      </div>

      {/* VICTORY / DEFEAT OVERLAY MODAL */}
      {(battle.phase === 'victory' || battle.phase === 'defeat') && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(2, 6, 23, 0.78)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 30,
          }}
        >
          <div
            style={{
              background: 'linear-gradient(160deg, #1e293b, #0f172a)',
              border: `2px solid ${battle.phase === 'victory' ? '#fbbf24' : '#ef4444'}`,
              borderRadius: '16px',
              padding: '24px 30px',
              maxWidth: '400px',
              width: '90%',
              textAlign: 'center',
              boxShadow: '0 20px 50px rgba(0,0,0,0.7)',
            }}
          >
            <div style={{ fontSize: '2.6rem', marginBottom: '6px' }}>
              {battle.phase === 'victory' ? '🏆' : '💀'}
            </div>
            <h3
              style={{
                margin: '0 0 8px',
                fontSize: '1.35rem',
                color: battle.phase === 'victory' ? '#fbbf24' : '#f87171',
              }}
            >
              {battle.phase === 'victory' ? 'Tactical Victory!' : 'Defeated in Battle'}
            </h3>
            <p style={{ margin: '0 0 16px', fontSize: '0.84rem', color: '#cbd5e1' }}>
              {battle.phase === 'victory'
                ? `You defeated ${battle.entities.filter(e => e.team === 'enemy').length} monster(s) in ${battle.round} rounds! Collect your XP, Kamas, and drops.`
                : 'You fell on the battlefield. Return to recover your strength and try a new tactical approach!'}
            </p>
            <button
              onClick={() => handleFinishClick(battle.phase === 'victory' ? 'victory' : 'defeat')}
              style={{
                padding: '10px 24px',
                borderRadius: '10px',
                border: 'none',
                background: battle.phase === 'victory'
                  ? 'linear-gradient(135deg, #fbbf24, #d97706)'
                  : 'linear-gradient(135deg, #ef4444, #b91c1c)',
                color: battle.phase === 'victory' ? '#000' : '#fff',
                fontWeight: 900,
                fontSize: '0.9rem',
                cursor: 'pointer',
              }}
            >
              {battle.phase === 'victory' ? '🎁 Claim Loot & Continue' : '🏥 Recover & Return'}
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return createPortal(arenaContent, document.body);
});
