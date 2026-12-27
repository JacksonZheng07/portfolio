import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FlowDiagram from "@/components/FlowDiagram";
import PipelineDiagram from "@/components/PipelineDiagram";
import { Arrow, Chevron, Label, Lead, Screen, Ship, d, outline, primary, wrap } from "@/components/ui";
import { pageMeta } from "@/lib/meta";
import { page } from "@/lib/pages";
import { SITE_URL, site } from "@/lib/site";
import { projectBySlug, projects } from "@/lib/projects";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = projectBySlug((await params).slug);
  return p ? pageMeta(page(`/projects/${p.slug}/`)) : {};
}

const allSections = [
  ["1.0", "The problem"],
  ["2.0", "What I built"],
  ["3.0", "How it works"],
  ["4.0", "Build log"],
] as const;
const anchor = (title: string) => title.toLowerCase().replace(/\s+/g, "-");

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section id={anchor(title)} data-reveal className="scroll-mt-24 grid gap-6 border-t border-line py-14 lg:grid-cols-[220px_1fr] lg:gap-12">
      <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-body">
        <span className="mr-3 font-mono tracking-normal text-accent">{n}</span>
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export default async function CaseStudy({ params }: Props) {
  const p = projectBySlug((await params).slug);
  if (!p) notFound();
  const i = projects.indexOf(p);
  const nextUp = projects[(i + 1) % projects.length];
  const sections = allSections.filter(([, title]) => title !== "Build log" || p.timeline.length > 0);
  const work = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: p.name,
    description: p.tagline,
    url: `${SITE_URL}/projects/${p.slug}/`,
    author: { "@type": "Person", name: site.name, url: SITE_URL },
    keywords: p.skills.join(", "),
  };

  return (
    <>
      {/* Section ruler: one tick per section in the left margin on wide screens; the current one stretches out with its label. */}
      <nav data-ruler aria-label="Sections" className="ruler fixed left-6 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-3 min-[1400px]:flex">
        {sections.map(([n, title]) => (
          <a key={n} href={`#${anchor(title)}`} className="group flex items-center gap-3 py-1">
            <span className="h-px w-4 bg-ink/30 transition-all duration-300 group-hover:bg-ink group-[.on]:w-8 group-[.on]:bg-accent" />
            <span className="font-mono text-[11px] text-body opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 group-[.on]:opacity-100">
              {n}
            </span>
            <span className="-ml-1.5 rounded bg-paper/90 px-1.5 font-mono text-[11px] text-body opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              {title}
            </span>
          </a>
        ))}
      </nav>
      <header className={`scallop-bottom -mt-[68px] bg-ink pt-[68px] text-white ${p.shot ? "pb-56 md:pb-72" : "pb-20"}`}>
        <div className={`${wrap} pt-12 md:pt-16`}>
          <Link href="/projects/" className="group inline-flex items-center text-sm font-semibold text-white/60 hover:text-white">
            <span className="mr-2 transition-transform group-hover:-translate-x-0.5">←</span>Back to projects
          </Link>
          <div data-intro className="mt-10">
            <Label light>{p.kind} · {p.year}</Label>
          </div>
          <h1 data-intro style={d(80)} className="mt-5 text-[clamp(2.75rem,9vw,7.5rem)] font-extrabold [overflow-wrap:anywhere] uppercase leading-[0.88] tracking-[-0.05em]">
            {p.name}
            <span className="text-accent">.</span>
          </h1>
          <p data-intro style={d(160)} className="mt-6 max-w-2xl text-lg leading-relaxed text-white/60 md:text-xl"><Lead text={p.tagline} className="text-white" /></p>
          <div data-intro style={d(240)} className="mt-8 flex flex-wrap items-center gap-3">
            {p.live && (
              <a href={p.live} target="_blank" rel="noreferrer" className={primary}>
                Live site
                <Arrow />
              </a>
            )}
            {p.repo && (
              <a href={p.repo} target="_blank" rel="noreferrer" className={`${outline} ring-white/25 hover:bg-white/10`}>
                Source<Chevron />
              </a>
            )}
          </div>
          <p data-intro style={d(280)} className="mt-6 font-mono text-xs text-white/60">
            Built with {p.skills.join(" · ")}
          </p>
        </div>
      </header>

      <div className={wrap}>
        {p.shot && (
          <div data-intro style={d(320)} className="relative -mt-44 md:-mt-60">
            <Screen src={p.shot} alt={`${p.name} screenshot`} url={p.live} h={p.slug === "pystruct" ? 1116 : 1000} className="mx-auto max-w-5xl" />
          </div>
        )}

        {p.tags.length > 0 && (
          <dl className="mx-auto mt-14 grid max-w-5xl gap-px overflow-hidden rounded-2xl bg-line ring-1 ring-line sm:grid-cols-3">
            {p.tags.slice(0, 3).map((t, k) => (
              <div key={t.label} data-reveal style={d(k * 80)} className="flex flex-col-reverse bg-white p-6">
                <dt className="mt-1 text-[15px] text-body">{t.label}</dt>
                <dd className="text-3xl font-extrabold tracking-[-0.03em] text-accent">{t.value}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mx-auto mt-16 max-w-5xl">
          <Section n="1.0" title="The problem">
            <p className="text-xl leading-relaxed">{p.overview}</p>
          </Section>

          <Section n="2.0" title="What I built">
            <ol className="grid gap-4">
              {p.contributions.map((c, k) => (
                <li key={c} className="flex gap-5 text-[17px] leading-relaxed">
                  <span className="mt-0.5 font-mono text-sm text-accent">{String(k + 1).padStart(2, "0")}</span>
                  {c}
                </li>
              ))}
            </ol>
          </Section>

          <Section n="3.0" title="How it works">
            {p.slug === "dealwire" ? (
              <div tabIndex={0} role="group" aria-label="Data flow diagram" className="overflow-x-auto rounded-2xl bg-white ring-1 ring-line"><PipelineDiagram /></div>
            ) : (
              <FlowDiagram steps={p.architecture} title={p.name} />
            )}
            {p.lab && (
              <Link href={`/lab/#${p.lab.id}`} className="group mt-4 flex items-center justify-between gap-6 rounded-2xl bg-ink p-6 font-bold text-white hover:bg-accent hover:text-ink">
                Try it in the lab: {p.lab.title}
                <Arrow />
              </Link>
            )}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {p.technical.map((t) => (
                <div key={t.area} className="rounded-2xl bg-white p-6 ring-1 ring-line">
                  <h3 className="font-extrabold">{t.area}</h3>
                  <ul className="mt-3 grid gap-1.5 text-[15px] text-body">
                    {t.points.map((pt) => (
                      <li key={pt} className="flex gap-2.5">
                        <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-accent" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Section>

          {p.timeline.length > 0 && (
          <Section n="4.0" title="Build log">
            <ol data-timeline className="relative">
              <span aria-hidden="true" className="absolute bottom-2 left-[5px] top-2 w-px bg-line" />
              <span data-fill aria-hidden="true" className="absolute bottom-2 left-[5px] top-2 w-px origin-top scale-y-0 bg-accent" />
              {p.timeline.map((t) => (
                <li key={t.date + t.what} className="relative pb-8 pl-9 last:pb-0">
                  <span aria-hidden="true" className="absolute left-0 top-1.5 size-[11px] rounded-full border-2 border-accent bg-paper" />
                  <p className="font-mono text-xs text-body">{t.date}</p>
                  <p className="mt-1 font-bold">{t.what}</p>
                  <p className="mt-1 text-[15px] leading-relaxed text-body">{t.how}</p>
                </li>
              ))}
            </ol>
          </Section>
          )}
        </div>

        <Link href={`/projects/${nextUp.slug}/`} className="group mx-auto mt-6 flex max-w-5xl items-center justify-between gap-6 rounded-3xl bg-white p-8 ring-1 ring-line transition-colors hover:bg-ink hover:text-white md:p-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-body group-hover:text-white/60">Next project</p>
            <p className="mt-2 text-3xl font-extrabold uppercase tracking-[-0.04em] md:text-5xl">{nextUp.name}</p>
          </div>
          <span className="text-3xl text-accent transition-transform group-hover:translate-x-1">→</span>
        </Link>

        <nav aria-label="Breadcrumb" className="mx-auto mt-10 max-w-5xl border-t border-line pt-5">
          <ol className="flex items-center gap-2 text-sm text-body">
            <li>
              <Link href="/" aria-label="Home" className="block hover:text-ink">
                <Ship className="size-5" />
              </Link>
            </li>
            <li aria-hidden="true" className="text-line">›</li>
            <li>
              <Link href="/projects/" className="hover:text-ink">Projects</Link>
            </li>
            <li aria-hidden="true" className="text-line">›</li>
            <li aria-current="page" className="text-ink">{p.name}</li>
          </ol>
        </nav>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(work) }} />
    </>
  );
}
