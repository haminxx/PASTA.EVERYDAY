import { NextResponse } from "next/server";
import { listRecipes } from "@/lib/recipes-server";

export const runtime = "edge";

export async function GET() {
  const recipes = await listRecipes();
  return NextResponse.json({ recipes });
}