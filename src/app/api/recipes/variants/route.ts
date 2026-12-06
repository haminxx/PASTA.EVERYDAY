import { NextResponse } from "next/server";

export const runtime = "edge";

const API_BASE = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "";

export async function POST(request: Request) {
  const body = await request.json();

  if (API_BASE) {
    try {
      const userId = request.headers.get("x-pasta-user-id") ?? "";
      const res = await fetch(`${API_BASE.replace(/\/$/, "")}/api/v1/variants`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(userId ? { "X-Pasta-User-Id": userId } : {}),
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      return NextResponse.json(data, { status: res.status });
    } catch {
      /* fall through */
    }
  }

  return NextResponse.json({ ok: true, mode: "local", variant: body.variant });
}