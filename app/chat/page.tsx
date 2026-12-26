'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function ChatPage() {
  const [me, setMe] = useState<any>(null);
  const [friends, setFriends] = useState<any[]>([]);
  const [selectedFriend, setSelectedFriend] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setMe(user);

      const { data: profiles } = await supabase
        .from('profiles')
        .select('*')
        .neq('id', user.id);

      const list = profiles || [];
      setFriends(list);
      if (list[0]) setSelectedFriend(list[0]);
    })();
  }, []);

  useEffect(() => {
    if (!me || !selectedFriend) return;

    (async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .or(
          `and(sender_id.eq.${me.id},receiver_id.eq.${selectedFriend.id}),and(sender_id.eq.${selectedFriend.id},receiver_id.eq.${me.id})`
        )
        .order('created_at', { ascending: true });
      setMessages(data || []);
    })();

    const channel = supabase
      .channel(`chat-${me.id}-${selectedFriend.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
        const m: any = payload.new;
        const belongsToChat =
          (m.sender_id === me.id && m.receiver_id === selectedFriend.id) ||
          (m.sender_id === selectedFriend.id && m.receiver_id === me.id);
        if (belongsToChat) {
          setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [me, selectedFriend]);

  async function sendMessage(e: any) {
    e.preventDefault();
    if (!text.trim() || !me || !selectedFriend) return;

    const { data, error } = await supabase
      .from('messages')
      .insert({
        sender_id: me.id,
        receiver_id: selectedFriend.id,
        content: text.trim(),
      })
      .select()
      .single();

    if (!error && data) {
      setMessages((prev) => (prev.some((x) => x.id === data.id) ? prev : [...prev, data]));
      setText('');
    }
  }

  if (!me) {
    return (
      <main style={{ maxWidth: 480, margin: '48px auto', padding: 20 }}>
        سجّل دخولك أولاً من <a href="/" style={{ color: '#93c5fd' }}>الصفحة الرئيسية</a>.
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 640, margin: '24px auto', padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h3 style={{ margin: 0 }}>الدردشة</h3>
        <a href="/" style={{ color: '#93c5fd', textDecoration: 'none', fontSize: 14 }}>الرئيسية</a>
      </div>

      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 12 }}>
        {friends.length === 0 ? (
          <span style={{ color: '#a1a1aa', fontSize: 14 }}>بانتظار تسجيل صاحبك لحسابه من الرابط...</span>
        ) : (
          friends.map((f) => (
            <button
              key={f.id}
              onClick={() => setSelectedFriend(f)}
              style={{
                padding: '8px 14px',
                borderRadius: 999,
                border: '1px solid #34343e',
                background: selectedFriend?.id === f.id ? '#fff' : '#16161a',
                color: selectedFriend?.id === f.id ? '#0b0b0c' : '#fff',
                cursor: 'pointer',
              }}
            >
              {f.username}
            </button>
          ))
        )}
      </div>

      <div
        style={{
          background: '#121216',
          border: '1px solid #27272e',
          borderRadius: 14,
          height: 390,
          overflowY: 'auto',
          padding: 14,
          marginBottom: 12,
        }}
      >
        {messages.map((m) => {
          const mine = m.sender_id === me.id;
          return (
            <div key={m.id} style={{ textAlign: mine ? 'left' : 'right', marginBottom: 10 }}>
              <span
                style={{
                  display: 'inline-block',
                  padding: '9px 13px',
                  borderRadius: 14,
                  background: mine ? '#2563eb' : '#26262e',
                  color: '#fff',
                  maxWidth: '78%',
                  wordBreak: 'break-word',
                }}
              >
                {m.content}
              </span>
            </div>
          );
        })}
      </div>

      <form onSubmit={sendMessage} style={{ display: 'flex', gap: 8 }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="اكتب رسالتك لصاحبك..."
          style={{ flex: 1, padding: 12, borderRadius: 10, border: '1px solid #32323c', background: '#16161a', color: '#fff' }}
        />
        <button
          type="submit"
          disabled={!selectedFriend}
          style={{ padding: '12px 18px', borderRadius: 10, border: 'none', background: '#fff', color: '#0b0b0c', fontWeight: 700, cursor: 'pointer' }}
        >
          إرسال
        </button>
      </form>
    </main>
  );
}
