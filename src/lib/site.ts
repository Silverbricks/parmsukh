/** Public base URL for canonical links, the sitemap and structured data. Uses APP_URL; never request headers. */
export function siteUrl() {
  return (process.env.APP_URL ?? "").trim().replace(/\/+$/, "") || "http://localhost:3000";
}
