"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import type { Club } from "@/lib/types";
import type { HeroView } from "./three/ClubHeroScene";
import { cn } from "@/lib/utils";
import Crest from "./Crest";

// Lazy-load the 3D scene client-side only; the tinted block is the fallback while it loads.
const ClubHeroScene = dynamic(() => import("./three/ClubHeroScene"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-club/10 animate-pulse" aria-hidden />,
});

const VIEWS: { id: HeroView; label: string }[] = [
  { id: "pitch", label: "On the pitch" },
  { id: "bowl", label: "Stadium view" },
];

// The hero sits on a dark 3D scene in both themes, so its text is always light.
export default function Hero({ club }: { club: Club }) {
  const [view, setView] = useState<HeroView>("pitch");
  return (
    <section className="relative min-h-screen grid place-items-center overflow-hidden pt-14 text-white bg-[#05060a]">
      <ClubHeroScene club={club} view={view} />
      <div aria-hidden className="absolute inset-0 pointer-events-none bg-gradient-to-b from-black/45 via-transparent to-black/60" />

      <div className="relative z-10 text-center px-4 pointer-events-none">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex justify-center">
          <Crest club={club} size={88} />
        </motion.div>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-6 uppercase tracking-[0.4em] text-sm text-white/80">
          Founded
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}
          className="font-display text-[8rem] sm:text-[12rem] leading-none text-transparent bg-clip-text bg-gradient-to-b from-white to-club-light drop-shadow-[0_0_40px_rgb(var(--club)/0.6)]"
        >
          {club.founded}
        </motion.h1>
        <motion.h2 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="font-display text-4xl sm:text-5xl tracking-wide">
          {club.name}
        </motion.h2>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="mt-3 text-lg text-white/80">
          {club.tagline}
        </motion.p>
        <motion.a
          href="#timeline"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
          className="pointer-events-auto inline-block mt-10 px-6 py-3 rounded-full bg-club hover:bg-club-light text-white font-semibold shadow-glow transition"
        >
          Explore the history ↓
        </motion.a>
      </div>

      {/* View switcher */}
      <div role="group" aria-label="3D view" className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 glass rounded-full p-1 flex gap-1">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            onClick={() => setView(v.id)}
            aria-pressed={view === v.id}
            className={cn("px-4 py-1.5 rounded-full text-sm transition", view === v.id ? "bg-club text-white" : "hover:bg-white/10")}
          >
            {v.label}
          </button>
        ))}
      </div>
    </section>
  );
}
