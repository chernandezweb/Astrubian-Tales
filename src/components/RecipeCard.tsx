import React from 'react';
import { ItemIcon } from './ItemIcon';
import type { EquipmentItem } from '../game/types';
import { ITEMS_DATABASE } from '../game/Items';
import { SETS_DATABASE } from '../game/Sets';
import { CRAFT_SLOT_LABELS, getOptimalLevel, isInventoryCraftSlot } from '../App';

type RecipeRecommendation = { recommended: boolean; reason: string };

const computeRecommendation = (
  recipe: EquipmentItem,
  level: number,
  selectedClassId: string,
): RecipeRecommendation => {
  if (level <= 15) {
    if (recipe.setName === 'adventurer_set') {
      return { recommended: true, reason: 'Level 1-15 Starter Set' };
    }
  }

  if (level >= 10 && level <= 45) {
    if (selectedClassId === 'iop' || selectedClassId === 'sacrier') {
      if (recipe.setName === 'gobball_set') return { recommended: true, reason: 'Best Strength & HP Set' };
      if (recipe.setName === 'green_scara_set') return { recommended: true, reason: 'Earth & HP Scarab Set' };
    }
    if (selectedClassId === 'cra') {
      if (recipe.setName === 'tofu_set') return { recommended: true, reason: 'Best Agility Match (AP/MP bonus)' };
      if (recipe.setName === 'white_scara_set') return { recommended: true, reason: 'Air & HP Scarab Set' };
    }
    if (selectedClassId === 'eniripsa') {
      if (recipe.setName === 'red_scara_set') return { recommended: true, reason: 'Best Intelligence Set' };
    }
    if (selectedClassId === 'enutrof') {
      if (recipe.setName === 'blue_scara_set') return { recommended: true, reason: 'Chance & HP Scarab Set' };
      if (recipe.id === 'fish_scale_ring' || recipe.id === 'amulet_luck' || recipe.id === 'tofu_amulet') {
        return { recommended: true, reason: 'Chance & Wisdom Stats' };
      }
    }
    if (recipe.setName === 'prespic_set') return { recommended: true, reason: 'Leveling & Wisdom Booster' };
  }

  if (level >= 45 && level <= 85) {
    if (selectedClassId === 'iop' || selectedClassId === 'sacrier') {
      if (recipe.setName === 'bwork_set') return { recommended: true, reason: 'Strength & MP Set' };
      if (recipe.setName === 'ancestral_set') return { recommended: true, reason: 'Strength & HP Set' };
      if (recipe.setName === 'terradala_set') return { recommended: true, reason: 'Earth & HP Dala Set' };
    }
    if (selectedClassId === 'enutrof') {
      if (recipe.setName === 'ancestral_set') return { recommended: true, reason: 'Chance & HP Set' };
      if (recipe.setName === 'akwadala_set') return { recommended: true, reason: 'Chance & HP Dala Set' };
    }
    if (selectedClassId === 'eniripsa') {
      if (recipe.setName === 'feudala_set') return { recommended: true, reason: 'Intelligence Set' };
    }
    if (selectedClassId === 'cra') {
      if (recipe.setName === 'glacial_set') return { recommended: true, reason: 'Agility & HP Set' };
      if (recipe.setName === 'aerdala_set') return { recommended: true, reason: 'Agility & HP Dala Set' };
    }
  }

  if (level >= 80) {
    if (selectedClassId === 'iop' || selectedClassId === 'sacrier') {
      if (recipe.setName === 'moowolf_set') return { recommended: true, reason: 'High Strength Set' };
      if (recipe.setName === 'soft_oak_set') return { recommended: true, reason: 'Strength/Intelligence Set' };
      if (recipe.id === 'solomonk') return { recommended: true, reason: 'High Strength/Agility Gear' };
    }
    if (selectedClassId === 'eniripsa') {
      if (recipe.setName === 'soft_oak_set') return { recommended: true, reason: 'Intelligence & HP Set' };
    }
    if (selectedClassId === 'cra') {
      if (recipe.id === 'solomonk') return { recommended: true, reason: 'High Agility & HP Hat' };
    }
  }

  return { recommended: false, reason: '' };
};

