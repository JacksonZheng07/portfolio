import aftercare from "@/content/projects/aftercare.json";
import dealwire from "@/content/projects/dealwire.json";
import emptyneu from "@/content/projects/emptyneu.json";
import hermit from "@/content/projects/hermit.json";
import impactTrails from "@/content/projects/impact-trails.json";
import l3 from "@/content/projects/l3.json";
import pystruct from "@/content/projects/pystruct.json";
import skyprint from "@/content/projects/skyprint.json";
import sprouted from "@/content/projects/sprouted.json";
import { cases, coldCases } from "@/lib/cases";

// The project write-ups also hold private notes (notion links, evidence, follow-ups); only these fields are rendered.
type Raw = {
  slug: string;
  name: string;
  tagline: string;
  start: string;
  end: string;
  skills: string[];
  repo?: string;
  overview: string;
  contributions: string[];
  technical: { area: string; points: string[] }[];
  architecture: string[];
  timeline: { date: string; what: string; how: string }[];
};

export type Project = Raw & { kind: string; year: string; shot?: string; live?: string; lab?: { id: string; title: string }; tags: { value: string; label: string }[] };

const raw = [dealwire, hermit, pystruct, l3, impactTrails, skyprint, aftercare, emptyneu, sprouted] as Raw[];

/** Projects whose core idea can be tried at /lab/. */
const labs: Record<string, { id: string; title: string }> = {
  dealwire: { id: "load", title: "a cache under load" },
  hermit: { id: "rooms", title: "matching rooms to a business" },
  pystruct: { id: "language", title: "stepping through a program" },
};

export const projects: Project[] = raw.map((p) => {
  const c = cases.find((c) => c.slug === p.slug);
  const cold = coldCases.find((c) => c.project === p.name);
  return {
    ...p,
    kind: c?.kind ?? "Team project",
    year: p.start.slice(0, 4),
    shot: c?.shot,
    live: c?.live,
    lab: labs[p.slug],
    repo: c?.repo ?? cold?.repo ?? p.repo,
    tags: c?.tags ?? [],
  };
});

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
