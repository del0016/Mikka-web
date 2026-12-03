// Admin session backed by Supabase Auth (email + password).
// The edge function only accepts admin requests that carry a valid session
// token of an email listed in its ADMIN_EMAILS secret.
import { projectId, publicAnonKey } from './supabase/info';

const STORAGE_KEY = 'mikka_admin_session';
const AUTH_URL = `https://${projectId}.supabase.co/auth/v1`;

export interface AdminSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // epoch ms
  email: string;
}

function save(session: AdminSession | null) {
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage unavailable (private mode): the session lives only in memory.
  }
}

export function readAdminSession(): AdminSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AdminSession) : null;
  } catch {
    return null;
  }
}

async function requestToken(grantType: 'password' | 'refresh_token', body: Record<string, string>): Promise<AdminSession> {
  const response = await fetch(`${AUTH_URL}/token?grant_type=${grantType}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: publicAnonKey },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) {
    throw new Error(data.error_description || data.msg || 'No se pudo iniciar sesión');
  }
  const expiresAt = data.expires_at
    ? data.expires_at * 1000
    : Date.now() + (data.expires_in ?? 3600) * 1000;
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt,
    email: data.user?.email ?? body.email ?? '',
  };
}

export async function signInAdmin(email: string, password: string): Promise<AdminSession> {
  const session = await requestToken('password', { email: email.trim(), password });
  save(session);
  return session;
}

/** Returns a valid access token, refreshing it if needed; null when signed out. */
export async function getAdminToken(): Promise<string | null> {
  const session = readAdminSession();
  if (!session) return null;
  if (session.expiresAt - 60_000 > Date.now()) return session.accessToken;
  try {
    const refreshed = await requestToken('refresh_token', { refresh_token: session.refreshToken });
    save(refreshed);
    return refreshed.accessToken;
  } catch {
    save(null);
    return null;
  }
}

/** Same as getAdminToken, but throws when there is no session (for admin calls). */
export async function requireAdminToken(): Promise<string> {
  const token = await getAdminToken();
  if (!token) throw new Error('Tu sesión expiró. Volvé a iniciar sesión.');
  return token;
}

/** Last stored token without refreshing (for synchronous debug helpers). */
export function cachedAdminToken(): string | null {
  return readAdminSession()?.accessToken ?? null;
}

export async function signOutAdmin(): Promise<void> {
  const session = readAdminSession();
  save(null);
  if (!session) return;
  try {
    await fetch(`${AUTH_URL}/logout`, {
      method: 'POST',
      headers: { apikey: publicAnonKey, Authorization: `Bearer ${session.accessToken}` },
    });
  } catch {
    // The local session is already gone; ignore network errors.
  }
}
