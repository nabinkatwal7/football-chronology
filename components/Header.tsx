"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { club } from "@/data/club";
import { useTimelineStore } from "@/lib/store";
import { cn, decadeLabel } from "@/lib/utils";
import ThemeToggle from "./ThemeToggle";

// Sticky header. On the home page it also shows the decade currently in view
// (the "sticky mini-header"), driven by the store which TimelineCard updates.
export default function Header() {
  const pathname = usePathname();
  const decade = useTimelineStore((s) => s.activeDecade);
  const links = [{ href: "/", label: "Timeline" }, { href: "/decades", label: "Decades" }];

  return (
    <header className="fixed top-0 inset-x-0 z-50 glass border-x-0 border-t-0">
      <div className="mx-auto max-w-6xl h-14 px-4 flex items-center gap-4">
        <Link href="/" className="font-display text-2xl tracking-wider">
          {club.shortName.toUpperCase()}
        </Link>

        <AnimatePresence>
          {pathname === "/" && decade && (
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
              className={cn("px-3 py-1.5 rounded-full text-sm transition", pathname === l.href ? "bg-club text-white" : "hover:bg-white/10")}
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
