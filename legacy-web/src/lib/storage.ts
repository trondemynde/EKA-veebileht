export type CollectionEntry = {
  at: string;
  via: 'scan' | 'manual';
};

export type Collection = Record<string, CollectionEntry>;

export type StoredUser = {
  id: string;
  name: string;
  email: string;
  salt: string;
  hash: string;
  createdAt: string;
};

export type SessionUser = Omit<StoredUser, 'salt' | 'hash'>;

const PREFIX = 'kleeps.v1';
const USERS_KEY = `${PREFIX}.users`;
const SESSION_KEY = `${PREFIX}.session`;
const GUEST_KEY = `${PREFIX}.collection.guest`;

function collectionKey(userId: string) {
  return `${PREFIX}.collection.${userId}`;
}

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be full or blocked (private mode). The demo still works in memory.
  }
}

export function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore.
  }
}

export function loadUsers(): StoredUser[] {
  const users = readJSON<StoredUser[]>(USERS_KEY, []);
  return Array.isArray(users) ? users : [];
}

export function saveUsers(users: StoredUser[]): void {
  writeJSON(USERS_KEY, users);
}

export function loadSession(): StoredUser | null {
  const id = readJSON<string | null>(SESSION_KEY, null);
  if (!id) return null;
  return loadUsers().find((user) => user.id === id) ?? null;
}

export function saveSession(userId: string | null): void {
  if (userId) {
    writeJSON(SESSION_KEY, userId);
  } else {
    removeKey(SESSION_KEY);
  }
}

export function loadCollection(userId: string | null): Collection {
  const key = userId ? collectionKey(userId) : GUEST_KEY;
  const collection = readJSON<Collection>(key, {});
  return collection && typeof collection === 'object' ? collection : {};
}

export function saveCollection(userId: string | null, collection: Collection): void {
  const key = userId ? collectionKey(userId) : GUEST_KEY;
  writeJSON(key, collection);
}

export function clearStoredCollection(userId: string | null): void {
  removeKey(userId ? collectionKey(userId) : GUEST_KEY);
}

export function mergeCollections(...collections: Collection[]): Collection {
  const merged: Collection = {};
  for (const collection of collections) {
    for (const [id, entry] of Object.entries(collection)) {
      const existing = merged[id];
      if (!existing) {
        merged[id] = entry;
        continue;
      }
      const earlier = new Date(entry.at).getTime() < new Date(existing.at).getTime();
      merged[id] = {
        at: earlier ? entry.at : existing.at,
        via: existing.via === 'scan' || entry.via === 'scan' ? 'scan' : 'manual',
      };
    }
  }
  return merged;
}

async function sha256(value: string): Promise<string> {
  if (globalThis.crypto?.subtle) {
    const data = new TextEncoder().encode(value);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback for non-secure demo contexts without Web Crypto.
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < value.length; i += 1) {
    const ch = value.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  return sha256(`${salt}:${password}:kleeps-demo`);
}

export function makeSalt(): string {
  const bytes = new Uint8Array(16);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

export function makeId(): string {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `u_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
