#!/usr/bin/env node
/**
 * Fails if catalog has duplicate youtubeVideoIds or missing media fields.
 * Usage: node scripts/validate-catalog-media.mjs [path/to/catalog.json]
 */
import fs from "node:fs";
import path from "node:path";

const catalogPath =
  process.argv[2] ?? path.resolve("data/catalog.json");

const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
const recipes = catalog.recipes ?? [];
let failed = false;

const ytCounts = new Map();
for (const r of recipes) {
  if (!r.heroImage?.includes("images.unsplash.com")) {
    console.error(`Missing/invalid heroImage for ${r.id}`);
    failed = true;
  }
  if (!r.youtubeVideoId || r.youtubeVideoId.length !== 11) {
    console.error(`Missing/invalid youtubeVideoId for ${r.id}`);
    failed = true;
  }
  ytCounts.set(r.youtubeVideoId, (ytCounts.get(r.youtubeVideoId) ?? 0) + 1);
  for (const step of r.steps ?? []) {
    if (step.imageUrl && step.imageUrl.includes("source.unsplash.com")) {
      console.error(`source.unsplash.com in step for ${r.id}`);
      failed = true;
    }
  }
}

const dupes = [...ytCounts.entries()].filter(([, n]) => n > 1);
if (dupes.length) {
  console.error("Duplicate youtubeVideoId counts:", dupes);
  failed = true;
}

if (failed) process.exit(1);
console.log(`OK: ${recipes.length} recipes, ${ytCounts.size} unique YouTube IDs`);