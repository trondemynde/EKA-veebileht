import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');

async function waitForApi(base: string) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const response = await fetch(`${base}/health`);
      if (response.ok) return;
    } catch {
      // Server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error('API did not start');
}

test('REST backend supports the full scan journey', { timeout: 45_000 }, async (t) => {
  const port = 8900 + Math.floor(Math.random() * 80);
  const base = `http://127.0.0.1:${port}`;
  const dataFile = path.join(
    os.tmpdir(),
    `mummud-api-${process.pid}-${Date.now()}.json`
  );
  const child = spawn(
    process.execPath,
    ['--experimental-strip-types', '--no-warnings', 'server/index.mjs'],
    {
      cwd: ROOT,
      env: { ...process.env, PORT: String(port), MUMMUD_DATA: dataFile },
      stdio: 'ignore',
    }
  );

  t.after(() => {
    child.kill();
    try {
      fs.unlinkSync(dataFile);
    } catch {
      // The file may not have been created yet.
    }
  });

  await waitForApi(base);

  const health = await fetch(`${base}/health`).then((response) => response.json());
  assert.equal(health.ok, true);
  assert.equal(health.species, 12);

  const insects = await fetch(`${base}/insects`).then((response) => response.json());
  assert.equal(insects.insects.length, 12);
  assert.ok(insects.insects.every((item: { name_et: string }) => item.name_et));

  const email = `test-${Date.now()}@mummud.ee`;
  const signupResponse = await fetch(`${base}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test Uurija', email, password: 'salajane123' }),
  });
  assert.equal(signupResponse.status, 201);
  const signup = await signupResponse.json();
  assert.ok(signup.token);
  assert.equal(signup.user.collection.length, 0);

  const auth = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${signup.token}`,
  };

  const first = await fetch(`${base}/scans`, {
    method: 'POST',
    headers: auth,
    body: JSON.stringify({ insectId: 'suur-kuldtiib', source: 'game' }),
  }).then((response) => response.json());
  assert.equal(first.duplicate, false);
  assert.equal(first.collectedCount, 1);
  assert.equal(first.scan.source, 'game');

  const second = await fetch(`${base}/scans`, {
    method: 'POST',
    headers: auth,
    body: JSON.stringify({ insectId: 'suur-kuldtiib', source: 'demo' }),
  }).then((response) => response.json());
  assert.equal(second.duplicate, true);
  assert.equal(second.collectedCount, 1);

  const scans = await fetch(`${base}/scans`, { headers: auth }).then((response) =>
    response.json()
  );
  assert.equal(scans.scans.length, 2);

  const login = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'salajane123' }),
  }).then((response) => response.json());
  assert.ok(login.token);

  const me = await fetch(`${base}/me`, {
    headers: { Authorization: `Bearer ${login.token}` },
  }).then((response) => response.json());
  assert.equal(me.user.email, email);
  assert.deepEqual(me.user.collection, ['suur-kuldtiib']);
});

test('REST backend rejects bad credentials and unknown species', { timeout: 45_000 }, async (t) => {
  const port = 8980 + Math.floor(Math.random() * 15);
  const base = `http://127.0.0.1:${port}`;
  const dataFile = path.join(
    os.tmpdir(),
    `mummud-api-bad-${process.pid}-${Date.now()}.json`
  );
  const child = spawn(
    process.execPath,
    ['--experimental-strip-types', '--no-warnings', 'server/index.mjs'],
    {
      cwd: ROOT,
      env: { ...process.env, PORT: String(port), MUMMUD_DATA: dataFile },
      stdio: 'ignore',
    }
  );
  t.after(() => {
    child.kill();
    try {
      fs.unlinkSync(dataFile);
    } catch {
      // Ignore missing temp file.
    }
  });
  await waitForApi(base);

  const login = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'demo@mummud.ee', password: 'vale-parool' }),
  });
  assert.equal(login.status, 401);

  const demo = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'demo@mummud.ee', password: 'mummud123' }),
  }).then((response) => response.json());

  const unknown = await fetch(`${base}/scans`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${demo.token}`,
    },
    body: JSON.stringify({ insectId: 'ei-ole-olemas', source: 'qr' }),
  });
  assert.equal(unknown.status, 404);

  const unauthorized = await fetch(`${base}/scans`);
  assert.equal(unauthorized.status, 401);
});
