import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Arrow,
  Label,
  Lead,
  Screen,
  Sea,
  d,
  outline,
  primary,
  wrap,
} from "@/components/ui";
import { projectBySlug } from "@/lib/projects";
import { site } from "@/lib/site";
import photos from "@/content/photos.json";

// Photos I've taken, filed in public/photos and listed in content/photos.json. Until there are some, the section shows
// empty frames in dev and is left out of the built site.
type Photo = { src: string; place: string; year: string; alt: string };
const shots = photos as Photo[];
const showPhotos = shots.length > 0 || process.env.NODE_ENV === "development";

const featured = ["hermit", "pystruct", "l3"].map((s) => projectBySlug(s)!);

// Logos are Simple Icons SVGs saved in public/logos; the black ones are inverted on the dark strip.
const stack = [
  ["typescript", "TypeScript"],
  ["postgresql", "PostgreSQL"],
  ["redis", "Redis"],
  ["modelcontextprotocol", "MCP"],
  ["docker", "Docker"],
  ["python", "Python"],
  ["nextdotjs", "Next.js"],
  ["react", "React"],
  ["nodedotjs", "Node.js"],
  ["fastapi", "FastAPI"],
  ["supabase", "Supabase"],
  ["githubactions", "GitHub Actions"],
  ["pytorch", "PyTorch"],
  ["flask", "Flask"],
  ["mysql", "MySQL"],
  ["vercel", "Vercel"],
];
const black = new Set(["modelcontextprotocol", "nextdotjs", "vercel"]);

