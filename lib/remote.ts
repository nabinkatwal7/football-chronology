import type { Club, RemoteTeam } from "./types";

// TheSportsDB free API. "123" is their published public test key; set SPORTSDB_KEY to use your own.
const KEY = process.env.SPORTSDB_KEY ?? "123";
const BASE = `https://www.thesportsdb.com/api/v1/json/${KEY}`;

/** Fetch one team. Cached for a day by Next; returns null on any failure so callers fall back to local data. */
export async function fetchTeam(id: string): Promise<RemoteTeam | null> {
  try {
    const res = await fetch(`${BASE}/lookupteam.php?id=${id}`, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    const t = (await res.json())?.teams?.[0];
    if (!t) return null;
    const cap = parseInt(t.intStadiumCapacity, 10);
    return {
      badge: t.strBadge || undefined,
      logo: t.strLogo || undefined,
      banner: t.strBanner || undefined,
      fanart: [t.strFanart1, t.strFanart2, t.strFanart3, t.strFanart4].filter(Boolean),
      equipment: t.strEquipment || undefined,
      description: t.strDescriptionEN || undefined,
      website: t.strWebsite || undefined,
      formedYear: parseInt(t.intFormedYear, 10) || undefined,
      stadium: t.strStadium || undefined,
      stadiumCapacity: Number.isFinite(cap) ? cap : undefined,
    };
  } catch {
    return null;
  }
}

export async function withRemote(club: Club): Promise<Club> {
  const remote = await fetchTeam(club.sportsDbId);
  return remote ? { ...club, remote } : club;
}

export const withRemoteAll = (clubs: Club[]) => Promise.all(clubs.map(withRemote));
