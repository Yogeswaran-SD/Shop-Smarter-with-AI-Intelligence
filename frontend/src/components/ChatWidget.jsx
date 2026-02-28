import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, X, Send, Bot, Sparkles } from 'lucide-react';
import { chatAPI } from '../api';
import { v4 as uuidv4 } from 'uuid';

const SUGGESTIONS = [
  '🎧 Best headphones under ₹5000',
  '📱 Top smartphones with 200MP camera',
  '💻 Laptops for students under ₹60000',
  '🔥 What\'s trending today?',
  '⭐ Highest rated products',
];

function getSessionId() {
  let id = sessionStorage.getItem('chat_session_id');
  if (!id) {
    id = uuidv4();
    sessionStorage.setItem('chat_session_id', id);
  }
  return id;
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: '👋 Hi! I\'m your AI Shopping Assistant.\n\nI can help you:\n• Find products within your budget\n• Compare products\n• Discover trending items\n• Get personalized recommendations\n\nWhat are you looking for today?',
      products: []
    }
  ]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();
  const inputRef = useRef();
  const navigate = useNavigate();
  const sessionId = useRef(getSessionId());

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
      bottomRef.current?.scrollIntoView();
    }
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = useCallback(async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');

    setMessages(prev => [...prev, { role: 'user', content: msg, products: [] }]);
    setLoading(true);

    try {
      const res = await chatAPI.send(msg, sessionId.current);
      const { response, products } = res.data;
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: response, products: products || [] }
      ]);
    } catch {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: '⚠️ Unable to reach AI assistant. Please ensure the backend is running.', products: [] }
      ]);
    } finally {
      setLoading(false);
    }
  }, [input, loading]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="chat-widget">
      {/* FAB */}
      <button
        className="chat-fab"
        onClick={() => setOpen(!open)}
        id="chat-widget-fab"
        aria-label="Open AI Shopping Assistant"
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      {/* Panel */}
      {open && (
        <div className="chat-panel">
          {/* Header */}
          <div className="chat-header">
            <div style={{ width: 40, height: 40, background: 'rgba(255,255,255,0.2)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={22} />
            </div>
            <div className="chat-header-info">
              <div className="chat-header-title">ShopSmart AI</div>
              <div className="chat-header-sub">
                <Sparkles size={10} style={{marginRight:4, display:'inline'}} />
                Powered by gemma:2b · Always online
              </div>
            </div>
            <button className="chat-header-close" onClick={() => setOpen(false)}>
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-msg ${msg.role}`}>
                <div className="chat-bubble">{msg.content}</div>
                {msg.products && msg.products.length > 0 && (
                  <div className="chat-products" style={{ marginTop: 8 }}>
                    {msg.products.slice(0, 4).map(p => (
                      <div
                        key={p.id}
                        className="chat-product-card"
                        onClick={() => { navigate(`/products/${p.id}`); setOpen(false); }}
                      >
                        <img
                          className="chat-product-img"
                          src={p.image_url || 'https://placehold.co/140x140/1E2340/6C63FF?text=Product'}
                          alt={p.name}
                          onError={e => { e.target.src = 'https://placehold.co/140x140/1E2340/6C63FF?text=Product'; }}
                        />
                        <div className="chat-product-name">{p.name}</div>
                        <div className="chat-product-price">₹{p.price.toLocaleString()}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="chat-msg assistant">
                <div className="chat-typing">
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggestions (only for first message) */}
          {messages.length === 1 && (
            <div className="chat-suggestions">
              {SUGGESTIONS.map((s, i) => (
                <button key={i} className="chat-chip" onClick={() => sendMessage(s)}>{s}</button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="chat-input-row">
            <input
              ref={inputRef}
              className="chat-input"
              placeholder="Ask me anything about products..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              id="chat-message-input"
            />
            <button
              className="chat-send"
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              id="chat-send-btn"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
