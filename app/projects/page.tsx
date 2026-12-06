import type { Metadata } from "next";
import Link from "next/link";
import { Arrow, Label, Lead, Screen, d, wrap } from "@/components/ui";
import { projects } from "@/lib/projects";

export const metadata: Metadata = { title: "Projects" };

const shipped = projects.filter((p) => p.shot);
const team = projects.filter((p) => !p.shot);

export default function Projects() {
  return (
    <>
      <header className={`${wrap} pb-14 pt-16 md:pt-24`}>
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

      {/* The deck: each card pins below the nav and the next slides over it, leaving its log strip showing; covered cards heel and dim. */}
      <section
        data-stack
        className={`${wrap} grid gap-6 md:gap-10 md:pb-[10vh]`}
      >
        {shipped.map((p, i) => (
          <div
            key={p.slug}
            className="md:sticky"
            style={{ top: `${96 + i * 44}px` }}
          >
            <Link
              href={`/projects/${p.slug}/`}
              data-reveal
              data-stack-card
              className={`group grid origin-top grid-rows-[auto_1fr] items-center gap-x-10 gap-y-8 overflow-hidden rounded-3xl p-8 pt-0 shadow-[0_-20px_60px_-30px_rgb(0_0_0/0.35)] md:min-h-[520px] md:grid-cols-2 md:p-12 md:pt-0 ${i % 2 ? "lamp bg-ink text-white" : "bg-white ring-1 ring-line"}`}
            >
              {/* Log strip: the part of the card that stays visible once the next one covers it. */}
              <div aria-hidden="true" className={`col-span-full -mx-8 flex h-11 items-center gap-3 border-b px-8 font-mono text-xs uppercase tracking-wider md:-mx-12 md:px-12 ${i % 2 ? "border-white/10 text-white/60" : "border-line text-body"}`}>
                <svg viewBox="0 0 16 16" aria-hidden="true" className="pennant size-4 shrink-0 text-accent">
                  <path d="M3 1v14" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M3.5 2h10l-3 3.5 3 3.5h-10z" fill="currentColor" />
                </svg>
                <span className="text-accent">No. 0{i + 1}</span>
                <span className={i % 2 ? "text-white" : "text-ink"}>{p.name}</span>
                <span aria-hidden="true" className={`h-px flex-1 border-t border-dashed ${i % 2 ? "border-white/20" : "border-ink/20"}`} />
                <span>{p.year}</span>
              </div>
              <div className={i % 2 ? "md:order-2" : ""}>
                <p
                  className={`text-xs font-semibold uppercase tracking-[0.14em] ${i % 2 ? "text-white/60" : "text-body"}`}
                >
                  {p.kind} · {p.year}
                </p>
                <h2 className="mt-2 text-4xl font-extrabold tracking-[-0.04em] md:text-5xl">
                  {p.name}
                </h2>
                <p
                  className={`mt-4 max-w-md text-lg leading-relaxed ${i % 2 ? "text-white/70" : "text-body"}`}
                >
                  <Lead text={p.tagline} className={i % 2 ? "text-white" : "text-ink"} />
                </p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {p.tags.slice(0, 2).map((t) => (
                    <li
                      key={t.label}
                      className={`rounded-full px-3 py-1 text-[13px] ${i % 2 ? "bg-white/10 text-white/80" : "bg-paper text-body"}`}
                    >
                      <span
                        className={`font-bold ${i % 2 ? "text-white" : "text-ink"}`}
                      >
                        {t.value}
                      </span>{" "}
                      {t.label}
                    </li>
                  ))}
                </ul>
                <span className="mt-7 inline-block text-[15px] font-semibold text-accent">
                  Read the case study
                  <Arrow />
                </span>
              </div>
              <Screen
                src={p.shot!}
                alt={`${p.name} screenshot`}
                caption={`Fig ${i + 1}.0 · ${p.name}`}
                h={p.slug === "pystruct" ? 1116 : 1000}
                className="transition-transform duration-700 ease-out-quint group-hover:scale-[1.02]"
              />
            </Link>
          </div>
        ))}
      </section>

      <section className={`${wrap} pt-20`}>
        <h2
          data-reveal
          className="text-2xl font-extrabold uppercase tracking-[-0.03em]"
        >
          Team projects
        </h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {team.map((p, i) => (
            <Link
              key={p.slug}
              href={`/projects/${p.slug}/`}
              data-reveal
              style={d(i * 80)}
              className="group rounded-3xl bg-white p-8 ring-1 ring-line transition-all duration-300 hover:-translate-y-1 hover:ring-ink"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-body">
                {p.year} · {p.skills.slice(0, 3).join(" · ")}
              </p>
              <h3 className="mt-2 text-2xl font-extrabold tracking-[-0.03em]">
                {p.name}
              </h3>
              <p className="mt-3 leading-relaxed text-body"><Lead text={p.tagline} className="text-ink" /></p>
              <span className="mt-5 inline-block text-[15px] font-semibold text-accent">
                Read more
                <Arrow />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
