export interface AuthSession {
  email: string;
  username?: string;
  token: string;
}

const SESSION_KEY = 'yarville_auth_session';

export function getStoredAuthSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (parsed?.email && parsed?.token) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function saveAuthSession(session: AuthSession) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore storage errors
  }
}

export function clearAuthSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}

async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = JSON.parse(text) as Record<string, unknown>;
  } catch {
    const preview = text.replace(/<[^>]+>/g, '').trim().slice(0, 120);
    throw new Error(
      `Erro no servidor de autenticação (HTTP ${res.status})${preview ? `: ${preview}` : ''}`
    );
  }
  if (!res.ok) {
    const err = new Error(String(data.error || 'Erro de autenticação.')) as Error & {
      requiresVerification?: boolean;
    };
    err.requiresVerification = Boolean(data.requiresVerification);
    throw err;
  }
  return data as T;
}

export async function registerAccount(
  username: string,
  email: string,
  password: string,
  lang: 'en' | 'pt-BR' = 'pt-BR'
): Promise<AuthSession> {
  const data = await postJson<{ ok: boolean; email: string; username?: string; token: string }>(
    '/api/auth/register',
    { username, email, password, lang }
  );
  const session = {
    email: data.email,
    username: data.username || username,
    token: data.token,
  };
  saveAuthSession(session);
  return session;
}

export async function verifyAccount(email: string, code: string): Promise<AuthSession> {
  const data = await postJson<{ ok: boolean; email: string; username?: string; token: string }>(
    '/api/auth/verify',
    {
      email,
      code,
    }
  );
  const session = {
    email: data.email,
    username: data.username || data.email.split('@')[0],
    token: data.token,
  };
  saveAuthSession(session);
  return session;
}

export async function requestPasswordReset(
  email: string,
  lang: 'en' | 'pt-BR' = 'pt-BR'
): Promise<void> {
  await postJson<{ ok: boolean; email: string }>('/api/auth/forgot-password', {
    email,
    lang,
  });
}

export async function resetPassword(
  email: string,
  code: string,
  newPassword: string,
  lang: 'en' | 'pt-BR' = 'pt-BR'
): Promise<AuthSession> {
  const data = await postJson<{ ok: boolean; email: string; username?: string; token: string }>(
    '/api/auth/reset-password',
    {
      email,
      code,
      newPassword,
      lang,
    }
  );
  const session = {
    email: data.email,
    username: data.username || data.email.split('@')[0],
    token: data.token,
  };
  saveAuthSession(session);
  return session;
}

export async function loginAccount(email: string, password: string): Promise<AuthSession> {
  const data = await postJson<{ ok: boolean; email: string; username?: string; token: string }>(
    '/api/auth/login',
    {
      email,
      password,
    }
  );
  const session = {
    email: data.email,
    username: data.username || data.email.split('@')[0],
    token: data.token,
  };
  saveAuthSession(session);
  return session;
}

export async function requestPasswordReset(
  email: string,
  lang: 'en' | 'pt-BR' = 'pt-BR'
): Promise<void> {
  await postJson<{ ok: boolean; email: string }>('/api/auth/forgot-password', {
    email,
    lang,
  });
}

export async function resetPassword(
  email: string,
  code: string,
  newPassword: string,
  lang: 'en' | 'pt-BR' = 'pt-BR'
): Promise<AuthSession> {
  const data = await postJson<{ ok: boolean; email: string; username?: string; token: string }>(
    '/api/auth/reset-password',
    {
      email,
      code,
      newPassword,
      lang,
    }
  );
  const session = {
    email: data.email,
    username: data.username || data.email.split('@')[0],
    token: data.token,
  };
  saveAuthSession(session);
  return session;
}
