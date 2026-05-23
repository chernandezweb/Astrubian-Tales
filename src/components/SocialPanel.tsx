import React, { useState } from 'react';
import { X, UserPlus, UserMinus, Users, Search, MapPin, Sparkles } from 'lucide-react';
import { NetworkPlayer } from '../game/Multiplayer';

interface SocialPanelProps {
  friends: string[];
  otherPlayers: NetworkPlayer[];
  party: string[];
  onAddFriend: (name: string) => void;
  onRemoveFriend: (name: string) => void;
  onInviteToGroup: (name: string) => void;
  onLeaveGroup: () => void;
  onClose: () => void;
}

export const SocialPanel: React.FC<SocialPanelProps> = ({
  friends,
  otherPlayers,
  party,
  onAddFriend,
  onRemoveFriend,
  onInviteToGroup,
  onLeaveGroup,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'friends' | 'online' | 'group'>('friends');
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

  const selfName = sessionStorage.getItem('dofus_playerName') || '';

  return (
    <div className="game-panel social-panel" style={{ minWidth: '420px', maxWidth: '500px' }}>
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
          Friends ({friends.length})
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
          Online ({otherPlayers.length})
        </button>
        <button
          onClick={() => setActiveTab('group')}
          style={{
            flex: 1,
            padding: '12px',
            background: 'none',
            border: 'none',
            color: activeTab === 'group' ? '#c084fc' : '#9ca3af',
            borderBottom: activeTab === 'group' ? '2px solid #c084fc' : '2px solid transparent',
            fontWeight: activeTab === 'group' ? 'bold' : 'normal',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          Group ({party.length})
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
                  const isFriendGrouped = onlinePlayer && ((onlinePlayer.party && onlinePlayer.party.length > 0) || party.some(m => m.toLowerCase() === friendName.toLowerCase()));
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
                        {onlinePlayer && !isFriendGrouped && (
                          <button
                            onClick={() => onInviteToGroup(friendName)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '6px 10px',
                              background: 'rgba(16, 185, 129, 0.2)',
                              border: '1px solid rgba(16, 185, 129, 0.4)',
                              borderRadius: '4px',
                              color: '#34d399',
                              fontSize: '0.75rem',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                              transition: 'all 0.2s',
                            }}
                            onMouseEnter={e => {
                              e.currentTarget.style.background = '#10b981';
                              e.currentTarget.style.color = '#fff';
                            }}
                            onMouseLeave={e => {
                              e.currentTarget.style.background = 'rgba(16, 185, 129, 0.2)';
                              e.currentTarget.style.color = '#34d399';
                            }}
                          >
                            Invite
                          </button>
                        )}
                        {onlinePlayer && isFriendGrouped && (
                          <span style={{ fontSize: '0.75rem', color: '#34d399', background: 'rgba(16, 185, 129, 0.1)', padding: '6px 10px', borderRadius: '4px' }}>
                            Grouped
                          </span>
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
                  const isGrouped = (player.party && player.party.length > 0) || party.some(m => m.toLowerCase() === player.name.toLowerCase());
                  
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

                      <div style={{ display: 'flex', gap: '6px' }}>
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
                            Add Friend
                          </button>
                        )}
                        {!isGrouped && (
                          <button
                            onClick={() => onInviteToGroup(player.name)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '6px 10px',
                              background: 'rgba(16, 185, 129, 0.2)',
                              border: '1px solid rgba(16, 185, 129, 0.4)',
                              borderRadius: '4px',
                              color: '#34d399',
                              fontSize: '0.75rem',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                              transition: 'all 0.2s',
                            }}
                            onMouseEnter={e => {
                              e.currentTarget.style.background = '#10b981';
                              e.currentTarget.style.color = '#fff';
                            }}
                            onMouseLeave={e => {
                              e.currentTarget.style.background = 'rgba(16, 185, 129, 0.2)';
                              e.currentTarget.style.color = '#34d399';
                            }}
                          >
                            Invite
                          </button>
                        )}
                        {isGrouped && (
                          <span style={{ fontSize: '0.75rem', color: '#34d399', background: 'rgba(16, 185, 129, 0.1)', padding: '6px 10px', borderRadius: '4px' }}>
                            Grouped
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {/* Tab 3: Group */}
        {activeTab === 'group' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: '#a1a1aa' }}>
                {party.length === 0 ? "You are not in a group." : `Group Members (${party.length})`}
              </span>
              {party.length > 0 && (
                <button
                  onClick={onLeaveGroup}
                  style={{
                    background: 'rgba(239, 68, 68, 0.2)',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    color: '#f87171',
                    padding: '6px 12px',
                    borderRadius: '4px',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = '#ef4444';
                    e.currentTarget.style.color = '#fff';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
                    e.currentTarget.style.color = '#f87171';
                  }}
                >
                  Leave Group
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {party.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#71717a', fontSize: '0.85rem', margin: '20px 0' }}>
                  No active group. Go to "Online" tab to invite players!
                </p>
              ) : (
                party.map(memberName => {
                  const isSelf = memberName.toLowerCase() === selfName.toLowerCase();
                  const onlineInfo = otherPlayers.find(p => p.name.toLowerCase() === memberName.toLowerCase());
                  
                  return (
                    <div
                      key={memberName}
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
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: isSelf || onlineInfo ? '#10b981' : '#64748b',
                            boxShadow: isSelf || onlineInfo ? '0 0 6px #10b981' : 'none',
                          }}
                        />
                        <span style={{ fontWeight: 'bold', fontSize: '0.9rem', color: isSelf ? '#fbbf24' : '#fff' }}>
                          {memberName} {isSelf && '(You)'}
                        </span>
                      </div>
                      
                      {onlineInfo && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: '#c084fc' }}>
                          <MapPin size={10} />
                          <span>[{onlineInfo.mapX}, {onlineInfo.mapY}]</span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
export default SocialPanel;
