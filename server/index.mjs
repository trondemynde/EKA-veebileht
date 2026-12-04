import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_PATH =
  process.env.MUMMUD_DATA ?? path.join(__dirname, 'data.json');
const PORT = Number(process.env.PORT ?? 8787);

const { species } = await import(
  pathToFileURL(path.join(ROOT, 'src/data/species.ts')).href
);
const SPECIES_BY_ID = Object.fromEntries(species.map((item) => [item.id, item]));

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
};

function json(response, status, payload) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...cors,
  });
  response.end(JSON.stringify(payload));
}

function fail(response, status, error, message) {
  json(response, status, { error, message: message ?? error });
}

function normalizeEmail(value) {
  return String(value ?? '').trim().toLowerCase();
}

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt,
    collection: user.collection,
  };
}

function newId() {
  return crypto.randomUUID();
}

function readDb() {
  if (!fs.existsSync(DATA_PATH)) {
    return { version: 1, users: [], sessions: [], scans: [] };
  }
  try {
    return JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  } catch {
    return { version: 1, users: [], sessions: [], scans: [] };
  }
}

const db = readDb();
let saveTimer = null;

function saveDb() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    fs.mkdirSync(path.dirname(DATA_PATH), { recursive: true });
    fs.writeFileSync(DATA_PATH, JSON.stringify(db, null, 2), 'utf8');
  }, 15);
}

function seedDemo() {
  const email = 'demo@mummud.ee';
  let demo = db.users.find((user) => user.email === email);
  if (!demo) {
    const salt = crypto.randomBytes(16).toString('hex');
    demo = {
      id: newId(),
      email,
      name: 'Mari Mets',
      createdAt: '2026-04-12T09:00:00.000Z',
      salt,
      passwordHash: hashPassword('mummud123', salt),
      collection: ['mustlaik-apollo', 'rohe-vesihobu'],
    };
    db.users.push(demo);
    const day = 86_400_000;
    db.scans.push(
      {
        id: newId(),
        userId: demo.id,
        insectId: 'mustlaik-apollo',
        timestamp: new Date(Date.now() - day * 4).toISOString(),
        source: 'qr',
      },
      {
        id: newId(),
        userId: demo.id,
        insectId: 'rohe-vesihobu',
        timestamp: new Date(Date.now() - day * 2).toISOString(),
        source: 'qr',
      }
    );
  }
  saveDb();
}

function sessionFor(user) {
  const token = crypto.randomBytes(24).toString('hex');
  db.sessions = db.sessions.filter((session) => session.userId !== user.id);
  db.sessions.push({
    token,
    userId: user.id,
    createdAt: new Date().toISOString(),
  });
  saveDb();
  return token;
}

function authUser(request) {
  const header = request.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return null;
  const session = db.sessions.find((item) => item.token === token);
  if (!session) return null;
  return db.users.find((user) => user.id === session.userId) ?? null;
}

function body(request) {
  return new Promise((resolve, reject) => {
    let raw = '';
    request.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        request.destroy();
      }
    });
    request.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    request.on('error', reject);
  });
}

function insectPayload(item) {
  return {
    id: item.id,
    code: item.code,
    number: item.number,
    name_et: item.name,
    name_latin: item.latin,
    description: item.summary,
    group: item.group,
    status: item.status,
    image_url: null,
    audio_url: item.audioUrl ?? null,
    habitat: item.habitat,
    location: {
      label: item.location.label,
      county: item.location.county,
      lat: item.location.lat,
      lng: item.location.lng,
      radius_km: item.location.radiusKm,
    },
  };
}

