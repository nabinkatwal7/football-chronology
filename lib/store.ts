import { create } from "zustand";
import type { Category } from "./types";

interface TimelineState {
  categories: Category[]; // empty = all
  query: string;
  activeDecade: number | null; // decade currently in view (drives sticky header + 3D accent)
  toggleCategory: (c: Category) => void;
  clearCategories: () => void;
  setQuery: (q: string) => void;
  setActiveDecade: (d: number | null) => void;
}

export const useTimelineStore = create<TimelineState>((set) => ({
  categories: [],
  query: "",
  activeDecade: null,
  toggleCategory: (c) =>
    set((s) => ({
      categories: s.categories.includes(c) ? s.categories.filter((x) => x !== c) : [...s.categories, c],
    })),
  clearCategories: () => set({ categories: [] }),
  setQuery: (query) => set({ query }),
  setActiveDecade: (activeDecade) => set({ activeDecade }),
}));
