import { auth } from './firebase.ts';

// Custom email/password session token kept strictly in JS memory (never localStorage/sessionStorage).
let inMemorySessionToken: string | null = null;

export function setSessionToken(token: string | null): void {
  inMemorySessionToken = token;
}

export function hasSessionToken(): boolean {
  return Boolean(inMemorySessionToken);
}

async function resolveBearerToken(): Promise<string | null> {
  if (inMemorySessionToken) return inMemorySessionToken;
  await auth.authStateReady();
  if (auth.currentUser) {
    return auth.currentUser.getIdToken();
  }
  return null;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { requireAuth?: boolean } = {},
): Promise<T> {
  const { requireAuth = false, ...fetchOptions } = options;
  const headers = new Headers(fetchOptions.headers);

  if (typeof fetchOptions.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const token = await resolveBearerToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  } else if (requireAuth) {
    throw new Error('Please sign in to continue.');
  }

  const res = await fetch(path, { ...fetchOptions, headers });
  let payload: unknown = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await res.json();
  }

  if (!res.ok) {
    const errMessage =
      payload && typeof payload === 'object' && 'error' in payload && typeof payload.error === 'string'
        ? payload.error
        : `Request failed (${res.status})`;
    throw new Error(errMessage);
  }

  return payload as T;
}
