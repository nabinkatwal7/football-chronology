"use client";
import { useEffect, useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import { motion, useInView, useScroll, useSpring } from "framer-motion";
import type { Club } from "@/lib/types";
import { useUI } from "@/lib/store";
import { decadeOf, getDecades, matchesQuery } from "@/lib/utils";
import TimelineCard from "./TimelineCard";
import Filter from "./Filter";

// Fixed full-screen 3D "time tunnel" behind the cards (see three/TimelineBackdrop.tsx).
const TimelineBackdrop = dynamic(() => import("./three/TimelineBackdrop"), { ssr: false });

export default function Timeline({ club }: { club: Club }) {
  const { categories, query } = useUI();
  const resetTimeline = useUI((s) => s.resetTimeline);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { margin: "200px 0px 200px 0px" });

  // Start each club with clean filters.
  useEffect(() => { resetTimeline(); }, [club.slug, resetTimeline]);

  // Scroll progress through the timeline section → progress bar + spine fill.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start 30%", "end 70%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  const allDecades = useMemo(() => getDecades(club.events), [club]);
  const events = useMemo(
    () => club.events.filter((e) => (categories.length === 0 || categories.includes(e.category)) && matchesQuery(e, query)),
    [club, categories, query]
  );
  const visibleDecades = useMemo(() => getDecades(events), [events]);

  // First event id per decade, used as jump-target anchors.
  const anchors = useMemo(() => {
    const m = new Map<string, number>();
    const seen = new Set<number>();
    events.forEach((e) => {
      const d = decadeOf(e.year);
      if (!seen.has(d)) { seen.add(d); m.set(e.id, d); }
    });
    return m;
  }, [events]);

  const jump = (d: number) => {
    const id = [...anchors.entries()].find(([, dec]) => dec === d)?.[0];
    if (id) document.getElementById(`ev-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="timeline" ref={sectionRef} className="relative z-10 mx-auto max-w-5xl px-4 pt-24" aria-label={`${club.shortName} timeline`}>
      <TimelineBackdrop events={events} theme={club.theme} active={inView} />

      <motion.div
        aria-hidden
        style={{ scaleX: progress }}
        className="fixed top-14 inset-x-0 h-1 origin-left bg-gradient-to-r from-club to-club-gold z-50"
      />

      <div className="relative text-center mb-8">
        <h2 className="font-display text-6xl sm:text-7xl">The Chronology</h2>
        <p className="text-muted">{events.length} of {club.events.length} milestones</p>
      </div>

      <Filter decades={visibleDecades} allDecades={allDecades} onJump={jump} />

      <div role="status" aria-live="polite" className="sr-only">{events.length} events shown</div>

      {events.length === 0 ? (
        <p className="relative text-center text-muted py-24">No events match your filters.</p>
      ) : (
        <div className="relative mt-12">
          <div aria-hidden className="absolute left-[20px] md:left-1/2 md:-translate-x-px top-0 bottom-0 w-0.5 bg-white/10" />
          <motion.div
            aria-hidden
            style={{ scaleY: progress }}
            className="absolute left-[20px] md:left-1/2 md:-translate-x-px top-0 bottom-0 w-0.5 origin-top bg-gradient-to-b from-club to-club-gold"
          />
          <ol className="space-y-10">
            {events.map((e, i) => (
              <TimelineCard key={e.id} event={e} index={i} anchorId={anchors.has(e.id) ? `ev-${e.id}` : undefined} />
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
