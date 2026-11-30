"use client";
import { AnimatePresence, motion } from "framer-motion";
import type { TimelineEvent } from "@/lib/types";
import { CATEGORIES } from "@/lib/utils";

interface Props {
  event: TimelineEvent | null;
  index: number;   // position among the currently visible events
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}

/** Detail card for the event selected on the Tree of Time. Chronological prev/next keeps a linear reading path available. */
export default function EventPanel({ event: e, index, total, onPrev, onNext, onClose }: Props) {
  const meta = e ? CATEGORIES[e.category] : null;
  return (
    <AnimatePresence mode="wait">
      {e && meta && (
        <motion.aside
          key={e.id}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          aria-live="polite"
          aria-label={`${e.year}: ${e.title}`}
          className="absolute z-20 left-3 right-3 bottom-3 md:right-auto md:left-4 md:bottom-4 md:w-[26rem] rounded-2xl p-5 text-white backdrop-blur-xl border border-white/15"
          style={{ background: "rgba(8,9,14,.78)", boxShadow: `0 0 40px -10px ${meta.color}` }}
        >
          <div className="flex items-start justify-between gap-3">
            <p className="font-display text-7xl leading-none" style={{ color: meta.color }}>{e.year}</p>
            <button onClick={onClose} aria-label="Close event" className="w-8 h-8 rounded-full hover:bg-white/10 grid place-items-center">✕</button>
          </div>
          <span className="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full text-xs font-semibold" style={{ background: meta.color + "26", color: meta.color }}>
            <span aria-hidden>{e.icon}</span> {meta.label}
          </span>
          <h3 className="mt-3 text-xl font-bold">{e.title}</h3>
          <p className="mt-2 text-sm text-white/75 leading-relaxed">{e.description}</p>
          {e.link && <a href={e.link} target="_blank" rel="noreferrer" className="inline-block mt-3 text-sm text-club-light hover:underline">Read more →</a>}
          <div className="mt-4 flex items-center justify-between text-sm">
            <button onClick={onPrev} className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20" aria-label="Previous event">← Earlier</button>
            <span className="text-white/60">{index + 1} / {total}</span>
            <button onClick={onNext} className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20" aria-label="Next event">Later →</button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
