import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';

const root = path.resolve(import.meta.dirname, '..');

/**
 * PGlite is real Postgres in WebAssembly. Supabase supplies its auth schema,
 * roles and pgcrypto extension, so this stub provides just enough of those for
 * local schema/RLS tests. gen_random_uuid() is built into current Postgres.
 */
async function freshDatabase() {
  const db = new PGlite();
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users (
      id uuid primary key,
      email text,
      raw_user_meta_data jsonb default '{}'::jsonb,
      created_at timestamptz default now()
    );
    grant usage on schema auth to anon, authenticated;
    create or replace function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
  `);
  const schema = fs
    .readFileSync(path.join(root, 'supabase/schema.sql'), 'utf8')
    .replace(/^create extension if not exists pgcrypto;\s*/m, '');
  await db.exec(schema);
  await db.exec(fs.readFileSync(path.join(root, 'supabase/seed.sql'), 'utf8'));
  return db;
}

const alice = '11111111-1111-4111-8111-111111111111';
const bob = '22222222-2222-4222-8222-222222222222';

test('Supabase schema and generated seed apply cleanly', async () => {
  const db = await freshDatabase();
  try {
    const count = await db.query<{ n: number }>(
      'select count(*)::int as n from public.insects'
    );
    assert.equal(count.rows[0].n, 12);
    const statuses = await db.query<{ red_list_status: string }>(
      'select distinct red_list_status from public.insects'
    );
    assert.deepEqual(
      statuses.rows.map((row) => row.red_list_status).sort(),
      ['CR', 'EN', 'LC', 'VU']
    );
  } finally {
    await db.close();
  }
});

test('scan triggers and RLS keep accounts isolated', async () => {
  const db = await freshDatabase();
  try {
    await db.exec(`
      insert into auth.users (id, email, raw_user_meta_data)
      values
        ('${alice}', 'alice@example.com', '{"name":"Alice"}'),
        ('${bob}', 'bob@example.com', '{"name":"Bob"}');
    `);
    const profiles = await db.query<{ email: string; name: string }>(
      'select email, name from public.profiles order by email'
    );
    assert.deepEqual(profiles.rows, [
      { email: 'alice@example.com', name: 'Alice' },
      { email: 'bob@example.com', name: 'Bob' },
    ]);

    await db.exec(`
      set role authenticated;
      select set_config('request.jwt.claim.sub', '${alice}', false);
      insert into public.scans (user_id, insect_id, source)
      values ('${alice}', 'mustlaik-apollo', 'qr'),
             ('${alice}', 'mustlaik-apollo', 'manual');
      select set_config('request.jwt.claim.sub', '${bob}', false);
      insert into public.scans (user_id, insect_id, source)
      values ('${bob}', 'rohe-vesihobu', 'qr');
    `);

    const bobVisible = await db.query<{ n: number }>(
      'select count(*)::int as n from public.scans'
    );
    assert.equal(bobVisible.rows[0].n, 1);

    await db.exec('reset role');
    const collections = await db.query<{ email: string; collection: string[] }>(
      'select email, collection from public.profiles order by email'
    );
    assert.deepEqual(collections.rows, [
      { email: 'alice@example.com', collection: ['mustlaik-apollo'] },
      { email: 'bob@example.com', collection: ['rohe-vesihobu'] },
    ]);

    await db.exec(`
      set role authenticated;
      select set_config('request.jwt.claim.sub', '${alice}', false);
      delete from public.scans where insect_id = 'rohe-vesihobu';
    `);
    const afterCrossDelete = await db.query<{ n: number }>(
      'select count(*)::int as n from public.scans'
    );
    assert.equal(afterCrossDelete.rows[0].n, 2);

    await assert.rejects(
      db.exec(`
        insert into public.scans (user_id, insect_id, source)
        values ('${bob}', 'suur-kuldtiib', 'qr');
      `),
      /row-level security/i
    );

    await db.exec(`
      delete from public.scans where insect_id = 'mustlaik-apollo';
      reset role;
    `);
    const afterDelete = await db.query<{ email: string; collection: string[] }>(
      'select email, collection from public.profiles order by email'
    );
    assert.deepEqual(afterDelete.rows, [
      { email: 'alice@example.com', collection: [] },
      { email: 'bob@example.com', collection: ['rohe-vesihobu'] },
    ]);

    await db.exec(`
      set role authenticated;
      select set_config('request.jwt.claim.sub', '${alice}', false);
      insert into public.game_saves (user_id, state)
      values ('${alice}', '{"crumbs":10}'::jsonb);
      select set_config('request.jwt.claim.sub', '${bob}', false);
    `);
    const bobSaves = await db.query<{ n: number }>(
      'select count(*)::int as n from public.game_saves'
    );
    assert.equal(bobSaves.rows[0].n, 0);

    await assert.rejects(
      db.exec(`
        insert into public.game_saves (user_id, state)
        values ('${alice}', '{"crumbs":999}'::jsonb);
      `),
      /row-level security/i
    );

    await db.exec(`
      select set_config('request.jwt.claim.sub', '${alice}', false);
      update public.game_saves
      set state = '{"crumbs":25}'::jsonb
      where user_id = '${alice}';
      reset role;
    `);
    const aliceSave = await db.query<{ crumbs: number }>(
      `select (state ->> 'crumbs')::int as crumbs from public.game_saves where user_id = '${alice}'`
    );
    assert.equal(aliceSave.rows[0].crumbs, 25);
  } finally {
    await db.close();
  }
});

test('deleting an auth user cascades profiles, scans and game saves', async () => {
  const db = await freshDatabase();
  try {
    await db.exec(`
      insert into auth.users (id, email, raw_user_meta_data)
      values ('${alice}', 'alice@example.com', '{"name":"Alice"}');
      set role authenticated;
      select set_config('request.jwt.claim.sub', '${alice}', false);
      insert into public.scans (user_id, insect_id, source)
      values ('${alice}', 'mustlaik-apollo', 'qr');
      insert into public.game_saves (user_id, state)
      values ('${alice}', '{"serves":1}'::jsonb);
      reset role;
      delete from auth.users where id = '${alice}';
    `);
    for (const table of ['profiles', 'scans', 'game_saves']) {
      const result = await db.query<{ n: number }>(
        `select count(*)::int as n from public.${table}`
      );
      assert.equal(result.rows[0].n, 0, table);
    }
  } finally {
    await db.close();
  }
});
