import { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare } from 'lucide-react';

export default function Chat({ messages, onSend, userId }) {
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    onSend(text);
    setInput('');
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-2 px-4 py-2 border-b border-surface-700 bg-surface-800/30 shrink-0">
        <MessageSquare className="w-4 h-4 text-neon-cyan" />
        <span className="text-xs font-semibold text-surface-300 uppercase tracking-wider">Chat</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.length === 0 && (
          <div className="text-center text-surface-500 text-sm mt-8">
            Noch keine Nachrichten. Beginne das Abenteuer!
          </div>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className={`${msg.type === 'dice' ? 'bg-surface-800/50 border border-surface-700 rounded-lg p-2' : ''}`}>
            {msg.type === 'system' ? (
              <p className="text-xs text-surface-500 italic text-center">{msg.text}</p>
            ) : (
              <div className={msg.userId === userId ? 'text-right' : ''}>
                <div className="flex items-center gap-2 mb-0.5">
                  {msg.userId !== userId && (
                    <span className="text-xs font-semibold text-neon-cyan">{msg.username}</span>
                  )}
                  <span className={`text-[10px] ${msg.userId !== userId ? 'text-surface-500' : 'text-surface-500'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {msg.userId === userId && (
                    <span className="text-xs font-semibold text-neon-cyan">{msg.username}</span>
                  )}
                </div>
                <p className={`text-sm ${msg.type === 'dice' ? 'text-neon-crimson font-semibold' : 'text-surface-300'}`}>
                  {msg.text}
                </p>
              </div>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-3 border-t border-surface-700 shrink-0">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Nachricht eingeben..."
            className="flex-1 text-sm"
            maxLength={500}
          />
          <button type="submit" className="btn-primary p-2">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
