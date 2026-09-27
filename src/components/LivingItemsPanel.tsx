import React, { useState } from 'react';
import {
  LIVING_ITEMS_CONFIG,
  MAX_LIVING_ITEM_LEVEL,
  getLivingItemXpNeeded,
  type LivingItemData,
  type LivingItemSlot,
} from '../game/LivingItems';
import type { EquipmentItem } from '../game/types';

interface LivingItemsPanelProps {
  livingItems: Record<LivingItemSlot, LivingItemData>;
  craftedInventory: EquipmentItem[];
  onFeedItem: (slot: LivingItemSlot, equipmentId: string, itemLevel: number) => void;
  onSelectStage: (slot: LivingItemSlot, stage: number) => void;
}

export const LivingItemsPanel: React.FC<LivingItemsPanelProps> = ({
  livingItems,
  craftedInventory,
  onFeedItem,
  onSelectStage,
}) => {
  const [selectedSlot, setSelectedSlot] = useState<LivingItemSlot>('hat');

  const activeItem = livingItems[selectedSlot];
  const config = LIVING_ITEMS_CONFIG[selectedSlot];
  const xpNeeded = getLivingItemXpNeeded(activeItem.level);
  const currentStage = config.stages.find(s => s.stage === activeItem.selectedSkinStage) || config.stages[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', color: '#e2e8f0' }}>
      {/* Header Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.95))',
          border: '1px solid rgba(244, 114, 182, 0.35)',
          borderRadius: '12px',
          padding: '18px 24px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <span style={{ fontSize: '2.4rem' }}>🎩</span>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.4rem', color: '#f472b6', fontWeight: 'bold' }}>
              Living Items & Sentient Shushus
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>
              Legendary talking equipment that devours your spare gear, levels up to Stage 20, and taunts your enemies in combat!
            </p>
          </div>
        </div>

        {/* Slot Switcher Tabs */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {(['hat', 'cloak', 'weapon'] as LivingItemSlot[]).map(slot => (
            <button
              key={slot}
              onClick={() => setSelectedSlot(slot)}
              style={{
                background: selectedSlot === slot ? '#ec4899' : 'rgba(255,255,255,0.08)',
                color: selectedSlot === slot ? '#fff' : '#cbd5e1',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '0.85rem',
                textTransform: 'capitalize',
                transition: 'all 0.15s',
              }}
            >
              {slot === 'hat' ? '🎩 Objivan Hat' : slot === 'cloak' ? '🧥 Objivan Cloak' : '🗡️ Shushu Weapon'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Focus Card */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(280px, 360px) 1fr',
          gap: '20px',
        }}
      >
        {/* Item Showcase */}
        <div
          style={{
            background: 'rgba(30, 41, 59, 0.7)',
            border: '1px solid rgba(244, 114, 182, 0.3)',
            borderRadius: '12px',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '14px',
          }}
        >
          <div
            style={{
              width: '90px',
              height: '90px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(236, 72, 153, 0.25) 0%, rgba(15, 23, 42, 0.8) 70%)',
              border: '2px solid #ec4899',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '3rem',
              boxShadow: '0 0 20px rgba(236, 72, 153, 0.3)',
            }}
          >
            {currentStage.icon}
          </div>

          <div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#fff', fontWeight: 'bold' }}>
              {config.name}
            </h3>
            <div style={{ fontSize: '0.8rem', color: '#f472b6', marginTop: '2px' }}>
              Personality: {config.personality} • Fed {activeItem.fedItemCount} items
            </div>
          </div>

          {/* Level Progress */}
          <div style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '6px' }}>
              <span style={{ color: '#f472b6', fontWeight: 'bold' }}>
                Stage {activeItem.level} / {MAX_LIVING_ITEM_LEVEL}
              </span>
              <span style={{ color: '#94a3b8' }}>
                {activeItem.level >= MAX_LIVING_ITEM_LEVEL ? 'Max Level' : `${activeItem.xp} / ${xpNeeded} XP`}
              </span>
            </div>
            <div style={{ height: '8px', background: 'rgba(0,0,0,0.4)', borderRadius: '4px', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: activeItem.level >= MAX_LIVING_ITEM_LEVEL ? '100%' : `${Math.min(100, Math.round((activeItem.xp / xpNeeded) * 100))}%`,
                  background: 'linear-gradient(90deg, #ec4899, #f472b6)',
                }}
              />
            </div>
          </div>

          <div
            style={{
              background: 'rgba(0,0,0,0.3)',
              padding: '10px 14px',
              borderRadius: '8px',
              width: '100%',
              fontSize: '0.85rem',
            }}
          >
            <div style={{ color: '#4ade80', fontWeight: 'bold' }}>
              ⚔️ Active Bonus: +{activeItem.level * config.baseBonusPower}% Power (Damage)
            </div>
          </div>

          <p style={{ fontSize: '0.8rem', color: '#cbd5e1', margin: 0, fontStyle: 'italic' }}>
            "{config.quotes.combatStart[0]}"
          </p>

          {/* Unlocked Stage Appearance Selector */}
          <div style={{ width: '100%', textAlign: 'left', marginTop: '10px' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '8px', fontWeight: 600 }}>
              Cosmetic Appearance (Unlocked: {activeItem.level} / 20)
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {config.stages.slice(0, activeItem.level).map(s => (
                <button
                  key={s.stage}
                  onClick={() => onSelectStage(selectedSlot, s.stage)}
                  style={{
                    background: activeItem.selectedSkinStage === s.stage ? '#ec4899' : 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '6px',
                    padding: '6px 8px',
                    fontSize: '1.1rem',
                    cursor: 'pointer',
                  }}
                  title={s.title}
                >
                  {s.icon}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Feeding Drawer (Spare crafted inventory items) */}
        <div
          style={{
            background: 'rgba(30, 41, 59, 0.7)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#fff', fontWeight: 'bold' }}>
              Devour Spare Gear
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>
              Select unwanted crafted equipment from your inventory to feed to your {config.name}. Higher level gear grants more XP!
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '10px',
              maxHeight: '380px',
              overflowY: 'auto',
              paddingRight: '6px',
            }}
          >
            {craftedInventory.length === 0 ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '30px', color: '#64748b' }}>
                No crafted equipment in inventory. Craft gear in the Workshop to feed your living item!
              </div>
            ) : (
              craftedInventory.map((item, idx) => (
                <div
                  key={item.id ? `${item.id}-${idx}` : `${item.name}-${idx}`}
                  style={{
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '8px',
                    padding: '10px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 'bold', fontSize: '0.88rem', color: '#f1f5f9' }}>{item.name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'capitalize' }}>
                      {item.slot} • {item.rarity}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const itemLvl = (item as any).level || 20;
                      onFeedItem(selectedSlot, item.id || item.name, itemLvl);
                    }}
                    disabled={activeItem.level >= MAX_LIVING_ITEM_LEVEL}
                    style={{
                      background: activeItem.level >= MAX_LIVING_ITEM_LEVEL ? 'rgba(255,255,255,0.05)' : 'rgba(236, 72, 153, 0.2)',
                      border: '1px solid rgba(236, 72, 153, 0.4)',
                      color: activeItem.level >= MAX_LIVING_ITEM_LEVEL ? '#64748b' : '#f472b6',
                      borderRadius: '6px',
                      padding: '6px 10px',
                      fontSize: '0.78rem',
                      fontWeight: 'bold',
                      cursor: activeItem.level >= MAX_LIVING_ITEM_LEVEL ? 'not-allowed' : 'pointer',
                    }}
                  >
                    🍴 Feed (+{((item as any).level || 20) * 8} XP)
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
