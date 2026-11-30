import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { clubs, getClub } from "@/data/clubs";
import { withRemote } from "@/lib/remote";
import { themeCss } from "@/lib/utils";
import Footer from "@/components/Footer";

// One route tree for every club: /real-madrid, /barcelona, ... generated from the registry.
export const dynamicParams = false;
export function generateStaticParams() {
  return clubs.map((c) => ({ club: c.slug }));
}

export function generateMetadata({ params }: { params: { club: string } }): Metadata {
  const club = getClub(params.club);
  return club
    ? { title: `${club.shortName} — Club Chronology`, description: `Interactive history of ${club.name}, ${club.founded} to today.` }
    : {};
}

export default async function ClubLayout({ children, params }: { children: React.ReactNode; params: { club: string } }) {
  const base = getClub(params.club);
  if (!base) notFound();
  const club = await withRemote(base); // adds badge/fanart/kit/bio from TheSportsDB (cached; null-safe)
  return (
    <>
      {/* Re-skins every `bg-club` / `text-club-light` utility for this club */}
      <style dangerouslySetInnerHTML={{ __html: themeCss(club) }} />
      {children}
      <Footer club={club} />
    </>
  );
}
