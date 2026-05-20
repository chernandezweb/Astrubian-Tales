import React from 'react';
import { X, Award, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { ITEMS_DATABASE } from '../game/Items';

export interface Quest {
  id: string;
  name: string;
  description: string;
  objectiveType: 'gather' | 'kill' | 'dungeon';
  targetId: string; // e.g., 'wheat' or 'gobball' or 'boss_gobball'
  targetQty: number;
  rewardKamas: number;
  rewardXp: number;
  rewardItemId?: string;
}

export const QUESTS_DATABASE: Quest[] = [
  {
    id: 'quest_wheat',
    name: 'Harvesting Essentials',
    description: 'Astrub needs golden wheat for baking fresh bread. Harvest some stalks around the town.',
    objectiveType: 'gather',
    targetId: 'wheat',
    targetQty: 10,
    rewardKamas: 30,
    rewardXp: 50
  },
  {
    id: 'quest_gobballs',
    name: 'Wild Gobball Hunt',
    description: 'Gobballs are overrunning the southern pastures. Defeat them to protect Astrub borders.',
    objectiveType: 'kill',
    targetId: 'gobball',
    targetQty: 3,
    rewardKamas: 80,
    rewardXp: 100
  },
  {
    id: 'quest_dungeon',
    name: 'The Gobball Overlord',
    description: 'Enter the Gobball Dungeon at map (1,1) and defeat the Royal Gobball to earn your badge of honor.',
    objectiveType: 'dungeon',
    targetId: 'boss_gobball',
    targetQty: 1,
    rewardKamas: 300,
    rewardXp: 600,
    rewardItemId: 'ring_of_ap' // Gives Gelano ring!
  }
];

interface QuestLogProps {
  activeQuests: Record<string, number>; // questId -> current quantity
  completedQuests: string[];
  onClose: () => void;
}

export default function QuestLog({ activeQuests, completedQuests, onClose }: QuestLogProps) {
  return (
    <div className="game-panel" style={{ maxWidth: '520px' }}>
      <div className="panel-header">
        <div className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Award size={18} />
          Quest Log
        </div>
        <button className="panel-close-btn" onClick={onClose}>
          <X size={20} />
        </button>
      </div>

      <div className="panel-body" style={{ minHeight: '320px' }}>
        {Object.keys(activeQuests).length === 0 && completedQuests.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
            <ShieldAlert size={48} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
            <p>Your Quest Log is empty.</p>
            <p style={{ fontSize: '0.8rem', marginTop: '6px' }}>Speak to the Astrub Citizen at map (0,0) to accept quests!</p>
          </div>
        )}

        {/* ACTIVE QUESTS */}
        {Object.keys(activeQuests).length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '0.85rem', color: '#f59e0b', textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '1px' }}>
              Active Quests ({Object.keys(activeQuests).length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {Object.entries(activeQuests).map(([questId, currentQty]) => {
                const quest = QUESTS_DATABASE.find(q => q.id === questId);
                if (!quest) return null;

                const percent = Math.min(100, (currentQty / quest.targetQty) * 100);
                const isReady = currentQty >= quest.targetQty;

                return (
                  <div key={questId} style={{ background: 'rgba(30, 41, 59, 0.4)', border: '1px solid #334155', borderRadius: '6px', padding: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{ fontWeight: '700', fontSize: '0.9rem', color: '#fff' }}>{quest.name}</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: '700', color: isReady ? '#10b981' : '#fbbf24' }}>
                        {currentQty} / {quest.targetQty}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: '8px', lineHeight: '1.3' }}>{quest.description}</p>
                    
                    {/* Progress Bar */}
                    <div style={{ width: '100%', height: '6px', background: '#0f172a', borderRadius: '3px', overflow: 'hidden', marginBottom: '10px' }}>
                      <div style={{ width: `${percent}%`, height: '100%', background: isReady ? '#10b981' : '#fbbf24', transition: 'width 0.3s' }} />
                    </div>

                    {/* Rewards */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', fontSize: '0.72rem', background: 'rgba(0,0,0,0.15)', padding: '6px 10px', borderRadius: '4px' }}>
                      <span style={{ color: '#94a3b8' }}>Rewards:</span>
                      <span style={{ color: '#fbbf24', fontWeight: '600' }}>🪙 {quest.rewardKamas} Kamas</span>
                      <span style={{ color: '#a855f7', fontWeight: '600' }}>✨ {quest.rewardXp} XP</span>
                      {quest.rewardItemId && (
                        <span style={{ color: '#eab308', fontWeight: '600' }}>
                          🎁 {ITEMS_DATABASE[quest.rewardItemId]?.name || quest.rewardItemId}
                        </span>
                      )}
                    </div>
                    {isReady && (
                      <div style={{ marginTop: '8px', fontSize: '0.72rem', color: '#6ee7b7', fontWeight: '700', textAlign: 'right' }}>
                        Talk to the Astrub Citizen to claim rewards!
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* COMPLETED QUESTS */}
        {completedQuests.length > 0 && (
          <div>
            <h3 style={{ fontSize: '0.85rem', color: '#64748b', textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '1px' }}>
              Completed Quests ({completedQuests.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {completedQuests.map(questId => {
                const quest = QUESTS_DATABASE.find(q => q.id === questId);
                if (!quest) return null;

                return (
                  <div key={questId} style={{ background: 'rgba(15, 23, 42, 0.2)', border: '1px dashed #334155', borderRadius: '6px', padding: '10px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <CheckCircle2 size={16} style={{ color: '#475569' }} />
                    <div style={{ flex: 1 }}>
                      <span style={{ fontWeight: '600', fontSize: '0.8rem', color: '#64748b', textDecoration: 'line-through' }}>{quest.name}</span>
                      <p style={{ fontSize: '0.7rem', color: '#475569', margin: '2px 0 0' }}>Completed and rewards claimed.</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
