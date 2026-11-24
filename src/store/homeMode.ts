import { create } from 'zustand';

export type HomeMode = 'all' | 'shops' | 'preowned' | 'places' | 'food' | 'services';

interface HomeModeState {
  mode: HomeMode;
  setMode: (mode: HomeMode) => void;
}

export const useHomeModeStore = create<HomeModeState>()((set) => ({
  mode: 'all',
  setMode: (mode) => set({ mode }),
}));
