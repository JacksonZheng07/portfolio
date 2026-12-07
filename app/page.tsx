import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Anchor,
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
import Magnet from "@/components/reactbits/Magnet";
import ShinyText from "@/components/reactbits/ShinyText";
import Stack from "@/components/reactbits/Stack";
import { projectBySlug } from "@/lib/projects";
import { site } from "@/lib/site";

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

// Openly licensed photos, credited on the page and in the README. The Stack puts its last card on top, so this is reversed there.
const shore = [
  ["/about/esplanade.webp", "Along the Charles River Esplanade"],
  ["/about/comm-ave.webp", "Down the Commonwealth Ave Mall"],
  ["/about/window.webp", "Somewhere above the clouds, one day"],
  ["/about/mercator.webp", "Mercator, 1569: the map still to fill in"],
];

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
      {/* Landing: a full-screen photo that closes inwards like an iris as you scroll, then fades into the hero while
          the page holds still. Effects sets the scroll length; without JS or with reduced motion the landing never shows. */}
      <div data-assemble="landing">
        <div data-stage className="sticky top-[68px]">
          <div
            data-landing
            aria-hidden="true"
            className="absolute inset-x-0 -top-[68px] z-20 h-svh overflow-hidden bg-paper"
          >
            {/* Scroll mask: the photo opens outwards through a soft-edged circle and settles from a slight zoom. */}
            <div className="landing-mask absolute inset-3 overflow-hidden rounded-[18px] bg-ink">
              <Image
                src="/shots/sail.webp"
                alt=""
                fill
                priority
                sizes="100vw"
                className="landing-img object-cover object-[38%_55%]"
              />
              <div className="landing-scrim absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/60" />
            </div>
            {/* The greeting is cut out of the sunset photo, which drifts inside the letters; as the iris opens it turns white. */}
            <div className="relative grid h-full place-items-center text-center">
              <div className="landing-in grid text-[clamp(4rem,15vw,14rem)] font-extrabold uppercase leading-[0.82] tracking-[-0.05em]">
                <p className="landing-type [grid-area:1/1]">
                  Ahoy,
                  <br />
                  mate.
                </p>
                <p className="landing-white text-white [grid-area:1/1]">
                  Ahoy,
                  <br />
                  <span className="text-accent">mate</span>.
                </p>
              </div>
            </div>
            {/* Scroll cue: an anchor dropping on its line. */}
            <p className="landing-hint absolute inset-x-0 bottom-8 flex flex-col items-center text-sm font-semibold text-body">
              <ShinyText
                color="var(--color-body)"
                shineColor="var(--color-accent)"
                speed={2}
                delay={0.6}
              >
                Drop anchor
              </ShinyText>
              <span className="relative mt-3 h-20 w-6">
                <span className="landing-rope absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-ink/40" />
                <Anchor className="landing-anchor absolute left-0 top-0 size-6 text-accent" />
              </span>
            </p>
            <p className="landing-caption absolute inset-x-0 bottom-12 text-center font-mono text-xs uppercase tracking-[0.2em] text-white">
              <ShinyText
                color="rgb(255 255 255 / 0.65)"
                shineColor="#ffffff"
                speed={2.4}
                delay={1.2}
              >
                Software engineer · Boston
              </ShinyText>
            </p>
          </div>
          {/* Hero */}
          {/* Scrolling away, the words lift and fade while the photo drifts and swells, and both come back on the way up. */}
          <section
            data-scrub="leave"
            className="relative flex min-h-[calc(100svh-68px)] flex-col overflow-hidden"
          >
            {/* Mono waves: thin ink swell lines drawn by Effects, rising out of the sea below. */}
            <canvas
              data-waves="ink"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 size-full [mask-image:linear-gradient(to_bottom,transparent_15%,#000_75%)]"
            />
            <div
              className={`${wrap} relative grid flex-1 content-center items-center gap-10 pb-4 pt-10 md:grid-cols-[1fr_1.1fr] md:pt-14`}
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
                  {/* React Bits Magnet: the buttons lean a little towards the pointer. */}
                  <Magnet padding={60} magnetStrength={5}>
                    <Link href="/projects/" className={primary}>
                      See my work
                      <Arrow />
                    </Link>
                  </Magnet>
                  <Magnet padding={60} magnetStrength={5}>
                    <a
                      href={`mailto:${site.email}`}
                      className={`${outline} ring-ink/20 hover:ring-ink`}
                    >
                      Email me
                    </a>
                  </Magnet>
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
            {/* The ship sails across the hero's sea; the waves roll into the tools band below. */}
            <Sea sail />
          </section>
        </div>
      </div>

      {/* Tools, on the dark water the waves roll into. */}
      <div>
        <div className="bg-ink">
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
        </div>
      </div>

      {/* Featured work. */}
      <div>
        <section
          className={`${wrap} overflow-x-clip py-20 md:py-28`}
        >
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
                  <span
                    className="mt-5 text-[15px] font-semibold text-accent"
                  >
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
      </div>

      {/* About: the person off the clock. The photos are a React Bits Stack: drag the top one away or click through. */}
      <section
        className={`${wrap} grid items-center gap-14 py-24 md:grid-cols-[1.1fr_1fr] md:py-32`}
      >
        <div data-reveal>
          <Label n="03">Off the clock</Label>
          <h2 className="mt-5 text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.04em] md:text-6xl">
            Out for a <span className="text-accent">walk</span>.
          </h2>
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-body">
            <span className="text-ink">Away from the keyboard, I walk.</span>{" "}
            Long walks with no particular destination are how I clear my head,
            and Boston has no shortage of routes for them.
          </p>
          <p className="mt-4 max-w-[34rem] text-lg leading-relaxed text-body">
            I love going somewhere new, though I haven&apos;t had much chance
            to yet. The map is mostly blank for now, and filling it in is on the
            list.
          </p>
          <p className="mt-8 text-xs text-body/70">
            Photos: Nina La and John Phelan (CC BY), Salwa Farwaneh Dameh (CC0),
            Gerardus Mercator (public domain), via Wikimedia Commons.
          </p>
        </div>
        <div
          data-reveal
          style={d(120)}
          className="relative mx-auto aspect-[4/5] w-full max-w-[380px]"
        >
          <Stack
            sendToBackOnClick
            autoplay
            autoplayDelay={3500}
            pauseOnHover
            radius={24}
            cards={[...shore].reverse().map(([src, caption]) => (
              <figure key={src} className="relative h-full">
                <Image
                  src={src}
                  alt={caption}
                  fill
                  sizes="380px"
                  className="object-cover"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5 pt-14 text-sm font-semibold text-white">
                  {caption}
                </figcaption>
              </figure>
            ))}
          />
        </div>
      </section>

      {/* What's next */}
      <div>
        <section className={`${wrap}`}>
          <div
            data-scrub
            className="sc-grow relative overflow-hidden rounded-3xl bg-accent px-8 py-14 text-white md:px-14 md:py-16"
          >
            <div className="relative grid gap-10 md:grid-cols-[1fr_1.4fr] md:items-center">
              <div>
                <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-white/80">
                  <span className="font-mono tracking-normal text-white">
                    04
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
      </div>
    </>
  );
}
