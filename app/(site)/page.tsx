import Image from "next/image";
import Link from "next/link";
import PipelineDiagram from "@/components/PipelineDiagram";
import { Arrow, Label, Screen, Sea, d, outline, primary, wrap } from "@/components/ui";
import { cases } from "@/lib/cases";
import { projectBySlug } from "@/lib/projects";
import { site } from "@/lib/site";

const dealwire = cases.find((c) => c.slug === "dealwire")!;
const featured = ["pystruct", "hermit"].map((s) => projectBySlug(s)!);

const roles = [
  { when: "Now · since May 2026", org: "Dealwire", role: "Software Engineering Intern", note: "Gmail sync, the property data layer and a 200+ tool MCP server, in production." },
  { when: "Incoming", org: "Klaviyo", role: "Software Engineering Co-op" },
  { when: "Incoming · Summer 2027", org: "IBM", role: "AI Software Engineer Intern · IBM Z Atlas, Poughkeepsie" },
];

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden">
        <canvas data-waves="ink" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full [mask-image:linear-gradient(to_bottom,transparent_15%,#000_75%)]" />
        <div className={`${wrap} relative grid items-center gap-10 pb-4 pt-10 md:grid-cols-[1.15fr_1fr] md:pt-16`}>
          <div>
            <div data-intro>
              <Label>Software engineer · {site.location}</Label>
            </div>
            <h1 data-intro style={d(80)} className="mt-6 text-[clamp(3.25rem,8vw,7rem)] font-extrabold leading-[0.92] tracking-[-0.05em]">
              Jackson<br />Zheng<span className="text-accent">.</span>
            </h1>
            <p data-intro style={d(160)} className="mt-7 max-w-[32rem] text-xl leading-snug text-ink md:text-2xl">
              I build reliable backends, developer tools, and systems that <span className="font-serif italic">hold up in production</span>.
            </p>
            <p data-intro style={d(200)} className="mt-4 max-w-[32rem] leading-relaxed text-body md:text-lg">
              Computer Science at Northeastern. Engineering data and infrastructure at Dealwire; incoming at Klaviyo and IBM.
            </p>
            <div data-intro style={d(240)} className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/projects/" className={primary}>
                View my work
                <Arrow />
              </Link>
              <Link href="/story/" className={`${outline} ring-ink/20 hover:ring-ink`}>
                Explore my story
                <Arrow />
              </Link>
            </div>
          </div>

          <figure data-intro style={d(300)} className="relative">
            <div className="relative aspect-[5/4] overflow-hidden rounded-[28px] bg-ink shadow-[0_40px_80px_-40px_rgb(0_0_0/0.55)] ring-1 ring-black/5">
              <Image
                src="/shots/helm.webp"
                alt="The wooden ship's wheel of the Coast Guard Cutter Eagle, under full sail against a blue sky"
                fill
                priority
                sizes="(min-width: 768px) 45vw, 100vw"
                className="object-cover object-[49%_62%]"
              />
            </div>
            <figcaption className="mt-3 text-right font-mono text-[11px] text-body">
              USCG Eagle · photo by PO2 Walter Shinn, U.S. Coast Guard (public domain)
            </figcaption>
          </figure>
        </div>
        <Sea />
      </section>

      <section aria-labelledby="work-title" className={`${wrap} py-20 md:py-28`}>
        <div data-reveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <Label n="01">Selected work</Label>
            <h2 id="work-title" className="mt-4 text-4xl font-extrabold leading-[1] tracking-[-0.04em] md:text-6xl">
              Systems, tools, and things I&apos;ve <span className="text-accent">shipped</span>.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-body">Production work and deep side projects, with the numbers and decisions behind them.</p>
          </div>
          <Link href="/projects/" className="group text-[15px] font-semibold hover:text-accent">
            All projects
            <Arrow />
          </Link>
        </div>

        <Link href="/experience/" data-reveal className="lamp group mt-12 block overflow-hidden rounded-3xl bg-ink p-8 text-white transition-transform duration-300 ease-out-quint hover:-translate-y-1 md:p-10">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-white/60">Production · {dealwire.kind} · {dealwire.year}</p>
              <h3 className="mt-3 text-3xl font-extrabold tracking-[-0.04em] md:text-4xl">Dealwire</h3>
              <p className="mt-3 max-w-md leading-relaxed text-white/75">{dealwire.summary}</p>
            </div>
            <dl className="grid grid-cols-2 content-end gap-x-6 gap-y-5">
              {dealwire.tags.map((t) => (
                <div key={t.label} className="flex flex-col-reverse">
                  <dt className="mt-1 text-sm text-white/60">{t.label}</dt>
                  <dd className="text-2xl font-extrabold tracking-[-0.03em] text-accent md:text-3xl">{t.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          {/* Dealwire is private: a sketch of the system stands in for a product screenshot. Too wide to read on phones. */}
          <div className="mt-10 hidden md:block">
            <div className="overflow-hidden rounded-xl bg-white">
              <PipelineDiagram />
            </div>
            <p className="mt-3 font-mono text-[11px] text-white/50">System sketch drawn from the work described; the product is private.</p>
          </div>
          <span className="mt-8 inline-block text-[15px] font-semibold text-accent">
            See the experience
            <Arrow />
          </span>
        </Link>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {featured.map((p, i) => (
            <Link
              key={p.slug}
              href={`/projects/${p.slug}/`}
              data-reveal
              style={d(i * 100)}
              className="group flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-line transition-[translate,box-shadow] duration-300 ease-out-quint hover:-translate-y-1 hover:shadow-[0_24px_48px_-28px_rgb(0_0_0/0.35)]"
            >
              <div className="bg-soft px-6 pt-6 md:px-8 md:pt-8">
                {p.shot && <Screen src={p.shot} alt={`${p.name} screenshot`} h={p.slug === "pystruct" ? 1116 : 1000} loading="lazy" className="-mb-px rounded-b-none transition-transform duration-300 group-hover:scale-[1.015]" />}
              </div>
              <div className="flex flex-1 flex-col p-8">
                <p className="font-mono text-xs uppercase tracking-wider text-body">{p.kind} · {p.year}</p>
                <h3 className="mt-3 text-3xl font-extrabold tracking-[-0.04em]">{p.name}</h3>
                <p className="mt-3 leading-relaxed text-body">{p.tagline}</p>
                <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4">
                  {p.tags.slice(0, 2).map((t) => (
                    <div key={t.label} className="flex flex-col-reverse">
                      <dt className="mt-1 text-sm text-body">{t.label}</dt>
                      <dd className="text-2xl font-extrabold tracking-[-0.03em] text-accent">{t.value}</dd>
                    </div>
                  ))}
                </dl>
                <span className="mt-auto pt-7 text-[15px] font-semibold text-accent">
                  Read the case study
                  <Arrow />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="exp-title" className={`${wrap} pb-20 md:pb-28`}>
        <div data-reveal className="grid gap-10 border-t border-line pt-12 md:grid-cols-[1fr_1.6fr]">
          <div>
            <Label n="02">Experience</Label>
            <h2 id="exp-title" className="mt-4 text-4xl font-extrabold leading-[1] tracking-[-0.04em] md:text-5xl">Where I&apos;m working.</h2>
            <Link href="/experience/" className="group mt-6 inline-block text-[15px] font-semibold hover:text-accent">
              Full experience
              <Arrow />
            </Link>
          </div>
          <ul className="divide-y divide-line border-y border-line">
            {roles.map((r) => (
              <li key={r.org} className="grid gap-1 py-6 sm:grid-cols-[10rem_1fr] sm:gap-6">
                <p className={`font-mono text-xs uppercase tracking-wider ${r.note ? "text-accent" : "text-body"}`}>{r.when}</p>
                <div>
                  <p className="text-xl font-extrabold tracking-[-0.02em]">{r.org}</p>
                  <p className="text-body">{r.role}</p>
                  {r.note && <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-ink">{r.note}</p>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="story-title" className={wrap}>
        <Link href="/story/" data-reveal className="group relative block overflow-hidden rounded-3xl bg-ink text-white">
          <Image
            src="/redesign/nyc-boston-panorama.webp"
            alt=""
            width={1672}
            height={941}
            sizes="(min-width: 1200px) 1152px, 100vw"
            className="h-[22rem] w-full object-cover object-[50%_70%] transition-transform duration-500 ease-out-quint group-hover:scale-[1.015] md:h-[26rem]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(17_17_17/0.92),rgb(17_17_17/0.55)_55%,transparent)]" />
          <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-12">
            <p className="font-mono text-xs uppercase tracking-wider text-white/70">03 · The long way around</p>
            <h2 id="story-title" className="mt-3 max-w-md text-4xl font-extrabold leading-[1] tracking-[-0.04em] md:text-5xl">From the Lower East Side to Boston.</h2>
            <p className="mt-3 max-w-md text-white/80">The same story, told as an illustrated comic.</p>
            <span className="mt-6 text-[15px] font-semibold text-accent">
              Explore my story
              <Arrow />
            </span>
          </div>
        </Link>
      </section>
    </>
  );
}
