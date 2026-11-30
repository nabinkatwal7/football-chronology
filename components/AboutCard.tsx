"use client";
import type { Club } from "@/lib/types";
import { assetUrl } from "@/lib/utils";

/** Bio + kit image from TheSportsDB, shown only when the API returned something. */
export default function AboutCard({ club }: { club: Club }) {
  const r = club.remote;
  if (!r?.description) return null;

  // First ~2 paragraphs, trimmed on a sentence boundary.
  const text = r.description.split(/\n+/).slice(0, 2).join("\n\n");
  const short = text.length > 900 ? text.slice(0, text.lastIndexOf(".", 900) + 1) || text.slice(0, 900) : text;

  return (
    <section aria-label={`About ${club.shortName}`} className="relative z-10 mx-auto max-w-5xl px-4 mt-16">
      <div className="glass rounded-2xl p-6 grid gap-6 md:grid-cols-[1fr_auto] items-start">
        <div>
          <h2 className="font-display text-4xl">About the club</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted whitespace-pre-line">{short}</p>
          {r.website && (
            <a href={`https://${r.website.replace(/^https?:\/\//, "")}`} target="_blank" rel="noreferrer" className="inline-block mt-4 text-sm text-club-light hover:underline">
              Official website →
            </a>
          )}
        </div>
        {r.equipment && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={assetUrl(r.equipment)} alt={`${club.shortName} kit`} loading="lazy" className="w-40 md:w-48 mx-auto rounded-xl" />
        )}
      </div>
    </section>
  );
}
