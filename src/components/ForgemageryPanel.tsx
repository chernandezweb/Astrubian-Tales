// src/components/ForgemageryPanel.tsx
import React, { useState } from 'react';
import {
  ForgemageryState,
  BASE_RUNES_CATALOG,
  crushItemForRunes,
  attemptForgemage,
  ForgemageAttemptResult,
  ItemCrushResult
} from '../game/Forgemagery';
import { EquipmentItem } from '../game/types';
import { Hammer, Sparkles, Flame, ShieldAlert, Award } from 'lucide-react';

interface ForgemageryPanelProps {
  forgemagery: ForgemageryState;
  inventory: Record<string, number>;
  craftedInventory: EquipmentItem[];
  onUpdateState: (newState: ForgemageryState) => void;
  onUpdateCraftedItemStats: (itemId: string, newStats: any) => void;
  onRemoveCraftedItem: (itemId: string) => void;
}

export const ForgemageryPanel: React.FC<ForgemageryPanelProps> = ({
  forgemagery,
  craftedInventory,
  onUpdateState,
  onUpdateCraftedItemStats,
  onRemoveCraftedItem
}) => {
  const [activeTab, setActiveTab] = useState<'anvil' | 'crusher' | 'pouch'>('anvil');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(
    craftedInventory.length > 0 ? craftedInventory[0].id : null
  );
  const [selectedRuneId, setSelectedRuneId] = useState<string>('rune_fo');
  const [lastAttempt, setLastAttempt] = useState<ForgemageAttemptResult | null>(null);
  const [lastCrush, setLastCrush] = useState<ItemCrushResult | null>(null);

  const selectedItem = craftedInventory.find(i => i.id === selectedItemId);
  const selectedRune = BASE_RUNES_CATALOG.find(r => r.id === selectedRuneId);
  const runeCount = (forgemagery.runes[selectedRuneId] || 0);
  const currentPuits = selectedItemId ? (forgemagery.puitsReservoir[selectedItemId] || 0) : 0;

  const handleMageAttempt = () => {
    if (!selectedItem || !selectedRune || runeCount <= 0) return;

    // Deduct rune
    const updatedRunes = {
      ...forgemagery.runes,
      [selectedRuneId]: runeCount - 1
    };

    const result = attemptForgemage(selectedRuneId, currentPuits);
    setLastAttempt(result);

    // Apply stat changes to item if success
    const newStats = { ...(selectedItem.stats || {}) };
    if (result.amountAdded > 0) {
      const currentVal = (newStats as any)[result.statAdded] || 0;
      (newStats as any)[result.statAdded] = currentVal + result.amountAdded;
      onUpdateCraftedItemStats(selectedItem.id, newStats);
    }

    // Update puits reservoir
    const newPuits = Math.max(0, currentPuits + result.puitsDelta);
    const newPuitsReservoir = {
      ...forgemagery.puitsReservoir,
      [selectedItem.id]: newPuits
    };

    const isExo = selectedRune.tier === 'exo' && result.amountAdded > 0;

    onUpdateState({
      ...forgemagery,
      runes: updatedRunes,
      puitsReservoir: newPuitsReservoir,
      totalForgemaged: forgemagery.totalForgemaged + 1,
      exoSuccesses: forgemagery.exoSuccesses + (isExo ? 1 : 0)
    });
  };

  const handleCrush = (itemToCrush: EquipmentItem) => {
    const crushResult = crushItemForRunes(itemToCrush.name, itemToCrush.slot, itemToCrush.stats);
    setLastCrush(crushResult);

    // Add gained runes to inventory
    const updatedRunes = { ...forgemagery.runes };
    crushResult.runesGained.forEach(g => {
      updatedRunes[g.runeId] = (updatedRunes[g.runeId] || 0) + g.count;
    });

    onRemoveCraftedItem(itemToCrush.id);

    if (selectedItemId === itemToCrush.id) {
      setSelectedItemId(null);
    }

    onUpdateState({
      ...forgemagery,
      runes: updatedRunes
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1050px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(234, 88, 12, 0.25) 0%, rgba(15, 23, 42, 0.95) 100%)',
        border: '1px solid rgba(249, 115, 22, 0.4)',
        borderRadius: '12px',
        padding: '24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            fontSize: '2.8rem',
            background: 'rgba(249, 115, 22, 0.15)',
            border: '2px solid #f97316',
            borderRadius: '50%',
            width: '70px',
            height: '70px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            🔨
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.8rem', color: '#ffedd5', display: 'flex', alignItems: 'center', gap: '10px' }}>
              Forgemagery & Exomage (*Forgemagie*)
            </h2>
            <p style={{ margin: '4px 0 0 0', color: '#94a3b8', fontSize: '0.9rem' }}>
              Crush spare equipment for runes, sink magical power (*Puits*), and attempt legendary +1 AP / +1 MP Exo god-rolls!
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '20px', background: 'rgba(0,0,0,0.4)', padding: '12px 20px', borderRadius: '10px', border: '1px solid #334155' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Total Attempts</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#f97316' }}>{forgemagery.totalForgemaged}</div>
          </div>
          <div style={{ width: '1px', background: '#334155' }} />
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Exo God-Rolls</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#fbbf24' }}>⭐ {forgemagery.exoSuccesses}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid #334155', paddingBottom: '10px' }}>
        <button
          onClick={() => setActiveTab('anvil')}
          style={{
            padding: '8px 18px',
            borderRadius: '8px',
            border: 'none',
            background: activeTab === 'anvil' ? '#f97316' : 'rgba(30, 41, 59, 0.6)',
            color: activeTab === 'anvil' ? '#000' : '#cbd5e1',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Hammer size={18} /> Forgemagery Anvil
        </button>
        <button
          onClick={() => setActiveTab('crusher')}
          style={{
            padding: '8px 18px',
            borderRadius: '8px',
            border: 'none',
            background: activeTab === 'crusher' ? '#f97316' : 'rgba(30, 41, 59, 0.6)',
            color: activeTab === 'crusher' ? '#000' : '#cbd5e1',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Sparkles size={18} /> Item Crusher (*Brisure*)
        </button>
        <button
          onClick={() => setActiveTab('pouch')}
          style={{
            padding: '8px 18px',
            borderRadius: '8px',
            border: 'none',
            background: activeTab === 'pouch' ? '#f97316' : 'rgba(30, 41, 59, 0.6)',
            color: activeTab === 'pouch' ? '#000' : '#cbd5e1',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Award size={18} /> Rune Pouch
        </button>
      </div>

      {/* Tab: Anvil */}
      {activeTab === 'anvil' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
          {/* Left: Item Selection & Details */}
          <div style={{
            background: 'rgba(15, 23, 42, 0.8)',
            border: '1px solid #334155',
            borderRadius: '10px',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.1rem' }}>Select Equipment to Modify</h3>
            
            {craftedInventory.length === 0 ? (
              <div style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
                You have no crafted equipment in your bag. Craft items first to forgemage them!
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '240px', overflowY: 'auto' }}>
                {craftedInventory.map(item => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelectedItemId(item.id);
                      setLastAttempt(null);
                    }}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: selectedItemId === item.id ? '2px solid #f97316' : '1px solid #334155',
                      background: selectedItemId === item.id ? 'rgba(249, 115, 22, 0.15)' : 'rgba(30, 41, 59, 0.4)',
                      color: selectedItemId === item.id ? '#ffedd5' : '#cbd5e1',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      textAlign: 'left'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 'bold' }}>{item.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'capitalize' }}>
                        Slot: {item.slot} • {item.rarity}
                      </div>
                    </div>
                    {forgemagery.puitsReservoir[item.id] ? (
                      <span style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 'bold' }}>
                        {forgemagery.puitsReservoir[item.id]} Puits
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            )}

            {/* Selected Item Stats View */}
            {selectedItem && (
              <div style={{
                background: 'rgba(0,0,0,0.3)',
                padding: '14px',
                borderRadius: '8px',
                border: '1px solid #1e293b'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontWeight: 'bold', color: '#f8fafc' }}>{selectedItem.name} Stats:</div>
                  <div style={{ fontSize: '0.85rem', color: '#38bdf8', fontWeight: 'bold' }}>
                    Magical Sink (*Puits*): {currentPuits}
                  </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                  {Object.entries(selectedItem.stats || {}).map(([stat, val]) => (
                    <span
                      key={stat}
                      style={{
                        background: 'rgba(30, 41, 59, 0.8)',
                        padding: '4px 10px',
                        borderRadius: '6px',
                        fontSize: '0.8rem',
                        color: stat === 'ap' || stat === 'mp' ? '#fbbf24' : '#e2e8f0',
                        fontWeight: stat === 'ap' || stat === 'mp' ? 'bold' : 'normal',
                        border: stat === 'ap' || stat === 'mp' ? '1px solid #fbbf24' : 'none'
                      }}
                    >
                      +{val} {stat.toUpperCase()}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Rune Selection & Anvil Action */}
          <div style={{
            background: 'rgba(15, 23, 42, 0.8)',
            border: '1px solid #334155',
            borderRadius: '10px',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.1rem' }}>Select Rune to Apply</h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
              {BASE_RUNES_CATALOG.map(rune => {
                const count = forgemagery.runes[rune.id] || 0;
                const isSelected = selectedRuneId === rune.id;

                return (
                  <button
                    key={rune.id}
                    onClick={() => setSelectedRuneId(rune.id)}
                    style={{
                      padding: '8px',
                      borderRadius: '6px',
                      border: isSelected ? '2px solid #f97316' : '1px solid #334155',
                      background: isSelected ? 'rgba(249, 115, 22, 0.15)' : 'rgba(30, 41, 59, 0.4)',
                      color: isSelected ? '#ffedd5' : '#cbd5e1',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <span style={{ fontSize: '1.2rem' }}>{rune.icon}</span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>{rune.name}</span>
                    <span style={{ fontSize: '0.75rem', color: count > 0 ? '#10b981' : '#ef4444' }}>
                      x{count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Action Button */}
            <button
              disabled={!selectedItem || runeCount <= 0}
              onClick={handleMageAttempt}
              style={{
                padding: '12px',
                borderRadius: '8px',
                border: 'none',
                background: (!selectedItem || runeCount <= 0)
                  ? '#334155'
                  : selectedRune?.tier === 'exo'
                    ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
                    : 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                color: (!selectedItem || runeCount <= 0) ? '#94a3b8' : '#fff',
                fontWeight: 'bold',
                cursor: (!selectedItem || runeCount <= 0) ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontSize: '1rem'
              }}
            >
              <Hammer size={18} />
              {selectedRune?.tier === 'exo' ? 'Attempt Legendary Exo-Mage Roll ⭐' : 'Forge Rune'}
            </button>

            {/* Outcome Log */}
            {lastAttempt && (
              <div style={{
                background: lastAttempt.outcome === 'critical_success'
                  ? 'rgba(16, 185, 129, 0.15)'
                  : lastAttempt.outcome === 'success_neutral'
                    ? 'rgba(56, 189, 248, 0.15)'
                    : 'rgba(239, 68, 68, 0.15)',
                border: `1px solid ${
                  lastAttempt.outcome === 'critical_success'
                    ? '#10b981'
                    : lastAttempt.outcome === 'success_neutral'
                      ? '#38bdf8'
                      : '#ef4444'
                }`,
                borderRadius: '8px',
                padding: '12px',
                fontSize: '0.85rem',
                color: '#f8fafc',
                fontWeight: 'bold'
              }}>
                {lastAttempt.message}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Crusher */}
      {activeTab === 'crusher' && (
        <div style={{
          background: 'rgba(15, 23, 42, 0.8)',
          border: '1px solid #334155',
          borderRadius: '10px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}>
          <div>
            <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={20} color="#f97316" /> Item Crusher (*Concassage d'Objets*)
            </h3>
            <p style={{ margin: '4px 0 0 0', color: '#94a3b8', fontSize: '0.9rem' }}>
              Sacrifice duplicate or outdated equipment to shatter them into magical stat runes. Higher tier items yield Pa and Ra runes, plus chances for Exo fragments!
            </p>
          </div>

          {lastCrush && (
            <div style={{
              background: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid #10b981',
              borderRadius: '8px',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}>
              <div style={{ fontWeight: 'bold', color: '#a7f3d0' }}>
                🎉 Successfully Crushed {lastCrush.crushedItemName}!
              </div>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {lastCrush.runesGained.map((rg, i) => (
                  <span key={i} style={{ color: '#f8fafc', fontSize: '0.9rem' }}>
                    {rg.icon} {rg.name} x{rg.count}
                  </span>
                ))}
              </div>
            </div>
          )}

          {craftedInventory.length === 0 ? (
            <div style={{ color: '#94a3b8', textAlign: 'center', padding: '30px' }}>
              No crafted items available to crush. Craft items in the Workshop first!
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
              {craftedInventory.map(item => (
                <div
                  key={item.id}
                  style={{
                    background: 'rgba(30, 41, 59, 0.5)',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    padding: '14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 'bold', color: '#f8fafc' }}>{item.name}</div>
                    <div style={{ fontSize: '0.8rem', color: '#94a3b8', textTransform: 'capitalize' }}>
                      {item.slot} • {item.rarity}
                    </div>
                  </div>

                  <button
                    onClick={() => handleCrush(item)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '6px',
                      border: 'none',
                      background: '#ef4444',
                      color: '#fff',
                      fontWeight: 'bold',
                      fontSize: '0.85rem',
                      cursor: 'pointer'
                    }}
                  >
                    Crush into Runes 💥
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Pouch */}
      {activeTab === 'pouch' && (
        <div style={{
          background: 'rgba(15, 23, 42, 0.8)',
          border: '1px solid #334155',
          borderRadius: '10px',
          padding: '24px'
        }}>
          <h3 style={{ margin: '0 0 16px 0', color: '#f8fafc', fontSize: '1.2rem' }}>
            Rune Pouch Inventory
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            {BASE_RUNES_CATALOG.map(rune => {
              const count = forgemagery.runes[rune.id] || 0;
              return (
                <div
                  key={rune.id}
                  style={{
                    background: 'rgba(30, 41, 59, 0.5)',
                    border: count > 0 ? '1px solid #475569' : '1px solid #1e293b',
                    borderRadius: '8px',
                    padding: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}
                >
                  <div style={{ fontSize: '1.6rem' }}>{rune.icon}</div>
                  <div>
                    <div style={{ fontWeight: 'bold', color: count > 0 ? '#f8fafc' : '#64748b' }}>
                      {rune.name}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#38bdf8' }}>
                      +{rune.value} {rune.stat.toUpperCase()}
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: count > 0 ? '#10b981' : '#64748b' }}>
                      Owned: x{count}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