function scansFor(user) {
  return db.scans
    .filter((scan) => scan.userId === user.id)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

const server = http.createServer(async (request, response) => {
  if (request.method === 'OPTIONS') {
    response.writeHead(204, cors);
    response.end();
    return;
  }

  const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`);
  const pathname = url.pathname.replace(/\/+$/, '') || '/';

  try {
    if (request.method === 'GET' && (pathname === '/' || pathname === '/health')) {
      return json(response, 200, {
        ok: true,
        service: 'kuhu-kadusid-mummud-api',
        species: species.length,
      });
    }

    if (request.method === 'GET' && pathname === '/insects') {
      return json(response, 200, {
        insects: species.map(insectPayload),
      });
    }

    if (request.method === 'POST' && pathname === '/auth/signup') {
      const payload = await body(request);
      const name = String(payload.name ?? '').trim();
      const email = normalizeEmail(payload.email);
      const password = String(payload.password ?? '');
      if (!name) return fail(response, 400, 'NAME_REQUIRED', 'Sisesta oma nimi.');
      if (!validEmail(email)) {
        return fail(response, 400, 'INVALID_EMAIL', 'Sisesta korrektne e-posti aadress.');
      }
      if (password.length < 6) {
        return fail(response, 400, 'WEAK_PASSWORD', 'Parool peab olema vähemalt 6 tähemärki.');
      }
      if (db.users.some((user) => user.email === email)) {
        return fail(response, 409, 'EMAIL_TAKEN', 'Selle e-postiga konto on juba olemas.');
      }
      const salt = crypto.randomBytes(16).toString('hex');
      const user = {
        id: newId(),
        email,
        name,
        createdAt: new Date().toISOString(),
        salt,
        passwordHash: hashPassword(password, salt),
        collection: [],
      };
      db.users.push(user);
      saveDb();
      return json(response, 201, { token: sessionFor(user), user: publicUser(user) });
    }

    if (request.method === 'POST' && pathname === '/auth/login') {
      const payload = await body(request);
      const email = normalizeEmail(payload.email);
      const password = String(payload.password ?? '');
      const user = db.users.find((item) => item.email === email);
      if (!user) return fail(response, 401, 'INVALID_CREDENTIALS');
      const candidate = Buffer.from(hashPassword(password, user.salt), 'hex');
      const stored = Buffer.from(user.passwordHash, 'hex');
      if (
        candidate.length !== stored.length ||
        !crypto.timingSafeEqual(candidate, stored)
      ) {
        return fail(response, 401, 'INVALID_CREDENTIALS');
      }
      return json(response, 200, { token: sessionFor(user), user: publicUser(user) });
    }

    const user = authUser(request);
    if (!user) return fail(response, 401, 'UNAUTHORIZED');

    if (request.method === 'GET' && pathname === '/me') {
      return json(response, 200, { user: publicUser(user) });
    }

    if (request.method === 'POST' && pathname === '/auth/logout') {
      const header = request.headers.authorization ?? '';
      const token = header.slice(7);
      db.sessions = db.sessions.filter((session) => session.token !== token);
      saveDb();
      return json(response, 200, { ok: true });
    }

    if (request.method === 'GET' && pathname === '/scans') {
      return json(response, 200, { scans: scansFor(user) });
    }

    if (request.method === 'POST' && pathname === '/scans') {
      const payload = await body(request);
      const insectId = String(payload.insectId ?? '');
      const source = ['qr', 'manual', 'demo', 'game'].includes(payload.source)
        ? payload.source
        : 'manual';
      if (!SPECIES_BY_ID[insectId]) {
        return fail(response, 404, 'UNKNOWN', 'Tundmatu liik.');
      }
      const duplicate = user.collection.includes(insectId);
      const scan = {
        id: newId(),
        userId: user.id,
        insectId,
        timestamp: new Date().toISOString(),
        source,
      };
      db.scans.push(scan);
      if (!duplicate) user.collection.push(insectId);
      saveDb();
      return json(response, 201, {
        scan,
        duplicate,
        collectedCount: user.collection.length,
      });
    }

    if (request.method === 'DELETE' && pathname === '/scans') {
      db.scans = db.scans.filter((scan) => scan.userId !== user.id);
      user.collection = [];
      saveDb();
      return json(response, 200, { ok: true });
    }

    return fail(response, 404, 'NOT_FOUND');
  } catch (error) {
    if (error?.message === 'INVALID_JSON') {
      return fail(response, 400, 'INVALID_JSON', 'Vigane JSON.');
    }
    if (error?.message === 'PAYLOAD_TOO_LARGE') {
      return fail(response, 413, 'PAYLOAD_TOO_LARGE', 'Päring on liiga suur.');
    }
    console.error(error);
    return fail(response, 500, 'UNKNOWN', 'Serveri viga.');
  }
});

seedDemo();
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Mummud API: http://localhost:${PORT}`);
  console.log(`Andmefail: ${DATA_PATH}`);
  console.log(`Demokonto: demo@mummud.ee / mummud123`);
});

function shutdown() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
    fs.writeFileSync(DATA_PATH, JSON.stringify(db, null, 2), 'utf8');
  }
  server.close(() => process.exit(0));
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