interface RecipeCardProps {
  recipe: EquipmentItem;
  inventory: Record<string, number>;
  craftedInventory: EquipmentItem[];
  equipped: Record<string, EquipmentItem | null | undefined>;
  level: number;
  selectedClassId: string;
  onCraft: (recipe: EquipmentItem, qty: number) => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = React.memo(({
  recipe,
  inventory,
  craftedInventory,
  equipped,
  level,
  selectedClassId,
  onCraft,
}) => {
  const [craftQty, setCraftQty] = React.useState<number | ''>(1);

  const recommendation = computeRecommendation(recipe, level, selectedClassId);
  const craftable = Object.entries(recipe.cost).every(
    ([mat, qty]) => (inventory[mat] || 0) >= qty,
  );
  const rarityColor =
    recipe.rarity === 'mythic' ? '#ec4899'
    : recipe.rarity === 'legendary' ? '#f59e0b'
    : recipe.rarity === 'epic' ? '#a855f7'
    : recipe.rarity === 'rare' ? '#3b82f6'
    : '#94a3b8';

  const equippedSlot = equipped[recipe.slot];
  const isEquipped =
    equippedSlot?.id?.startsWith(recipe.id + '-') || equippedSlot?.id === recipe.id;

  const bagCount = isInventoryCraftSlot(recipe.slot)
    ? (inventory[recipe.id] || 0)
    : craftedInventory.filter(
        item => item.id === recipe.id || item.id?.startsWith(recipe.id + '-'),
      ).length;

  const totalOwned = (isEquipped ? 1 : 0) + bagCount;

  let maxQty = Infinity;
  Object.entries(recipe.cost).forEach(([mat, qty]) => {
    const available = inventory[mat] || 0;
    const possible = Math.floor(available / qty);
    if (possible < maxQty) maxQty = possible;
  });
  if (maxQty === Infinity) maxQty = 0;

  const currentCraftQty = Math.max(1, Math.min(maxQty || 1, typeof craftQty === 'number' ? craftQty : 1));

  const statEntries = Object.entries(recipe.stats || {}).filter(
    ([, val]) => val !== undefined && val !== 0,
  );

  return (
    <div
      className={`recipe-card-new ${recommendation.recommended ? 'recommended' : ''} ${craftable ? 'craftable' : ''}`}
      style={{
        border: recommendation.recommended ? '1.5px solid #fbbf24' : undefined,
      }}
    >
      <div className="recipe-card-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ItemIcon slot={recipe.slot} rarity={recipe.rarity} size={44} itemId={recipe.id} itemName={recipe.name} />
          <div>
            <h4 style={{ margin: '0', fontSize: '0.85rem', fontWeight: 'bold', color: rarityColor }}>
              {recipe.name}
            </h4>
            {totalOwned > 0 && (
              <div style={{ fontSize: '0.62rem', color: '#ef4444', fontWeight: 'bold', marginTop: '2px' }}>
                Owned in Inventory: {totalOwned}
              </div>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '3px' }}>
          <span style={{ fontSize: '0.58rem', background: 'rgba(255,255,255,0.05)', padding: '1px 5px', borderRadius: '4px', textTransform: 'uppercase', color: 'var(--c-text-muted)', fontWeight: 600 }}>
            {CRAFT_SLOT_LABELS[recipe.slot] || recipe.slot}
          </span>
          <span style={{ fontSize: '0.62rem', color: '#fbbf24', fontWeight: 'bold' }}>
            Lv. {getOptimalLevel(recipe)}
          </span>
          {recommendation.recommended && (
            <span style={{ fontSize: '0.55rem', background: 'rgba(251,191,36,0.15)', color: '#fbbf24', padding: '1px 5px', borderRadius: '4px', fontWeight: 'bold', border: '1px solid rgba(251,191,36,0.25)', display: 'inline-flex', alignItems: 'center', gap: '2px' }} title={recommendation.reason}>
              ★ Recommended
            </span>
          )}
          {recipe.setName && (() => {
            const setDef = SETS_DATABASE.find(s => s.id === recipe.setName);
            return setDef ? (
              <span style={{ fontSize: '0.55rem', background: 'rgba(168,85,247,0.15)', color: '#d8b4fe', padding: '1px 5px', borderRadius: '4px', fontWeight: 'bold', border: '1px solid rgba(168,85,247,0.25)', marginTop: '2px' }}>
                🛡️ {setDef.name.replace(/[^a-zA-Z0-9\s]/g, '').trim()}
              </span>
            ) : null;
          })()}
        </div>
      </div>

      <div className="recipe-card-body">
        <div className="recipe-card-body-col-left">
          <span style={{ fontSize: '0.62rem', color: 'var(--c-text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.3px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '2px', marginBottom: '2px' }}>Buffs</span>
          {statEntries.length === 0 && !recipe.consumableEffect ? (
            <span style={{ fontSize: '0.68rem', color: 'var(--c-text-muted)', fontStyle: 'italic' }}>No stats</span>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              {statEntries.map(([stat, val]) => (
                <span key={stat} style={{ color: '#10b981', fontWeight: 'bold', fontSize: '0.7rem' }}>
                  +{val} {stat.replace('flat', '').toUpperCase()}
                </span>
              ))}
              {recipe.consumableEffect && (
                <span style={{ color: '#4ade80', fontWeight: 'bold', fontSize: '0.68rem', lineHeight: '1.2' }}>
                  {recipe.consumableEffect}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="recipe-card-body-col-right">
          <span style={{ fontSize: '0.62rem', color: 'var(--c-text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.3px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '2px', marginBottom: '4px' }}>Materials</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {Object.entries(recipe.cost).map(([mat, qty]) => {
              const currentQty = inventory[mat] || 0;
              const isEnough = currentQty >= qty;
              const ratio = Math.min(100, (currentQty / qty) * 100);
              return (
                <div key={mat} className="material-progress-item">
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.62rem', fontWeight: 600 }}>
                    <span style={{ color: isEnough ? '#e2e8f0' : 'rgba(226,232,240,0.6)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '100px' }} title={ITEMS_DATABASE[mat]?.name || mat.replace('_', ' ')}>
                      {ITEMS_DATABASE[mat]?.name || mat.replace('_', ' ')}
                    </span>
                    <span style={{ color: isEnough ? '#10b981' : '#ef4444' }}>
                      {currentQty}/{qty}
                    </span>
                  </div>
                  <div className="material-progress-bar-bg">
                    <div
                      className="material-progress-bar-fill"
                      style={{
                        width: `${ratio}%`,
                        background: isEnough ? '#10b981' : '#ef4444',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="recipe-card-footer">
        <div className="recipe-card-buttons-row" style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <input
            type="number"
            min={1}
            max={maxQty || 1}
            value={craftQty}
            onChange={e => {
              const val = e.target.value === '' ? '' : Math.max(1, Math.min(maxQty, parseInt(e.target.value) || 1));
              setCraftQty(val);
            }}
            disabled={!craftable}
            style={{
              width: '60px',
              padding: '8px 4px',
              background: 'rgba(0,0,0,0.3)',
              border: '1px solid rgba(251, 191, 36, 0.3)',
              borderRadius: '6px',
              color: '#fff',
              fontSize: '0.8rem',
              textAlign: 'center',
              outline: 'none',
            }}
          />
          <button
            disabled={!craftable}
            onClick={() => onCraft(recipe, currentCraftQty)}
            className="craft-btn"
            style={{ flex: 1 }}
          >
            🔨 Craft {currentCraftQty > 1 ? `(${currentCraftQty})` : ''}
          </button>
          <button
            disabled={maxQty <= 1}
            onClick={() => onCraft(recipe, maxQty)}
            className="max-btn"
            style={{ flex: 1 }}
          >
            ⚡ Max ({maxQty})
          </button>
        </div>
        <div style={{ fontSize: '0.58rem', color: 'var(--c-text-muted)', textAlign: 'center', marginTop: '4px', fontWeight: 600 }}>
          Inventory: {bagCount}
        </div>
      </div>
    </div>
  );
});

RecipeCard.displayName = 'RecipeCard';
