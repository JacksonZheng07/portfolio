import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Label, Lead, Screen, Ship, d, wrap } from "@/components/ui";
import { projects } from "@/lib/projects";

export const metadata: Metadata = { title: "Projects" };

const latest = projects[0];
const h = (slug: string) => (slug === "pystruct" ? 1116 : 1000);

export default function Projects() {
  return (
    <>
      <header className={`${wrap} pb-10 pt-16 md:pb-14 md:pt-24`}>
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
        The porthole: scrolling opens a porthole onto the latest project, then its caption surfaces. Effects pins it and
        drives the opening; without JS or with reduced motion it simply shows open.
      */}
      <section data-porthole className="porthole">
        <div className="porthole-stage relative flex items-center justify-center px-4">
          <div data-porthole-frame className="relative aspect-[16/10] w-[min(1100px,100%,calc((100svh-120px)*1.6))] overflow-hidden rounded-[18px] bg-ink">
            <Image
              data-porthole-img
              src={latest.shot!}
              alt={`${latest.name} screenshot`}
              fill
              sizes="(min-width: 1100px) 1100px, 100vw"
              className="object-cover object-top"
            />
            <div data-porthole-caption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/80 to-transparent p-6 pt-28 text-white md:p-10 md:pt-44">
              <p className="font-mono text-xs uppercase tracking-wider text-accent">Latest port · {latest.kind}</p>
              <Link href={`/projects/${latest.slug}/`} className="group mt-2 inline-flex items-baseline gap-3">
                <span className="text-4xl font-extrabold tracking-[-0.04em] md:text-6xl">{latest.name}</span>
                <span className="text-[15px] font-semibold text-accent transition-transform group-hover:translate-x-1">Read the case study →</span>
              </Link>
            </div>
          </div>
          {/* The rim, sized by Effects to the opening; it fades as the porthole clears the frame. */}
          <div data-porthole-rim aria-hidden="true" className="porthole-rim pointer-events-none absolute left-1/2 top-1/2 rounded-full border-[10px] border-ink">
            <span className="absolute inset-1 rounded-full border border-dashed border-white/40" />
          </div>
        </div>
      </section>

      {/*
        The arc: project titles bend along a curve like the rim of a ship's wheel beside that project's shot. Wheel, drag,
        arrow keys or Tab turn it; the active title fills orange as a timer and the wheel turns on by itself until you
        take the helm. Effects places the titles; the inline styles are the resting layout before it runs.
      */}
      <section data-arc aria-label="Projects" className={`${wrap} pb-24 pt-10`}>
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-16">
          <div className="grid">
            {projects.map((p, i) => (
              <div key={p.slug} data-arc-pane aria-hidden={i !== 0 || undefined} className={`arc-pane [grid-area:1/1] ${i === 0 ? "on" : ""}`}>
                {p.shot ? (
                  <Screen src={p.shot} alt={`${p.name} screenshot`} url={p.live} h={h(p.slug)} loading={i < 2 ? "eager" : "lazy"} className="aspect-[16/10.8]" />
                ) : (
                  <div className="lamp relative flex aspect-[16/10.8] flex-col justify-end overflow-hidden rounded-lg bg-ink p-8 text-white">
                    {/* Sea-chart grid */}
                    <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.06)_1px,transparent_1px)] bg-[size:40px_40px]" />
                    <svg aria-hidden="true" viewBox="0 0 48 48" className="absolute right-8 top-8 size-14 text-white/30" fill="none" stroke="currentColor">
                      <circle cx="24" cy="24" r="20" />
                      <path d="M24 6l4 18-4 18-4-18z" fill="currentColor" stroke="none" />
                      <path d="M24 4v4M24 40v4M4 24h4M40 24h4" />
                    </svg>
                    <p className="relative font-mono text-xs uppercase tracking-wider text-accent">Team project</p>
                    <p className="relative mt-2 text-4xl font-extrabold tracking-[-0.04em] md:text-5xl">{p.name}</p>
                    <ul className="relative mt-5 flex flex-wrap gap-2">
                      {p.skills.slice(0, 4).map((s) => (
                        <li key={s} className="rounded-full bg-white/10 px-3 py-1 text-[13px] text-white/80">{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <p className="mt-6 font-mono text-xs uppercase tracking-wider text-accent">No. {String(i + 1).padStart(2, "0")} · {p.kind} · {p.year}</p>
                <p className="mt-2 leading-relaxed text-body md:text-lg">
                  <Lead text={p.tagline} className="text-ink" />
                </p>
              </div>
            ))}
          </div>

          <div data-arc-list className="relative h-[110px] cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing md:h-[540px] md:touch-none md:overflow-visible">
            {/* The ship marks the helm: the slot the active title turns into. */}
            <span aria-hidden="true" className="absolute left-[198px] top-1/2 hidden size-8 -translate-y-1/2 md:block">
              <Ship className="size-8" />
            </span>
            <span aria-hidden="true" className="absolute bottom-1 left-1/2 h-3 w-px bg-accent md:hidden" />
            <ol>
              {projects.map((p, i) => (
                <li
                  key={p.slug}
                  data-arc-item
                  className={`absolute left-1/2 top-1/2 whitespace-nowrap md:left-14 ${i === 0 ? "on" : ""}`}
                  style={{ transform: `translate(${198 - 22 * i * i}px, calc(-50% + ${i * 76}px))`, opacity: Math.max(0, 1 - i * 0.35) }}
                >
                  <Link href={`/projects/${p.slug}/`} data-arc-link aria-current={i === 0 ? "true" : undefined} className="arc-title block text-3xl font-extrabold tracking-[-0.04em] md:text-5xl" draggable={false}>
                    {p.name}
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
