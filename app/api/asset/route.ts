import { NextRequest } from "next/server";

// Same-origin image proxy so remote badges/fanart can be used as WebGL textures (needs CORS)
// and are cached. Only TheSportsDB image hosts are allowed.
const ALLOWED = new Set(["r2.thesportsdb.com", "www.thesportsdb.com"]);

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("u");
  let url: URL;
  try { url = new URL(raw ?? ""); } catch { return new Response("bad url", { status: 400 }); }
  if (url.protocol !== "https:" || !ALLOWED.has(url.hostname)) return new Response("host not allowed", { status: 403 });

  try {
    const upstream = await fetch(url, { next: { revalidate: 604800 }, signal: AbortSignal.timeout(10000) });
    const type = upstream.headers.get("content-type") ?? "";
    if (!upstream.ok || !type.startsWith("image/")) return new Response("upstream error", { status: 502 });
    return new Response(upstream.body, {
      headers: { "content-type": type, "cache-control": "public, max-age=86400, s-maxage=604800" },
    });
  } catch {
    return new Response("upstream unreachable", { status: 504 });
  }
}
