import React, { useMemo, useState } from 'react';
import type { EquipmentItem, MonsterTemplate } from '../game/types';
import {
  type Wishlist,
  MAX_WISHLIST_ENTRIES,
  aggregateMissingMaterials,
  findSourcesForResource,
  prettyResourceName,
} from '../game/ShoppingList';
import Sparkline from './Sparkline';

interface ShoppingListPanelProps {
  wishlist: Wishlist;
  inventory: Record<string, number>;
  recipes: EquipmentItem[];
  monsters: MonsterTemplate[];
  onClose: () => void;
  onAdd: (recipeId: string, qty: number) => void;
  onRemove: (recipeId: string) => void;
  onChangeQty: (recipeId: string, qty: number) => void;
  onClear: () => void;
}

export const ShoppingListPanel: React.FC<ShoppingListPanelProps> = ({
  wishlist,
  inventory,
  recipes,
  monsters,
  onClose,
  onAdd,
  onRemove,
  onChangeQty,
  onClear,
}) => {
  const [search, setSearch] = useState('');
  const [expandedResource, setExpandedResource] = useState<string | null>(null);

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return recipes
      .filter(r =>
        r.name.toLowerCase().includes(q) || r.id.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [search, recipes]);

  const missing = useMemo(
    () => aggregateMissingMaterials(wishlist, inventory, recipes),
    [wishlist, inventory, recipes],
  );

  const totalMissing = missing.reduce((s, m) => s + m.missing, 0);
  const totalNeeded = missing.reduce((s, m) => s + m.need, 0);

  const atCap = wishlist.length >= MAX_WISHLIST_ENTRIES;

  return (
    <div
      role="dialog"
      aria-label="Crafting shopping list"
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.7)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 9000,
      }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#0f172a',
          color: '#e2e8f0',
          padding: 24,
          borderRadius: 12,
          width: 640,
          maxWidth: '95vw',
          maxHeight: '90vh',
          overflowY: 'auto',
          border: '1px solid #334155',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 22 }}>🛒 Shopping List</h2>
          <button aria-label="Close shopping list" onClick={onClose} style={btnSecondary}>✕</button>
        </div>

        {/* Search + add */}
        <div style={{ marginBottom: 16 }}>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search recipes to add..."
            style={inputStyle}
            aria-label="Search recipes"
            disabled={atCap}
          />
          {atCap && (
            <div style={{ fontSize: 12, color: '#fbbf24', marginTop: 6 }}>
              Wishlist cap reached ({MAX_WISHLIST_ENTRIES}). Remove an entry first.
            </div>
          )}
          {searchResults.length > 0 && !atCap && (
            <div style={{ marginTop: 8, background: '#1e293b', borderRadius: 6, border: '1px solid #334155', maxHeight: 200, overflowY: 'auto' }}>
              {searchResults.map(r => {
                const alreadyIn = wishlist.find(w => w.recipeId === r.id);
                return (
                  <div
                    key={r.id}
                    style={{ padding: '6px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155' }}
                  >
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{r.name}</div>
                      <div style={{ fontSize: 11, opacity: 0.6 }}>{r.slot} • {r.rarity}</div>
                    </div>
                    <button
                      onClick={() => {
                        onAdd(r.id, alreadyIn ? alreadyIn.qty + 1 : 1);
                        setSearch('');
                      }}
                      style={btnPrimary(false)}
                    >
                      {alreadyIn ? `+1 (now ${alreadyIn.qty + 1})` : 'Add'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Wishlist entries */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <h3 style={{ margin: 0, fontSize: 13, opacity: 0.7, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              Wishlist ({wishlist.length})
            </h3>
            {wishlist.length > 0 && (
              <button onClick={onClear} style={{ ...btnSecondary, fontSize: 11 }}>
                Clear all
              </button>
            )}
          </div>
          {wishlist.length === 0 ? (
            <div style={{ padding: 16, textAlign: 'center', opacity: 0.6, fontSize: 13, border: '1px dashed #334155', borderRadius: 6 }}>
              Search above to add recipes you want to craft.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {wishlist.map(entry => {
                const recipe = recipes.find(r => r.id === entry.recipeId);
                const name = recipe?.name || entry.recipeId;
                return (
                  <div
                    key={entry.recipeId}
                    style={{ padding: '6px 10px', background: '#1e293b', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 8, border: '1px solid #334155' }}
                  >
                    <div style={{ flex: 1, fontSize: 13 }}>{name}</div>
                    <button
                      style={btnQtyStyle}
                      aria-label={`Decrease ${name}`}
                      onClick={() => onChangeQty(entry.recipeId, Math.max(1, entry.qty - 1))}
                    >−</button>
                    <span style={{ minWidth: 28, textAlign: 'center', fontWeight: 600 }}>{entry.qty}</span>
                    <button
                      style={btnQtyStyle}
                      aria-label={`Increase ${name}`}
                      onClick={() => onChangeQty(entry.recipeId, entry.qty + 1)}
                    >+</button>
                    <button
                      style={{ ...btnSecondary, color: '#f87171', borderColor: '#7f1d1d', padding: '4px 8px' }}
                      aria-label={`Remove ${name}`}
                      onClick={() => onRemove(entry.recipeId)}
                    >🗑</button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Materials breakdown */}
        <div>
          <h3 style={{ margin: '0 0 8px 0', fontSize: 13, opacity: 0.7, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            Materials ({missing.length}) — {totalMissing} missing of {totalNeeded}
          </h3>
          {missing.length === 0 ? (
            <div style={{ padding: 12, opacity: 0.6, fontSize: 13 }}>
              Add a recipe to see what you need.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {missing.map(req => {
                const isExpanded = expandedResource === req.resourceId;
                const pct = req.need > 0 ? Math.min(100, Math.round((req.have / req.need) * 100)) : 100;
                const done = req.missing === 0;
                return (
                  <div
                    key={req.resourceId}
                    style={{ padding: '8px 10px', background: '#1e293b', borderRadius: 6, border: `1px solid ${done ? '#166534' : '#334155'}` }}
                  >
                    <div
                      style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: 8 }}
                      onClick={() => setExpandedResource(isExpanded ? null : req.resourceId)}
                    >
                      <div style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>
                        {done && '✅ '}{prettyResourceName(req.resourceId)}
                      </div>
                      <div style={{ fontSize: 12, opacity: 0.85, fontVariantNumeric: 'tabular-nums' }}>
                        {req.have} / {req.need}
                        {!done && <span style={{ color: '#fbbf24', marginLeft: 6 }}>(−{req.missing})</span>}
                      </div>
                      <Sparkline itemId={req.resourceId} />
                      <span style={{ opacity: 0.6, fontSize: 11 }}>{isExpanded ? '▾' : '▸'}</span>
                    </div>
                    <div style={{ marginTop: 6, height: 4, background: '#0b1220', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: done ? '#22c55e' : '#3b82f6', transition: 'width 0.2s' }} />
                    </div>
                    {isExpanded && (
                      <div style={{ marginTop: 8, fontSize: 12, opacity: 0.9 }}>
                        <div style={{ marginBottom: 4, opacity: 0.7 }}>Top sources:</div>
                        {(() => {
                          const sources = findSourcesForResource(req.resourceId, monsters, 3);
                          if (sources.length === 0) {
                            return <div style={{ opacity: 0.6 }}>No monster drops known — try gathering or HDV.</div>;
                          }
                          return sources.map(s => (
                            <div key={s.monsterType} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                              <span>Lvl {s.monsterLevel} {s.monsterName}</span>
                              <span style={{ opacity: 0.7 }}>
                                {(s.chance * 100).toFixed(0)}% × {s.avgQty.toFixed(1)}
                              </span>
                            </div>
                          ));
                        })()}
                        <div style={{ marginTop: 6, opacity: 0.6, fontSize: 11 }}>
                          Used by: {req.fromRecipes.map(r => `${r.recipeName} (${r.perCraft}×${r.crafts})`).join(', ')}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  background: '#0b1220',
  color: '#e2e8f0',
  border: '1px solid #334155',
  borderRadius: 6,
  fontSize: 14,
  boxSizing: 'border-box',
};

const btnPrimary = (disabled: boolean): React.CSSProperties => ({
  padding: '4px 10px',
  background: disabled ? '#334155' : '#2563eb',
  color: disabled ? '#94a3b8' : '#fff',
  border: 'none',
  borderRadius: 6,
  cursor: disabled ? 'not-allowed' : 'pointer',
  fontWeight: 600,
  fontSize: 12,
});

const btnSecondary: React.CSSProperties = {
  padding: '6px 12px',
  background: '#1e293b',
  color: '#e2e8f0',
  border: '1px solid #334155',
  borderRadius: 6,
  cursor: 'pointer',
  fontSize: 13,
};

const btnQtyStyle: React.CSSProperties = {
  width: 24,
  height: 24,
  padding: 0,
  background: '#0b1220',
  color: '#e2e8f0',
  border: '1px solid #334155',
  borderRadius: 4,
  cursor: 'pointer',
  fontSize: 14,
  lineHeight: 1,
};

export default React.memo(ShoppingListPanel);
