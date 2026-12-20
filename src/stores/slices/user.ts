import type { StateCreator } from "zustand";

export interface UserSlice {
  typoraMd: string;
  setTyporaMd: (v: string) => void;
  faceTimeImages: {
    [date: string]: string;
  };
  addFaceTimeImage: (v: string) => void;
  delFaceTimeImage: (k: string) => void;
}

export const createUserSlice: StateCreator<UserSlice> = (set) => ({
  typoraMd: `# Hi 👋\nWelcome to **Anas Mahfouz's** Markdown editor — a clean clone of [Typora](https://typora.io/) powered by [Milkdown](https://milkdown.dev/).`,
  setTyporaMd: (v) => set(() => ({ typoraMd: v })),
  faceTimeImages: {},
  addFaceTimeImage: (v) =>
    set((state) => {
      let key = String(Date.now());
      while (state.faceTimeImages[key]) {
        key = String(Number(key) + 1);
      }
      return {
        faceTimeImages: {
          ...state.faceTimeImages,
          [key]: v
        }
      };
    }),
  delFaceTimeImage: (k) =>
    set((state) => {
      const next = { ...state.faceTimeImages };
      delete next[k];
      return { faceTimeImages: next };
    })
});
