/**
 * Split Cloudflare MCP deploy into under-4MB chunks (session, per-bucket upload, worker deploy).
 * Usage: node scripts/generate-cf-deploy-chunks.mjs <step>
 * Steps: session | upload-<i> | worker
 */
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { buildAssetManifest } from "./build-cf-asset-manifest.mjs";

const ACCOUNT_ID = "3dd019878a2a18acdd4b9b721017535a";
const SCRIPT_NAME = "pasta-everyday";
const STATIC_DIR = path.resolve(".vercel/output/static");
const WORKER_DIR = path.join(STATIC_DIR, "_worker.js");
const API_ORIGIN = "https://pasta-everyday-api.wildkid123456.workers.dev";
const step = process.argv[2] ?? "session";

async function readFilesBase64ForKeys(manifest, keys) {
  const files = {};
  for (const key of keys) {
    const rel = key.startsWith("/") ? key.slice(1) : key;
    files[key] = fs.readFileSync(path.join(STATIC_DIR, rel)).toString("base64");
  }
  return files;
}

async function collectWorkerModules(dir, base = "") {
  const out = {};
  const entries = await fsp.readdir(dir, { withFileTypes: true });
  for (const ent of entries) {
    const rel = path.join(base, ent.name).replaceAll("\\", "/");
    const abs = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      Object.assign(out, await collectWorkerModules(abs, rel));
    } else if (ent.isFile() && ent.name.endsWith(".js")) {
      out[rel] = await fsp.readFile(abs, "utf8");
    }
  }
  return out;
}

const manifest = await buildAssetManifest(STATIC_DIR);
const statePath = path.resolve(".vercel/cf-deploy-state.json");

if (step === "session") {
  const fn = `async () => {
    const ACCOUNT_ID = ${JSON.stringify(ACCOUNT_ID)};
    const SCRIPT_NAME = ${JSON.stringify(SCRIPT_NAME)};
    const manifest = ${JSON.stringify(manifest)};
    return cloudflare.request({
      method: 'POST',
      path: '/accounts/' + ACCOUNT_ID + '/workers/scripts/' + SCRIPT_NAME + '/assets-upload-session',
      body: { manifest },
    });
  }`;
  process.stdout.write(fn);
  process.exit(0);
}

const state = JSON.parse(fs.readFileSync(statePath, "utf8"));
const { jwt: initialJwt, buckets } = state;

if (step.startsWith("upload-")) {
  const i = Number(step.slice("upload-".length));
  const bucket = buckets[i];
  if (!bucket?.length) {
    process.stdout.write(`async () => ({ skipped: true, bucket: ${i} });`);
    process.exit(0);
  }
  const fileKeys = bucket.map((hash) => {
    const entry = Object.entries(manifest).find(([, v]) => v.hash === hash);
    if (!entry) throw new Error("hash missing: " + hash);
    return entry[0];
  });
  const filesB64 = await readFilesBase64ForKeys(manifest, fileKeys);
  const fn = `async () => {
    const ACCOUNT_ID = ${JSON.stringify(ACCOUNT_ID)};
    const jwt = ${JSON.stringify(state.jwt)};
    const manifest = ${JSON.stringify(manifest)};
    const bucket = ${JSON.stringify(bucket)};
    const filesB64 = ${JSON.stringify(filesB64)};
    const form = new FormData();
    for (const hash of bucket) {
      const entry = Object.entries(manifest).find(([, v]) => v.hash === hash);
      const [fileKey] = entry;
      form.append(hash, new Blob([filesB64[fileKey]], { type: 'text/plain' }));
    }
    const upload = await cloudflare.request({
      method: 'POST',
      path: '/accounts/' + ACCOUNT_ID + '/workers/assets/upload?base64=true',
      headers: { Authorization: 'Bearer ' + jwt },
      body: form,
    });
    return upload;
  }`;
  process.stdout.write(fn);
  process.exit(0);
}

if (step === "worker") {
  let workerModules = await collectWorkerModules(WORKER_DIR);
  const STATIC_MIME_INJECT =
    'let __u=new URL(e.url);if(__u.pathname.startsWith("/_next/static/")){let __s=await t.ASSETS.fetch(e);if(__s.ok){let __h=new Headers(__s.headers);let __q=__u.pathname.toLowerCase();if(__q.endsWith(".css"))__h.set("content-type","text/css; charset=utf-8");else if(__q.endsWith(".js"))__h.set("content-type","application/javascript; charset=utf-8");else if(__q.endsWith(".mjs"))__h.set("content-type","application/javascript; charset=utf-8");else if(__q.endsWith(".woff2"))__h.set("content-type","font/woff2");else if(__q.endsWith(".woff"))__h.set("content-type","font/woff");else if(__q.endsWith(".json"))__h.set("content-type","application/json; charset=utf-8");return new Response(__s.body,{status:__s.status,headers:__h})}return __s}';
  const API_PROXY_INJECT =
    'if(__u.pathname==="/corbel-api"||__u.pathname.startsWith("/corbel-api/")){let __r=__u.pathname==="/corbel-api"?"":__u.pathname.slice(11);let __p="/api/v1"+__r;let __t=new URL(__p+__u.search,"' +
    API_ORIGIN +
    '");return fetch(__t,{method:e.method,headers:e.headers,body:e.method==="GET"||e.method==="HEAD"?void 0:e.body,redirect:"manual"})}';
  const FETCH_INJECT = STATIC_MIME_INJECT + API_PROXY_INJECT;
  if (workerModules["index.js"]) {
    const entry = workerModules["index.js"];
    const hook = "async fetch(e,t,n){";
    const at = entry.indexOf(hook);
    const insertAt = at + hook.length;
    workerModules["index.js"] =
      entry.slice(0, insertAt) + FETCH_INJECT + entry.slice(insertAt);
  }
  const completionJwt = state.jwt;
  const fn = `async () => {
    const ACCOUNT_ID = ${JSON.stringify(ACCOUNT_ID)};
    const SCRIPT_NAME = ${JSON.stringify(SCRIPT_NAME)};
    const workerModules = ${JSON.stringify(workerModules)};
    const metadata = {
      main_module: 'index.js',
      compatibility_date: '2024-09-23',
      compatibility_flags: ['nodejs_compat'],
      bindings: [
        { type: 'assets', name: 'ASSETS' },
        { type: 'plain_text', name: 'NODE_ENV', text: 'production' },
        { type: 'plain_text', name: 'NEXT_PUBLIC_API_PROXY', text: 'true' },
        { type: 'plain_text', name: 'API_URL', text: 'https://pasta-everyday-api.wildkid123456.workers.dev' },
      ],
      assets: {
        jwt: ${JSON.stringify(completionJwt)},
        config: {
          not_found_handling: 'single-page-application',
          html_handling: 'auto-trailing-slash',
          run_worker_first: true,
        },
      },
    };
    const form = new FormData();
    form.append('metadata', JSON.stringify(metadata));
    for (const [name, source] of Object.entries(workerModules)) {
      form.append(name, new Blob([source], { type: 'application/javascript+module' }), name);
    }
    return cloudflare.request({
      method: 'PUT',
      path: '/accounts/' + ACCOUNT_ID + '/workers/scripts/' + SCRIPT_NAME,
      body: form,
    });
  }`;
  process.stdout.write(fn);
}