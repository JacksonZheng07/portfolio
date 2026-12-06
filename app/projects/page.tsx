import type { Metadata } from "next";
import Link from "next/link";
import { Arrow, Label, Lead, Screen, Ship, d, wrap } from "@/components/ui";
import { projects } from "@/lib/projects";

export const metadata: Metadata = { title: "Projects" };

// Every port window gets the same frame; taller shots are cropped from the bottom.
const h = (slug: string) => (slug === "pystruct" ? 1116 : 1000);
const no = (i: number) => String(i + 1).padStart(2, "0");

export default function Projects() {
  return (
    <>
      <header className={`${wrap} pb-6 pt-16 md:pt-24`}>
        <div data-intro>
          <Label>Projects</Label>
        </div>
        <h1
          data-intro
          style={d(80)}
          className="mt-6 text-[clamp(3rem,8vw,6.5rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.05em]"
        >
          The <span className="text-accent">logbook</span>.
        </h1>
        <p
          data-intro
          style={d(160)}
          className="mt-6 max-w-xl text-lg leading-relaxed text-body md:text-xl"
        >
          Things I&apos;ve built, each with what I did, how it works, and how it
          came together.
        </p>
      </header>

      {/*
        The voyage: a row of ports. On wide screens Effects pins it and turns vertical scroll into sideways sailing;
        everywhere else (phones, reduced motion, no JS) it is a plain swipeable row.
      */}
      <section data-voyage aria-label="Projects" className="voyage">
        <div className="voyage-stage flex flex-col justify-center">
          <ol data-voyage-track role="list" className="voyage-track flex snap-x snap-mandatory items-start gap-6 overflow-x-auto px-[max(1.5rem,calc((100vw-1152px)/2))] pb-4 pt-8 [scrollbar-width:none] md:gap-10">
            {projects.map((p, i) => (
              <li key={p.slug} className="w-[85vw] shrink-0 snap-center md:w-[min(60vw,700px,calc((100svh-360px)*1.5))]">
                <Link href={`/projects/${p.slug}/`} className="group block">
                  <div className="transition-transform duration-500 ease-out-quint group-hover:-translate-y-1.5 motion-reduce:transition-none">
                    {p.shot ? (
                      <Screen src={p.shot} alt="" url={p.live} h={h(p.slug)} loading={i < 2 ? "eager" : "lazy"} className="aspect-[16/10.8]" />
                    ) : (
                      <div aria-hidden="true" className="lamp relative flex aspect-[16/10.8] flex-col justify-end overflow-hidden rounded-lg bg-ink p-8 text-white">
                        {/* Sea-chart grid */}
                        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.06)_1px,transparent_1px)] bg-[size:40px_40px]" />
                        <svg aria-hidden="true" viewBox="0 0 48 48" className="absolute right-8 top-8 size-14 text-white/30" fill="none" stroke="currentColor">
                          <circle cx="24" cy="24" r="20" />
                          <path d="M24 6l4 18-4 18-4-18z" fill="currentColor" stroke="none" />
                          <path d="M24 4v4M24 40v4M4 24h4M40 24h4" />
                        </svg>
                        <p className="relative font-mono text-xs uppercase tracking-wider text-accent">Team project · {p.year}</p>
                        <p className="relative mt-2 text-4xl font-extrabold tracking-[-0.04em] md:text-5xl">{p.name}</p>
                        <ul className="relative mt-4 flex flex-wrap gap-2">
                          {p.skills.slice(0, 4).map((s) => (
                            <li key={s} className="rounded-full bg-white/10 px-3 py-1 text-[13px] text-white/80">{s}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  <div className="mt-5 flex items-baseline gap-3">
                    <span className="font-mono text-sm text-accent">No. {no(i)}</span>
                    <h2 className="text-2xl font-extrabold tracking-[-0.04em] transition-colors group-hover:text-accent md:text-4xl">{p.name}</h2>
                    <span aria-hidden="true" className="h-px flex-1 translate-y-[-0.3em] border-t border-dashed border-ink/20" />
                    <span className="font-mono text-xs uppercase tracking-wider text-body">{p.year}</span>
                  </div>
                  <p className="mt-2 line-clamp-2 max-w-2xl leading-relaxed text-body">
                    <Lead text={p.tagline} className="text-ink" />
                  </p>
                  <span className="mt-3 inline-block text-[15px] font-semibold text-accent">
                    {p.kind}
                    <Arrow />
                  </span>
                </Link>
              </li>
            ))}
          </ol>

          {/* The waterline: the ship sails it as the ports go by. */}
          <div aria-hidden="true" className={`${wrap} w-full pb-6`}>
            <div className="flex items-center gap-4">
              <div className="relative h-8 flex-1">
                <span className="absolute inset-x-0 bottom-1 border-t border-dashed border-ink/25" />
                <span data-voyage-wake className="absolute bottom-1 left-0 w-full origin-left scale-x-0 border-t-2 border-accent" />
                <span data-voyage-ship className="absolute bottom-0 left-0 size-8">
                  <Ship className="size-8" />
                </span>
              </div>
              <p className="w-16 text-right font-mono text-sm text-body">
                <span data-voyage-count className="text-ink">01</span> / {no(projects.length - 1)}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
