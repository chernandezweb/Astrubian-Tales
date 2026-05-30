import React from 'react';
import { maxCraftableCount } from '../game/Polish';
import type { CraftRecipe } from '../game/Polish';

interface BulkCraftButtonProps {
  recipe: CraftRecipe;
  inventory: Record<string, number>;
  kamas: number;
  onCraft: (qty: number) => void;
  disabled?: boolean;
}

export const BulkCraftButton: React.FC<BulkCraftButtonProps> = ({ recipe, inventory, kamas, onCraft, disabled }) => {
  const max = maxCraftableCount(recipe, inventory, kamas);
  if (max <= 0) {
    return (
      <button disabled style={{
        background: '#475569', color: '#94a3b8', border: 'none', borderRadius: 4, padding: '6px 12px',
        cursor: 'not-allowed', fontSize: 12,
      }}>
        Cannot craft
      </button>
    );
  }

  return (
    <div style={{ display: 'flex', gap: 6 }}>
      <button
        disabled={disabled || max < 1}
        onClick={() => onCraft(1)}
        style={btnPrimary}
      >
        Craft 1
      </button>
      {max >= 5 && (
        <button
          disabled={disabled}
          onClick={() => onCraft(5)}
          style={btnSecondary}
        >
          Craft 5
        </button>
      )}
      {max > 5 && (
        <button
          disabled={disabled}
          onClick={() => onCraft(max)}
          style={btnGold}
        >
          Craft Max ({max})
        </button>
      )}
    </div>
  );
};

const btnPrimary: React.CSSProperties = {
  background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 4, padding: '6px 12px', fontSize: 12, fontWeight: 'bold', cursor: 'pointer',
};
const btnSecondary: React.CSSProperties = {
  background: '#475569', color: '#fff', border: 'none', borderRadius: 4, padding: '6px 12px', fontSize: 12, fontWeight: 'bold', cursor: 'pointer',
};
const btnGold: React.CSSProperties = {
  background: '#fbbf24', color: '#0f172a', border: 'none', borderRadius: 4, padding: '6px 12px', fontSize: 12, fontWeight: 'bold', cursor: 'pointer',
};

export default BulkCraftButton;
