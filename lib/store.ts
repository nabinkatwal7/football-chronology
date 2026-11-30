import { create } from "zustand";
import type { Category } from "./types";

interface UIState {
  categories: Category[]; // empty = all
  query: string;
  activeDecade: number | null; // decade in view (sticky header)
  activeEventId: string | null; // event in view (drives the 3D tunnel camera)
  hoveredClub: string | null; // landing page: club under the pointer (HTML cards <-> 3D crests)
  toggleCategory: (c: Category) => void;
  clearCategories: () => void;
  setQuery: (q: string) => void;
  setActiveDecade: (d: number | null) => void;
  setActiveEventId: (id: string | null) => void;
  setHoveredClub: (slug: string | null) => void;
  resetTimeline: () => void;
}

export const useUI = create<UIState>((set) => ({
  categories: [],
  query: "",
  activeDecade: null,
  activeEventId: null,
  hoveredClub: null,
  toggleCategory: (c) =>
    set((s) => ({
      categories: s.categories.includes(c) ? s.categories.filter((x) => x !== c) : [...s.categories, c],
    })),
  clearCategories: () => set({ categories: [] }),
  setQuery: (query) => set({ query }),
  setActiveDecade: (activeDecade) => set({ activeDecade }),
  setActiveEventId: (activeEventId) => set({ activeEventId }),
  setHoveredClub: (hoveredClub) => set({ hoveredClub }),
  resetTimeline: () => set({ categories: [], query: "", activeDecade: null, activeEventId: null }),
}));
