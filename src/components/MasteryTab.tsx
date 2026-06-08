import React from 'react';
import { Handshake } from 'lucide-react';
import { ItemIcon } from './ItemIcon';
import { GATHER_RESOURCES, HIRELING_MAX_COUNT, HIRELING_HIRE_COST, HIRELING_LEVEL_LOCK } from '../App';
import { MONSTERS } from '../game/Monsters';
import { RECIPES } from '../game/Recipes';

interface MasteryData {
  level: number;
  xp: number;
}

export type MasteryState = Record<string, MasteryData>;

interface Hireling {
  id: string;
  name: string;
  profession: 'gathering' | 'crafting' | 'idle';
  targetId: string | null;
  hiredAt: number;
}

interface MasteryTabProps {
  mastery: MasteryState;
  level: number;
  gold: number;
  hirelings: Hireling[];
  handleHireHireling: () => void;
  handleAssignHireling: (hirelingId: string, resourceId: string) => void;
}

export const MasteryTab: React.FC<MasteryTabProps> = React.memo(({
  mastery,
  level,
  gold,
  hirelings,
  handleHireHireling,
  handleAssignHireling
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '10px' }}>

      {/* HIRELING WORKSHOP (A3) */}
      <div className="glass-panel" style={{ padding: '20px', textAlign: 'left' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <h2 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--c-gold)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🤝 Hireling Workshop
          </h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)' }}>
            {hirelings.length}/{HIRELING_MAX_COUNT} hired
          </span>
        </div>
        <p style={{ margin: '0 0 14px 0', fontSize: '0.85rem', color: 'var(--c-text-muted)', lineHeight: 1.5 }}>
          Hire NPC helpers to passively gather resources for you, even while you are away. Each hireling produces <strong style={{ color: '#fff' }}>1 unit per minute</strong> of their assigned resource.
        </p>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
          <button
            onClick={handleHireHireling}
            disabled={hirelings.length >= HIRELING_MAX_COUNT || gold < HIRELING_HIRE_COST || level < HIRELING_LEVEL_LOCK}
            className="btn"
            style={{
              padding: '8px 14px',
              fontSize: '0.8rem',
              background: (hirelings.length >= HIRELING_MAX_COUNT || gold < HIRELING_HIRE_COST || level < HIRELING_LEVEL_LOCK) ? 'rgba(255,255,255,0.05)' : 'var(--c-gold)',
              color: (hirelings.length >= HIRELING_MAX_COUNT || gold < HIRELING_HIRE_COST || level < HIRELING_LEVEL_LOCK) ? 'var(--c-text-muted)' : '#020617',
              border: 'none',
              borderRadius: '6px',
              fontWeight: 'bold',
              cursor: (hirelings.length >= HIRELING_MAX_COUNT || gold < HIRELING_HIRE_COST || level < HIRELING_LEVEL_LOCK) ? 'not-allowed' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Handshake size={16} /> Hire Helper ({HIRELING_HIRE_COST}g)
          </button>
          {level < HIRELING_LEVEL_LOCK && (
            <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', alignSelf: 'center' }}>
              Unlocks at level {HIRELING_LEVEL_LOCK}
            </span>
          )}
        </div>

        {hirelings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px', color: 'var(--c-text-muted)', border: '1px dashed var(--c-border)', borderRadius: '8px', fontSize: '0.85rem' }}>
            No hirelings yet. Hire one to start earning resources passively!
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
            {hirelings.map(h => {
              const target = GATHER_RESOURCES.find(r => r.id === h.targetId);
              return (
                <div key={h.id} style={{
                  background: 'rgba(0,0,0,0.2)',
                  border: '1px solid var(--c-border)',
                  borderRadius: '8px',
                  padding: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>
                      🧑 {h.name}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)' }}>
                    Status: {h.profession === 'gathering' && target
                      ? <span style={{ color: '#10b981' }}>Gathering {target.emoji} {target.name}</span>
                      : <span style={{ color: '#f59e0b' }}>Idle — pick a target</span>}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {GATHER_RESOURCES.map(r => {
                      const isActive = h.targetId === r.id;
                      const locked = level < r.levelReq;
                      return (
                        <button
                          key={r.id}
                          disabled={locked}
                          onClick={() => handleAssignHireling(h.id, r.id)}
                          title={locked ? `Requires level ${r.levelReq}` : `Assign to gather ${r.name} (1 / 60s)`}
                          style={{
                            flex: '1 1 auto',
                            background: isActive ? 'rgba(251, 191, 36, 0.15)' : 'rgba(255,255,255,0.04)',
                            border: isActive ? '1px solid var(--c-gold)' : '1px solid var(--c-border)',
                            color: locked ? 'var(--c-text-muted)' : '#fff',
                            borderRadius: '4px',
                            fontSize: '0.7rem',
                            padding: '4px 6px',
                            cursor: locked ? 'not-allowed' : 'pointer',
                            opacity: locked ? 0.4 : 1
                          }}
                        >
                          {r.emoji} {r.name.replace('Golden ', '').replace('Ash ', '')}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="glass-panel" style={{ padding: '20px', textAlign: 'left' }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '1.25rem', color: 'var(--c-gold)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
          👑 Skill & Combat Mastery
        </h2>
        <p style={{ margin: '0', fontSize: '0.85rem', color: 'var(--c-text-muted)', lineHeight: '1.5' }}>
          Mastery rewards your dedication! By gathering resources, crafting equipment, or defeating monsters, you gain Mastery XP. Each level (up to 99) grants passive bonuses: <strong style={{ color: '#fff' }}>+0.5% gathering/crafting double yield chance & speed/value</strong>, or <strong style={{ color: '#fff' }}>+0.5% damage & prospecting</strong> against specific monsters.
        </p>
      </div>

      <div className="mastery-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {/* FARMING MASTERY */}
        <div className="glass-panel" style={{ padding: '16px', textAlign: 'left' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', borderBottom: '1px solid var(--c-border)', paddingBottom: '8px' }}>
            🌾 Farming Mastery
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {GATHER_RESOURCES.map(res => {
              const mState = mastery[res.id] || { level: 1, xp: 0 };
              const nextXp = Math.round(40 * Math.pow(mState.level, 1.8));
              const xpPercent = mState.level >= 99 ? 100 : (mState.xp / nextXp) * 100;
              const speedBonus = ((mState.level - 1) * 0.5).toFixed(1);
              return (
                <div key={res.id} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                    <span style={{ fontWeight: 'bold', color: '#fff' }}>{res.emoji} {res.name}</span>
                    <span style={{ color: 'var(--c-gold)', fontWeight: 'bold' }}>Lvl {mState.level} / 99</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
                    <div style={{ height: '100%', width: `${xpPercent}%`, background: 'linear-gradient(90deg, #f59e0b, #d97706)', borderRadius: '4px' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>
                    <span>{mState.level >= 99 ? 'MAX' : `${mState.xp} / ${nextXp} XP`}</span>
                    <span style={{ color: 'var(--c-green)' }}>+{speedBonus}% Speed & Yield</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* COMBAT MASTERY */}
        <div className="glass-panel" style={{ padding: '16px', textAlign: 'left' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', borderBottom: '1px solid var(--c-border)', paddingBottom: '8px' }}>
            ⚔️ Combat Mastery
          </h3>
          <div className="mastery-item-list" style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '420px', overflowY: 'auto', paddingRight: '4px' }}>
            {Array.from(new Set(MONSTERS.map(m => m.type))).map(mType => {
              const mState = mastery[mType] || { level: 1, xp: 0 };
              const nextXp = Math.round(40 * Math.pow(mState.level, 1.8));
              const xpPercent = mState.level >= 99 ? 100 : (mState.xp / nextXp) * 100;
              const dmgBonus = ((mState.level - 1) * 0.5).toFixed(1);
              const readableName = mType.replace('_', ' ').toUpperCase();
              // Get matching monster template for emoji
              const mTemplate = MONSTERS.find(m => m.type === mType);
              const emoji = mTemplate?.avatar || '👹';
              return (
                <div key={mType} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                    <span style={{ fontWeight: 'bold', color: '#fff' }}>{emoji} {readableName}</span>
                    <span style={{ color: 'var(--c-gold)', fontWeight: 'bold' }}>Lvl {mState.level} / 99</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
                    <div style={{ height: '100%', width: `${xpPercent}%`, background: 'linear-gradient(90deg, #ef4444, #b91c1c)', borderRadius: '4px' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>
                    <span>{mState.level >= 99 ? 'MAX' : `${mState.xp} / ${nextXp} XP`}</span>
                    <span style={{ color: 'var(--c-green)' }}>+{dmgBonus}% Dmg & Prospecting</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CRAFTING MASTERY */}
        <div className="glass-panel" style={{ padding: '16px', textAlign: 'left' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', borderBottom: '1px solid var(--c-border)', paddingBottom: '8px' }}>
            🔨 Crafting Mastery
          </h3>
          <div className="mastery-item-list" style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '420px', overflowY: 'auto', paddingRight: '4px' }}>
            {RECIPES.filter(r => r.slot !== 'dofus').map(recipe => {
              const mState = mastery[recipe.id] || { level: 1, xp: 0 };
              const nextXp = Math.round(40 * Math.pow(mState.level, 1.8));
              const xpPercent = mState.level >= 99 ? 100 : (mState.xp / nextXp) * 100;
              const craftBonus = ((mState.level - 1) * 0.5).toFixed(1);
              return (
                <div key={recipe.id} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <ItemIcon slot={recipe.slot} rarity={recipe.rarity} size={24} />
                      <span style={{ fontWeight: 'bold', color: '#fff' }}>{recipe.name}</span>
                    </div>
                    <span style={{ color: 'var(--c-gold)', fontWeight: 'bold' }}>Lvl {mState.level} / 99</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
                    <div style={{ height: '100%', width: `${xpPercent}%`, background: 'linear-gradient(90deg, #10b981, #059669)', borderRadius: '4px' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>
                    <span>{mState.level >= 99 ? 'MAX' : `${mState.xp} / ${nextXp} XP`}</span>
                    <span style={{ color: 'var(--c-green)' }}>+{craftBonus}% Yield & Sell Val</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
});

MasteryTab.displayName = 'MasteryTab';
