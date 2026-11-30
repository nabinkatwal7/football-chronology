import type { Club } from "@/lib/types";
import Crest from "./Crest";

export default function Footer({ club }: { club: Club }) {
  return (
    <footer className="relative z-10 mt-24 glass border-x-0 border-b-0">
      <div className="mx-auto max-w-6xl px-4 py-12 grid gap-8 md:grid-cols-[auto_1fr_auto] items-center">
        <Crest club={club} size={64} />
        <div>
          <p className="font-display text-3xl tracking-wide">{club.name}</p>
          <p className="text-muted text-sm mt-1 max-w-xl">{club.about}</p>
        </div>
        <dl className="text-sm text-muted grid grid-cols-[auto_auto] gap-x-4 gap-y-1">
          <dt>Ground</dt><dd className="text-right">{club.remote?.stadium ?? club.stadium.name}</dd>
          <dt>City</dt><dd className="text-right">{club.city}, {club.country}</dd>
          <dt>Colours</dt><dd className="text-right">{club.colorsLabel}</dd>
          <dt>Nickname</dt><dd className="text-right">{club.nickname}</dd>
        </dl>
      </div>
      <p className="text-center text-xs text-muted pb-6 px-4">
        Independent fan project, not affiliated with {club.shortName}. Badges, kit images and bios from{" "}
        <a href="https://www.thesportsdb.com" target="_blank" rel="noreferrer" className="underline">TheSportsDB</a>.
        Timeline and honours curated by hand, as of the end of 2024–25.
      </p>
    </footer>
  );
}
