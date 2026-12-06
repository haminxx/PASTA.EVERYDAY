import { NextResponse } from "next/server";
import { listRecipes } from "@/lib/recipes-server";

export async function GET() {
  const recipes = await listRecipes();
  return NextResponse.json({ recipes });
}