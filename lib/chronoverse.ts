import type { Category, TimelineEvent } from "./types";

/**
 * Layout for the "Chronoverse": a spiral galaxy of events.
 *  - radius grows with time (founding at the core, today at the rim)
 *  - each category owns a spiral arm (its start angle), and arms twist as time passes
 *  - height is a deterministic jitter so the galaxy has depth instead of lying flat
 * Positions depend only on the full event list, so filtering never makes nodes jump.
 */
export const ARMS: Category[] = ["founded", "trophy", "stadium", "manager", "player", "record", "rebrand", "financial", "historic"];

const CORE = 2.2, SPAN = 9, TWIST = 3.4;

/** Stable 0..1 hash of a string (so jitter doesn't change between renders). */
function hash01(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 10000) / 10000;
}

export interface Placement { pos: [number, number, number]; t: number; r: number }

export function layoutEvents(events: TimelineEvent[]) {
  const years = events.map((e) => e.year);
  const min = Math.min(...years), max = Math.max(...years);
  const span = Math.max(max - min, 1);
  const radiusAt = (year: number) => CORE + SPAN * ((year - min) / span);

  const placements = new Map<string, Placement>();
  for (const e of events) {
    const t = (e.year - min) / span;
    const r = radiusAt(e.year);
    const arm = ARMS.indexOf(e.category);
    const jitter = hash01(e.id);
    const theta = (arm / ARMS.length) * Math.PI * 2 + t * TWIST + (jitter - 0.5) * 0.25;
    const y = (hash01(e.id + "y") - 0.5) * 2.2 * (0.35 + t) + Math.sin(theta * 2) * 0.25;
    placements.set(e.id, { pos: [Math.cos(theta) * r, y, Math.sin(theta) * r], t, r });
  }
  return { placements, min, max, radiusAt };
}
