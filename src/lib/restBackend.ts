import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ApiError,
  type AuthSession,
  type Backend,
  type Scan,
  type ScanOutcome,
} from './types';

const TOKEN_KEY = 'mummud.api.token.v1';

export const apiBaseUrl = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');

async function request<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    token?: string | null;
    keepUnauthorized?: boolean;
  } = {}
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError('NETWORK', 'Serveriga ei saanud ühendust.');
  }

  let payload: Record<string, unknown> = {};
  try {
    payload = (await response.json()) as Record<string, unknown>;
  } catch {
    payload = {};
  }

  if (!response.ok) {
    if (response.status === 401 && !options.keepUnauthorized) {
      await AsyncStorage.removeItem(TOKEN_KEY);
    }
    const code = String(payload.error ?? 'UNKNOWN') as ConstructorParameters<
      typeof ApiError
    >[0];
    throw new ApiError(code, String(payload.message ?? ''));
  }
  return payload as T;
}

export const restBackend: Backend = {
  mode: 'rest',

  async restoreSession() {
    const token = await AsyncStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    try {
      const { user } = await request<{ user: AuthSession['user'] }>('/me', {
        token,
        keepUnauthorized: true,
      });
      return { token, user };
    } catch (error) {
      if (error instanceof ApiError && error.code === 'UNAUTHORIZED') {
        await AsyncStorage.removeItem(TOKEN_KEY);
        return null;
      }
      throw error;
    }
  },

  async signIn(email, password) {
    const session = await request<AuthSession>('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    await AsyncStorage.setItem(TOKEN_KEY, session.token);
    return session;
  },

  async signUp(name, email, password) {
    const session = await request<AuthSession>('/auth/signup', {
      method: 'POST',
      body: { name, email, password },
    });
    await AsyncStorage.setItem(TOKEN_KEY, session.token);
    return { session, needsEmailConfirmation: false };
  },

  async signOut(token) {
    try {
      await request('/auth/logout', { method: 'POST', token });
    } finally {
      await AsyncStorage.removeItem(TOKEN_KEY);
    }
  },

  async listScans(token) {
    const { scans } = await request<{ scans: Scan[] }>('/scans', { token });
    return scans;
  },

  async recordScan(token, insectId, source) {
    return request<ScanOutcome>('/scans', {
      method: 'POST',
      token,
      body: { insectId, source },
    });
  },

  async resetCollection(token) {
    await request('/scans', { method: 'DELETE', token });
  },
};
