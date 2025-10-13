import { useEffect, useRef, useState } from 'react';
import { api } from './api';
import { io, Socket } from 'socket.io-client';

export function Chat({ token }: { token: string }) {
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');

  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    api.get('/api/conversations').then((r) => {
      setConversations(r.data.conversations);
      if (r.data.conversations.length) setActiveId(r.data.conversations[0].id);
    });
  }, []);

  useEffect(() => {
    if (!activeId) return;
    api.get(`/api/messages/${activeId}`).then((r) => setMessages(r.data.messages));

    const s = io(api.defaults.baseURL!, { auth: { token } });
    s.emit('join', activeId);
    s.on('message:new', (m) => {
      if (m.conversationId === activeId) setMessages((prev) => [...prev, m]);
    });
    socketRef.current = s;
    return () => { s.disconnect(); };
  }, [activeId, token]);

  async function send() {
    if (!text || !activeId) return;
    const r = await api.post(`/api/messages/${activeId}`, { content: text });
    setMessages((prev) => [...prev, r.data.message]);
    setText('');
  }

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <div style={{ width: 280, borderRight: '1px solid #eee', padding: 12 }}>
        <h3>Chats</h3>
        {conversations.map((c) => (
          <div key={c.id} onClick={() => setActiveId(c.id)} style={{ padding: 8, cursor: 'pointer', background: c.id === activeId ? '#f0f6ff' : undefined }}>
            <div style={{ fontWeight: 600 }}>{c.title ?? 'Direct chat'}</div>
            <div style={{ fontSize: 12, color: '#666' }}>{c.messages?.[0]?.content ?? 'No messages yet'}</div>
          </div>
        ))}
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, overflow: 'auto', padding: 12 }}>
          {messages.map((m) => (
            <div key={m.id} style={{ margin: '4px 0' }}>
              <span style={{ fontSize: 12, color: '#888' }}>{new Date(m.createdAt).toLocaleTimeString()} </span>
              <span>{m.content}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', padding: 12, borderTop: '1px solid #eee' }}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message" style={{ flex: 1, padding: 8 }} />
          <button onClick={send} style={{ marginLeft: 8 }}>Send</button>
        </div>
      </div>
    </div>
  );
}
