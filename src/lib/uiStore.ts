import { create } from 'zustand';

type UIState = {
  immersive: boolean;
  setImmersive: (value: boolean) => void;
};

/**
 * A tiny UI flag for full-screen moments such as the field game. The custom tab
 * bar is absolutely positioned, so the game also asks it to step aside.
 */
export const useUIStore = create<UIState>((set) => ({
  immersive: false,
  setImmersive: (value) => set({ immersive: value }),
}));
