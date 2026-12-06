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

      {/* The ledger: one entry per project. The ship sails to the entry you're on; with a mouse, that project's shot follows the cursor. */}
      <section data-ledger className={`${wrap} pb-24`}>
        <ol className="relative border-t border-line">
          <span
            data-ledger-ship
            aria-hidden="true"
            className="absolute left-0 top-0 hidden size-8 transition-transform duration-500 ease-out-quint motion-reduce:transition-none md:block"
          >
            <Ship className="size-8" />
          </span>
          {projects.map((p, i) => (
            <li key={p.slug} data-reveal style={d(i * 60)} className="border-b border-line">
              <Link
                href={`/projects/${p.slug}/`}
                data-ledger-row
                className="group block py-6 md:py-8 md:pl-14"
              >
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-sm text-accent">No. {String(i + 1).padStart(2, "0")}</span>
                  <h2 className="text-3xl font-extrabold tracking-[-0.04em] transition-[color,translate] duration-300 ease-out-quint group-hover:text-accent group-[.on]:translate-x-2 group-[.on]:text-accent motion-reduce:group-[.on]:translate-x-0 md:text-5xl">
                    {p.name}
                  </h2>
                  <span aria-hidden="true" className="hidden h-px flex-1 translate-y-[-0.35em] border-t border-dashed border-ink/20 sm:block" />
                  <span className="ml-auto shrink-0 font-mono text-xs uppercase tracking-wider text-body sm:ml-0">{p.year}</span>
                </div>
                <div className="md:pl-[4.5rem]">
                  <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-body">{p.kind}</p>
                  <p className="mt-3 max-w-2xl leading-relaxed text-body">
                    <Lead text={p.tagline} className="text-ink" />
                  </p>
                  {/* Touch screens have no cursor to follow, so the shot sits in the entry. */}
                  {p.shot && <Screen src={p.shot} alt="" h={h(p.slug)} loading="lazy" className="inline-shot mt-5 max-w-xl" />}
                </div>
              </Link>
            </li>
          ))}
        </ol>

        {/* The peek: follows the cursor over the list. Decorative, since every entry is a link with its own text. */}
        <div data-ledger-peek aria-hidden="true" className="peek pointer-events-none fixed left-0 top-0 z-40 grid w-[min(420px,36vw)]">
          {projects.map((p) => (
            <div key={p.slug} data-ledger-chart className="[grid-area:1/1] [&:not(.on)]:invisible">
              {p.shot ? (
                <Screen src={p.shot} alt="" url={p.live} h={h(p.slug)} loading="lazy" />
              ) : (
                <div className="lamp relative flex aspect-[16/10] flex-col justify-end overflow-hidden rounded-lg bg-ink p-6 text-white shadow-2xl">
                  {/* Sea-chart grid */}
                  <div className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.06)_1px,transparent_1px)] bg-[size:32px_32px]" />
                  <p className="relative font-mono text-xs uppercase tracking-wider text-accent">Team project · {p.year}</p>
                  <p className="relative mt-1 text-3xl font-extrabold tracking-[-0.04em]">{p.name}</p>
                  <ul className="relative mt-4 flex flex-wrap gap-2">
                    {p.skills.slice(0, 4).map((s) => (
                      <li key={s} className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/80">{s}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
