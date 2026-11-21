import { create } from 'zustand';

type ToastTone = 'default' | 'success' | 'error';

type ToastState = {
  message: string | null;
  tone: ToastTone;
  nonce: number;
  show: (message: string, tone?: ToastTone) => void;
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
