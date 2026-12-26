import { isAllowedPreviewRequest } from "../scripts/preview-proxy.mjs";

const API = "https://api.gatool.org";
const PREFIX = "/__gatool_api";
// Everyone in the crowd can refresh at once. The gatool API sees one request.
const CACHE_SECONDS = 15;

/**
 * Serves the built app and passes read-only event data from the gatool API.
 * That API only answers browsers on gatool.org, so a copy hosted anywhere else
 * needs this. Logins, cookies and writes are never forwarded.
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith(`${PREFIX}/`)) return env.ASSETS.fetch(request);

    const allowed = isAllowedPreviewRequest({
      method: request.method,
      url: url.pathname + url.search,
      headers: {
        host: url.host,
        origin: request.headers.get("origin"),
        authorization: request.headers.get("authorization"),
        "content-type": request.headers.get("content-type"),
      },
    });
    if (!allowed) return new Response("Only read-only event data is available here.", { status: 403 });

    const isPost = request.method === "POST";
    const upstream = await fetch(API + url.pathname.slice(PREFIX.length) + url.search, {
      method: request.method,
      headers: { accept: "application/json", ...(isPost && { "content-type": "application/json" }) },
      body: isPost ? await request.text() : undefined,
      cf: isPost ? undefined : { cacheEverything: true, cacheTtlByStatus: { "200-299": CACHE_SECONDS } },
    });
    const response = new Response(upstream.body, upstream);
    response.headers.delete("set-cookie");
    return response;
  },
};
