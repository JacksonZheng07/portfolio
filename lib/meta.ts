import type { Metadata } from "next";
import { site } from "@/lib/site";

/** Title, description, canonical URL and share image for one page. Images are drawn by `npm run assets`. */
export function pageMeta({ path, title, description }: { path: string; title?: string; description: string }): Metadata {
  const full = title ? `${title} — ${site.name}` : `${site.name} — ${site.role}`;
  const image = { url: `/og/${ogName(path)}.png`, width: 1200, height: 630, alt: full };
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: site.name, url: path, title: full, description, images: [image] },
    twitter: { card: "summary_large_image", title: full, description, images: [image.url] },
  };
}

export const ogName = (path: string) => path.replace(/^\/|\/$/g, "").replace(/\//g, "-") || "home";
