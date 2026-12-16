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
