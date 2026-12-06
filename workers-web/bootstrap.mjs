import worker from "./index.js";

const API = "https://pasta-everyday-api.wildkid123456.workers.dev";

export default {
  fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/v1")) {
      const target = new URL(url.pathname + url.search, API);
      return fetch(new Request(target, request));
    }
    return worker.fetch(request, env, ctx);
  },
};