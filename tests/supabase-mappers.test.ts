import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import type { User } from '@supabase/supabase-js';
import { species } from '../src/data/species';
import { ApiError } from '../src/lib/types';
import { canUseDemoCodes } from '../src/lib/demoAccess';
import {
  isPasswordRecoveryUrl,
  mapSupabaseError,
  scanFromRow,
  userFromSupabase,
} from '../src/lib/supabaseMappers';

test('Supabase errors map to the auth screen error codes', () => {
  const codes = (message: string, status?: number, code?: string) => {
    const error = mapSupabaseError({ message, status, code });
    assert.ok(error instanceof ApiError);
    return error.code;
  };
  assert.equal(codes('Invalid login credentials'), 'INVALID_CREDENTIALS');
  assert.equal(codes('Email not confirmed'), 'EMAIL_NOT_CONFIRMED');
  assert.equal(
    codes('captcha protection: request disallowed (no captcha_token found)', 400, 'captcha_failed'),
    'CAPTCHA_FAILED'
  );
  assert.equal(
    codes('Error sending confirmation email', undefined, 'unexpected_failure'),
    'EMAIL_SEND_FAILED'
  );
  assert.equal(
    codes('email rate limit exceeded', undefined, 'over_email_send_rate_limit'),
    'EMAIL_RATE_LIMITED'
  );
  assert.equal(codes('Too many requests', undefined, 'over_request_rate_limit'), 'RATE_LIMITED');
  assert.equal(codes('User already registered'), 'EMAIL_TAKEN');
  assert.equal(codes('Password should be at least 6 characters.'), 'WEAK_PASSWORD');
  assert.equal(codes('Failed to fetch'), 'NETWORK');
  assert.equal(codes('JWT expired', 401), 'UNAUTHORIZED');
  assert.equal(codes('Something unexpected'), 'UNKNOWN');
});

test('Supabase auth users and scan rows map to the app model', () => {
  const user = userFromSupabase({
    id: 'user-1',
    email: 'mari@example.ee',
    created_at: '2026-12-28T10:00:00.000Z',
    user_metadata: { name: ' Mari Mets ' },
  } as User);
  assert.deepEqual(user, {
    id: 'user-1',
    email: 'mari@example.ee',
    name: 'Mari Mets',
    createdAt: '2026-12-28T10:00:00.000Z',
    isAdmin: false,
    isDemo: false,
  });

  const admin = userFromSupabase({
    id: 'admin-1',
    email: 'admin@example.ee',
    created_at: '2026-12-28T10:00:00.000Z',
    app_metadata: { role: 'admin' },
    user_metadata: { role: 'user' },
  } as User);
  assert.equal(admin.isAdmin, true);
  assert.equal(admin.isDemo, false);
  assert.equal(canUseDemoCodes(admin), true);

  const demo = userFromSupabase({
    id: 'demo-1',
    email: 'demo@example.ee',
    created_at: '2026-12-28T10:00:00.000Z',
    app_metadata: { role: 'demo' },
  } as User);
  assert.equal(demo.isAdmin, false);
  assert.equal(demo.isDemo, true);
  assert.equal(canUseDemoCodes(demo), true);

  const spoofed = userFromSupabase({
    id: 'user-3',
    email: 'user@example.ee',
    created_at: '2026-12-28T10:00:00.000Z',
    app_metadata: { role: 'user' },
    user_metadata: { role: 'admin', isAdmin: true, isDemo: true },
  } as User);
  assert.equal(spoofed.isAdmin, false);
  assert.equal(spoofed.isDemo, false);
  assert.equal(canUseDemoCodes(spoofed), false);
  assert.equal(canUseDemoCodes(user), false);

  const unnamed = userFromSupabase({
    id: 'user-2',
    email: 'anonymous@example.ee',
    created_at: '2026-12-28T10:00:00.000Z',
    user_metadata: {},
  } as User);
  assert.equal(unnamed.name, 'anonymous');

  assert.deepEqual(
    scanFromRow({
      id: 'scan-1',
      user_id: 'user-1',
      insect_id: 'mustlaik-apollo',
      scanned_at: '2026-12-28T10:00:00.000Z',
      source: 'qr',
    }),
    {
      id: 'scan-1',
      userId: 'user-1',
      insectId: 'mustlaik-apollo',
      timestamp: '2026-12-28T10:00:00.000Z',
      source: 'qr',
    }
  );
});

test('Supabase recovery links are recognised in query strings and hash fragments', () => {
  assert.equal(isPasswordRecoveryUrl('#access_token=x&type=recovery&expires_in=3600'), true);
  assert.equal(isPasswordRecoveryUrl('?code=abc&type=recovery'), true);
  assert.equal(isPasswordRecoveryUrl('?bug=06'), false);
  assert.equal(isPasswordRecoveryUrl('#access_token=x&type=signup'), false);
});

test('the Supabase seed stays in sync with all current species', () => {
  const seed = fs.readFileSync(new URL('../supabase/seed.sql', import.meta.url), 'utf8');
  assert.equal((seed.match(/^  \('/gm) ?? []).length, 12);
  for (const item of species) assert.ok(seed.includes(`'${item.id}'`), item.id);
  assert.equal(seed.includes("'soo-tahniksinitiib'"), false);
  assert.ok(seed.includes("'LC'"));
});
