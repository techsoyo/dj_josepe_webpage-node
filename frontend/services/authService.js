// services/authService.js
// Plain JS auth helper for App Router (client-side).
// Stores JWT in localStorage. Decodes exp to detect expiry.
// Exposes: getToken, setToken, clearSession, isSessionExpired, getAuthHeaders, getUser, setUser.

function decodeBase64Url(str) {
  try {
    const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function parseJwt(token) {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length < 2) return null;
  return decodeBase64Url(parts[1]);
}

export function getToken() {
  if (typeof window === 'undefined') return null;
  const token = localStorage.getItem('auth_token');
  if (!token) return null;
  if (isSessionExpired(token)) {
    clearSession();
    return null;
  }
  return token;
}

export function setToken(token) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('auth_token', token);
  localStorage.setItem('login_time', String(Date.now()));
  localStorage.setItem('last_activity', String(Date.now()));
}

export function clearSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user');
  localStorage.removeItem('login_time');
  localStorage.removeItem('last_activity');
}

export function isSessionExpired(tokenInput) {
  const token = tokenInput || (typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null);
  if (!token) return false;
  const payload = parseJwt(token);
  if (!payload || !payload.exp) return false;
  const nowSec = Math.floor(Date.now() / 1000);
  return payload.exp <= nowSec;
}

export function getAuthHeaders() {
  const t = getToken();
  return t ? { Authorization: `Bearer ${t}` } : {};
}

export function getUser() {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('user');
  try { return raw ? JSON.parse(raw) : null; } catch { return null; }
}

export function setUser(user) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('user', JSON.stringify(user || null));
}

export function logout() {
  clearSession();
}

const authService = {
  getToken,
  setToken,
  clearSession,
  isSessionExpired,
  getAuthHeaders,
  getUser,
  setUser,
  logout,
};

export default authService;
