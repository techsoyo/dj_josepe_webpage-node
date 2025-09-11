'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../../services/api.js';
import authService from '../../../services/authService.js';

export default function AdminLogin() {
  const router = useRouter();
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => setHydrated(true), []);

  useEffect(() => {
    if (!hydrated) return;
    const t = authService.getToken();
    if (t) router.replace('/admin/dashboard');
  }, [hydrated, router]);

  async function submit(e) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      // Adjust path to your backend login endpoint
      const data = await api.post('/auth/login', { username: u, password: p });
      // Expecting { token, user }
      const { token, user } = data;
      if (!token) throw new Error('Respuesta inválida del servidor');
      authService.setToken(token);
      authService.setUser(user || null);
      router.replace('/admin/dashboard');
    } catch (e) {
      console.error('Login error:', e);
      setErr(e?.response?.data?.message || e?.message || 'No se pudo iniciar sesión');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24 }}>
      <form onSubmit={submit} style={{ maxWidth: 420, width: '100%', padding: 20, background: '#111', border: '1px solid #222', borderRadius: 12 }}>
        <h1 style={{ marginBottom: 12 }}>Login Admin</h1>
        <label>Usuario
          <input value={u} onChange={e => setU(e.target.value)} required style={{ width: '100%', margin: '6px 0' }} autoComplete="username" />
        </label>
        <label>Contraseña
          <input type="password" value={p} onChange={e => setP(e.target.value)} required style={{ width: '100%', margin: '6px 0' }} autoComplete="current-password" />
        </label>
        {err && <p style={{ color: '#ff6b6b' }}>{err}</p>}
        <button type="submit" disabled={busy} style={{ width: '100%', marginTop: 8 }}>{busy ? 'Accediendo…' : 'Entrar'}</button>
      </form>
    </main>
  );
}
