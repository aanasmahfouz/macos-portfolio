import type { StateCreator } from "zustand";

export interface DockSlice {
  dockSize: number;
  dockMag: number;
  setDockSize: (v: number) => void;
  setDockMag: (v: number) => void;
}

export const createDockSlice: StateCreator<DockSlice> = (set) => ({
  dockSize: 50,
  dockMag: 2,
  setDockSize: (v) => set(() => ({ dockSize: Math.max(32, Math.min(80, v)) })),
  setDockMag: (v) => set(() => ({ dockMag: Math.max(1, Math.min(2.5, v)) }))
});
