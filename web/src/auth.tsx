import { useEffect, useState } from 'react';
import { api, setAuthToken } from './api';

export function useAuth() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [me, setMe] = useState<{ id: string; username: string; displayName: string } | null>(null);

  useEffect(() => {
    if (!token) return;
    setAuthToken(token);
    api.get('/api/me').then((r) => setMe(r.data.user)).catch(() => setMe(null));
  }, [token]);

  async function login(username: string, password: string) {
    const r = await api.post('/api/auth/login', { username, password });
    setToken(r.data.token);
    setAuthToken(r.data.token);
  }

  async function register(username: string, displayName: string, password: string) {
    const r = await api.post('/api/auth/register', { username, displayName, password });
    setToken(r.data.token);
    setAuthToken(r.data.token);
  }

  function logout() {
    setToken(null);
    setAuthToken(null);
    setMe(null);
  }

  return { token, me, login, register, logout };
}
