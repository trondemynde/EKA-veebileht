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

export const useCollectionStore = create<CollectionState>((set) => ({
  status: 'idle',
  scans: [],
  error: null,

  async load() {
    const token = useAuthStore.getState().token;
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
    const token = useAuthStore.getState().token;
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
