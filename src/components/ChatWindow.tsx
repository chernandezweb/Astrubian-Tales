import React, { useState, useEffect, useRef } from 'react';

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  channel: 'general' | 'combat' | 'system';
  timestamp: string;
  color?: string;
}

interface ChatWindowProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
}

const CHAT_BOTS = [
  { name: 'Iop-King', class: 'Iop', color: '#f87171' },
  { name: 'Cra-Girl', class: 'Cra', color: '#38bdf8' },
  { name: 'Eni-Angel', class: 'Eniripsa', color: '#f472b6' },
  { name: 'KamaSeller99', class: 'None', color: '#eab308' },
  { name: 'DofusGuide', class: 'None', color: '#10b981' },
  { name: 'Dark-Slayer', class: 'Iop', color: '#f87171' },
  { name: 'LegolasCra', class: 'Cra', color: '#38bdf8' },
];

const BOT_PHRASES = [
  'LFG Gobball Dungeon, level 10+ only!',
  'Selling Gobball Wool cheap! Trade me in Astrub market.',
  'Wow, I just got a Gelano drop! So lucky!',
  'Anyone want to trade a Gobball Cloak for Gobball Boots?',
  'How do I get to the Royal Gobball dungeon?',
  'Iop is definitely the best class for raw damage.',
  'Looking for an Eniripsa to heal my group!',
  'WTB strength ring. Pm me stats.',
  'Is it true that Royal Gobball drops AP ring?',
  'This isometric battle grid feels amazing, just like the old days.',
  'Tofus are so annoying, they keep running away!',
  'Can anyone craft a Gobball headgear for me? I have resources.',
];

export const ChatWindow: React.FC<ChatWindowProps> = ({ messages, onSendMessage }) => {
  const [activeTab, setActiveTab] = useState<'general' | 'combat' | 'system'>('general');
  const [inputText, setInputText] = useState('');
  const [chatHeight, setChatHeight] = useState(138);
  const [isDragging, setIsDragging] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeTab]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText);
    setInputText('');
  };

  const handleResizerMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    const startY = e.clientY;
    const startHeight = chatHeight;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaY = startY - moveEvent.clientY;
      const newHeight = Math.max(100, Math.min(500, startHeight + deltaY));
      setChatHeight(newHeight);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const handleToggleExpand = () => {
    if (chatHeight >= 300) {
      setChatHeight(138);
    } else {
      setChatHeight(350);
    }
  };

  const filteredMessages = messages.filter(msg => msg.channel === activeTab);
  const isCurrentlyExpanded = chatHeight >= 300;

  return (
    <div 
      className={`chat-window ${isCurrentlyExpanded ? 'expanded' : ''}`}
      style={{
        height: `${chatHeight}px`,
        transition: isDragging ? 'none' : 'height 0.2s ease, border-top 0.2s ease',
      }}
    >
      {/* Resizer Handle */}
      <div 
        className="chat-resizer-handle" 
        onMouseDown={handleResizerMouseDown}
      />

      <div className="chat-tabs" style={{ display: 'flex', alignItems: 'center' }}>
        <button
          className={`chat-tab ${activeTab === 'general' ? 'active' : ''}`}
          onClick={() => setActiveTab('general')}
        >
          General
        </button>
        <button
          className={`chat-tab ${activeTab === 'combat' ? 'active' : ''}`}
          onClick={() => setActiveTab('combat')}
        >
          Combat
        </button>
        <button
          className={`chat-tab ${activeTab === 'system' ? 'active' : ''}`}
          onClick={() => setActiveTab('system')}
        >
          System
        </button>
        <button
          type="button"
          onClick={handleToggleExpand}
          style={{
            background: 'none',
            border: 'none',
            color: '#94a3b8',
            padding: '8px 12px',
            cursor: 'pointer',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'color 0.2s',
          }}
          title={isCurrentlyExpanded ? "Collapse chat" : "Expand chat"}
          className="chat-expand-toggle"
        >
          {isCurrentlyExpanded ? '▼' : '▲'}
        </button>
      </div>

      <div className="chat-messages-container">
        <div className="chat-messages-list">
          {filteredMessages.map(msg => (
            <div key={msg.id} className={`chat-line channel-${msg.channel}`}>
              <span className="chat-time">[{msg.timestamp}]</span>
              {msg.sender !== 'System' && msg.sender !== 'Combat' ? (
                <span className="chat-sender" style={{ color: msg.color }}>
                  {msg.sender}:
                </span>
              ) : null}
              <span className="chat-text" style={msg.sender === 'Combat' ? { color: '#fca5a5' } : undefined}>
                {msg.sender === 'System' ? '📢 ' : ''}
                {msg.text}
              </span>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>
      </div>

      <form className="chat-input-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="chat-input"
          placeholder={activeTab === 'combat' ? 'Cannot chat in combat log...' : 'Type message, press Enter to talk...'}
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          disabled={activeTab === 'combat'}
        />
        <button type="submit" className="chat-send-btn" disabled={activeTab === 'combat'}>
          Send
        </button>
      </form>
    </div>
  );
};

// Hook or function to simulate multiplayer chatter in general chat
export function useFakeChatBot(
  addMessage: (sender: string, text: string, channel: 'general' | 'combat' | 'system', color?: string) => void,
  gameState: string
) {
  // Empty to disable fake gold-seller/chatter bots in chat window
}
export default React.memo(ChatWindow);
