"use client";
import { useState } from "react";
import type { Club } from "@/lib/types";
import { assetUrl } from "@/lib/utils";

// Shows the club's real badge from TheSportsDB when available; otherwise (or if it fails to
// load) a stylised SVG shield painted from the club theme.
export default function Crest({ club, size = 96 }: { club: Club; size?: number }) {
  const [failed, setFailed] = useState(false);
  const badge = club.remote?.badge;

  if (badge && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={assetUrl(badge)}
        alt={`${club.shortName} badge`}
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className="object-contain drop-shadow-[0_4px_16px_rgba(0,0,0,.5)]"
        onError={() => setFailed(true)}
      />
    );
  }

  const t = club.theme;
  const id = `clip-${club.slug}`;
  const path = "M50 3 L95 14 V58 C95 85 72 104 50 112 C28 104 5 85 5 58 V14 Z";
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 100 115" role="img" aria-label={`${club.shortName} crest (stylised)`}>
      <defs><clipPath id={id}><path d={path} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        {t.crest.style === "stripes" ? (
          <>
            <rect width="100" height="115" fill={t.secondary} />
            {[0, 2, 4, 6].map((i) => <rect key={i} x={i * 12.5} y="48" width="12.5" height="70" fill={t.primary} />)}
            <rect width="100" height="14" fill={t.accent} />
            <rect y="14" width="50" height="34" fill={t.primary} />
            <text x="50" y="82" textAnchor="middle" fontSize="26" fontWeight="800" fill="#fff" fontFamily="sans-serif">{t.crest.initials}</text>
          </>
        ) : (
          <>
            <rect width="100" height="115" fill="#f7f7fb" />
            <rect y="50" width="100" height="18" fill={t.primary} />
            <path d="M28 36 V16 L39 26 L50 8 L61 26 L72 16 V36 Z" fill={t.accent} />
            <text x="50" y="95" textAnchor="middle" fontSize="30" fontWeight="800" fill={t.primary} fontFamily="sans-serif">{t.crest.initials}</text>
          </>
        )}
      </g>
      <path d={path} fill="none" stroke={t.accent} strokeWidth="4" />
    </svg>
  );
}
