import type { Metadata } from "next";
import Link from "next/link";
import { Arrow, Label, Lead, Screen, Ship, d, wrap } from "@/components/ui";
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

      {/* The ledger: one entry per project. The ship sails to the entry you're reading and the chart on the right follows it. */}
      <section data-ledger className={`${wrap} grid gap-12 pb-10 md:grid-cols-[1.1fr_1fr] md:gap-16`}>
        <ol className="relative self-start border-t border-line md:mb-[20vh]">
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
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-body md:pl-[4.5rem]">{p.kind}</p>

                {/* On phones the chart has no room, so each entry carries its own. */}
                <div className="md:hidden">
                  <p className="mt-4 leading-relaxed text-body">
                    <Lead text={p.tagline} className="text-ink" />
                  </p>
                  {p.shot && <Screen src={p.shot} alt={`${p.name} screenshot`} h={h(p.slug)} loading="lazy" className="mt-5" />}
                </div>
              </Link>
            </li>
          ))}
        </ol>

        {/* The chart: decorative here, since every entry is a link with its own text. */}
        <div aria-hidden="true" className="hidden self-start md:sticky md:top-28 md:grid">
          {projects.map((p, i) => (
            <div
              key={p.slug}
              data-ledger-chart
              className={`[grid-area:1/1] transition-[opacity,translate] duration-500 ease-out-quint motion-reduce:transition-none ${i === 0 ? "on" : ""} [&:not(.on)]:pointer-events-none [&:not(.on)]:translate-y-3 [&:not(.on)]:opacity-0`}
            >
              {p.shot ? (
                <Screen src={p.shot} alt="" url={p.live} h={h(p.slug)} loading="lazy" />
              ) : (
                <div className="lamp relative flex aspect-[16/10] flex-col justify-end overflow-hidden rounded-lg bg-ink p-8 text-white">
                  {/* Sea-chart grid */}
                  <div className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.06)_1px,transparent_1px)] bg-[size:40px_40px]" />
                  <p className="relative font-mono text-xs uppercase tracking-wider text-accent">Team project · {p.year}</p>
                  <p className="relative mt-2 text-4xl font-extrabold tracking-[-0.04em]">{p.name}</p>
                  <ul className="relative mt-5 flex flex-wrap gap-2">
                    {p.skills.slice(0, 4).map((s) => (
                      <li key={s} className="rounded-full bg-white/10 px-3 py-1 text-[13px] text-white/80">{s}</li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="mt-6 text-lg leading-relaxed text-body">
                <Lead text={p.tagline} className="text-ink" />
              </p>
              <p className="mt-4 text-[15px] font-semibold text-accent">
                Read the case study
                <Arrow />
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
