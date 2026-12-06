/**
 * Same-origin /api/v1 → API worker (static assets served by ASSETS binding).
 */
const API = "https://pasta-everyday-api.wildkid123456.workers.dev";

export default {
  async fetch(request) {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/v1")) {
    const target = new URL(url.pathname + url.search, API);
    return fetch(new Request(target, request));
  }
  return new Response("Not found", { status: 404 });
  },
};