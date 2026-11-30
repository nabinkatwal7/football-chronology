"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import type { Club } from "@/lib/types";
import { useUI } from "@/lib/store";
import { cn } from "@/lib/utils";
import Crest from "./Crest";

const LandingScene = dynamic(() => import("./three/LandingScene"), { ssr: false });

// Full-screen 3D club selector (a ring of crests). The HTML cards are real links (keyboard/screen-reader/mobile
// friendly) and share hover state with the 3D crests through the store: hover a card and that crest swings to the front.
export default function Landing({ clubs }: { clubs: Club[] }) {
  const router = useRouter();
  const hovered = useUI((s) => s.hoveredClub);
  const setHovered = useUI((s) => s.setHoveredClub);

  return (
    <div className="relative min-h-screen text-white bg-[#05060a] overflow-hidden">
      <LandingScene clubs={clubs} onSelect={(slug) => router.push(`/${slug}`)} />
      <div aria-hidden className="fixed inset-0 pointer-events-none bg-gradient-to-b from-black/60 via-transparent to-black/85" />

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-between pt-20 pb-6 px-4 pointer-events-none">
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <p className="uppercase tracking-[0.4em] text-xs text-white/70">Football Chronicles · LaLiga</p>
          <h1 className="font-display text-6xl sm:text-8xl leading-none mt-2">Choose your club</h1>
          <p className="text-white/70 mt-2">All {clubs.length} LaLiga clubs. Click a crest, or pick one below.</p>
        </motion.div>

        <div className="w-full max-w-6xl pointer-events-auto">
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 max-h-[36vh] overflow-y-auto pr-1">
            {clubs.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/${c.slug}`}
                  onMouseEnter={() => setHovered(c.slug)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(c.slug)}
                  onBlur={() => setHovered(null)}
                  style={{ ["--glow" as string]: c.theme.primary + "aa" }}
                  className={cn(
                    "glass flex items-center gap-3 rounded-xl p-2.5 transition hover:shadow-glow focus-visible:shadow-glow",
                    hovered === c.slug && "shadow-glow -translate-y-0.5"
                  )}
                >
                  <Crest club={c} size={32} />
                  <div className="min-w-0">
                    <p className="font-display text-xl leading-none truncate">{c.shortName}</p>
                    <p className="text-[11px] text-white/65">Since {c.founded}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-center text-xs text-white/60">Independent fan project, not affiliated with any club. Badges and bios from TheSportsDB.</p>
        </div>
      </div>
    </div>
  );
}
