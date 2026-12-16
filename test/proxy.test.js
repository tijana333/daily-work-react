import { Buffer } from "node:buffer";
import test from "node:test";
import assert from "node:assert/strict";
import process from "node:process";

test("Vercel rewrites isolate Preview and keep the API ahead of the SPA fallback", async (t) => {
  const saved = process.env;
  process.env = { ...saved };
  t.after(() => {
    process.env = saved;
  });
  const preview =
    "https://daily-work-git-feature-authentication-tijanas-projects-d3ef5493.vercel.app";
  const production = "https://daily-work-backend.vercel.app";
  let n = 0;
  async function routes(environment, origin) {
    process.env.VERCEL_ENV = environment;
    process.env.PREVIEW_API_ORIGIN = origin;
    return (await import("../vercel.ts?case=" + ++n)).config.rewrites;
  }
  for (const unsafe of [
    "",
    production,
    preview.replace("authentication", "other"),
    preview + ".example.org",
    preview + "/other",
    "http://localhost",
  ])
    await assert.rejects(routes("preview", unsafe), /PREVIEW_API_ORIGIN/);
  await assert.rejects(routes("unknown", preview), /PREVIEW_API_ORIGIN/);
  assert.deepEqual(await routes("preview", preview), [
    { source: "/api/:path*", destination: "/api/preview?dwPath=:path*" },
    { source: "/(.*)", destination: "/index.html" },
  ]);
  assert.equal(
    (await routes("production", preview))[0].destination,
    production + "/api/:path*",
  );
});

test("Preview forwards application cookies only and preserves denied preflights", async (t) => {
  const proxy = (await import("../api/preview.js")).default;
  const saved = process.env;
  const target =
    "https://daily-work-git-feature-authentication-tijanas-projects-d3ef5493.vercel.app";
  const token =
    "test." +
    Buffer.from(
      JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }),
    ).toString("base64url") +
    ".test";
  process.env = {
    ...saved,
    VERCEL_ENV: "preview",
    PREVIEW_API_ORIGIN: target,
    VERCEL_OIDC_TOKEN: token,
  };
  t.after(() => {
    process.env = saved;
  });
  const session = "__Host-dailywork=" + "a".repeat(64);
  const mock = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 403 }),
  );
  const res = await proxy.fetch(
    new Request("https://frontend.example/api/preview?dwPath=auth%2Flogin", {
      method: "OPTIONS",
      headers: {
        origin: "https://other.example",
        cookie: "unrelated=1; " + session,
      },
    }),
  );
  assert.equal(res.status, 403);
  assert.equal(res.headers.get("access-control-allow-origin"), null);
  const [url, options] = mock.mock.calls[0].arguments;
  assert.equal(url.href, target + "/api/auth/login");
  assert.equal(options.headers.get("cookie"), session);
  assert.equal(options.headers.get("origin"), "https://other.example");
  assert.equal(options.redirect, "error");
  assert.equal(options.headers.get("x-vercel-trusted-oidc-idp-token"), token);
});
