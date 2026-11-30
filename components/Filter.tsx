"use client";
import { CATEGORIES, cn, decadeLabel } from "@/lib/utils";
import { useTimelineStore } from "@/lib/store";
import type { Category } from "@/lib/types";

interface Props {
  decades: number[]; // decades that currently have visible events
  allDecades: number[];
  onJump: (decade: number) => void;
}

// Category chips, keyword/year search and jump-to-decade quick nav.
export default function Filter({ decades, allDecades, onJump }: Props) {
  const { categories, query, toggleCategory, clearCategories, setQuery, activeDecade } = useTimelineStore();

  return (
    <div className="sticky top-14 z-40 glass rounded-2xl p-3 sm:p-4 space-y-3">
      <div className="flex flex-col sm:flex-row gap-3">
        <label className="flex-1">
          <span className="sr-only">Search events by keyword or year</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search keyword or year (e.g. 1982, treble)…"
            className="w-full rounded-full bg-black/20 border border-white/10 px-4 py-2 text-sm placeholder:text-muted"
          />
        </label>
      </div>

      <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
        <button
          onClick={clearCategories}
          aria-pressed={categories.length === 0}
          className={cn("px-3 py-1 rounded-full text-xs border border-white/15 transition", categories.length === 0 ? "bg-club text-white border-club" : "hover:bg-white/10")}
        >
          All
        </button>
        {(Object.keys(CATEGORIES) as Category[]).map((c) => {
          const on = categories.includes(c);
          const m = CATEGORIES[c];
          return (
            <button
              key={c}
              onClick={() => toggleCategory(c)}
              aria-pressed={on}
              className="px-3 py-1 rounded-full text-xs border transition hover:scale-105"
              style={{ borderColor: m.color + (on ? "ff" : "55"), background: on ? m.color + "33" : "transparent", color: on ? m.color : undefined }}
            >
              <span aria-hidden>{m.icon}</span> {m.label}
            </button>
          );
        })}
      </div>

      <nav aria-label="Jump to decade" className="flex gap-1.5 overflow-x-auto pb-1">
        {allDecades.map((d) => {
          const has = decades.includes(d);
          return (
            <button
              key={d}
              disabled={!has}
              onClick={() => onJump(d)}
              aria-current={activeDecade === d ? "true" : undefined}
              className={cn(
                "shrink-0 px-2.5 py-1 rounded-md text-xs font-semibold transition",
                activeDecade === d ? "bg-club text-white" : "bg-white/5 hover:bg-white/15",
                !has && "opacity-30 cursor-not-allowed"
              )}
            >
              {decadeLabel(d)}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
