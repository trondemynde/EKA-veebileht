import { localBackend } from './localBackend';
import { apiBaseUrl, restBackend } from './restBackend';
import { supabaseBackend, supabaseConfigured } from './supabaseBackend';
import type { Backend } from './types';

export const backend: Backend = supabaseConfigured
  ? supabaseBackend
  : apiBaseUrl
    ? restBackend
    : localBackend;
export const hasRemoteBackend = backend.mode !== 'local';
export const backendBadge =
  backend.mode === 'supabase' ? 'CLOUD' : backend.mode === 'rest' ? 'REST' : 'DEMO';

export function describeBackend() {
  if (backend.mode === 'supabase') return 'Supabase Auth + Postgres';
  if (backend.mode === 'rest') return 'REST-server';
  return 'Demorežiim — andmed salvestatakse sellesse seadmesse';
}
