import React from 'react';

export type ItemSlot = 'hat' | 'cloak' | 'weapon' | 'ring' | 'amulet' | 'boots' | 'belt' | 'shield' | 'dofus' | 'key' | string;
export type ItemRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic' | string;

interface ItemIconProps {
  slot: ItemSlot;
  rarity?: ItemRarity;
  size?: number;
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

export const ItemIcon: React.FC<ItemIconProps> = ({ slot, rarity = 'common', size = 48 }) => {
  const color = getRarityColor(rarity);
  const bgColor = getBackgroundColor(rarity);
  const strokeWidth = 2;

  // Render different SVG paths based on the item slot
  const renderIconContent = () => {
    switch (slot.toLowerCase()) {
      case 'hat':
      case 'headgear':
        return (
          <path
            d="M 10 30 C 10 10, 38 10, 38 30 L 44 32 L 44 36 L 4 36 L 4 32 Z"
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      case 'cloak':
      case 'cape':
        return (
          <path
            d="M 14 10 L 34 10 Q 42 24 38 40 L 10 40 Q 6 24 14 10 Z"
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      case 'weapon':
      case 'sword':
      case 'wand':
      case 'bow':
        return (
          <g>
            <path d="M 10 38 L 38 10" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
            <path d="M 6 34 L 14 42" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
            <path d="M 32 6 L 42 16 L 38 20 L 28 10 Z" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
          </g>
        );
      case 'ring':
        return (
          <g>
            <circle cx="24" cy="24" r="10" fill="none" stroke={color} strokeWidth={strokeWidth} />
            <circle cx="24" cy="14" r="3" fill={color} />
          </g>
        );
      case 'amulet':
        return (
          <g>
            <path d="M 14 10 Q 24 30 34 10" fill="none" stroke={color} strokeWidth={strokeWidth} />
            <circle cx="24" cy="24" r="6" fill="none" stroke={color} strokeWidth={strokeWidth} />
          </g>
        );
      case 'boots':
        return (
          <path
            d="M 14 10 L 24 10 L 24 24 L 32 24 L 32 38 L 12 38 L 12 10 Z"
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      case 'belt':
        return (
          <g>
            <path d="M 6 20 L 42 20 L 42 28 L 6 28 Z" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
            <rect x="20" y="18" width="8" height="12" fill="none" stroke={color} strokeWidth={strokeWidth} />
          </g>
        );
      case 'shield':
        return (
          <path
            d="M 10 10 L 38 10 L 38 24 Q 38 38 24 42 Q 10 38 10 24 Z"
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      case 'dofus':
      case 'egg':
        return (
          <ellipse cx="24" cy="24" rx="12" ry="16" fill="none" stroke={color} strokeWidth={strokeWidth} />
        );
      case 'key':
        return (
          <g>
            <circle cx="16" cy="24" r="6" fill="none" stroke={color} strokeWidth={strokeWidth} />
            <path d="M 22 24 L 38 24 L 38 30 L 32 30 L 32 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
          </g>
        );
      default: // Generic item
        return (
          <rect x="12" y="12" width="24" height="24" rx="4" fill="none" stroke={color} strokeWidth={strokeWidth} />
        );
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
        border: `1px solid ${color}40`, // 40 is approx 25% opacity in hex
      }}
    >
      <svg
        width={size * 0.7}
        height={size * 0.7}
        viewBox="0 0 48 48"
        xmlns="http://www.w3.org/2000/svg"
      >
        {renderIconContent()}
      </svg>
    </div>
  );
};
