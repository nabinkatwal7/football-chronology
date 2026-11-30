"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { Club } from "@/lib/types";
import { useUI } from "@/lib/store";
import { decadeOf, getDecades, matchesQuery } from "@/lib/utils";
import Filter from "./Filter";
import EventPanel from "./EventPanel";

// The 3D "Tree of Time" (client-only, lazy). See three/TimeTree.tsx.
const TimeTree = dynamic(() => import("./three/TimeTree"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center text-white/60 animate-pulse">Growing the tree…</div>,
});

const TOUR_MS = 5500;

export default function Timeline({ club }: { club: Club }) {
  const { categories, query } = useUI();
  const resetTimeline = useUI((s) => s.resetTimeline);
  const setActiveDecade = useUI((s) => s.setActiveDecade);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [tour, setTour] = useState(false);
  const [homeToken, setHomeToken] = useState(0);
  const [regrowToken, setRegrowToken] = useState(0);
  const [zoomEnabled, setZoomEnabled] = useState(false);

  // Clean filters for each club.
  useEffect(() => { resetTimeline(); }, [club.slug, resetTimeline]);

  const allDecades = useMemo(() => getDecades(club.events), [club]);
  const events = useMemo(
    () => club.events.filter((e) => (categories.length === 0 || categories.includes(e.category)) && matchesQuery(e, query)),
    [club, categories, query]
  );
  const matchIds = useMemo(() => new Set(events.map((e) => e.id)), [events]);
  const visibleDecades = useMemo(() => getDecades(events), [events]);

  const select = useCallback((id: string, fromUser = true) => {
    const ev = club.events.find((e) => e.id === id);
    if (!ev) return;
    setActiveId(id);
    setActiveDecade(decadeOf(ev.year));
    if (fromUser) setTour(false);
  }, [club, setActiveDecade]);

  const close = useCallback(() => { setActiveId(null); setTour(false); setHomeToken((n) => n + 1); }, []);

  // Drop the selection if filters hide it.
  useEffect(() => { if (activeId && !matchIds.has(activeId)) setActiveId(null); }, [activeId, matchIds]);

  // Position of the active event within the visible (chronological) list; -1 when none/hidden.
  const index = events.findIndex((e) => e.id === activeId);
  const step = useCallback((dir: 1 | -1, fromUser = true) => {
    if (!events.length) return;
    const i = index < 0 ? (dir === 1 ? 0 : events.length - 1) : (index + dir + events.length) % events.length;
    select(events[i].id, fromUser);
  }, [events, index, select]);

  // Guided tour: fly through the visible events in order.
  const stepRef = useRef(step);
  stepRef.current = step;
  useEffect(() => {
    if (!tour) return;
    stepRef.current(1, false);
    const t = setInterval(() => stepRef.current(1, false), TOUR_MS);
    return () => clearInterval(t);
  }, [tour]);

  const jump = (d: number) => {
    const first = events.find((e) => decadeOf(e.year) === d);
    if (first) select(first.id);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    else if (e.key === "Escape") close();
  };

  const active = activeId ? club.events.find((e) => e.id === activeId) ?? null : null;

  return (
    <section id="timeline" className="relative z-10 mx-auto max-w-6xl px-4 pt-24" aria-label={`${club.shortName} timeline`}>
      <div className="text-center mb-8">
        <h2 className="font-display text-6xl sm:text-7xl">The Tree of Time</h2>
        <p className="text-muted max-w-2xl mx-auto">
          {club.shortName}&apos;s history grows as a tree: the founding at the roots, today in the crown, one branch for every milestone.
          {" "}{events.length} of {club.events.length} milestones shown.
        </p>
      </div>

      <Filter decades={visibleDecades} allDecades={allDecades} onJump={jump} />

      <div
        tabIndex={0}
        role="group"
        aria-label="Interactive 3D timeline. Use left and right arrow keys to move between events, Escape to close."
        onKeyDown={onKeyDown}
        onPointerDown={() => setZoomEnabled(true)}
        onPointerLeave={() => setZoomEnabled(false)}
        className="relative mt-4 h-[78vh] min-h-[560px] rounded-2xl overflow-hidden border border-white/10 bg-[#05060a] text-white"
      >
        <TimeTree
          club={club}
          events={club.events}
          matchIds={matchIds}
          activeId={activeId}
          onSelect={select}
          tour={tour}
          homeToken={homeToken}
          regrowToken={regrowToken}
          zoomEnabled={zoomEnabled}
        />

        {/* Controls */}
        <div className="absolute top-3 right-3 z-20 flex gap-2">
          <button
            onClick={() => setTour((t) => !t)}
            aria-pressed={tour}
            className="px-4 py-2 rounded-full text-sm font-semibold bg-club hover:bg-club-light shadow-glow transition"
          >
            {tour ? "❚❚ Pause tour" : "▶ Play tour"}
          </button>
          <button
            onClick={close}
            className="px-4 py-2 rounded-full text-sm backdrop-blur-xl border border-white/15 hover:bg-white/10 transition"
            style={{ background: "rgba(8,9,14,.7)" }}
          >
            ⟲ Overview
          </button>
          <button
            onClick={() => { setActiveId(null); setTour(false); setHomeToken((n) => n + 1); setRegrowToken((n) => n + 1); }}
            className="px-4 py-2 rounded-full text-sm backdrop-blur-xl border border-white/15 hover:bg-white/10 transition"
            style={{ background: "rgba(8,9,14,.7)" }}
          >
            🌱 Regrow
          </button>
        </div>
        <p className="absolute top-3 left-3 z-20 text-xs text-white/60 max-w-[12rem] pointer-events-none">
          Drag to orbit · click an object · click the scene, then scroll to zoom
        </p>

        <EventPanel
          event={active}
          index={index}
          total={events.length}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
          onClose={close}
        />
      </div>

      {/* Screen-reader / keyboard-friendly list of the same events */}
      <ul className="sr-only" aria-label="All events in chronological order">
        {events.map((e) => (
          <li key={e.id}><button onClick={() => select(e.id)}>{e.year}: {e.title}. {e.description}</button></li>
        ))}
      </ul>
    </section>
  );
}
