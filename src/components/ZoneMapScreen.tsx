import React, { useState, useEffect, useMemo } from 'react';
import { MONSTERS } from '../game/Monsters';
import {
  type ZoneMonsterGroup,
  generateZoneMonsterGroups,
  inferBiomeForMonster,
  findDungeonForZone,
} from '../game/TacticalMaps';

interface ZoneMapScreenProps {
  selectedZone: number;
  onSelectZone: (zoneIdx: number) => void;
  playerLevel: number;
  playerImg?: string;
  playerAvatar: string;
  playerName: string;
  onEngageGroup: (group: ZoneMonsterGroup) => void;
  onEnterDungeon?: (dungeonId: string) => void;
  inventory: Record<string, number>;
  isRecovering: boolean;
}

const BIOME_SCENES: Record<string, { bg: string; deco: string[]; label: string }> = {
  plains: {
    bg: 'radial-gradient(ellipse at 50% 35%, #2f5e2e 0%, #1c3b1e 55%, #0f2112 100%)',
    deco: ['🌾', '🌼', '🪨', '🌿', '🌳'],
    label: 'Astrub Plains',
  },
  forest: {
    bg: 'radial-gradient(ellipse at 50% 35%, #1e4d32 0%, #123020 55%, #091a11 100%)',
    deco: ['🌲', '🍄', '🌳', '🪨', '🍃'],
    label: 'Amakna Woods',
  },
  cavern: {
    bg: 'radial-gradient(ellipse at 50% 35%, #433c4d 0%, #27222e 55%, #120f17 100%)',
    deco: ['⛰️', '🪨', '💎', '🕳️', '🔥'],
    label: 'Crackler Caverns',
  },
  pagoda: {
    bg: 'radial-gradient(ellipse at 50% 35%, #5e2c24 0%, #381813 55%, #1a0b09 100%)',
    deco: ['🎋', '🏮', '🌸', '🪨', '⛩️'],
    label: 'Pandala Highlands',
  },
  glacier: {
    bg: 'radial-gradient(ellipse at 50% 35%, #2c6485 0%, #163b52 55%, #091b29 100%)',
    deco: ['🧊', '❄️', '🏔️', '🌲', '☃️'],
    label: 'Frigost Glacier',
  },
  jungle: {
    bg: 'radial-gradient(ellipse at 50% 35%, #2f5e24 0%, #1a3b15 55%, #0c1f0a 100%)',
    deco: ['🌴', '🌺', '🪨', '🥥', '🌊'],
    label: 'Moon Island Jungle',
  },
  sanctum: {
    bg: 'radial-gradient(ellipse at 50% 35%, #47286b 0%, #26143d 55%, #11081c 100%)',
    deco: ['🔮', '✨', '🕯️', '🪨', '⚡'],
    label: 'Dimensional Sanctum',
  },
};

