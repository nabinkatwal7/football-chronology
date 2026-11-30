import { notFound } from "next/navigation";
import { getClub } from "@/data/clubs";
import Hero from "@/components/Hero";
import StatsStrip from "@/components/StatsStrip";
import Timeline from "@/components/Timeline";

export default function ClubPage({ params }: { params: { club: string } }) {
  const club = getClub(params.club);
  if (!club) notFound();
  return (
    <>
      <Hero club={club} />
      <StatsStrip club={club} />
      <Timeline club={club} />
    </>
  );
}
