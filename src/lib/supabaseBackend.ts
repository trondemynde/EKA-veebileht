import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import {
  ApiError,
  type AuthSession,
  type Backend,
  type Scan,
  type ScanOutcome,
  type SignUpResult,
} from './types';
import {
  isPasswordRecoveryUrl,
  mapSupabaseError,
  scanFromRow,
  userFromSupabase,
  type ScanRow,
} from './supabaseMappers';

const supabaseUrl = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim();
const supabaseAnonKey = (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '').trim();
const RECOVERY_KEY = 'mummud.auth.recovery.v1';

export const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

function recoveryInUrl() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false;
  return isPasswordRecoveryUrl(`${window.location.search ?? ''}${window.location.hash ?? ''}`);
}

let passwordRecoveryPending = recoveryInUrl();

const authStorage = {
  getItem: (key: string) => AsyncStorage.getItem(key),
  setItem: (key: string, value: string) => AsyncStorage.setItem(key, value),
  removeItem: (key: string) => AsyncStorage.removeItem(key),
};

export const supabase: SupabaseClient | null = supabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: authStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: Platform.OS === 'web',
      },
    })
  : null;

if (supabase) {
  if (passwordRecoveryPending) {
    AsyncStorage.setItem(RECOVERY_KEY, '1').catch(() => undefined);
  }
  supabase.auth.onAuthStateChange((event) => {
    if (event === 'PASSWORD_RECOVERY') {
      passwordRecoveryPending = true;
      AsyncStorage.setItem(RECOVERY_KEY, '1').catch(() => undefined);
    }
    if (event === 'SIGNED_OUT') {
      passwordRecoveryPending = false;
      AsyncStorage.removeItem(RECOVERY_KEY).catch(() => undefined);
    }
  });
}

async function clearRecoveryFlag() {
  passwordRecoveryPending = false;
  await AsyncStorage.removeItem(RECOVERY_KEY).catch(() => undefined);
}

function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

function validateCredentials(name: string, email: string, password: string) {
  if (!name.trim()) throw new ApiError('NAME_REQUIRED');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email))) {
    throw new ApiError('INVALID_EMAIL');
  }
  if (password.length < 6) throw new ApiError('WEAK_PASSWORD');
}

function sessionFromSupabase(session: Session): AuthSession {
  return { token: session.access_token, user: userFromSupabase(session.user) };
}

function authRedirectUrl() {
  const explicit = (process.env.EXPO_PUBLIC_SITE_URL ?? '').trim().replace(/\/+$/, '');
  if (explicit) return explicit;
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'mummud://auth/callback';
}

function getClient() {
  if (!supabase) {
    throw new ApiError('UNKNOWN', 'Supabase is not configured.');
  }
  return supabase;
}

async function currentSession() {
  const client = getClient();
  const { data, error } = await client.auth.getSession();
  if (error) throw mapSupabaseError(error);
  if (!data.session) throw new ApiError('UNAUTHORIZED');
  return data.session;
}

