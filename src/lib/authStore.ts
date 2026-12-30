import { create } from 'zustand';
import { backend } from './backend';
import { ApiError, type AppUser } from './types';

type AuthStatus = 'booting' | 'anonymous' | 'authenticated' | 'guest';
export type SignUpStatus = 'signed_in' | 'confirm_email' | 'failed';

type AuthState = {
  status: AuthStatus;
  user: AppUser | null;
  token: string | null;
  busy: boolean;
  errorCode: string | null;
  recoveryMode: boolean;
  hydrate: () => Promise<void>;
  enterGuest: () => void;
  signIn: (email: string, password: string, captchaToken?: string) => Promise<boolean>;
  signUp: (
    name: string,
    email: string,
    password: string,
    captchaToken?: string
  ) => Promise<SignUpStatus>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string, captchaToken?: string) => Promise<boolean>;
  updatePassword: (password: string) => Promise<boolean>;
  exitPasswordRecovery: () => Promise<void>;
  deleteAccount: () => Promise<boolean>;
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
  recoveryMode: false,

  async hydrate() {
    try {
      const session = await backend.restoreSession();
      const recoveryMode = (await backend.isPasswordRecoveryPending?.()) ?? false;
      if (session) {
        set({
          status: 'authenticated',
          user: session.user,
          token: session.token,
          errorCode: null,
          recoveryMode,
        });
      } else {
        set({ status: 'anonymous', user: null, token: null, recoveryMode });
      }
    } catch (error) {
      set({
        status: 'anonymous',
        user: null,
        token: null,
        errorCode: toCode(error),
        recoveryMode: false,
      });
    }
  },

  enterGuest() {
    set({
      status: 'guest',
      user: null,
      token: null,
      busy: false,
      errorCode: null,
      recoveryMode: false,
    });
  },

  async signIn(email, password, captchaToken) {
    set({ busy: true, errorCode: null });
    try {
      const session = await backend.signIn(email, password, captchaToken);
      set({
        status: 'authenticated',
        user: session.user,
        token: session.token,
        busy: false,
        errorCode: null,
        recoveryMode: false,
      });
      return true;
    } catch (error) {
      set({ busy: false, errorCode: toCode(error) });
      return false;
    }
  },

  async signUp(name, email, password, captchaToken) {
    set({ busy: true, errorCode: null });
    try {
      const result = await backend.signUp(name, email, password, captchaToken);
      if (!result.session) {
        set({ busy: false, errorCode: null });
        return 'confirm_email';
      }
      set({
        status: 'authenticated',
        user: result.session.user,
        token: result.session.token,
        busy: false,
        errorCode: null,
        recoveryMode: false,
      });
      return 'signed_in';
    } catch (error) {
      set({ busy: false, errorCode: toCode(error) });
      return 'failed';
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
        recoveryMode: false,
      });
    }
  },

  async requestPasswordReset(email, captchaToken) {
    set({ busy: true, errorCode: null });
    try {
      if (!backend.requestPasswordReset) {
        throw new ApiError('UNKNOWN', 'Password recovery is not available.');
      }
      await backend.requestPasswordReset(email, captchaToken);
      set({ busy: false, errorCode: null });
      return true;
    } catch (error) {
      set({ busy: false, errorCode: toCode(error) });
      return false;
    }
  },

  async updatePassword(password) {
    set({ busy: true, errorCode: null });
    try {
      if (!backend.updatePassword) {
        throw new ApiError('UNKNOWN', 'Password recovery is not available.');
      }
      await backend.updatePassword(password);
      await backend.clearPasswordRecovery?.();
      set({ busy: false, errorCode: null, recoveryMode: false });
      return true;
    } catch (error) {
      set({ busy: false, errorCode: toCode(error) });
      return false;
    }
  },

  async exitPasswordRecovery() {
    const token = get().token;
    try {
      if (token) await backend.signOut(token);
      await backend.clearPasswordRecovery?.();
    } catch {
      // Cancelling recovery must always return to the normal auth screen.
      await backend.clearPasswordRecovery?.().catch(() => undefined);
    }
    set({
      status: 'anonymous',
      user: null,
      token: null,
      busy: false,
      errorCode: null,
      recoveryMode: false,
    });
  },

  async deleteAccount() {
    set({ busy: true, errorCode: null });
    try {
      if (!backend.deleteAccount) {
        throw new ApiError('UNKNOWN', 'Account deletion is not available.');
      }
      await backend.deleteAccount(get().token ?? '');
      await backend.clearPasswordRecovery?.().catch(() => undefined);
      set({
        status: 'anonymous',
        user: null,
        token: null,
        busy: false,
        errorCode: null,
        recoveryMode: false,
      });
      return true;
    } catch (error) {
      set({ busy: false, errorCode: toCode(error) });
      return false;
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
      recoveryMode: false,
    });
  },

  clearError() {
    set({ errorCode: null });
  },
}));
