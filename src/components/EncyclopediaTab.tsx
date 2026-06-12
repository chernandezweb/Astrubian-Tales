import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { ITEMS_DATABASE } from '../game/Items';
import { RECIPES } from '../game/Recipes';
import { MONSTERS } from '../game/Monsters';
import { DUNGEONS } from '../game/Dungeons';
import { getOptimalLevel } from '../App';

const WORLD_BOSS_ROSTER = [
  { name: 'Aurora the Eternal', rewardItemId: 'light_dofus' },
  { name: 'Karadek the Eternal', rewardItemId: 'shadow_dofus' },
  { name: 'Minotoror the Eternal', rewardItemId: 'powerful_dofus' },
  { name: 'Grozilla the Eternal', rewardItemId: 'grozilla_dofus' },
  { name: 'Grozilla the Eternal (Guild)', rewardItemId: 'grozilla_dofus' },
  { name: 'Kralove Matriarch (Guild)', rewardItemId: 'kralove_dofus' },
  { name: 'Minotoror Ancient (Guild)', rewardItemId: 'powerful_dofus' },
  { name: 'Dark Vlad Eternal (Guild)', rewardItemId: 'shadow_dofus' },
];

interface EncyclopediaTabProps {
  onNavigateToCraft: (recipeId: string) => void;
}

