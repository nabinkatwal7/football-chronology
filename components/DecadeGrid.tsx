"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Club } from "@/lib/types";
import { CATEGORIES, decadeLabel, decadeOf, getDecades } from "@/lib/utils";

// Grid of decade cards; clicking one expands it (full row) to list that decade's events.
export default function DecadeGrid({ club }: { club: Club }) {
  const [open, setOpen] = useState<number | null>(null);
  const decades = useMemo(() => getDecades(club.events), [club]);

  return (
    <ul className="relative z-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {decades.map((d) => {
        const events = club.events.filter((e) => decadeOf(e.year) === d);
        const trophies = events.filter((e) => e.category === "trophy").length;
        const isOpen = open === d;
        return (
          <motion.li layout key={d} className={isOpen ? "sm:col-span-2 lg:col-span-3" : ""}>
            <motion.div layout className="glass rounded-2xl overflow-hidden">
              <button
                onClick={() => setOpen(isOpen ? null : d)}
                aria-expanded={isOpen}
                aria-controls={`decade-${d}`}
                className="w-full text-left p-5 flex items-center justify-between hover:bg-white/5 transition"
              >
                <div>
                  <p className="font-display text-6xl leading-none text-club-light">{decadeLabel(d)}</p>
                  <p className="text-sm text-muted mt-1">
                    {events.length} event{events.length > 1 ? "s" : ""}{trophies > 0 && ` · ${trophies} 🏆`}
                  </p>
                </div>
                <motion.span animate={{ rotate: isOpen ? 180 : 0 }} aria-hidden className="text-2xl">⌄</motion.span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.ul
                    id={`decade-${d}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-5 pb-5 space-y-3 overflow-hidden"
                  >
                    {events.map((e) => {
                      const m = CATEGORIES[e.category];
                      return (
                        <li key={e.id} className="flex gap-4 border-l-2 pl-4" style={{ borderColor: m.color }}>
                          <span className="font-display text-3xl w-16 shrink-0" style={{ color: m.color }}>{e.year}</span>
                          <div>
                            <p className="font-semibold">{e.icon} {e.title}</p>
                            <p className="text-sm text-muted">{e.description}</p>
                          </div>
                        </li>
                      );
                    })}
                  </motion.ul>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.li>
        );
      })}
    </ul>
  );
}
