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

  const filteredMessages = messages.filter(msg => msg.channel === activeTab);

  return (
    <div className="chat-window">
      <div className="chat-tabs">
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
  useEffect(() => {
    // Periodically post random player chats
    const interval = setInterval(() => {
      // Don't flood too much during active combat
      if (gameState === 'combat' && Math.random() > 0.3) return;

      const bot = CHAT_BOTS[Math.floor(Math.random() * CHAT_BOTS.length)];
      const text = BOT_PHRASES[Math.floor(Math.random() * BOT_PHRASES.length)];
      addMessage(bot.name, text, 'general', bot.color);
    }, 15000); // every 15s

    return () => clearInterval(interval);
  }, [addMessage, gameState]);
}
export default ChatWindow;
