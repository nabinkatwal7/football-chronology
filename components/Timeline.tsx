"use client";
import { useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import { motion, useScroll, useSpring } from "framer-motion";
import { timeline } from "@/data/timeline";
import { useTimelineStore } from "@/lib/store";
import { decadeOf, getDecades, matchesQuery } from "@/lib/utils";
import TimelineCard from "./TimelineCard";
import Filter from "./Filter";

// Floating 3D accent that changes with the era in view (xl screens only).
const AccentScene = dynamic(() => import("./ThreeScene").then((m) => m.AccentScene), { ssr: false });

const allDecades = getDecades(timeline);

export default function Timeline() {
  const { categories, query, activeDecade } = useTimelineStore();
  const sectionRef = useRef<HTMLElement>(null);

  // Scroll progress through the timeline section → progress bar + side indicator.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start 30%", "end 70%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  const events = useMemo(
    () => timeline.filter((e) => (categories.length === 0 || categories.includes(e.category)) && matchesQuery(e, query)),
    [categories, query]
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
    <section id="timeline" ref={sectionRef} className="mx-auto max-w-5xl px-4 pt-24" aria-label="Club timeline">
      {/* Top progress bar */}
      <motion.div
        aria-hidden
        style={{ scaleX: progress }}
        className="fixed top-14 inset-x-0 h-1 origin-left bg-gradient-to-r from-club to-club-gold z-50"
      />

      <div className="text-center mb-8">
        <h2 className="font-display text-6xl sm:text-7xl">The Chronology</h2>
        <p className="text-muted">{events.length} of {timeline.length} milestones</p>
      </div>

      <Filter decades={visibleDecades} allDecades={allDecades} onJump={jump} />

      <div role="status" aria-live="polite" className="sr-only">{events.length} events shown</div>

      {events.length === 0 ? (
        <p className="text-center text-muted py-24">No events match your filters.</p>
      ) : (
        <div className="relative mt-12">
          {/* Spine */}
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

      <AccentScene decade={activeDecade} />
    </section>
  );
}
