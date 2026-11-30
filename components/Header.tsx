"use client";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { clubs, getClub } from "@/data/clubs";
import { useUI } from "@/lib/store";
import { cn, decadeLabel } from "@/lib/utils";
import ThemeToggle from "./ThemeToggle";

// Sticky header. Inside a club route it shows the club's nav, a club switcher, and the decade
// currently in view (the "sticky mini-header"), which TimelineCard writes into the store.
export default function Header() {
  const pathname = usePathname();
  const params = useParams<{ club?: string }>();
  const club = params?.club ? getClub(params.club) : undefined;
  const decade = useUI((s) => s.activeDecade);
  const base = club ? `/${club.slug}` : "";
  const links = club ? [{ href: base, label: "Timeline" }, { href: `${base}/decades`, label: "Decades" }] : [];

  return (
    <header className="fixed top-0 inset-x-0 z-50 glass border-x-0 border-t-0">
      <div className="mx-auto max-w-6xl h-14 px-4 flex items-center gap-3">
        <Link href="/" className="font-display text-2xl tracking-wider shrink-0">CHRONICLES</Link>

        {club && (
          <>
            <span aria-hidden className="text-muted">/</span>
            <nav aria-label="Clubs" className="flex gap-1">
              {clubs.map((c) => (
                <Link
                  key={c.slug}
                  href={`/${c.slug}`}
                  aria-current={c.slug === club.slug ? "true" : undefined}
                  className={cn("px-2.5 py-1 rounded-full text-xs font-semibold transition", c.slug === club.slug ? "bg-club text-white" : "hover:bg-white/10 text-muted")}
                >
                  {c.shortName}
                </Link>
              ))}
            </nav>
          </>
        )}

        <AnimatePresence>
          {club && pathname === base && decade && (
            <motion.span
              key={decade}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              aria-live="polite"
              className="font-display text-2xl text-club-light"
            >
              {decadeLabel(decade)}
            </motion.span>
          )}
        </AnimatePresence>

        <nav aria-label="Primary" className="ml-auto flex items-center gap-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={pathname === l.href ? "page" : undefined}
              className={cn("hidden sm:block px-3 py-1.5 rounded-full text-sm transition", pathname === l.href ? "bg-club text-white" : "hover:bg-white/10")}
            >
              {l.label}
            </Link>
          ))}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
