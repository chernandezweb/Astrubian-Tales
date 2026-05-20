import React, { useState } from 'react';
import { X, ShoppingCart, DollarSign } from 'lucide-react';
import { Item, ITEMS_DATABASE } from '../game/Items';

interface ShopPanelProps {
  playerGold: number;
  bag: { item: Item; quantity: number }[];
  onBuyItem: (item: Item) => void;
  onSellItem: (itemId: string) => void;
  onClose: () => void;
}

export const ShopPanel: React.FC<ShopPanelProps> = ({
  playerGold,
  bag,
  onBuyItem,
  onSellItem,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'buy' | 'sell'>('buy');

  // List of items available for purchase in shop
  const shopItems = [
    ITEMS_DATABASE.adventurer_hat,
    ITEMS_DATABASE.adventurer_cape,
    ITEMS_DATABASE.adventurer_boots,
    ITEMS_DATABASE.wooden_staff,
    ITEMS_DATABASE.gobball_headgear,
    ITEMS_DATABASE.gobball_cape,
    ITEMS_DATABASE.gobball_ring,
    ITEMS_DATABASE.gobball_belt,
    ITEMS_DATABASE.gobball_boots,
    ITEMS_DATABASE.furs_cape,
    ITEMS_DATABASE.royal_gobball_amulet,
    ITEMS_DATABASE.ring_of_ap,
    ITEMS_DATABASE.boots_of_mp,
    ITEMS_DATABASE.limbo_wand,
  ];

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
    <div className="game-panel shop-panel">
      <div className="panel-header">
        <div className="panel-title">🛒 Astrub Merchant Shop</div>
        <button className="panel-close-btn" onClick={onClose}><X size={18} /></button>
      </div>

      <div className="shop-tabs">
        <button
          className={`shop-tab ${activeTab === 'buy' ? 'active' : ''}`}
          onClick={() => setActiveTab('buy')}
        >
          <ShoppingCart size={16} /> Buy Equipment
        </button>
        <button
          className={`shop-tab ${activeTab === 'sell' ? 'active' : ''}`}
          onClick={() => setActiveTab('sell')}
        >
          <DollarSign size={16} /> Sell Materials & Gear
        </button>
      </div>

      <div className="panel-body shop-body">
        {activeTab === 'buy' ? (
          <div className="shop-items-grid">
            {shopItems.map(item => {
              const canAfford = playerGold >= item.price;
              return (
                <div key={item.id} className={`shop-card rarity-${item.rarity}`}>
                  <div className="shop-card-left">
                    <span className="shop-item-icon">{item.icon}</span>
                    <div className="shop-item-info">
                      <div className="shop-item-name">{item.name}</div>
                      <div className="shop-item-lvl">Lvl {item.levelRequired} • {item.rarity.toUpperCase()}</div>
                      <div className="shop-item-desc">{item.description}</div>
                      <div className="shop-item-stats">
                        {formatStats(item).join(', ')}
                      </div>
                    </div>
                  </div>
                  <div className="shop-card-right">
                    <div className="shop-item-price">💰 {item.price} K</div>
                    <button
                      className={`buy-btn ${!canAfford ? 'disabled' : ''}`}
                      disabled={!canAfford}
                      onClick={() => onBuyItem(item)}
                    >
                      Buy
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="shop-sell-list">
            {bag.length === 0 ? (
              <div className="empty-shop-msg">Your bag is empty. Battle monsters to get loot resources!</div>
            ) : (
              bag.map(({ item, quantity }) => (
                <div key={item.id} className="shop-card sell-card">
                  <div className="shop-card-left">
                    <span className="shop-item-icon">{item.icon}</span>
                    <div className="shop-item-info">
                      <div className="shop-item-name">{item.name} {quantity > 1 ? `(x${quantity})` : ''}</div>
                      <div className="shop-item-desc">{item.description}</div>
                      {item.type !== 'resource' && (
                        <div className="shop-item-stats">
                          {formatStats(item).join(', ')}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="shop-card-right">
                    <div className="shop-item-price">💰 {item.price} K / ea</div>
                    <button
                      className="sell-btn"
                      onClick={() => onSellItem(item.id)}
                    >
                      Sell 1
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
      <div className="shop-footer">
        <span>Your Balance: 💰 <strong>{playerGold} Kamas</strong></span>
      </div>
    </div>
  );
};
export default ShopPanel;
