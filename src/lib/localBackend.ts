import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import {
  ApiError,
  type AppUser,
  type AuthSession,
  type Backend,
  type Scan,
  type ScanOutcome,
} from './types';

const DB_KEY = 'mummud.demo.db.v1';
const TOKEN_KEY = 'mummud.demo.token.v1';

type DbUser = AppUser & {
  passwordHash: string;
  salt: string;
};

type DbSession = {
  token: string;
  userId: string;
  createdAt: string;
};

type Db = {
  version: 1;
  demoSeeded: boolean;
  users: DbUser[];
  sessions: DbSession[];
  scans: Scan[];
};

let dbPromise: Promise<Db> | null = null;

function makeId() {
  return Crypto.randomUUID();
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function assertEmail(email: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError('INVALID_EMAIL', 'Sisesta korrektne e-posti aadress.');
  }
}

function assertPassword(password: string) {
  if (password.length < 6) {
    throw new ApiError('WEAK_PASSWORD', 'Parool peab olema vähemalt 6 tähemärki.');
  }
}

function publicUser(user: DbUser): AppUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt,
    // The seeded local demo is the presenter account. In Supabase mode the
    // admin/demo roles come from app_metadata instead (see supabaseMappers).
    isAdmin: user.email === 'demo@mummud.ee',
    isDemo: user.email === 'demo@mummud.ee',
  };
}

async function hashPassword(password: string, salt: string) {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${password}`
  );
}

async function newSalt() {
  const bytes = await Crypto.getRandomBytesAsync(16);
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

async function saveDb(db: Db) {
  await AsyncStorage.setItem(DB_KEY, JSON.stringify(db));
}

async function createDemoUser(db: Db) {
  if (db.users.some((user) => user.email === 'demo@mummud.ee')) return;
  const salt = await newSalt();
  const demo: DbUser = {
    id: makeId(),
    email: 'demo@mummud.ee',
    name: 'Mari Mets',
    createdAt: '2026-04-12T09:00:00.000Z',
    salt,
    passwordHash: await hashPassword('mummud123', salt),
  };
  db.users.push(demo);

  const day = 86_400_000;
  db.scans.push(
    {
      id: makeId(),
      userId: demo.id,
      insectId: 'mustlaik-apollo',
      timestamp: new Date(Date.now() - day * 4).toISOString(),
      source: 'qr',
    },
    {
      id: makeId(),
      userId: demo.id,
      insectId: 'rohe-vesihobu',
      timestamp: new Date(Date.now() - day * 2).toISOString(),
      source: 'qr',
    }
  );
}

async function initDb(): Promise<Db> {
  const raw = await AsyncStorage.getItem(DB_KEY);
  let db: Db;
  if (raw) {
    try {
      db = JSON.parse(raw) as Db;
    } catch {
      db = {
        version: 1,
        demoSeeded: false,
        users: [],
        sessions: [],
        scans: [],
      };
    }
  } else {
    db = {
      version: 1,
      demoSeeded: false,
      users: [],
      sessions: [],
      scans: [],
    };
  }

  if (!db.demoSeeded) {
    await createDemoUser(db);
    db.demoSeeded = true;
    await saveDb(db);
  }
  return db;
}

async function getDb() {
  if (!dbPromise) dbPromise = initDb();
  return dbPromise;
}

async function createSession(db: Db, user: DbUser): Promise<AuthSession> {
  const token = makeId();
  const session: DbSession = {
    token,
    userId: user.id,
    createdAt: new Date().toISOString(),
  };
  db.sessions = db.sessions.filter((item) => item.userId !== user.id);
  db.sessions.push(session);
  await saveDb(db);
  await AsyncStorage.setItem(TOKEN_KEY, token);
  return { token, user: publicUser(user) };
}

async function sessionUser(db: Db, token: string) {
  const session = db.sessions.find((item) => item.token === token);
  if (!session) return null;
  return db.users.find((item) => item.id === session.userId) ?? null;
}

export const localBackend: Backend = {
  mode: 'local',

  async restoreSession() {
    const token = await AsyncStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    const db = await getDb();
    const user = await sessionUser(db, token);
    if (!user) {
      await AsyncStorage.removeItem(TOKEN_KEY);
      return null;
    }
    return { token, user: publicUser(user) };
  },

  async signIn(email, password) {
    assertEmail(email);
    const db = await getDb();
    const user = db.users.find((item) => item.email === normalizeEmail(email));
    if (!user) throw new ApiError('INVALID_CREDENTIALS');
    const hash = await hashPassword(password, user.salt);
    if (hash !== user.passwordHash) throw new ApiError('INVALID_CREDENTIALS');
    return createSession(db, user);
  },

  async signUp(name, email, password) {
    if (!name.trim()) throw new ApiError('NAME_REQUIRED');
    assertEmail(email);
    assertPassword(password);
    const db = await getDb();
    const normalized = normalizeEmail(email);
    if (db.users.some((item) => item.email === normalized)) {
      throw new ApiError('EMAIL_TAKEN');
    }
    const salt = await newSalt();
    const user: DbUser = {
      id: makeId(),
      email: normalized,
      name: name.trim(),
      createdAt: new Date().toISOString(),
      salt,
      passwordHash: await hashPassword(password, salt),
    };
    db.users.push(user);
    return { session: await createSession(db, user), needsEmailConfirmation: false };
  },

  async signOut(token) {
    const db = await getDb();
    db.sessions = db.sessions.filter((item) => item.token !== token);
    await saveDb(db);
    await AsyncStorage.removeItem(TOKEN_KEY);
  },

  async listScans(token) {
    const db = await getDb();
    const user = await sessionUser(db, token);
    if (!user) throw new ApiError('UNAUTHORIZED');
    return db.scans
      .filter((scan) => scan.userId === user.id)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  },

  async recordScan(token, insectId, source) {
    const db = await getDb();
    const user = await sessionUser(db, token);
    if (!user) throw new ApiError('UNAUTHORIZED');
    if (!insectId || insectId.length > 120) {
      throw new ApiError('UNKNOWN', 'Tundmatu liik.');
    }
    const existing = db.scans.some(
      (scan) => scan.userId === user.id && scan.insectId === insectId
    );
    const scan: Scan = {
      id: makeId(),
      userId: user.id,
      insectId,
      timestamp: new Date().toISOString(),
      source,
    };
    db.scans.push(scan);
    await saveDb(db);
    const collected = new Set(
      db.scans.filter((item) => item.userId === user.id).map((item) => item.insectId)
    );
    return {
      scan,
      duplicate: existing,
      collectedCount: collected.size,
    } satisfies ScanOutcome;
  },

  async resetCollection(token) {
    const db = await getDb();
    const user = await sessionUser(db, token);
    if (!user) throw new ApiError('UNAUTHORIZED');
    db.scans = db.scans.filter((scan) => scan.userId !== user.id);
    await saveDb(db);
  },
};

export async function clearLocalDemoData() {
  await AsyncStorage.multiRemove([DB_KEY, TOKEN_KEY]);
  dbPromise = null;
}
