// Vercel evaluates this at build time. Never default a preview to production.
const production = "https://daily-work-backend.vercel.app";
const preview = process.env.PREVIEW_API_ORIGIN ?? "";
const isProduction = process.env.VERCEL_ENV === "production";

const authenticationPreview =
  "https://daily-work-git-feature-authentication-tijanas-projects-d3ef5493.vercel.app";

if (
  !isProduction &&
  (process.env.VERCEL_ENV !== "preview" || preview !== authenticationPreview)
) {
  throw new Error(
    "Set PREVIEW_API_ORIGIN to the isolated Daily Work backend preview origin.",
  );
}

const api = isProduction ? production : preview;
export const config = {
  rewrites: [
    { source: "/api/:path*", destination: api + "/api/:path*" },
    { source: "/(.*)", destination: "/index.html" },
  ],
};
