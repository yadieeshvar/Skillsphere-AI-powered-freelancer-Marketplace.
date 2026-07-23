import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar.jsx';
import api from '../services/api.js';

export default function ChatPage() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { darkMode } = useSelector(state => state.ui);
  const { user } = useSelector(state => state.auth);

  const bg = darkMode ? '#0f172a' : '#f8fafc';
  const card = darkMode ? 'rgba(30,41,59,0.9)' : 'rgba(255,255,255,0.95)';
  const text = darkMode ? '#f1f5f9' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
  const inputBg = darkMode ? 'rgba(255,255,255,0.05)' : '#fff';
  const sideBg = darkMode ? 'rgba(15,23,42,0.95)' : 'rgba(248,250,252,0.95)';

  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [activeConv, setActiveConv] = useState(conversationId || null);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const { data } = await api.get('/chat/conversations');
        setConversations(data.conversations || data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchConversations();
  }, []);

  useEffect(() => {
    if (!activeConv) return;
    const fetchMessages = async () => {
      try {
        const { data } = await api.get(`/chat/conversations/${activeConv}/messages`);
        setMessages(data.messages || data || []);
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      } catch (e) { console.error(e); }
    };
    fetchMessages();
  }, [activeConv]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConv) return;
    const msg = newMessage.trim();
    setNewMessage('');
    try {
      const { data } = await api.post(`/chat/conversations/${activeConv}/messages`, { content: msg });
      setMessages(prev => [...prev, data.message || data]);
    } catch (e) { console.error(e); }
  };

  const getOtherParticipant = (conv) => {
    const participants = conv.participants || [];
    return participants.find(p => (p.id || p._id) !== (user?.id || user?._id)) || participants[0];
  };

  const activeConversation = conversations.find(c => (c.id || c._id) === activeConv);
  const otherParticipant = activeConversation ? getOtherParticipant(activeConversation) : null;

  return (
    <div style={{ background: bg, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <div style={{ flex: 1, display: 'flex', maxWidth: '1200px', width: '100%', margin: '1rem auto', gap: '1rem', padding: '0 1rem', height: 'calc(100vh - 130px)' }}>
        {/* Sidebar */}
        <div style={{ width: '280px', flexShrink: 0, background: card, borderRadius: '16px', border: `1px solid ${border}`, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '1.25rem', borderBottom: `1px solid ${border}`, background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)' }}>
            <h2 style={{ color: '#fff', fontWeight: 700, fontSize: '1rem', margin: 0 }}>💬 Messages</h2>
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {loading ? (
              <p style={{ color: sub, textAlign: 'center', padding: '2rem', fontSize: '0.9rem' }}>Loading...</p>
            ) : conversations.length === 0 ? (
              <p style={{ color: sub, textAlign: 'center', padding: '2rem', fontSize: '0.9rem' }}>No conversations yet</p>
            ) : (
              conversations.map(conv => {
                const other = getOtherParticipant(conv);
                const isActive = (conv.id || conv._id) === activeConv;
                return (
                  <button key={conv.id || conv._id}
                    onClick={() => { setActiveConv(conv.id || conv._id); navigate(`/chat/${conv.id || conv._id}`); }}
                    style={{
                      width: '100%', padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem',
                      background: isActive ? 'rgba(59,130,246,0.1)' : 'transparent',
                      border: 'none', borderLeft: isActive ? '3px solid #3b82f6' : '3px solid transparent',
                      cursor: 'pointer', textAlign: 'left'
                    }}>
                    <img src={other?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(other?.name || 'U')}&size=40&background=3b82f6&color=fff`}
                      alt={other?.name} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ color: text, fontWeight: 600, fontSize: '0.9rem', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {other?.name || 'Unknown'}
                      </p>
                      <p style={{ color: sub, fontSize: '0.77rem', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {conv.lastMessage?.content || 'Start a conversation'}
                      </p>
                    </div>
                    {conv.unreadCount > 0 && (
                      <span style={{ background: '#3b82f6', color: '#fff', borderRadius: '50%', width: '18px', height: '18px', fontSize: '0.7rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {conv.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Chat area */}
        <div style={{ flex: 1, background: card, borderRadius: '16px', border: `1px solid ${border}`, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {activeConv ? (
            <>
              {/* Chat header */}
              <div style={{ padding: '1rem 1.5rem', borderBottom: `1px solid ${border}`, display: 'flex', alignItems: 'center', gap: '1rem', background: darkMode ? 'rgba(30,41,59,0.8)' : '#fff' }}>
                {otherParticipant && (
                  <>
                    <img src={otherParticipant.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(otherParticipant.name || 'U')}&size=40&background=3b82f6&color=fff`}
                      alt={otherParticipant.name} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                    <div>
                      <p style={{ color: text, fontWeight: 700, margin: 0 }}>{otherParticipant.name}</p>
                      <p style={{ color: '#10b981', fontSize: '0.78rem', margin: 0 }}>● Online</p>
                    </div>
                  </>
                )}
              </div>

              {/* Messages */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {messages.map((msg, i) => {
                  const isOwn = (msg.sender?.id || msg.sender?._id || msg.senderId) === (user?.id || user?._id);
                  return (
                    <div key={msg.id || msg._id || i} style={{ display: 'flex', justifyContent: isOwn ? 'flex-end' : 'flex-start' }}>
                      <div style={{
                        maxWidth: '65%', padding: '0.75rem 1rem', borderRadius: isOwn ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                        background: isOwn ? 'linear-gradient(135deg,#3b82f6,#8b5cf6)' : (darkMode ? 'rgba(255,255,255,0.08)' : '#f1f5f9'),
                        color: isOwn ? '#fff' : text, fontSize: '0.9rem', lineHeight: 1.5, wordBreak: 'break-word'
                      }}>
                        {msg.content}
                        <div style={{ fontSize: '0.7rem', opacity: 0.7, marginTop: '0.25rem', textAlign: isOwn ? 'right' : 'left' }}>
                          {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form onSubmit={handleSend} style={{ padding: '1rem 1.5rem', borderTop: `1px solid ${border}`, display: 'flex', gap: '0.75rem' }}>
                <input
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  style={{
                    flex: 1, padding: '0.75rem 1rem', borderRadius: '12px',
                    border: `1.5px solid ${border}`, background: inputBg,
                    color: text, fontSize: '0.9rem', outline: 'none',
                  }}
                  onFocus={e => e.target.style.borderColor = '#3b82f6'}
                  onBlur={e => e.target.style.borderColor = border}
                />
                <button type="submit" style={{
                  padding: '0.75rem 1.25rem', borderRadius: '12px', border: 'none',
                  background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff',
                  fontWeight: 700, cursor: 'pointer', fontSize: '1.1rem'
                }}>➤</button>
              </form>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: sub, textAlign: 'center' }}>
              <div>
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>💬</div>
                <p style={{ fontSize: '1.1rem' }}>Select a conversation to start chatting</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
