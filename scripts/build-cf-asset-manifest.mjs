/**
 * Build a Cloudflare Workers asset manifest (BLAKE3, same as wrangler).
 */
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { createBLAKE3 } from "hash-wasm";

const ASSETS_IGNORE = [".assetsignore", "_worker.js", "_worker.js/"];

function normalizeFilePath(relativeFilepath) {
  const p = relativeFilepath.replaceAll("\\", "/");
  return p.startsWith("/") ? p : `/${p}`;
}

async function createFileHasher() {
  const hasher = await createBLAKE3();
  return function hashFile(filepath) {
    const base64Contents = fs.readFileSync(filepath).toString("base64");
    const extension = path.extname(filepath).substring(1);
    return hasher.init().update(base64Contents).update(extension).digest("hex").slice(0, 32);
  };
}

function shouldIgnore(relativeFilepath) {
  const norm = relativeFilepath.replaceAll("\\", "/");
  if (norm === "_worker.js" || norm.startsWith("_worker.js/")) return true;
  return false;
}

export async function buildAssetManifest(dir) {
  const hashFile = await createFileHasher();
  const manifest = {};
  async function walk(relDir = "") {
    const abs = path.join(dir, relDir);
    const entries = await fsp.readdir(abs, { withFileTypes: true });
    for (const ent of entries) {
      const rel = path.join(relDir, ent.name).replaceAll("\\", "/");
      if (ent.isDirectory()) {
        if (shouldIgnore(rel)) continue;
        await walk(rel);
      } else if (ent.isFile()) {
        if (shouldIgnore(rel)) continue;
        const filepath = path.join(dir, rel);
        const stat = await fsp.stat(filepath);
        manifest[normalizeFilePath(rel)] = {
          hash: hashFile(filepath),
          size: stat.size,
        };
      }
    }
  }
  await walk();
  return manifest;
}

if (process.argv[1].includes("build-cf-asset-manifest")) {
  const dir = process.argv[2] ?? ".vercel/output/static";
  const manifest = await buildAssetManifest(dir);
  console.log(JSON.stringify(manifest, null, 2));
}