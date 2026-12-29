/** Return a trusted public origin for links sent in API responses or emails. */
export function getPublicSiteUrl(request: Request): URL | null {
  const configured = process.env.SITE_URL;
  if (!configured && process.env.NODE_ENV === "production") return null;
  try {
    const site = new URL(configured || request.url);
    if (site.protocol !== "https:" && site.hostname !== "localhost") return null;
    return site;
  } catch {
    return null;
  }
}
