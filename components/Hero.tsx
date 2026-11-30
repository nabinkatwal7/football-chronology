"use client";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { club } from "@/data/club";
import Crest from "./Crest";

// Lazy-load the 3D canvas client-side only; the gradient below is the fallback while it loads.
const HeroScene = dynamic(() => import("./ThreeScene").then((m) => m.HeroScene), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-club/10 animate-pulse" aria-hidden />,
});

export default function Hero() {
  return (
    <section className="relative min-h-screen grid place-items-center overflow-hidden pt-14">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{ background: "radial-gradient(ellipse at 50% 30%, rgba(212,32,47,.35), transparent 60%)" }}
      />
      <HeroScene />

      <div className="relative z-10 text-center px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex justify-center">
          <Crest size={96} />
        </motion.div>
        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          className="mt-6 uppercase tracking-[0.4em] text-sm text-muted"
        >
          Established
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}
          className="font-display text-[8rem] sm:text-[12rem] leading-none text-transparent bg-clip-text bg-gradient-to-b from-white to-club-light drop-shadow-[0_0_40px_rgba(212,32,47,.5)]"
        >
          {club.founded}
        </motion.h1>
        <motion.h2 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="font-display text-4xl sm:text-5xl tracking-wide">
          {club.name}
        </motion.h2>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="mt-3 text-lg text-muted">
          {club.tagline}
        </motion.p>
        <motion.a
          href="#timeline"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
          className="inline-block mt-10 px-6 py-3 rounded-full bg-club hover:bg-club-light text-white font-semibold shadow-glow transition"
        >
          Explore the history ↓
        </motion.a>
      </div>
    </section>
  );
}
