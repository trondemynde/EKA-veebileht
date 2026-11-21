import { create } from 'zustand';
import { backend } from './backend';
import { ApiError, type AppUser } from './types';

type AuthStatus = 'booting' | 'anonymous' | 'authenticated';

type AuthState = {
  status: AuthStatus;
  user: AppUser | null;
  token: string | null;
  busy: boolean;
  errorCode: string | null;
  hydrate: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (name: string, email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  resetDemo: () => Promise<void>;
  clearError: () => void;
};

function toCode(error: unknown) {
  if (error instanceof ApiError) return error.code;
  return 'UNKNOWN';
}

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'booting',
  user: null,
  token: null,
  busy: false,
  errorCode: null,

  async hydrate() {
    try {
      const session = await backend.restoreSession();
      if (session) {
        set({
          status: 'authenticated',
          user: session.user,
          token: session.token,
          errorCode: null,
        });
      } else {
        set({ status: 'anonymous', user: null, token: null });
      }
    } catch (error) {
      set({
        status: 'anonymous',
        user: null,
        token: null,
        errorCode: toCode(error),
      });
    }
  },

  async signIn(email, password) {
    set({ busy: true, errorCode: null });
    try {
      const session = await backend.signIn(email, password);
      set({
        status: 'authenticated',
        user: session.user,
        token: session.token,
        busy: false,
        errorCode: null,
      });
      return true;
    } catch (error) {
      set({ busy: false, errorCode: toCode(error) });
      return false;
    }
  },

  async signUp(name, email, password) {
    set({ busy: true, errorCode: null });
    try {
      const session = await backend.signUp(name, email, password);
      set({
        status: 'authenticated',
        user: session.user,
        token: session.token,
        busy: false,
        errorCode: null,
      });
      return true;
    } catch (error) {
      set({ busy: false, errorCode: toCode(error) });
      return false;
    }
  },

  async signOut() {
    const token = get().token;
    set({ busy: true });
    try {
      if (token) await backend.signOut(token);
    } catch {
      // A local sign-out must still clear the device session.
    } finally {
      set({
        status: 'anonymous',
        user: null,
        token: null,
        busy: false,
        errorCode: null,
      });
    }
  },

  async resetDemo() {
    if (backend.mode !== 'local') return;
    const { clearLocalDemoData } = await import('./localBackend');
    await clearLocalDemoData();
    set({
      status: 'anonymous',
      user: null,
      token: null,
      busy: false,
      errorCode: null,
    });
  },

  clearError() {
    set({ errorCode: null });
  },
}));
