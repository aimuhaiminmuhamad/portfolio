import { create } from 'zustand';

const STORAGE_KEY = 'portfolio-sound';

/** Suara menyala kecuali pengunjung pernah mematikannya. */
function readEnabled() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

interface SoundState {
  enabled: boolean;
  toggle: () => void;
}

export const useSoundStore = create<SoundState>((set, get) => ({
  enabled: readEnabled(),
  toggle: () => {
    const enabled = !get().enabled;
    try {
      localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
    } catch {
      // Pilihan tetap berlaku untuk kunjungan ini.
    }
    set({ enabled });
  },
}));
