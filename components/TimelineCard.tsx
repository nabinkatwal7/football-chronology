"use client";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import type { TimelineEvent } from "@/lib/types";
import { CATEGORIES, cn, decadeOf } from "@/lib/utils";
import { useUI } from "@/lib/store";

interface Props {
  event: TimelineEvent;
  index: number;
  anchorId?: string; // set on the first event of a decade
}

export default function TimelineCard({ event: e, index, anchorId }: Props) {
  const meta = CATEGORIES[e.category];
  const left = index % 2 === 0;
  const ref = useRef<HTMLLIElement>(null);
  const setActiveDecade = useUI((s) => s.setActiveDecade);
  const setActiveEventId = useUI((s) => s.setActiveEventId);
  const decade = decadeOf(e.year);

  // When this card crosses the viewport's middle band, publish its decade (header) and id (3D tunnel camera).
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setActiveDecade(decade);
        setActiveEventId(e.id);
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [decade, e.id, setActiveDecade, setActiveEventId]);

  return (
    <li ref={ref} id={anchorId} className="relative scroll-mt-64 md:grid md:grid-cols-2 md:gap-16 pl-12 md:pl-0">
      {/* Node on the spine */}
      <span
        aria-hidden
        className="absolute left-[11px] md:left-1/2 md:-translate-x-1/2 top-6 w-5 h-5 rounded-full border-4 border-[var(--bg)]"
        style={{ background: meta.color, boxShadow: `0 0 18px ${meta.color}` }}
      />

      <motion.article
        initial={{ opacity: 0, x: left ? -40 : 40 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5 }}
        whileHover={{ y: -4 }}
        tabIndex={0}
        aria-label={`${e.year}: ${e.title}`}
        className={cn(
          "glass rounded-2xl p-5 transition-shadow hover:shadow-glow focus-visible:shadow-glow",
          left ? "md:col-start-1 md:text-right" : "md:col-start-2"
        )}
        style={{ ["--glow" as string]: meta.color + "88" }}
      >
        <p className="font-display text-6xl leading-none" style={{ color: meta.color }}>{e.year}</p>
        <span
          className="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full text-xs font-semibold"
          style={{ background: meta.color + "22", color: meta.color }}
        >
          <span aria-hidden>{e.icon}</span> {meta.label}
        </span>
        <h3 className="mt-3 text-xl font-bold">{e.title}</h3>
        <p className="mt-2 text-sm text-muted leading-relaxed">{e.description}</p>
        {e.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={e.image} alt="" loading="lazy" className="mt-3 rounded-lg w-full object-cover max-h-48" />
        )}
        {e.link && (
          <a href={e.link} target="_blank" rel="noreferrer" className="inline-block mt-3 text-sm text-club-light hover:underline">
            Read more →
          </a>
        )}
      </motion.article>
    </li>
  );
}
