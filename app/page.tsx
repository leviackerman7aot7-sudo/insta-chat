'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function Home() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [user, setUser] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function signUp() {
    setMsg('');
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    if (error) return setMsg(error.message);

    if (data.user) {
      const cleanUsername = (username || email.split('@')[0]).trim();
      await supabase.from('profiles').upsert({
        id: data.user.id,
        username: cleanUsername,
        full_name: cleanUsername,
      });
    }
    setMsg('تم إنشاء الحساب! إذا طُلب تأكيد البريد فافتح بريدك، وإلا سجل دخولك مباشرة.');
  }

  async function signIn() {
    setMsg('');
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) setMsg(error.message);
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  if (user) {
    return (
      <main style={{ maxWidth: 520, margin: '48px auto', padding: 20 }}>
        <div style={{ background: '#16161a', padding: 24, borderRadius: 16, border: '1px solid #27272e' }}>
          <h2 style={{ marginTop: 0 }}>أهلاً بك 👋</h2>
          <p style={{ color: '#b4b4be' }}>الحساب: {user.email}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 20 }}>
            <a
              href="/chat"
              style={{ padding: '12px 18px', background: '#fff', color: '#0b0b0c', borderRadius: 10, textDecoration: 'none', fontWeight: 700 }}
            >
              الدردشة مع صاحبك
            </a>
            <button
              onClick={signOut}
              style={{ padding: '12px 18px', background: '#26262e', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer' }}
            >
              تسجيل خروج
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 420, margin: '48px auto', padding: 20 }}>
      <div style={{ background: '#16161a', padding: 24, borderRadius: 16, border: '1px solid #27272e' }}>
        <h1 style={{ marginTop: 0 }}>تطبيقنا للتواصل</h1>
        <p style={{ color: '#a1a1aa', fontSize: 14 }}>سجّل حسابك أو ادخل للبدء بالدردشة مع صاحبك.</p>

        <input
          placeholder="اسم المستخدم (مثال: ahmad)"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ width: '100%', boxSizing: 'border-box', padding: 12, marginBottom: 10, borderRadius: 10, border: '1px solid #32323c', background: '#0f0f12', color: '#fff' }}
        />
        <input
          type="email"
          placeholder="البريد الإلكتروني"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ width: '100%', boxSizing: 'border-box', padding: 12, marginBottom: 10, borderRadius: 10, border: '1px solid #32323c', background: '#0f0f12', color: '#fff' }}
        />
        <input
          type="password"
          placeholder="كلمة المرور (6 أحرف فأكثر)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ width: '100%', boxSizing: 'border-box', padding: 12, marginBottom: 14, borderRadius: 10, border: '1px solid #32323c', background: '#0f0f12', color: '#fff' }}
        />

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            disabled={loading}
            onClick={signIn}
            style={{ flex: 1, padding: 12, background: '#fff', color: '#0b0b0c', border: 'none', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}
          >
            دخول
          </button>
          <button
            disabled={loading}
            onClick={signUp}
            style={{ flex: 1, padding: 12, background: '#26262e', color: '#fff', border: '1px solid #3b3b46', borderRadius: 10, cursor: 'pointer' }}
          >
            حساب جديد
          </button>
        </div>

        {msg && <p style={{ marginTop: 14, color: '#6ee7b7', fontSize: 14 }}>{msg}</p>}
      </div>
    </main>
  );
}
