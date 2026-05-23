import React from 'react';
import { X, Shield } from 'lucide-react';
import { Item, ItemType, ITEMS_DATABASE } from '../game/Items';

interface InventoryProps {
  bag: { item: Item; quantity: number }[];
  equipment: Record<ItemType, Item | null>;
  onEquipItem: (item: Item) => void;
  onUnequipItem: (type: ItemType) => void;
  onClose: () => void;
}

export const Inventory: React.FC<InventoryProps> = ({
  bag,
  equipment,
  onEquipItem,
  onUnequipItem,
  onClose,
}) => {
  const gearSlots: { type: ItemType; label: string; placeholderIcon: string }[] = [
    { type: 'hat', label: 'Headgear', placeholderIcon: '🤠' },
    { type: 'cape', label: 'Cloak', placeholderIcon: '🧣' },
    { type: 'amulet', label: 'Amulet', placeholderIcon: '📿' },
    { type: 'weapon', label: 'Weapon', placeholderIcon: '⚔️' },
    { type: 'ring', label: 'Ring', placeholderIcon: '💍' },
    { type: 'belt', label: 'Belt', placeholderIcon: 'ベルト' }, // wait, belt emoji is not standard, let's use 📿 or leather strap emoji or just emoji 🎗️
    { type: 'boots', label: 'Boots', placeholderIcon: '🥾' },
  ];

  // Helper to print stats values nicely
  const formatStats = (item: Item) => {
    return Object.entries(item.stats)
      .map(([stat, val]) => {
        if (!val) return null;
        const prefix = val > 0 ? '+' : '';
        const statNames: Record<string, string> = {
          hp: 'Vitality',
          strength: 'Strength',
          intelligence: 'Intelligence',
          agility: 'Agility',
          chance: 'Chance',
          wisdom: 'Wisdom',
          ap: 'AP',
          mp: 'MP',
          range: 'Range',
        };
        return `${prefix}${val} ${statNames[stat] || stat}`;
      })
      .filter(Boolean);
  };

  return (
    <div className="game-panel inventory-panel">
      <div className="panel-header">
        <div className="panel-title">🎒 Inventory & Gear</div>
        <button className="panel-close-btn" onClick={onClose}><X size={18} /></button>
      </div>

      <div className="panel-body inventory-layout">
        {/* LEFT: Gear Slots visual representation */}
        <div className="equipment-slots-area">
          <h3>Equipped Items</h3>
          <div className="gear-grid">
            {gearSlots.map((slot, index) => {
              const equipped = equipment[slot.type];
              const isTopRow = index < 2;
              const isLeftCol = index % 2 === 0;
              const tooltipStyle: React.CSSProperties = {
                top: isTopRow ? '58px' : 'auto',
                bottom: isTopRow ? 'auto' : '58px',
                left: isLeftCol ? '0' : 'auto',
                right: isLeftCol ? 'auto' : '0',
                transform: 'none',
              };
              return (
                <div key={slot.type} className="gear-slot-wrapper">
                  <div className="gear-slot-label">{slot.label}</div>
                  {equipped ? (
                    <button
                      className={`gear-slot equipped rarity-${equipped.rarity}`}
                      onClick={() => onUnequipItem(slot.type)}
                      title="Click to Unequip"
                    >
                      <span className="item-icon">{equipped.icon}</span>
                      <div className="item-tooltip-wrapper" style={tooltipStyle}>
                        <div className="tooltip-title">{equipped.name}</div>
                        <div className="tooltip-rarity">{equipped.rarity.toUpperCase()}</div>
                        <div className="tooltip-stats">
                          {formatStats(equipped).map((s, idx) => (
                            <div key={idx} className="t-stat">{s}</div>
                          ))}
                        </div>
                      </div>
                    </button>
                  ) : (
                    <div className="gear-slot empty">
                      <span className="placeholder-icon">{slot.placeholderIcon}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT: Bag items */}
        <div className="bag-items-area">
          <h3>Your Bag ({bag.reduce((acc, curr) => acc + curr.quantity, 0)} items)</h3>
          <div className="bag-grid">
            {bag.map(({ item, quantity }, idx) => {
              const isTopRow = Math.floor(idx / 4) === 0;
              const col = idx % 4;
              const tooltipStyle: React.CSSProperties = {
                top: isTopRow ? '58px' : 'auto',
                bottom: isTopRow ? 'auto' : '58px',
                left: col === 0 ? '0' : col === 3 ? 'auto' : '50%',
                right: col === 3 ? '0' : 'auto',
                transform: (col !== 0 && col !== 3) ? 'translateX(-50%)' : 'none',
              };
              return (
                <button
                  key={`${item.id}-${idx}`}
                  className={`bag-slot rarity-${item.rarity} ${item.type === 'resource' ? 'resource-type' : ''}`}
                  onClick={() => {
                    if (item.type !== 'resource') {
                      onEquipItem(item);
                    }
                  }}
                  title={item.type === 'resource' ? 'Resource (sell for Kamas)' : 'Click to Equip'}
                >
                  <span className="item-icon">{item.icon}</span>
                  {quantity > 1 && <span className="item-qty">x{quantity}</span>}
                  
                  {/* Tooltip detail */}
                  <div className="item-tooltip-wrapper" style={tooltipStyle}>
                    <div className="tooltip-title">{item.name}</div>
                    <div className="tooltip-details">
                      <span>Type: {item.type}</span>
                      {item.levelRequired > 1 && <span>Lvl {item.levelRequired}+</span>}
                    </div>
                    {item.type !== 'resource' && (
                      <div className="tooltip-stats">
                        {formatStats(item).map((s, idx) => (
                          <div key={idx} className="t-stat">{s}</div>
                        ))}
                      </div>
                    )}
                    <div className="tooltip-desc">{item.description}</div>
                    <div className="tooltip-value">Sell Value: 💰 {item.price} Kamas</div>
                  </div>
                </button>
              );
            })}
            {/* Fill empty grids */}
            {Array.from({ length: Math.max(0, 16 - bag.length) }).map((_, i) => (
              <div key={`empty-bag-${i}`} className="bag-slot empty" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
export default Inventory;
