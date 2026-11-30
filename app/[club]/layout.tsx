import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { clubs, getClub } from "@/data/clubs";
import { themeCss } from "@/lib/utils";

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

export default function ClubLayout({ children, params }: { children: React.ReactNode; params: { club: string } }) {
  const club = getClub(params.club);
  if (!club) notFound();
  return (
    <>
      {/* Re-skins every `bg-club` / `text-club-light` utility for this club */}
      <style dangerouslySetInnerHTML={{ __html: themeCss(club) }} />
      {children}
    </>
  );
}