export const EncyclopediaTab: React.FC<EncyclopediaTabProps> = React.memo(({ onNavigateToCraft }) => {
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedRarity, setSelectedRarity] = useState<string>('all');

  // Merge ITEMS_DATABASE and RECIPES to build a complete list of items
  const allItems = useMemo(() => {
    const map = new Map<string, any>();

    // Add items from ITEMS_DATABASE
    Object.entries(ITEMS_DATABASE).forEach(([id, item]) => {
      map.set(id, {
        id,
        name: item.name,
        type: item.type,
        rarity: item.rarity,
        stats: item.stats,
        description: item.description,
        price: item.price,
        icon: item.icon,
        levelRequired: item.levelRequired,
        setName: item.setName,
      });
    });

    // Add items from RECIPES that might not be in database, or augment them
    RECIPES.forEach((recipe) => {
      const existing = map.get(recipe.id);
      let calculatedType = existing?.type || recipe.slot;
      if (recipe.slot === 'key' || recipe.slot === 'food' || recipe.slot === 'scroll') {
        calculatedType = 'resource';
      } else if (recipe.slot === 'dofus') {
        calculatedType = 'dofus';
      }

      map.set(recipe.id, {
        id: recipe.id,
        name: recipe.name,
        type: calculatedType,
        rarity: recipe.rarity,
        stats: { ...existing?.stats, ...recipe.stats },
        description: existing?.description || recipe.consumableEffect || 'No description available.',
        price: existing?.price || 10,
        icon: existing?.icon || (recipe.slot === 'key' ? '🔑' : recipe.slot === 'food' ? '🍞' : '🎒'),
        levelRequired: existing?.levelRequired || getOptimalLevel(recipe) || 1,
        setName: recipe.setName || existing?.setName,
        isCraftable: recipe.slot !== 'dofus',
        recipeCost: recipe.cost,
      });
    });

    // Mark Dofus items explicitly
    Array.from(map.keys()).forEach((id) => {
      const item = map.get(id);
      if (id.endsWith('_dofus') || id.includes('dofus')) {
        item.type = 'dofus';
      }
    });

    return Array.from(map.values());
  }, []);

  // Compute obtain sources for a given item ID
  const obtainSourcesCache = useMemo(() => {
    const cache: Record<string, { label: string; type: 'craft' | 'drop' | 'dungeon' | 'shop' | 'boss' }[]> = {};

    allItems.forEach((item) => {
      const sources: { label: string; type: 'craft' | 'drop' | 'dungeon' | 'shop' | 'boss' }[] = [];

      // 1. Crafting
      const recipe = RECIPES.find((r) => r.id === item.id);
      if (recipe && recipe.cost && recipe.slot !== 'dofus') {
        const ingredients = Object.entries(recipe.cost)
          .map(([ingId, qty]) => {
            const ingName = ITEMS_DATABASE[ingId]?.name || ingId.replace(/_/g, ' ');
            return `${qty}x ${ingName}`;
          })
          .join(', ');
        sources.push({ label: `🔨 Craft: ${ingredients}`, type: 'craft' });
      }

      // 2. Monster Drops
      MONSTERS.forEach((monster) => {
        const drop = monster.drops?.find((d) => d.item === item.id);
        if (drop) {
          sources.push({
            label: `💧 Dropped by ${monster.name} (${(drop.chance * 100).toFixed(2)}%)`,
            type: 'drop',
          });
        }
      });

      // 3. Dungeon Rewards
      DUNGEONS.forEach((dungeon) => {
        if (dungeon.chestReward?.dofusDropRate?.item === item.id) {
          sources.push({
            label: `🏰 Dungeon Chest: ${dungeon.name} (${(dungeon.chestReward.dofusDropRate.chance * 100).toFixed(2)}%)`,
            type: 'dungeon',
          });
        }
      });

      // 4. World Boss Rewards
      WORLD_BOSS_ROSTER.forEach((wb) => {
        if (wb.rewardItemId === item.id) {
          sources.push({
            label: `👹 World Boss: ${wb.name} (100% drop on victory)`,
            type: 'boss',
          });
        }
      });

      // 5. Rose Shop
      const roseShopItems = [
        'cawwot_dofus',
        'emerald_dofus',
        'turquoise_dofus',
        'crimson_dofus',
        'ochre_dofus',
        'vulbis_dofus',
        'golden_tofu_egg',
        'golden_dragiturkey',
        'crimson_dragiturkey',
        'ebony_dragiturkey',
        'plum_dragiturkey',
      ];
      if (roseShopItems.includes(item.id)) {
        sources.push({ label: `🌹 Rose Shop purchase`, type: 'shop' });
      }

      cache[item.id] = sources;
    });

    return cache;
  }, [allItems]);

  // Filter and sort items list
  const filteredItems = useMemo(() => {
    return allItems
      .filter((item) => {
        const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
          item.description.toLowerCase().includes(search.toLowerCase());
        const matchesType = selectedType === 'all' || item.type === selectedType;
        const matchesRarity = selectedRarity === 'all' || item.rarity === selectedRarity;
        return matchesSearch && matchesType && matchesRarity;
      })
      .sort((a, b) => (a.levelRequired || 0) - (b.levelRequired || 0));
  }, [allItems, search, selectedType, selectedRarity]);

  const rarityColors: Record<string, string> = {
    common: '#94a3b8',
    rare: '#3b82f6',
    epic: '#a855f7',
    legendary: '#fbbf24',
    mythic: '#ec4899',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Search & Filter Header */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--c-border)', borderRadius: '8px', padding: '6px 12px' }}>
          <Search size={16} color="var(--c-text-muted)" />
          <input
            type="text"
            placeholder="Search items by name or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              background: 'none',
              border: 'none',
              color: '#fff',
              fontSize: '0.85rem',
              outline: 'none',
              width: '100%',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Type Filter */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)', fontWeight: 'bold', alignSelf: 'center', marginRight: '4px' }}>Type:</span>
            {[
              { id: 'all', label: 'All' },
              { id: 'hat', label: 'Hats' },
              { id: 'cape', label: 'Cloaks' },
              { id: 'shield', label: 'Shields' },
              { id: 'ring', label: 'Rings' },
              { id: 'amulet', label: 'Amulets' },
              { id: 'belt', label: 'Belts' },
              { id: 'boots', label: 'Boots' },
              { id: 'weapon', label: 'Weapons' },
              { id: 'dofus', label: 'Dofus' },
              { id: 'resource', label: 'Resources' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedType(t.id)}
                style={{
                  padding: '3px 8px',
                  fontSize: '0.68rem',
                  fontWeight: 'bold',
                  borderRadius: '4px',
                  background: selectedType === t.id ? 'var(--c-gold)' : 'rgba(255,255,255,0.04)',
                  color: selectedType === t.id ? '#000' : '#fff',
                  border: '1px solid rgba(255,255,255,0.06)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Rarity Filter */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)', fontWeight: 'bold', alignSelf: 'center', marginRight: '4px' }}>Rarity:</span>
            {[
              { id: 'all', label: 'All' },
              { id: 'common', label: 'Common' },
              { id: 'rare', label: 'Rare' },
              { id: 'epic', label: 'Epic' },
              { id: 'legendary', label: 'Legendary' },
            ].map((r) => (
              <button
                key={r.id}
                onClick={() => setSelectedRarity(r.id)}
                style={{
                  padding: '3px 8px',
                  fontSize: '0.68rem',
                  fontWeight: 'bold',
                  borderRadius: '4px',
                  background: selectedRarity === r.id ? '#fff' : 'rgba(255,255,255,0.04)',
                  color: selectedRarity === r.id ? '#000' : '#fff',
                  border: `1px solid ${selectedRarity === r.id ? '#fff' : rarityColors[r.id] || 'rgba(255,255,255,0.06)'}`,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Items Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
        {filteredItems.map((item) => {
          const sources = obtainSourcesCache[item.id] || [];
          const color = rarityColors[item.rarity] || '#fff';

          return (
            <div
              key={item.id}
              className="glass-panel"
              style={{
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                border: `1px solid rgba(255,255,255,0.02)`,
                borderTop: `3px solid ${color}`,
                transition: 'all 0.2s',
              }}
            >
              {/* Item Header */}
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <span style={{ fontSize: '2rem', filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.5))' }}>{item.icon}</span>
                <div style={{ flex: '1' }}>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#fff', margin: '0' }}>{item.name}</h4>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginTop: '3px' }}>
                    <span style={{ fontSize: '0.62rem', color: color, fontWeight: 'bold', textTransform: 'uppercase' }}>
                      {item.rarity}
                    </span>
                    <span style={{ fontSize: '0.62rem', color: 'var(--c-text-muted)' }}>•</span>
                    <span
                      style={{ fontSize: '0.62rem', color: 'var(--c-gold)', fontWeight: 'bold' }}
                      title="Suggested level — equipment level is informational only and does not block equipping."
                    >
                      Sug. Lvl {item.levelRequired}
                    </span>
                    <span style={{ fontSize: '0.62rem', color: 'var(--c-text-muted)' }}>•</span>
                    <span style={{ fontSize: '0.62rem', color: 'var(--c-text-muted)', textTransform: 'capitalize' }}>
                      {item.type}
                    </span>
                  </div>
                </div>
              </div>

              {/* Stats Block */}
              {item.stats && Object.keys(item.stats).length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', padding: '6px', background: 'rgba(0,0,0,0.15)', borderRadius: '6px' }}>
                  {Object.entries(item.stats).map(([statName, val]) => {
                    if (!val) return null;
                    const isPct = statName === 'critChance';
                    const displayVal = isPct ? `+${(Number(val) * 100).toFixed(0)}%` : `+${val}`;
                    const label = statName === 'critChance' ? 'Crit' : statName.toUpperCase();
                    return (
                      <span key={statName} style={{ fontSize: '0.65rem', fontWeight: 'bold', color: '#4ade80', background: 'rgba(74,222,128,0.06)', padding: '2px 6px', borderRadius: '4px', border: '1px solid rgba(74,222,128,0.15)' }}>
                        {displayVal} {label}
                      </span>
                    );
                  })}
                </div>
              )}

              {/* Description */}
              <p style={{ margin: '0', fontSize: '0.72rem', color: 'var(--c-text-muted)', lineHeight: '1.3' }}>
                {item.description}
              </p>

              {/* Obtain Sources */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderTop: '1px dashed rgba(255,255,255,0.06)', paddingTop: '8px', marginTop: 'auto' }}>
                <span style={{ fontSize: '0.62rem', color: 'var(--c-text-muted)', fontWeight: 'bold' }}>HOW TO OBTAIN:</span>
                {sources.length > 0 ? (
                  sources.map((src, idx) => (
                    <div
                      key={idx}
                      style={{
                        fontSize: '0.65rem',
                        color: src.type === 'craft' ? '#60a5fa' : src.type === 'dungeon' ? '#fbbf24' : src.type === 'drop' ? '#4ade80' : src.type === 'boss' ? '#ef4444' : '#c084fc',
                        background: 'rgba(0,0,0,0.15)',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        lineHeight: '1.2',
                      }}
                    >
                      {src.label}
                    </div>
                  ))
                ) : (
                  <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', fontStyle: 'italic' }}>
                    No source available (Quest or Event only).
                  </span>
                )}
              </div>

              {/* Crafting navigation shortcut */}
              {item.isCraftable && (
                <button
                  onClick={() => onNavigateToCraft(item.id)}
                  style={{
                    width: '100%',
                    padding: '5px 8px',
                    borderRadius: '4px',
                    border: '1px solid rgba(245, 158, 11, 0.3)',
                    background: 'rgba(245, 158, 11, 0.08)',
                    color: 'var(--c-gold)',
                    fontSize: '0.68rem',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(245, 158, 11, 0.18)'; }}
                  onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(245, 158, 11, 0.08)'; }}
                >
                  🔨 Open in Crafting Panel
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});

EncyclopediaTab.displayName = 'EncyclopediaTab';
