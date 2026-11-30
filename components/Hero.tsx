"use client";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import type { Club } from "@/lib/types";
import Crest from "./Crest";
import { assetUrl } from "@/lib/utils";

// Lazy-load the 3D stadium client-side only; the tinted block is the fallback while it loads.
const ClubHeroScene = dynamic(() => import("./three/ClubHeroScene"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-club/10 animate-pulse" aria-hidden />,
});

// The hero sits on a dark 3D scene in both themes, so its text is always light.
export default function Hero({ club }: { club: Club }) {
  return (
    <section className="relative min-h-screen grid place-items-center overflow-hidden pt-14 text-white bg-[#05060a]">
      {club.remote?.fanart[0] && (
        // Real stadium/fan photo from the API, dimmed, showing through the transparent 3D canvas.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={assetUrl(club.remote.fanart[0])} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover opacity-40" />
      )}
      <ClubHeroScene club={club} />
      <div aria-hidden className="absolute inset-0 pointer-events-none bg-gradient-to-b from-black/50 via-transparent to-black/70" />

      <div className="relative z-10 text-center px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex justify-center">
          <Crest club={club} size={88} />
        </motion.div>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-6 uppercase tracking-[0.4em] text-sm text-white/70">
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
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="mt-3 text-lg text-white/75">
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
