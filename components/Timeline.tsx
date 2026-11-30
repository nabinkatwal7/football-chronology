"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { Club } from "@/lib/types";
import { useUI } from "@/lib/store";
import { useAmbience } from "@/lib/useAmbience";
import { cn, decadeOf, getDecades, matchesQuery } from "@/lib/utils";
import Filter from "./Filter";
import EventPanel from "./EventPanel";

// The 3D "Tree of Time" (client-only, lazy). See three/TimeTree.tsx.
const TimeTree = dynamic(() => import("./three/TimeTree"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center text-white/60 animate-pulse">Planting the tree…</div>,
});

const TOUR_MS = 5500;
const hudBtn = "px-4 py-2 rounded-full text-sm backdrop-blur-xl border border-white/15 hover:bg-white/15 transition text-white";
const hudBg = { background: "rgba(8,9,14,.62)" };

/**
 * The timeline is a full-bleed, full-viewport 3D world (not a canvas inside a card): the HUD floats over it,
 * it can go true fullscreen, and it has synthesised stadium sound.
 */
export default function Timeline({ club }: { club: Club }) {
  const { categories, query } = useUI();
  const resetTimeline = useUI((s) => s.resetTimeline);
  const setActiveDecade = useUI((s) => s.setActiveDecade);
  const stageRef = useRef<HTMLDivElement>(null);
  const sound = useAmbience();

  const [activeId, setActiveId] = useState<string | null>(null);
  const [tour, setTour] = useState(false);
  const [homeToken, setHomeToken] = useState(0);
  const [regrowToken, setRegrowToken] = useState(0);
  const [zoomEnabled, setZoomEnabled] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => { resetTimeline(); }, [club.slug, resetTimeline]);

  useEffect(() => {
    const on = () => setFullscreen(document.fullscreenElement === stageRef.current);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);
  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else stageRef.current?.requestFullscreen?.().catch(() => {});
  };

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
    sound.chime(ev.year);
    if (fromUser) setTour(false);
  }, [club, setActiveDecade, sound]);

  const close = useCallback(() => { setActiveId(null); setTour(false); setHomeToken((n) => n + 1); }, []);
  const regrow = () => { setActiveId(null); setTour(false); setHomeToken((n) => n + 1); setRegrowToken((n) => n + 1); };

  useEffect(() => { if (activeId && !matchIds.has(activeId)) setActiveId(null); }, [activeId, matchIds]);

  const index = events.findIndex((e) => e.id === activeId);
  const step = useCallback((dir: 1 | -1, fromUser = true) => {
    if (!events.length) return;
    const i = index < 0 ? (dir === 1 ? 0 : events.length - 1) : (index + dir + events.length) % events.length;
    select(events[i].id, fromUser);
  }, [events, index, select]);

  // Guided tour: climb the tree through the visible events in order.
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
    else if (e.key === "Escape" && !document.fullscreenElement) close();
  };

  const active = activeId ? club.events.find((e) => e.id === activeId) ?? null : null;

  return (
    <section id="timeline" className="relative z-10 mt-16" aria-label={`${club.shortName} timeline`}>
      <div
        ref={stageRef}
        tabIndex={0}
        role="group"
        aria-label="Interactive 3D timeline. Use left and right arrow keys to move between events, Escape to close."
        onKeyDown={onKeyDown}
        onPointerDown={() => setZoomEnabled(true)}
        onPointerLeave={() => setZoomEnabled(false)}
        className="relative w-full h-[100svh] min-h-[640px] overflow-hidden bg-[#03040a] text-white"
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
          zoomEnabled={zoomEnabled || fullscreen}
        />

        {/* Soft top/bottom shading so the HUD stays legible over the bright stadium photo */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/55" />

        {/* HUD */}
        <div className={cn("absolute inset-x-4 z-20 flex flex-col md:flex-row md:items-start md:justify-between gap-3 pointer-events-none", fullscreen ? "top-4" : "top-20")}>
          <div className="max-w-xl">
            <h2 className="font-display text-5xl sm:text-6xl leading-none drop-shadow-lg">The Tree of Time</h2>
            <p className="mt-1 text-sm text-white/75">
              {club.shortName} grows from the centre spot: founding at the roots, today in the crown, one branch for every milestone.
              {" "}{events.length} of {club.events.length} shown.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 md:justify-end pointer-events-auto">
            <button onClick={() => setTour((t) => !t)} aria-pressed={tour} className="px-4 py-2 rounded-full text-sm font-semibold bg-club hover:bg-club-light shadow-glow transition">
              {tour ? "❚❚ Pause tour" : "▶ Play tour"}
            </button>
            <button onClick={close} className={hudBtn} style={hudBg}>⟲ Overview</button>
            <button onClick={regrow} className={hudBtn} style={hudBg}>🌱 Regrow</button>
            <button onClick={() => setFiltersOpen((o) => !o)} aria-expanded={filtersOpen} className={hudBtn} style={hudBg}>⚙ Filters{filtersOpen ? " ▴" : " ▾"}</button>
            <button onClick={sound.toggle} aria-pressed={sound.on} className={hudBtn} style={hudBg}>{sound.on ? "🔊 Sound on" : "🔈 Sound"}</button>
            <button onClick={toggleFullscreen} className={hudBtn} style={hudBg}>{fullscreen ? "✕ Exit fullscreen" : "⛶ Immersive"}</button>
          </div>
        </div>

        {filtersOpen && (
          <div className={cn("absolute inset-x-4 z-30 mx-auto max-w-4xl", fullscreen ? "top-32 md:top-24" : "top-48 md:top-40")}>
            <Filter decades={visibleDecades} allDecades={allDecades} onJump={jump} />
          </div>
        )}

        <p className="absolute bottom-4 right-4 z-20 hidden md:block text-xs text-white/60 pointer-events-none text-right">
          Drag to look around · click a fruit · click the scene, then scroll to zoom<br />← → keys step through history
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
