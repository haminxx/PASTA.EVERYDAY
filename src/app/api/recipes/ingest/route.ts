import { NextResponse } from "next/server";

export const runtime = "edge";

const API_BASE = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "";

export async function POST(request: Request) {
  const payload = await request.json().catch(() => ({}));

  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE.replace(/\/$/, "")}/api/v1/recipes/ingest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      return NextResponse.json(await res.json(), { status: res.status });
    } catch {
      /* fall through */
    }
  }

  const youtubeKey = process.env.YOUTUBE_API_KEY;
  let youtubeHint: string | null = null;
  if (youtubeKey && payload?.query) {
    const q = encodeURIComponent(`${payload.query} pasta recipe`);
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=1&q=${q}&key=${youtubeKey}`;
    try {
      const res = await fetch(url);
      const json = (await res.json()) as {
        items?: { id: { videoId: string } }[];
      };
      youtubeHint = json.items?.[0]?.id?.videoId ?? null;
    } catch {
      youtubeHint = null;
    }
  }

  return NextResponse.json({
    ok: true,
    status: "stub",
    message: "Upload curated JSON to R2 catalog/recipes.json or use Worker ingest cron.",
    youtubeVideoId: youtubeHint,
    received: payload,
  });
}