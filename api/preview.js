import { getVercelOidcToken } from "@vercel/oidc";
import process from "node:process";

const target =
  "https://daily-work-git-feature-authentication-tijanas-projects-d3ef5493.vercel.app";
const routes =
  /^(?:auth\/(?:register|login|logout|me)|entries(?:\/[a-f0-9]{24})?|stats)$/i;

function unavailable(status) {
  return Response.json(
    { success: false, error: "Preview API unavailable" },
    { status, headers: { "cache-control": "private, no-store" } },
  );
}

// The project identity is server-only. Never send arbitrary cookies or headers upstream.
export default {
  /** @param {Request} request */
  async fetch(request) {
    if (
      process.env.VERCEL_ENV !== "preview" ||
      process.env.PREVIEW_API_ORIGIN !== target
    )
      return unavailable(404);
    const url = new URL(request.url);
    const path =
      url.pathname === "/api/preview"
        ? url.searchParams.get("dwPath")
        : url.pathname.slice(5);
    if (!path || !routes.test(path)) return unavailable(404);
    const upstream = new URL("/api/" + path, target);
    for (const name of ["date", "month", "year", "sort", "limit"]) {
      const value = url.searchParams.get(name);
      if (value !== null) upstream.searchParams.set(name, value);
    }
    const headers = new Headers();
    for (const name of [
      "origin",
      "content-type",
      "access-control-request-method",
      "access-control-request-headers",
    ]) {
      const value = request.headers.get(name);
      if (value) headers.set(name, value);
    }
    const cookie = request.headers
      .get("cookie")
      ?.split(/;\s*/)
      .find((item) => /^__Host-dailywork=[a-f0-9]{64}$/.test(item));
    if (cookie) headers.set("cookie", cookie);
    try {
      const token = await getVercelOidcToken();
      if (!token) return unavailable(502);
      headers.set("x-vercel-trusted-oidc-idp-token", token);
      const response = await fetch(upstream, {
        method: request.method,
        headers,
        body: request.body ? await request.arrayBuffer() : undefined,
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(16000),
      });
      // The API intentionally returns an empty body for denied preflights.
      if (request.method === "OPTIONS" && response.status === 403) {
        return new Response(null, {
          status: 403,
          headers: { "cache-control": "private, no-store" },
        });
      }
      if (
        response.status !== 204 &&
        !response.headers.get("content-type")?.startsWith("application/json")
      )
        return unavailable(502);
      const outgoing = new Headers({ "cache-control": "private, no-store" });
      for (const name of [
        "content-type",
        "retry-after",
        "vary",
        "access-control-allow-origin",
        "access-control-allow-credentials",
        "access-control-allow-methods",
        "access-control-allow-headers",
      ]) {
        const value = response.headers.get(name);
        if (value) outgoing.set(name, value);
      }
      for (const value of response.headers.getSetCookie()) {
        if (value.startsWith("__Host-dailywork="))
          outgoing.append("set-cookie", value);
      }
      return new Response(response.body, {
        status: response.status,
        headers: outgoing,
      });
    } catch {
      return unavailable(502);
    }
  },
};
