import { createContext, useContext } from 'react';

export const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export const img = (u) => (!u ? null : /^(https?:|data:)/.test(u) ? u : API + u);
export const money = (n) => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 });

export const getSession = () => JSON.parse(localStorage.getItem('session') || 'null');

export async function api(path, { method = 'GET', body } = {}) {
  const s = getSession();
  const res = await fetch(API + path, {
    method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(s ? { Authorization: `Bearer ${s.token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

export const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);
