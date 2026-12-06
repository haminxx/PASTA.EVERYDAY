import type { Env } from "./types";

/** JSON blobs and small assets — KV when R2 unavailable, else R2. */
export async function storageGetText(env: Env, key: string): Promise<string | null> {
  if (env.PASTA_BUCKET) {
    try {
      const obj = await env.PASTA_BUCKET.get(key);
      if (!obj) return null;
      return await obj.text();
    } catch {
      /* fall through to KV */
    }
  }
  if (env.PASTA_KV) return env.PASTA_KV.get(key);
  return null;
}

export async function storagePutText(
  env: Env,
  key: string,
  body: string,
  contentType = "application/json"
) {
  if (env.PASTA_BUCKET) {
    try {
      await env.PASTA_BUCKET.put(key, body, {
        httpMetadata: { contentType },
      });
      return;
    } catch {
      /* KV fallback */
    }
  }
  if (env.PASTA_KV) await env.PASTA_KV.put(key, body);
}

export async function storageGetBytes(
  env: Env,
  key: string
): Promise<{ body: ReadableStream; httpMetadata?: { contentType?: string } } | null> {
  if (env.PASTA_BUCKET) {
    try {
      const obj = await env.PASTA_BUCKET.get(key);
      if (!obj) return null;
      const httpMetadata = { contentType: obj.httpMetadata?.contentType };
      return { body: obj.body, httpMetadata };
    } catch {
      /* fall through */
    }
  }
  if (env.PASTA_KV) {
    const b64 = await env.PASTA_KV.get(key, "arrayBuffer");
    if (!b64) return null;
    return {
      body: new ReadableStream({
        start(controller) {
          controller.enqueue(new Uint8Array(b64 as ArrayBuffer));
          controller.close();
        },
      }),
      httpMetadata: { contentType: "image/jpeg" },
    };
  }
  return null;
}

export async function storagePutBytes(
  env: Env,
  key: string,
  bytes: ArrayBuffer,
  contentType: string
) {
  if (env.PASTA_BUCKET) {
    try {
      await env.PASTA_BUCKET.put(key, bytes, {
        httpMetadata: { contentType },
      });
      return;
    } catch {
      /* KV */
    }
  }
  if (env.PASTA_KV) await env.PASTA_KV.put(key, bytes);
}