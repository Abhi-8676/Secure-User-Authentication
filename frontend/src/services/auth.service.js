import api from './api';

let accessTokenStore = {
  get: () => null,
  set: (t) => {}
};

export function setAccessTokenStorage(store) {
  accessTokenStore = store;
}

export function getAccessToken() {
  return accessTokenStore.get();
}

export function setAccessToken(token) {
  accessTokenStore.set(token);
}

// Auth API calls
export async function login(email, password) {
  const res = await api.post('/api/auth/login', { email, password });
  const { accessToken, user } = res.data;
  setAccessToken(accessToken);
  return { accessToken, user };
}

export async function register({ email, password, name }) {
  const res = await api.post('/api/auth/register', { email, password, name });
  return res.data;
}

export async function logout() {
  await api.post('/api/auth/logout');
  setAccessToken(null);
}

export async function refresh() {
  try {
    const res = await api.post('/api/auth/refresh');
    const { accessToken } = res.data;
    if (accessToken) setAccessToken(accessToken);
    return accessToken;
  } catch (err) {
    setAccessToken(null);
    return null;
  }
}

export async function forgotPassword(email) {
  return api.post('/api/auth/forgot-password', { email });
}

export async function resetPassword(token, newPassword) {
  return api.post('/api/auth/reset-password', { token, newPassword });
}

// New: list sessions
export async function getSessions() {
  const res = await api.get('/api/auth/sessions');
  return res.data.sessions;
}

// New: revoke session
export async function revokeSession(sessionId) {
  const res = await api.delete(`/api/auth/sessions/${sessionId}`);
  return res.data;
}