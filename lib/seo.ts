import type { Metadata } from "next";

/** The live site unless NEXT_PUBLIC_SITE_URL says otherwise (locally: http://localhost:3000 in .env.local). */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.retail.pkapparel.com").replace(/\/+$/, "");

/** Account, cart and checkout pages: useful to visitors, but not for search results. */
export function privatePageMetadata(title: string, path: string): Metadata {
  return { title, alternates: { canonical: path }, robots: { index: false, follow: true } };
}