export const supabaseBackend: Backend = {
  mode: 'supabase',

  async restoreSession() {
    if (!supabase) return null;
    const { data, error } = await supabase.auth.getSession();
    if (error) throw mapSupabaseError(error);
    if (!data.session) return null;
    return sessionFromSupabase(data.session);
  },

  async signIn(email, password, captchaToken) {
    const client = getClient();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email))) {
      throw new ApiError('INVALID_EMAIL');
    }
    const { data, error } = await client.auth.signInWithPassword({
      email: normalizeEmail(email),
      password,
      options: captchaToken ? { captchaToken } : undefined,
    });
    if (error) throw mapSupabaseError(error);
    if (!data.session) throw new ApiError('INVALID_CREDENTIALS');
    return sessionFromSupabase(data.session);
  },

  async signUp(name, email, password, captchaToken): Promise<SignUpResult> {
    validateCredentials(name, email, password);
    const client = getClient();
    const { data, error } = await client.auth.signUp({
      email: normalizeEmail(email),
      password,
      options: {
        data: { name: name.trim() },
        emailRedirectTo: authRedirectUrl(),
        ...(captchaToken ? { captchaToken } : {}),
      },
    });
    if (error) throw mapSupabaseError(error);
    // With email confirmation enabled Supabase may return a placeholder user
    // with no identities when the address is already registered.
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new ApiError('EMAIL_TAKEN');
    }
    if (!data.session) {
      return { session: null, needsEmailConfirmation: true };
    }
    return { session: sessionFromSupabase(data.session), needsEmailConfirmation: false };
  },

  async signOut() {
    if (!supabase) return;
    try {
      await supabase.auth.signOut();
    } catch (error) {
      // Still remove the local session if the network call could not revoke it.
      await supabase.auth.signOut({ scope: 'local' }).catch(() => undefined);
      throw error;
    } finally {
      await clearRecoveryFlag();
    }
  },

  async listScans() {
    const client = getClient();
    const session = await currentSession();
    const { data, error } = await client
      .from('scans')
      .select('id, user_id, insect_id, scanned_at, source')
      .eq('user_id', session.user.id)
      .order('scanned_at', { ascending: false });
    if (error) throw mapSupabaseError(error);
    return ((data ?? []) as ScanRow[]).map(scanFromRow);
  },

  async recordScan(_token, insectId, source): Promise<ScanOutcome> {
    const client = getClient();
    const session = await currentSession();
    if (!insectId || insectId.length > 120) {
      throw new ApiError('UNKNOWN', 'Unknown species.');
    }

    const { data: existingRows, error: existingError } = await client
      .from('scans')
      .select('insect_id')
      .eq('user_id', session.user.id);
    if (existingError) throw mapSupabaseError(existingError);
    const speciesIds = new Set((existingRows ?? []).map((row) => String(row.insect_id)));
    const duplicate = speciesIds.has(insectId);

    const { data: inserted, error: insertError } = await client
      .from('scans')
      .insert({
        user_id: session.user.id,
        insect_id: insectId,
        source,
      })
      .select('id, user_id, insect_id, scanned_at, source')
      .single();
    if (insertError) throw mapSupabaseError(insertError);

    speciesIds.add(insectId);
    return {
      scan: scanFromRow(inserted as ScanRow),
      duplicate,
      collectedCount: speciesIds.size,
    };
  },

  async resetCollection() {
    const client = getClient();
    const session = await currentSession();
    const { error } = await client
      .from('scans')
      .delete()
      .eq('user_id', session.user.id);
    if (error) throw mapSupabaseError(error);
    // The database trigger normally handles this; keep it consistent for older
    // schemas that only have the insert trigger.
    const { error: profileError } = await client
      .from('profiles')
      .update({ collection: [] })
      .eq('id', session.user.id);
    if (profileError) throw mapSupabaseError(profileError);
  },

  async loadGameSave() {
    const client = getClient();
    const session = await currentSession();
    const { data, error } = await client
      .from('game_saves')
      .select('state')
      .eq('user_id', session.user.id)
      .maybeSingle();
    if (error) throw mapSupabaseError(error);
    return data?.state ?? null;
  },

  async saveGameSave(_token, state) {
    const client = getClient();
    const session = await currentSession();
    const { error } = await client.from('game_saves').upsert(
      {
        user_id: session.user.id,
        state,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );
    if (error) throw mapSupabaseError(error);
  },

  async requestPasswordReset(email, captchaToken) {
    const client = getClient();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email))) {
      throw new ApiError('INVALID_EMAIL');
    }
    const { error } = await client.auth.resetPasswordForEmail(normalizeEmail(email), {
      redirectTo: authRedirectUrl(),
      ...(captchaToken ? { captchaToken } : {}),
    });
    if (error) throw mapSupabaseError(error);
  },

  async isPasswordRecoveryPending() {
    if (passwordRecoveryPending) return true;
    return (await AsyncStorage.getItem(RECOVERY_KEY)) === '1';
  },

  async updatePassword(password) {
    if (password.length < 6) throw new ApiError('WEAK_PASSWORD');
    const client = getClient();
    await currentSession();
    const { error } = await client.auth.updateUser({ password });
    if (error) throw mapSupabaseError(error);
    await clearRecoveryFlag();
  },

  async clearPasswordRecovery() {
    await clearRecoveryFlag();
  },

  async deleteAccount() {
    const client = getClient();
    const session = await currentSession();
    const { error } = await client.functions.invoke('delete-account', {
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    if (error) {
      throw new ApiError('UNKNOWN', error.message || 'Account deletion failed.');
    }
    await clearRecoveryFlag();
    await client.auth.signOut({ scope: 'local' }).catch(() => undefined);
  },
};