export const ZoneMapScreen: React.FC<ZoneMapScreenProps> = React.memo(({
  selectedZone,
  onSelectZone,
  playerLevel,
  playerImg,
  playerAvatar,
  playerName,
  onEngageGroup,
  onEnterDungeon,
  inventory,
  isRecovering,
}) => {
  const currentMonster = MONSTERS[selectedZone] || MONSTERS[0];
  const biome = inferBiomeForMonster(currentMonster.type);
  const scene = BIOME_SCENES[biome] || BIOME_SCENES.plains;
  const linkedDungeon = useMemo(() => findDungeonForZone(currentMonster.type), [currentMonster.type]);

  const [groups, setGroups] = useState<ZoneMonsterGroup[]>(() =>
    generateZoneMonsterGroups(selectedZone, playerLevel)
  );
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  useEffect(() => {
    setGroups(generateZoneMonsterGroups(selectedZone, playerLevel));
    setSelectedGroupId(null);
  }, [selectedZone]);

  const selectedGroup = useMemo(
    () => groups.find(g => g.id === selectedGroupId) || null,
    [groups, selectedGroupId]
  );

  const handleRefreshGroups = () => {
    setGroups(generateZoneMonsterGroups(selectedZone, playerLevel));
    setSelectedGroupId(null);
  };

  const canGoPrev = selectedZone > 0;
  const canGoNext = selectedZone < MONSTERS.length - 1;

  return (
    <div
      style={{
        borderRadius: '14px',
        border: '1px solid rgba(251, 191, 36, 0.3)',
        overflow: 'hidden',
        background: '#0f172a',
        boxShadow: '0 10px 32px rgba(0,0,0,0.45)',
      }}
    >
      {/* Top Map Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          padding: '10px 14px',
          background: 'rgba(15, 23, 42, 0.95)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.1rem' }}>🗺️</span>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.92rem', color: '#fbbf24' }}>
              {currentMonster.name.replace(' (Boss)', '')} Territory
              <span style={{ color: '#94a3b8', fontWeight: 600, fontSize: '0.76rem', marginLeft: '8px' }}>
                [{selectedZone + 1}, 0] · {scene.label}
              </span>
            </div>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
              Click any roaming monster group to inspect and launch tactical turn-based PvE combat!
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            disabled={!canGoPrev}
            onClick={() => canGoPrev && onSelectZone(selectedZone - 1)}
            style={{
              padding: '5px 10px',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.15)',
              background: 'rgba(255,255,255,0.06)',
              color: canGoPrev ? '#f8fafc' : '#475569',
              cursor: canGoPrev ? 'pointer' : 'not-allowed',
              fontSize: '0.75rem',
              fontWeight: 700,
            }}
          >
            ◀ Prev Map
          </button>
          <button
            disabled={!canGoNext}
            onClick={() => canGoNext && onSelectZone(selectedZone + 1)}
            style={{
              padding: '5px 10px',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.15)',
              background: 'rgba(255,255,255,0.06)',
              color: canGoNext ? '#f8fafc' : '#475569',
              cursor: canGoNext ? 'pointer' : 'not-allowed',
              fontSize: '0.75rem',
              fontWeight: 700,
            }}
          >
            Next Map ▶
          </button>
          <button
            onClick={handleRefreshGroups}
            style={{
              padding: '5px 11px',
              borderRadius: '8px',
              border: '1px solid rgba(56, 189, 248, 0.4)',
              background: 'rgba(56, 189, 248, 0.14)',
              color: '#7dd3fc',
              cursor: 'pointer',
              fontSize: '0.75rem',
              fontWeight: 700,
            }}
          >
            🔄 Respawn Packs
          </button>
        </div>
      </div>

      {/* Interactive Dofus Map Screen */}
      <div
        style={{
          position: 'relative',
          height: '450px',
          background: scene.bg,
          overflow: 'hidden',
          userSelect: 'none',
        }}
      >
        {/* Subtle isometric grid lines */}
        <svg
          viewBox="0 0 800 360"
          preserveAspectRatio="none"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.12, pointerEvents: 'none', overflow: 'hidden' }}
        >
          {Array.from({ length: 16 }).map((_, i) => (
            <line key={`a${i}`} x1={i * 60 - 120} y1="0" x2={i * 60 + 240} y2="360" stroke="#fff" strokeWidth="1" />
          ))}
          {Array.from({ length: 16 }).map((_, i) => (
            <line key={`b${i}`} x1={i * 60 + 240} y1="0" x2={i * 60 - 120} y2="360" stroke="#fff" strokeWidth="1" />
          ))}
        </svg>

        {/* Decorative Biome Landmarks */}
        {[
          { x: 8, y: 15, i: 0 },
          { x: 88, y: 16, i: 1 },
          { x: 10, y: 84, i: 2 },
          { x: 90, y: 84, i: 3 },
          { x: 50, y: 14, i: 4 },
        ].map((d, idx) => (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: `${d.x}%`,
              top: `${d.y}%`,
              transform: 'translate(-50%, -50%)',
              fontSize: '1.9rem',
              opacity: 0.45,
              pointerEvents: 'none',
            }}
          >
            {scene.deco[d.i % scene.deco.length]}
          </div>
        ))}

        {/* Player Avatar standing on the map */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '82%',
            transform: 'translate(-50%, -50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            pointerEvents: 'none',
            zIndex: 3,
          }}
        >
          {playerImg ? (
            <img
              src={playerImg}
              alt={playerName}
              decoding="async"
              style={{ width: '48px', height: '48px', objectFit: 'contain', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.7))' }}
            />
          ) : (
            <span style={{ fontSize: '2rem' }}>{playerAvatar}</span>
          )}
          <span
            style={{
              background: 'rgba(15,23,42,0.85)',
              color: '#38bdf8',
              fontSize: '0.68rem',
              fontWeight: 800,
              padding: '1px 7px',
              borderRadius: '6px',
              border: '1px solid rgba(56,189,248,0.5)',
            }}
          >
            {playerName} (Lvl {playerLevel})
          </span>
        </div>

        {/* Optional Dungeon Portal */}
        {linkedDungeon && onEnterDungeon && (
          <button
            onClick={() => onEnterDungeon(linkedDungeon.id)}
            style={{
              position: 'absolute',
              right: '14px',
              top: '14px',
              zIndex: 5,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '10px',
              border: '1px solid #a855f7',
              background: 'rgba(88, 28, 135, 0.85)',
              color: '#f3e8ff',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '0.74rem',
              boxShadow: '0 4px 16px rgba(168, 85, 247, 0.4)',
            }}
            title={`Enter ${linkedDungeon.name} (Lvl ${linkedDungeon.levelReq}+)`}
          >
            <span>🏰 {linkedDungeon.name}</span>
            <span style={{ color: '#fde047' }}>
              🗝️ {inventory[linkedDungeon.keyRequired] || 0}
            </span>
          </button>
        )}

        {/* Clickable Monster Groups */}
        {groups.map(grp => {
          const lead = grp.monsters[0];
          const isSel = selectedGroupId === grp.id;
          return (
            <button
              key={grp.id}
              disabled={isRecovering}
              onClick={() => {
                if (isSel) {
                  onEngageGroup(grp);
                } else {
                  setSelectedGroupId(grp.id);
                }
              }}
              style={{
                position: 'absolute',
                left: `${grp.posX}%`,
                top: `${grp.posY}%`,
                transform: `translate(-50%, -50%) scale(${isSel ? 1.12 : 1})`,
                background: isSel
                  ? 'rgba(251, 191, 36, 0.25)'
                  : grp.isArchmonster
                    ? 'rgba(234, 179, 8, 0.22)'
                    : 'rgba(15, 23, 42, 0.72)',
                border: isSel
                  ? '2px solid #fbbf24'
                  : grp.isArchmonster
                    ? '2px solid #facc15'
                    : '1px solid rgba(255,255,255,0.22)',
                borderRadius: '12px',
                padding: '6px 10px',
                cursor: isRecovering ? 'not-allowed' : 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '2px',
                zIndex: isSel ? 6 : 4,
                transition: 'transform 0.16s ease, background-color 0.16s ease, border-color 0.16s ease',
                boxShadow: grp.isArchmonster
                  ? '0 0 18px rgba(250, 204, 21, 0.55)'
                  : '0 6px 16px rgba(0,0,0,0.45)',
              }}
            >
              {grp.stars > 0 && (
                <div style={{ fontSize: '0.62rem', lineHeight: 1, letterSpacing: '1px' }}>
                  {'⭐'.repeat(grp.stars)}
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                {grp.monsters.slice(0, 3).map((m, idx) =>
                  m.img ? (
                    <img
                      key={idx}
                      src={m.img}
                      alt={m.name}
                      loading="lazy"
                      decoding="async"
                      style={{
                        width: idx === 0 ? '42px' : '28px',
                        height: idx === 0 ? '42px' : '28px',
                        objectFit: 'contain',
                        marginLeft: idx > 0 ? '-10px' : '0',
                      }}
                    />
                  ) : (
                    <span key={idx} style={{ fontSize: idx === 0 ? '1.6rem' : '1.1rem' }}>
                      {m.avatar}
                    </span>
                  )
                )}
              </div>
              <div style={{ fontSize: '0.7rem', fontWeight: 800, color: grp.isArchmonster ? '#fde047' : '#f8fafc', whiteSpace: 'nowrap' }}>
                {grp.isArchmonster ? '👑 ' : ''}
                {lead.name.replace(' (Boss)', '')} {grp.monsters.length > 1 ? `×${grp.monsters.length}` : ''}
              </div>
              <div style={{ fontSize: '0.65rem', color: '#94a3b8' }}>
                Group Lvl {grp.totalLevel}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Monster Group Action Footer */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          padding: '10px 14px',
          background: 'rgba(15, 23, 42, 0.96)',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          flexWrap: 'wrap',
        }}
      >
        {selectedGroup ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <strong style={{ color: '#fbbf24', fontSize: '0.84rem' }}>
                {selectedGroup.isArchmonster ? '👑 Archmonster Pack' : 'Selected Pack'} (Lvl {selectedGroup.totalLevel}):
              </strong>
              {selectedGroup.monsters.map((m, idx) => (
                <span
                  key={idx}
                  style={{
                    fontSize: '0.74rem',
                    padding: '2px 8px',
                    borderRadius: '6px',
                    background: 'rgba(255,255,255,0.08)',
                    color: '#e2e8f0',
                  }}
                >
                  {m.avatar} {m.name} (Lvl {m.level} · {m.maxHp} HP)
                </span>
              ))}
              {selectedGroup.stars > 0 && (
                <span style={{ fontSize: '0.74rem', color: '#fde047', fontWeight: 700 }}>
                  +{selectedGroup.stars * 20}% XP & Drops
                </span>
              )}
            </div>
            <button
              disabled={isRecovering}
              onClick={() => onEngageGroup(selectedGroup)}
              style={{
                padding: '8px 20px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #ef4444, #b91c1c)',
                color: '#fff',
                fontWeight: 900,
                fontSize: '0.85rem',
                cursor: isRecovering ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 14px rgba(239, 68, 68, 0.45)',
              }}
            >
              ⚔️ Attack Group!
            </button>
          </>
        ) : (
          <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
            💡 Select a monster group on the map (or click it twice) to enter the isometric Dofus Tactical Arena.
          </div>
        )}
      </div>
    </div>
  );
});
