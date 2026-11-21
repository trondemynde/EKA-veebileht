import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  clearStoredCollection,
  hashPassword,
  loadCollection,
  loadSession,
  loadUsers,
  makeId,
  makeSalt,
  mergeCollections,
  saveCollection,
  saveSession,
  saveUsers,
  type Collection,
  type CollectionEntry,
  type SessionUser,
  type StoredUser,
} from './storage';
import type { SpeciesId } from '../data/species';

type AuthContextValue = {
  user: SessionUser | null;
  isGuest: boolean;
  collection: Collection;
  collectedCount: number;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  demoLogin: () => Promise<void>;
  logout: () => void;
  addCollected: (id: SpeciesId, via?: CollectionEntry['via']) => 'added' | 'exists';
  removeCollected: (id: SpeciesId) => void;
  clearCollection: () => void;
  isCollected: (id: SpeciesId) => boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function publicUser(user: StoredUser): SessionUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(() => {
    const stored = loadSession();
    return stored ? publicUser(stored) : null;
  });
  const [collection, setCollection] = useState<Collection>(() => {
    const stored = loadSession();
    return loadCollection(stored?.id ?? null);
  });

  const persist = useCallback(
    (next: Collection, ownerId = user?.id ?? null) => {
      setCollection(next);
      saveCollection(ownerId, next);
    },
    [user],
  );

  const adoptUser = useCallback((stored: StoredUser) => {
    const guest = loadCollection(null);
    const own = loadCollection(stored.id);
    const merged = mergeCollections(guest, own);
    saveCollection(stored.id, merged);
    clearStoredCollection(null);
    saveSession(stored.id);
    setUser(publicUser(stored));
    setCollection(merged);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const cleanEmail = normalizeEmail(email);
      if (!validateEmail(cleanEmail)) throw new Error('Sisesta korrektne e-posti aadress.');
      if (!password) throw new Error('Sisesta parool.');
      const stored = loadUsers().find((candidate) => candidate.email === cleanEmail);
      if (!stored) throw new Error('Selle e-posti aadressiga kontot ei leitud.');
      const hash = await hashPassword(password, stored.salt);
      if (hash !== stored.hash) throw new Error('Parool ei ole õige.');
      adoptUser(stored);
    },
    [adoptUser],
  );

  const signup = useCallback(
    async (name: string, email: string, password: string) => {
      const cleanName = name.trim();
      const cleanEmail = normalizeEmail(email);
      if (cleanName.length < 2) throw new Error('Sisesta nimi (vähemalt 2 tähemärki).');
      if (!validateEmail(cleanEmail)) throw new Error('Sisesta korrektne e-posti aadress.');
      if (password.length < 6) throw new Error('Parool peab olema vähemalt 6 tähemärki pikk.');
      const users = loadUsers();
      if (users.some((candidate) => candidate.email === cleanEmail)) {
        throw new Error('Selle e-posti aadressiga konto on juba olemas.');
      }
      const salt = makeSalt();
      const stored: StoredUser = {
        id: makeId(),
        name: cleanName,
        email: cleanEmail,
        salt,
        hash: await hashPassword(password, salt),
        createdAt: new Date().toISOString(),
      };
      saveUsers([...users, stored]);
      adoptUser(stored);
    },
    [adoptUser],
  );

  const demoLogin = useCallback(async () => {
    const users = loadUsers();
    let stored = users.find((candidate) => candidate.email === 'demo@kleeps.ee');
    if (!stored) {
      const salt = makeSalt();
      stored = {
        id: 'demo-koguja',
        name: 'Demo-koguja',
        email: 'demo@kleeps.ee',
        salt,
        hash: await hashPassword('demo-koguja', salt),
        createdAt: new Date().toISOString(),
      };
      saveUsers([...users, stored]);
    }
    adoptUser(stored);
  }, [adoptUser]);

  const logout = useCallback(() => {
    saveSession(null);
    setUser(null);
    setCollection(loadCollection(null));
  }, []);

  const addCollected = useCallback(
    (id: SpeciesId, via: CollectionEntry['via'] = 'manual') => {
      if (collection[id]) return 'exists';
      const next: Collection = {
        ...collection,
        [id]: { at: new Date().toISOString(), via },
      };
      persist(next);
      return 'added';
    },
    [collection, persist],
  );

  const removeCollected = useCallback(
    (id: SpeciesId) => {
      const next = { ...collection };
      delete next[id];
      persist(next);
    },
    [collection, persist],
  );

  const clearCollection = useCallback(() => {
    clearStoredCollection(user?.id ?? null);
    setCollection({});
  }, [user]);

  const isCollected = useCallback((id: SpeciesId) => Boolean(collection[id]), [collection]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isGuest: !user,
      collection,
      collectedCount: Object.keys(collection).length,
      login,
      signup,
      demoLogin,
      logout,
      addCollected,
      removeCollected,
      clearCollection,
      isCollected,
    }),
    [
      user,
      collection,
      login,
      signup,
      demoLogin,
      logout,
      addCollected,
      removeCollected,
      clearCollection,
      isCollected,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth peab olema AuthProvideri sees.');
  return context;
}
