import { notFound } from "next/navigation";
import { getClub } from "@/data/clubs";
import { withRemote } from "@/lib/remote";
import Hero from "@/components/Hero";
import StatsStrip from "@/components/StatsStrip";
import AboutCard from "@/components/AboutCard";
import Timeline from "@/components/Timeline";

export default async function ClubPage({ params }: { params: { club: string } }) {
  const base = getClub(params.club);
  if (!base) notFound();
  const club = await withRemote(base); // same cached fetch as the layout
  return (
    <>
      <Hero club={club} />
      <StatsStrip club={club} />
      <AboutCard club={club} />
      <Timeline key={club.slug} club={club} />
    </>
  );
}
