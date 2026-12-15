// Vercel evaluates this at build time. Never default a preview to production.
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

// Keep both complete destinations visible to Vercel's configuration validator.
export const config = {
  rewrites: [
    isProduction
      ? {
          source: "/api/:path*",
          destination: "https://daily-work-backend.vercel.app/api/:path*",
        }
      : {
          source: "/api/:path*",
          destination: "https://daily-work-git-feature-authentication-tijanas-projects-d3ef5493.vercel.app/api/:path*",
        },
    { source: "/(.*)", destination: "/index.html" },
  ],
};
