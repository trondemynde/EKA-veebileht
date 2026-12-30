import { create } from 'zustand';
import { backend } from './backend';
import { useAuthStore } from './authStore';
import type { Scan, ScanOutcome } from './types';

type CollectionStatus = 'idle' | 'loading' | 'ready' | 'error';

type CollectionState = {
  status: CollectionStatus;
  scans: Scan[];
  error: string | null;
  load: () => Promise<void>;
  record: (
    insectId: string,
    source: Scan['source']
  ) => Promise<ScanOutcome>;
  resetCollection: () => Promise<void>;
  clear: () => void;
};

export const useCollectionStore = create<CollectionState>((set, get) => ({
  status: 'idle',
  scans: [],
  error: null,

  async load() {
    const { status, token } = useAuthStore.getState();
    if (status === 'guest') {
      set({ status: 'ready', error: null });
      return;
    }
    if (!token) {
      set({ status: 'idle', scans: [] });
      return;
    }
    set({ status: 'loading', error: null });
    try {
      const scans = await backend.listScans(token);
      set({ status: 'ready', scans });
    } catch {
      set({ status: 'error', error: 'scans' });
    }
  },

  async record(insectId, source) {
    const { status, token } = useAuthStore.getState();
    if (status === 'guest') {
      const state = get();
      const duplicate = state.scans.some((scan) => scan.insectId === insectId);
      const scan: Scan = {
        id: `guest-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        userId: 'guest',
        insectId,
        timestamp: new Date().toISOString(),
        source,
      };
      const scans = [scan, ...state.scans];
      set({ scans, status: 'ready', error: null });
      return {
        scan,
        duplicate,
        collectedCount: new Set(scans.map((item) => item.insectId)).size,
      };
    }
    if (!token) throw new Error('UNAUTHORIZED');
    const outcome = await backend.recordScan(token, insectId, source);
    set((state) => ({
      scans: [outcome.scan, ...state.scans],
      status: 'ready',
      error: null,
    }));
    return outcome;
  },

  async resetCollection() {
    if (useAuthStore.getState().status === 'guest') {
      set({ scans: [], status: 'ready', error: null });
      return;
    }
    const token = useAuthStore.getState().token;
    if (!token) return;
    await backend.resetCollection(token);
    set({ scans: [], status: 'ready', error: null });
  },

  clear() {
    set({ status: 'idle', scans: [], error: null });
  },
}));

export function uniqueInsectIds(scans: Scan[]) {
  return Array.from(new Set(scans.map((scan) => scan.insectId)));
}
