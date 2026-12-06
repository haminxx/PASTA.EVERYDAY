const API = "https://pasta-everyday-api.wildkid123456.workers.dev";

let pages;
async function getPages(env, ctx) {
  if (!pages) {
    const mod = await import("../.vercel/output/static/_worker.js/index.js");
    pages = mod.default;
  }
  return pages;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/v1")) {
      const target = new URL(url.pathname + url.search, API);
      return fetch(new Request(target, request));
    }
    const handler = await getPages(env, ctx);
    return handler.fetch(request, env, ctx);
  },
};