import { NextResponse } from "next/server";

/**
 * Stub for future recipe ingestion (Wikipedia, TheMealDB, curated JSON).
 * Pass ?youtube=1 to attempt YouTube search when YOUTUBE_API_KEY is set.
 */
export async function POST(request: Request) {
  const payload = await request.json().catch(() => ({}));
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
    message: "Ingestion not enabled in MVP. Add workers or cron to populate recipes.",
    youtubeVideoId: youtubeHint,
    received: payload,
  });
}