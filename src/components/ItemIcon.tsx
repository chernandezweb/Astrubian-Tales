import React from 'react';

export type ItemSlot = 'hat' | 'cloak' | 'weapon' | 'ring' | 'amulet' | 'boots' | 'belt' | 'shield' | 'dofus' | 'key' | string;
export type ItemRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic' | string;

interface ItemIconProps {
  slot: ItemSlot;
  rarity?: ItemRarity;
  size?: number;
  itemId?: string;
  itemName?: string;
  cosmeticIcon?: string;
}

const getRarityColor = (rarity?: ItemRarity) => {
  switch (rarity) {
    case 'common': return '#9ca3af'; // Gray
    case 'rare': return '#3b82f6';   // Blue
    case 'epic': return '#a855f7';   // Purple
    case 'legendary': return '#f59e0b'; // Gold
    case 'mythic': return '#ef4444';  // Red
    default: return '#9ca3af';
  }
};

const getBackgroundColor = (rarity?: ItemRarity) => {
  switch (rarity) {
    case 'common': return 'rgba(156, 163, 175, 0.1)';
    case 'rare': return 'rgba(59, 130, 246, 0.1)';
    case 'epic': return 'rgba(168, 85, 247, 0.1)';
    case 'legendary': return 'rgba(245, 158, 11, 0.1)';
    case 'mythic': return 'rgba(239, 68, 68, 0.1)';
    default: return 'rgba(255, 255, 255, 0.05)';
  }
};

export const ItemIcon: React.FC<ItemIconProps> = ({ slot, rarity = 'common', size = 48, itemId, itemName, cosmeticIcon }) => {
  const color = getRarityColor(rarity);
  const bgColor = getBackgroundColor(rarity);

  const getEmoji = () => {
    const nameLower = (itemName || '').toLowerCase();
    const idLower = (itemId || '').toLowerCase();

    if (idLower.includes('bread') || nameLower.includes('bread')) {
      return '🍞';
    }
    if (idLower.includes('soup') || nameLower.includes('soup') || idLower.includes('stew') || nameLower.includes('stew')) {
      return '🥣';
    }
    if (idLower.includes('fish') || idLower.includes('gudgeon') || nameLower.includes('gudgeon') || nameLower.includes('fish') || idLower.includes('fried') || nameLower.includes('fried')) {
      return '🐟';
    }
    if (idLower.includes('omelette') || nameLower.includes('omelette')) {
      return '🍳';
    }

    switch (slot.toLowerCase()) {
      case 'hat':
      case 'headgear':
        return '🎩';
      case 'cloak':
      case 'cape':
        return '🧥';
      case 'weapon':
      case 'sword':
      case 'wand':
      case 'bow':
        return '🗡️';
      case 'ring':
        return '💍';
      case 'amulet':
        return '📿';
      case 'boots':
      case 'boot':
        return '🥾';
      case 'belt':
        return '🎗️';
      case 'shield':
        return '🛡️';
      case 'dofus':
      case 'egg':
        return '🥚';
      case 'key':
        return '🔑';
      case 'food':
        return '🍽️';
      case 'scroll':
        return '📜';
      default:
        return '📦';
    }
  };

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '8px',
        backgroundColor: bgColor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        border: `1px solid ${color}50`, // border colored according to rarity
        fontSize: `${size * 0.55}px`, // responsive emoji scaling
        lineHeight: 1,
        userSelect: 'none'
      }}
    >
      {cosmeticIcon || getEmoji()}
    </div>
  );
};
