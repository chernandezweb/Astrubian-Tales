import React, { useState } from 'react';
import { X, UserPlus, UserMinus, Users, Search, MapPin, Sparkles } from 'lucide-react';
import { NetworkPlayer } from '../game/Multiplayer';

interface SocialPanelProps {
  friends: string[];
  otherPlayers: NetworkPlayer[];
  onAddFriend: (name: string) => void;
  onRemoveFriend: (name: string) => void;
  onClose: () => void;
}

export const SocialPanel: React.FC<SocialPanelProps> = ({
  friends,
  otherPlayers,
  onAddFriend,
  onRemoveFriend,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'friends' | 'online'>('friends');
  const [manualName, setManualName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualName.trim()) {
      onAddFriend(manualName.trim());
      setManualName('');
    }
  };

  // Filter online players based on search query
  const filteredOnline = otherPlayers.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Helper to determine if a friend is online
  const getFriendOnlineInfo = (friendName: string): NetworkPlayer | undefined => {
    return otherPlayers.find(p => p.name.toLowerCase() === friendName.toLowerCase());
  };

  return (
    <div className="game-panel social-panel" style={{ minWidth: '400px', maxWidth: '480px' }}>
      <div className="panel-header">
        <div className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Users size={20} className="text-purple-400" />
          <span>Social & Friends</span>
        </div>
        <button className="panel-close-btn" onClick={onClose}>
          <X size={18} />
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid #3f3f46', background: 'rgba(0,0,0,0.2)' }}>
        <button
          onClick={() => setActiveTab('friends')}
          style={{
            flex: 1,
            padding: '12px',
            background: 'none',
            border: 'none',
            color: activeTab === 'friends' ? '#c084fc' : '#9ca3af',
            borderBottom: activeTab === 'friends' ? '2px solid #c084fc' : '2px solid transparent',
            fontWeight: activeTab === 'friends' ? 'bold' : 'normal',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          Friends List ({friends.length})
        </button>
        <button
          onClick={() => setActiveTab('online')}
          style={{
            flex: 1,
            padding: '12px',
            background: 'none',
            border: 'none',
            color: activeTab === 'online' ? '#c084fc' : '#9ca3af',
            borderBottom: activeTab === 'online' ? '2px solid #c084fc' : '2px solid transparent',
            fontWeight: activeTab === 'online' ? 'bold' : 'normal',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          Online Players ({otherPlayers.length})
        </button>
      </div>

      <div className="panel-body" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '420px', overflowY: 'auto' }}>
        
        {/* Tab 1: Friends List */}
        {activeTab === 'friends' && (
          <>
            {/* Add Friend Manual Form */}
            <form onSubmit={handleManualAdd} style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                placeholder="Enter character name..."
                value={manualName}
                onChange={e => setManualName(e.target.value)}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  background: '#18181b',
                  border: '1px solid #3f3f46',
                  borderRadius: '4px',
                  color: '#fff',
                  fontSize: '0.85rem',
                }}
              />
              <button
                type="submit"
                className="btn-primary"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 16px',
                  background: '#9333ea',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '0.85rem',
                }}
              >
                <UserPlus size={14} /> Add
              </button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
              {friends.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#71717a', fontSize: '0.85rem', margin: '20px 0' }}>
                  No friends added yet. Type a name above or add online players!
                </p>
              ) : (
                friends.map(friendName => {
                  const onlinePlayer = getFriendOnlineInfo(friendName);
                  return (
                    <div
                      key={friendName}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.05)',
                        borderRadius: '6px',
                        transition: 'background 0.2s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {/* Status indicator */}
                        <div
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: onlinePlayer ? '#10b981' : '#64748b',
                            boxShadow: onlinePlayer ? '0 0 6px #10b981' : 'none',
                          }}
                        />
                        <div>
                          <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: onlinePlayer ? '#fff' : '#9ca3af' }}>
                            {friendName}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#a1a1aa', marginTop: '2px' }}>
                            {onlinePlayer ? (
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <Sparkles size={10} className="text-yellow-400" />
                                {onlinePlayer.className.toUpperCase()} • Lvl {onlinePlayer.level}
                              </span>
                            ) : (
                              <span>Offline</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {onlinePlayer && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '0.75rem',
                              color: '#c084fc',
                              background: 'rgba(192, 132, 252, 0.1)',
                              padding: '2px 6px',
                              borderRadius: '4px',
                            }}
                            title={`Map: [${onlinePlayer.mapX}, ${onlinePlayer.mapY}]`}
                          >
                            <MapPin size={10} />
                            <span>{`[${onlinePlayer.mapX}, ${onlinePlayer.mapY}]`}</span>
                          </div>
                        )}
                        <button
                          onClick={() => onRemoveFriend(friendName)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#ef4444',
                            cursor: 'pointer',
                            padding: '4px',
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'none'}
                          title="Remove Friend"
                        >
                          <UserMinus size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {/* Tab 2: Online Players */}
        {activeTab === 'online' && (
          <>
            {/* Search Input */}
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="Search online players..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px 8px 32px',
                  background: '#18181b',
                  border: '1px solid #3f3f46',
                  borderRadius: '4px',
                  color: '#fff',
                  fontSize: '0.85rem',
                  boxSizing: 'border-box',
                }}
              />
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '11px', color: '#71717a' }} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {filteredOnline.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#71717a', fontSize: '0.85rem', margin: '20px 0' }}>
                  No other players online.
                </p>
              ) : (
                filteredOnline.map(player => {
                  const isFriend = friends.some(f => f.toLowerCase() === player.name.toLowerCase());
                  return (
                    <div
                      key={player.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.05)',
                        borderRadius: '6px',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '1rem' }}>{player.avatar}</span>
                          <span style={{ fontWeight: 'bold', fontSize: '0.9rem', color: player.color }}>
                            {player.name}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#a1a1aa', marginTop: '4px', display: 'flex', gap: '8px' }}>
                          <span>Lvl {player.level} {player.className.toUpperCase()}</span>
                          <span>•</span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', color: '#c084fc' }}>
                            <MapPin size={10} />
                            {`[${player.mapX}, ${player.mapY}]`}
                          </span>
                          {player.isCombat && (
                            <>
                              <span>•</span>
                              <span style={{ color: '#ef4444', fontWeight: 'bold' }}>In Combat</span>
                            </>
                          )}
                        </div>
                      </div>

                      {!isFriend && (
                        <button
                          onClick={() => onAddFriend(player.name)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '6px 10px',
                            background: 'rgba(147, 51, 234, 0.2)',
                            border: '1px solid rgba(147, 51, 234, 0.4)',
                            borderRadius: '4px',
                            color: '#c084fc',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                          }}
                          onMouseEnter={e => {
                            e.currentTarget.style.background = '#9333ea';
                            e.currentTarget.style.color = '#fff';
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.background = 'rgba(147, 51, 234, 0.2)';
                            e.currentTarget.style.color = '#c084fc';
                          }}
                        >
                          <UserPlus size={12} /> Add Friend
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
export default SocialPanel;
