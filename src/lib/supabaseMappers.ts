import type { User } from '@supabase/supabase-js';
import { ApiError, type ApiErrorCode, type AppUser, type Scan } from './types';

export type SupabaseErrorLike = {
  code?: string;
  message?: string;
  status?: number;
} | null | undefined;

export type ScanRow = {
  id: string;
  user_id: string;
  insect_id: string;
  scanned_at: string;
  source: Scan['source'];
};

/** Translate Supabase auth/PostgREST errors into the codes the UI already knows. */
export function mapSupabaseError(error: SupabaseErrorLike): ApiError {
  const message = (error?.message ?? '').toLowerCase();
  const code = error?.code ?? '';
  let apiCode: ApiErrorCode = 'UNKNOWN';

  if (
    code === 'invalid_credentials' ||
    message.includes('invalid login credentials') ||
    message.includes('invalid credentials')
  ) {
    apiCode = 'INVALID_CREDENTIALS';
  } else if (message.includes('email not confirmed')) {
    apiCode = 'EMAIL_NOT_CONFIRMED';
  } else if (code === 'captcha_failed' || message.includes('captcha')) {
    apiCode = 'CAPTCHA_FAILED';
  } else if (
    message.includes('error sending confirmation email') ||
    message.includes('error sending recovery email') ||
    message.includes('error sending magic link') ||
    message.includes('error sending email')
  ) {
    apiCode = 'EMAIL_SEND_FAILED';
  } else if (
    code === 'over_email_send_rate_limit' ||
    message.includes('email rate limit')
  ) {
    apiCode = 'EMAIL_RATE_LIMITED';
  } else if (
    code === 'over_request_rate_limit' ||
    message.includes('rate limit') ||
    message.includes('too many requests')
  ) {
    apiCode = 'RATE_LIMITED';
  } else if (
    code === 'email_exists' ||
    code === 'user_already_exists' ||
    message.includes('already registered') ||
    message.includes('already exists') ||
    message.includes('email exists')
  ) {
    apiCode = 'EMAIL_TAKEN';
  } else if (
    message.includes('unable to validate email') ||
    message.includes('invalid email') ||
    (message.includes('email address') && message.includes('invalid'))
  ) {
    apiCode = 'INVALID_EMAIL';
  } else if (
    message.includes('password') &&
    (message.includes('6 characters') ||
      message.includes('at least') ||
      message.includes('weak') ||
      message.includes('too short'))
  ) {
    apiCode = 'WEAK_PASSWORD';
  } else if (
    message.includes('failed to fetch') ||
    message.includes('network') ||
    message.includes('timeout')
  ) {
    apiCode = 'NETWORK';
  } else if (
    error?.status === 401 ||
    code === 'PGRST301' ||
    message.includes('jwt expired') ||
    message.includes('not authenticated')
  ) {
    apiCode = 'UNAUTHORIZED';
  }
  return new ApiError(apiCode, error?.message);
}

export function userFromSupabase(user: User): AppUser {
  const metadataName =
    typeof user.user_metadata?.name === 'string' ? user.user_metadata.name.trim() : '';
  const email = user.email ?? '';
  return {
    id: user.id,
    email,
    name: metadataName || email.split('@')[0] || 'Mummud',
    createdAt: user.created_at,
    isAdmin: user.app_metadata?.role === 'admin',
    isDemo: user.app_metadata?.role === 'demo',
  };
}

export function scanFromRow(row: ScanRow): Scan {
  return {
    id: row.id,
    userId: row.user_id,
    insectId: row.insect_id,
    timestamp: row.scanned_at,
    source: row.source,
  };
}

/** Supabase recovery links carry type=recovery in the query or hash fragment. */
export function isPasswordRecoveryUrl(url: string) {
  return /[?&#]type=recovery(?:&|$)/.test(url);
}