const next = [
  {
    when: "Summer 2027",
    org: "IBM",
    role: "AI Software Engineer Intern · IBM Z Atlas, Poughkeepsie",
  },
  { when: "Incoming", org: "Klaviyo", role: "Software Engineering Co-op" },
  { when: "Now", org: "Dealwire", role: "Software Engineering Intern" },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      {/* Scrolling away, the words lift and fade while the photo drifts and swells, and both come back on the way up. */}
      <section data-scrub="leave" className="relative overflow-hidden">
        {/* Mono waves: thin ink swell lines drawn by Effects, rising out of the sea below. */}
        <canvas
          data-waves="ink"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full [mask-image:linear-gradient(to_bottom,transparent_15%,#000_75%)]"
        />
        <div
          className={`${wrap} relative grid items-center gap-10 pb-4 pt-10 md:grid-cols-[1fr_1.1fr] md:pt-14`}
        >
          <div className="sc-lift">
            <div data-intro>
              <Label>Software engineer · Boston</Label>
            </div>
            <h1
              data-intro
              style={d(80)}
              className="mt-6 text-[clamp(3.5rem,8.5vw,7.5rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.05em]"
            >
              Ahoy, <br />
              <span className="text-accent">mate</span>.
            </h1>
            <p
              data-intro
              style={d(160)}
              className="mt-7 max-w-[30rem] text-lg leading-relaxed text-body md:text-xl"
            >
              <span className="text-ink">
                I&apos;m Jackson, a software engineer building backends that
                hold under load.
              </span>{" "}
              Currently at Dealwire.
            </p>
            <div
              data-intro
              style={d(240)}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <Link href="/projects/" className={primary}>
                See my work
                <Arrow />
              </Link>
              <a
                href={`mailto:${site.email}`}
                className={`${outline} ring-ink/20 hover:ring-ink`}
              >
                Email me
              </a>
            </div>
          </div>

          {/* The helm of the USCG barque Eagle under sail. */}
          <figure data-intro style={d(300)} className="relative">
            <div className="sc-swell relative aspect-[5/4] overflow-hidden rounded-[28px] bg-ink shadow-[0_40px_80px_-40px_rgb(0_0_0/0.55)] ring-1 ring-black/5">
              <Image
                src="/shots/helm.webp"
                alt="The wooden ship's wheel of the Coast Guard Cutter Eagle, under full sail against a blue sky"
                fill
                priority
                sizes="(min-width: 768px) 55vw, 100vw"
                className="object-cover object-[49%_62%]"
              />
            </div>
          </figure>
        </div>
        <Sea />
      </section>

      {/* Tools, on the dark water the waves roll into */}
      <section
        aria-label="Tools I ship with"
        className="-mt-px overflow-hidden bg-ink pb-14 pt-8 text-white"
      >
        <div className="flex justify-center">
          <Label light n="01">
            Tools I ship with
          </Label>
        </div>
        <div className="mt-8 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
          <ul className="marquee flex w-max gap-4">
            {[...stack, ...stack].map(([slug, name], i) => (
              <li
                key={i}
                aria-hidden={i >= stack.length || undefined}
                className="flex items-center gap-3 rounded-2xl bg-white/[0.06] px-5 py-3.5 ring-1 ring-white/10"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/logos/${slug}.svg`}
                  alt=""
                  width={28}
                  height={28}
                  className={`size-7 ${black.has(slug) ? "invert" : ""}`}
                />
                <span className="whitespace-nowrap text-[15px] font-semibold">
                  {name}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Featured work */}
      <section className={`${wrap} overflow-x-clip py-20 md:py-28`}>
        <div
          data-scrub
          className="flex flex-wrap items-end justify-between gap-6"
        >
          <div>
            <Label n="02">Selected projects</Label>
            <h2 className="mt-4 text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.04em] md:text-6xl">
              <span className="sc-from-left inline-block">Shipped and</span>{" "}
              <span className="sc-from-right inline-block">
                <span className="text-accent">live</span>.
              </span>
            </h2>
          </div>
          <Link
            href="/projects/"
            className="group text-[15px] font-semibold hover:text-accent"
          >
            All projects
            <Arrow />
          </Link>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {featured.map((p, i) => (
            <div
              key={p.slug}
              data-scrub
              className="sc-card"
              style={{ "--o": i } as CSSProperties}
            >
              <Link
                href={`/projects/${p.slug}/`}
                className={`group relative flex h-full min-h-[420px] flex-col overflow-hidden rounded-3xl p-8 transition-transform duration-500 ease-out-quint hover:-translate-y-1.5 ${i === 1 ? "lamp bg-ink text-white" : "bg-white ring-1 ring-line"}`}
              >
                <p
                  className={`text-xs font-semibold uppercase tracking-[0.14em] ${i === 1 ? "text-white/60" : "text-body"}`}
                >
                  {p.kind} · {p.year}
                </p>
                <h3 className="mt-3 text-3xl font-extrabold tracking-[-0.04em]">
                  {p.name}
                </h3>
                <p
                  className={`mt-3 line-clamp-3 leading-relaxed ${i === 1 ? "text-white/70" : "text-body"}`}
                >
                  <Lead
                    text={p.tagline}
                    className={i === 1 ? "text-white" : "text-ink"}
                  />
                </p>
                <span className="mt-5 text-[15px] font-semibold text-accent">
                  Read the case study
                  <Arrow />
                </span>
                {p.shot && (
                  <Screen
                    src={p.shot}
                    alt={`${p.name} screenshot`}
                    h={p.slug === "pystruct" ? 1116 : 1000}
                    className="-mb-24 mt-auto translate-y-6 transition-transform duration-700 ease-out-quint group-hover:translate-y-0"
                  />
                )}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Photos of the world: the strip pins while you scroll and slides sideways through the frames. */}
      {showPhotos && (
        <section
          data-scrub="pin"
          aria-label="Photos I've taken"
          className="sc-pin relative h-[320vh]"
        >
          <div className="sc-stage sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
            <div className={`${wrap} w-full`}>
              <Label n="03">Shore leave</Label>
              <h2 className="mt-4 text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.04em] md:text-6xl">
                Photos of the <span className="text-accent">world</span>.
              </h2>
            </div>
            <ul
              data-track
              className="sc-track mt-10 flex w-max gap-6 px-[max(1.5rem,calc((100vw-75rem)/2))]"
            >
              {(shots.length
                ? shots
                : Array.from({ length: 6 }, () => null)
              ).map((ph, i) => (
                <li
                  key={i}
                  className="sc-frame w-[min(72vw,380px)] shrink-0"
                  style={{ "--o": i } as CSSProperties}
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-soft ring-1 ring-line">
                    {ph ? (
                      <Image
                        src={ph.src}
                        alt={ph.alt}
                        fill
                        sizes="380px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="grid size-full place-items-center border-2 border-dashed border-line text-center font-mono text-xs text-body">
                        public/photos
                        <br />+ content/photos.json
                      </div>
                    )}
                  </div>
                  <p className="mt-3 font-mono text-xs uppercase tracking-wider text-body">
                    {ph ? `${ph.place} · ${ph.year}` : "Your photo here"}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* What's next */}
      <section className={`${wrap}`}>
        <div
          data-scrub
          className="sc-grow relative overflow-hidden rounded-3xl bg-accent px-8 py-14 text-white md:px-14 md:py-16"
        >
          <div className="relative grid gap-10 md:grid-cols-[1fr_1.4fr] md:items-center">
            <div>
              <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-white/80">
                <span className="font-mono tracking-normal text-white">
                  {showPhotos ? "04" : "03"}
                </span>
                <span className="h-0.5 w-7 bg-white" />
                Charting the course
              </p>
              <h2 className="mt-4 text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.04em] md:text-5xl">
                Where I&apos;m headed.
              </h2>
            </div>
            <ul className="grid gap-3">
              {next.map((n) => (
                <li
                  key={n.org}
                  className="flex items-center justify-between gap-4 rounded-2xl bg-white/12 px-6 py-5 ring-1 ring-white/25 backdrop-blur-sm"
                >
                  <div>
                    <p className="text-xl font-extrabold tracking-[-0.02em]">
                      {n.org}
                    </p>
                    <p className="text-[15px] text-white/85">{n.role}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent">
                    {n.when}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
