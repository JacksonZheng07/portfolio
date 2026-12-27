import { projects } from "@/lib/projects";
import { site } from "@/lib/site";

/** Every page on the site: the sitemap, share images and page metadata all read this list. */
export const pages = [
  { path: "/", title: "", description: site.description },
  { path: "/projects/", title: "Projects", description: "Backend systems, a language runtime, a Bitcoin risk engine and hackathon winners by Jackson Zheng, each with how it works." },
  { path: "/lab/", title: "The lab", description: "Three experiments that run in your browser: a cache under load, matching rooms to a business, and a language you can step through." },
  { path: "/experience/", title: "Experience", description: "Where Jackson Zheng has worked and what came of it: Dealwire now, Klaviyo and IBM next, plus coursework at Northeastern." },
  { path: "/resume/", title: "Résumé", description: "Jackson Zheng's résumé: experience, projects, skills and education on one page, with a PDF to download." },
  { path: "/story/", title: "My story", description: "Jackson Zheng's story as a scroll-driven graphic novel, from New York to Northeastern to Dealwire." },
  ...projects.map((p) => ({ path: `/projects/${p.slug}/`, title: p.name, description: p.tagline })),
];

export const page = (path: string) => pages.find((p) => p.path === path)!;
