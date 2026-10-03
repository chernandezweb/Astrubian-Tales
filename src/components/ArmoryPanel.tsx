// src/components/ArmoryPanel.tsx
import React, { useState } from 'react';
import { ArmoryState, SavedLoadout } from '../game/ArmoryLoadouts';
import { Shield, Sparkles, Check, BookmarkPlus, CheckCircle2 } from 'lucide-react';

interface ArmoryPanelProps {
  armory: ArmoryState;
  equippedItems: any;
  onUpdateArmory: (newArmory: ArmoryState) => void;
  onApplyLoadout: (loadout: SavedLoadout) => void;
}

export const ArmoryPanel: React.FC<ArmoryPanelProps> = ({
  armory,
  equippedItems,
  onUpdateArmory,
  onApplyLoadout
}) => {
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSaveToPreset = (loadoutId: string) => {
    const updated = armory.loadouts.map(l => {
      if (l.id !== loadoutId) return l;

      // Map current equipped gear
      const snapshot: Record<string, string | null> = {};
      Object.keys(equippedItems || {}).forEach(slot => {
        snapshot[slot] = equippedItems[slot]?.id || null;
      });

      return {
        ...l,
        equipment: snapshot
      };
    });

    onUpdateArmory({
      ...armory,
      loadouts: updated
    });

    setSuccessMsg(`Current gear saved to preset!`);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleEquipPreset = (loadout: SavedLoadout) => {
    onApplyLoadout(loadout);
    onUpdateArmory({
      ...armory,
      activeLoadoutId: loadout.id
    });
    setSuccessMsg(`Applied loadout "${loadout.name}"!`);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.25) 0%, rgba(15, 23, 42, 0.95) 100%)',
        border: '1px solid rgba(96, 165, 250, 0.4)',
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
            background: 'rgba(96, 165, 250, 0.15)',
            border: '2px solid #3b82f6',
            borderRadius: '50%',
            width: '70px',
            height: '70px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            🛡️
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.8rem', color: '#eff6ff', display: 'flex', alignItems: 'center', gap: '10px' }}>
              Armory & Quick-Equip Presets
            </h2>
            <p style={{ margin: '4px 0 0 0', color: '#94a3b8', fontSize: '0.9rem' }}>
              Save and instantly swap between combat presets (Wisdom Farming, Boss DPS, PvP Tank).
            </p>
          </div>
        </div>
      </div>

      {successMsg && (
        <div style={{
          background: 'rgba(16, 185, 129, 0.15)',
          border: '1px solid #10b981',
          borderRadius: '8px',
          padding: '12px 16px',
          color: '#a7f3d0',
          fontWeight: 'bold',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <CheckCircle2 size={18} /> {successMsg}
        </div>
      )}

      {/* Loadouts List */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
        {armory.loadouts.map(loadout => {
          const isActive = armory.activeLoadoutId === loadout.id;
          const slotsConfigured = Object.values(loadout.equipment).filter(Boolean).length;

          return (
            <div
              key={loadout.id}
              style={{
                background: isActive ? 'rgba(59, 130, 246, 0.12)' : 'rgba(15, 23, 42, 0.8)',
                border: isActive ? '2px solid #3b82f6' : '1px solid #334155',
                borderRadius: '12px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ fontSize: '2rem' }}>{loadout.icon}</div>
                  <div>
                    <div style={{ fontWeight: 'bold', color: '#f8fafc', fontSize: '1.1rem' }}>
                      {loadout.name}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                      {slotsConfigured} gear pieces registered
                    </div>
                  </div>
                </div>

                {isActive && (
                  <span style={{
                    fontSize: '0.75rem',
                    background: '#3b82f6',
                    color: '#fff',
                    fontWeight: 'bold',
                    padding: '3px 8px',
                    borderRadius: '10px'
                  }}>
                    ACTIVE
                  </span>
                )}
              </div>

              {/* Action buttons */}
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  disabled={slotsConfigured === 0}
                  onClick={() => handleEquipPreset(loadout)}
                  style={{
                    flex: 1,
                    padding: '10px',
                    borderRadius: '8px',
                    border: 'none',
                    background: slotsConfigured > 0 ? '#3b82f6' : '#334155',
                    color: slotsConfigured > 0 ? '#fff' : '#64748b',
                    fontWeight: 'bold',
                    cursor: slotsConfigured > 0 ? 'pointer' : 'not-allowed',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <Check size={16} /> 1-Click Equip
                </button>

                <button
                  onClick={() => handleSaveToPreset(loadout.id)}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #475569',
                    background: '#1e293b',
                    color: '#cbd5e1',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <BookmarkPlus size={16} /> Save Current
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
