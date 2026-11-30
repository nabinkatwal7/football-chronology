import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getClub } from "@/data/clubs";
import DecadeGrid from "@/components/DecadeGrid";
import AmbientLoader from "@/components/AmbientLoader";

export function generateMetadata({ params }: { params: { club: string } }): Metadata {
  const club = getClub(params.club);
  return { title: club ? `Decades — ${club.shortName}` : "Decades" };
}

export default function DecadesPage({ params }: { params: { club: string } }) {
  const club = getClub(params.club);
  if (!club) notFound();
  return (
    <div className="relative mx-auto max-w-6xl px-4 pt-28">
      <AmbientLoader club={club} />
      <h1 className="relative z-10 font-display text-6xl sm:text-7xl">{club.shortName}, decade by decade</h1>
      <p className="relative z-10 text-muted mb-8">Pick a decade to see what happened.</p>
      <DecadeGrid club={club} />
    </div>
  );
}
