import type { Category, CategoryMeta, Club, TimelineEvent } from "./types";

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export const CATEGORIES: Record<Category, CategoryMeta> = {
  founded:   { label: "Founded",   icon: "🏛️", color: "#f5c451" },
  trophy:    { label: "Trophy",    icon: "🏆", color: "#ffd43b" },
  stadium:   { label: "Stadium",   icon: "🏟️", color: "#38bdf8" },
  manager:   { label: "Manager",   icon: "🧠", color: "#a78bfa" },
  player:    { label: "Player",    icon: "⚽", color: "#34d399" },
  record:    { label: "Record",    icon: "📈", color: "#fb923c" },
  rebrand:   { label: "Rebrand",   icon: "🎨", color: "#f472b6" },
  financial: { label: "Financial", icon: "💷", color: "#94a3b8" },
  historic:  { label: "Historic",  icon: "📜", color: "#ef4444" },
};

export const decadeOf = (year: number) => Math.floor(year / 10) * 10;
export const decadeLabel = (d: number) => `${d}s`;

export function getDecades(events: TimelineEvent[]): number[] {
  return Array.from(new Set(events.map((e) => decadeOf(e.year)))).sort((a, b) => a - b);
}

export function matchesQuery(e: TimelineEvent, q: string): boolean {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  return [String(e.year), e.title, e.description, e.category].some((f) => f.toLowerCase().includes(s));
}

/** "#a50044" -> "165 0 68" (the space-separated form Tailwind's rgb(var(--x) / <alpha>) expects). */
export function hexToRgb(hex: string): string {
  const n = parseInt(hex.replace("#", ""), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

/** CSS that re-skins the whole UI for a club. Injected by app/[club]/layout.tsx. */
export function themeCss(club: Club): string {
  const t = club.theme;
  return `:root{--club:${hexToRgb(t.primary)};--club-light:${hexToRgb(t.primaryLight)};--club-secondary:${hexToRgb(t.secondary)};--club-accent:${hexToRgb(t.accent)};}`;
}

/** Browser-safe URL for a remote image, routed through our proxy (the CDN sends no CORS headers, which WebGL textures need). */
export const assetUrl = (u: string) => `/api/asset?u=${encodeURIComponent(u)}`;
