import { club } from "@/data/club";
import Crest from "./Crest";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-white/10 glass border-x-0 border-b-0">
      <div className="mx-auto max-w-6xl px-4 py-12 grid gap-8 md:grid-cols-[auto_1fr_auto] items-center">
        <Crest size={56} />
        <div>
          <p className="font-display text-3xl tracking-wide">{club.name}</p>
          <p className="text-muted text-sm mt-1 max-w-xl">{club.about}</p>
        </div>
        <dl className="text-sm text-muted grid grid-cols-[auto_auto] gap-x-4 gap-y-1">
          <dt>Ground</dt><dd className="text-right">{club.stadium}</dd>
          <dt>Capacity</dt><dd className="text-right">{club.capacity.toLocaleString()}</dd>
          <dt>Colours</dt><dd className="text-right">{club.colors}</dd>
          <dt>Nickname</dt><dd className="text-right">{club.nickname}</dd>
        </dl>
      </div>
      <p className="text-center text-xs text-muted pb-6">
        Fictional club for demonstration · {club.founded}–{new Date().getFullYear()}
      </p>
    </footer>
  );
}
