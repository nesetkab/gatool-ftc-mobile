// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "./index";

const site = "https://gatool.example.dev";
const env = { ASSETS: { fetch: vi.fn(async () => new Response("app")) } };
const call = (path, init) => worker.fetch(new Request(site + path, init), env);

describe("cloudflare worker", () => {
  let upstream;
  beforeEach(() => {
    upstream = vi.fn(async () => Response.json({ ok: true }, { headers: { "set-cookie": "a=b" } }));
    vi.stubGlobal("fetch", upstream);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("serves the app for normal pages", async () => {
    expect(await (await call("/announce")).text()).toBe("app");
    expect(upstream).not.toHaveBeenCalled();
  });

  it("passes event data through and drops cookies", async () => {
    const response = await call("/__gatool_api/ftc/v2/2026/teams?eventCode=USUTSAQ", {
      headers: { cookie: "secret=1" },
    });
    expect(await response.json()).toEqual({ ok: true });
    expect(response.headers.get("set-cookie")).toBeNull();
    const [url, init] = upstream.mock.calls[0];
    expect(url).toBe("https://api.gatool.org/ftc/v2/2026/teams?eventCode=USUTSAQ");
    expect(init.headers).toEqual({ accept: "application/json" });
  });

  it("allows the batch award lookup", async () => {
    const response = await call("/__gatool_api/ftc/v2/2026/queryAwards", {
      method: "POST",
      headers: { "content-type": "application/json", origin: site },
      body: '{"teams":[5026]}',
    });
    expect(response.status).toBe(200);
    expect(upstream.mock.calls[0][1].body).toBe('{"teams":[5026]}');
  });

  it.each([
    ["logins", "/__gatool_api/v3/auth/me", {}],
    ["tokens", "/__gatool_api/ftc/v2/2026/events", { headers: { authorization: "Bearer x" } }],
    ["writes", "/__gatool_api/ftc/v2/team/5026/updates", { method: "PUT", body: "{}" }],
    ["other sites", "/__gatool_api/ftc/v2/2026/events", { headers: { origin: "https://evil.example" } }],
    ["paths outside the api", "/__gatool_api/swagger", {}],
  ])("blocks %s", async (_name, path, init) => {
    expect((await call(path, init)).status).toBe(403);
    expect(upstream).not.toHaveBeenCalled();
  });
});
