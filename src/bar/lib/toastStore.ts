import { create } from 'zustand';

type Tone = 'default' | 'success' | 'error' | 'honey';

type ToastState = {
  message: string | null;
  tone: Tone;
  nonce: number;
  show: (message: string, tone?: Tone) => void;
  hide: () => void;
};

export const useToastStore = create<ToastState>((set) => ({
  message: null,
  tone: 'default',
  nonce: 0,
  show(message, tone = 'default') {
    set({ message, tone, nonce: Date.now() });
  },
  hide() {
    set({ message: null });
  },
}));
