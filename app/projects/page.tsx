import type { Metadata } from "next";
import Link from "next/link";
import { Label, Lead, Screen, Ship, d, wrap } from "@/components/ui";
import { projects } from "@/lib/projects";

export const metadata: Metadata = { title: "Projects" };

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
        The wheel: project titles are the spokes of a ship's wheel whose hub sits behind that project's shot. Wheel, drag,
        arrow keys or Tab turn it; the active title fills orange over 6s as a timer and the wheel turns on by itself until you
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
            <span aria-hidden="true" className="absolute left-0 top-1/2 hidden size-8 -translate-y-1/2 md:block">
              <Ship className="size-8" />
            </span>
            <span aria-hidden="true" className="absolute bottom-1 left-1/2 h-3 w-px bg-accent md:hidden" />
            <ol>
              {projects.map((p, i) => (
                <li
                  key={p.slug}
                  data-arc-item
                  className={`absolute left-1/2 top-1/2 whitespace-nowrap md:left-14 ${i === 0 ? "on" : ""}`}
                  style={{ transform: `translateY(-50%) translateX(-520px) rotate(${i * 0.17}rad) translateX(520px)`, transformOrigin: "left center", opacity: Math.max(0, 1 - i * 0.35) }}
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
