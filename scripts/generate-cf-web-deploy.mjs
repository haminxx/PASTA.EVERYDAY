/**
 * Emits a Cloudflare MCP `execute` snippet that uploads static assets and deploys pasta-everyday (app).
 * Usage: node scripts/generate-cf-web-deploy.mjs > /tmp/cf-web-deploy-fn.txt
 */
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { buildAssetManifest } from "./build-cf-asset-manifest.mjs";

const ACCOUNT_ID = "3dd019878a2a18acdd4b9b721017535a";
const APP_ORIGIN = "https://pasta-everyday.wildkid123456.workers.dev";
const SCRIPT_NAME = "pasta-everyday";
const STATIC_DIR = path.resolve(".vercel/output/static");
const WORKER_DIR = path.join(STATIC_DIR, "_worker.js");
async function readFilesBase64(manifest) {
  const files = {};
  for (const key of Object.keys(manifest)) {
    const rel = key.startsWith("/") ? key.slice(1) : key;
    const fp = path.join(STATIC_DIR, rel);
    files[key] = fs.readFileSync(fp).toString("base64");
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
const filesB64 = await readFilesBase64(manifest);
const API_ORIGIN = "https://pasta-everyday-api.wildkid123456.workers.dev";
const workerModules = await collectWorkerModules(WORKER_DIR);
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
  if (at === -1) {
    throw new Error("Could not find next-on-pages fetch handler in _worker.js/index.js");
  }
  const insertAt = at + hook.length;
  workerModules["index.js"] =
    entry.slice(0, insertAt) + FETCH_INJECT + entry.slice(insertAt);
}

const fn = `async () => {
  const ACCOUNT_ID = ${JSON.stringify(ACCOUNT_ID)};
  const SCRIPT_NAME = ${JSON.stringify(SCRIPT_NAME)};
  const manifest = ${JSON.stringify(manifest)};
  const filesB64 = ${JSON.stringify(filesB64)};
  const workerModules = ${JSON.stringify(workerModules)};

  const session = await cloudflare.request({
    method: 'POST',
    path: '/accounts/' + ACCOUNT_ID + '/workers/scripts/' + SCRIPT_NAME + '/assets-upload-session',
    body: { manifest },
  });
  let jwt = session.result?.jwt;
  const buckets = session.result?.buckets || [];
  if (!jwt) return { step: 'session', error: session };

  async function uploadAll() {
    let completionJwt = jwt;
    for (const bucket of buckets) {
      if (!bucket.length) continue;
      const form = new FormData();
      for (const hash of bucket) {
        const entry = Object.entries(manifest).find(([, v]) => v.hash === hash);
        if (!entry) return { error: 'hash not in manifest', hash };
        const [fileKey] = entry;
        const b64 = filesB64[fileKey];
        if (!b64) return { error: 'missing b64', fileKey };
        form.append(hash, new Blob([b64], { type: 'text/plain' }));
      }
      const upload = await cloudflare.request({
        method: 'POST',
        path: '/accounts/' + ACCOUNT_ID + '/workers/assets/upload?base64=true',
        headers: { Authorization: 'Bearer ' + completionJwt },
        body: form,
      });
      if (upload.result?.jwt) completionJwt = upload.result.jwt;
    }
    return { completionJwt, buckets: buckets.map(b => b.length) };
  }

  const uploadResult = await uploadAll();
  if (uploadResult.error) return { step: 'upload', uploadResult };
  const completionJwt = uploadResult.completionJwt;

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
      jwt: completionJwt,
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

  const deploy = await cloudflare.request({
    method: 'PUT',
    path: '/accounts/' + ACCOUNT_ID + '/workers/scripts/' + SCRIPT_NAME,
    body: form,
  });

  return {
    step: 'done',
    moduleCount: Object.keys(workerModules).length,
    uploadResult,
    deploy: deploy.success,
    errors: deploy.errors,
  };
}`;

process.stdout.write(fn);