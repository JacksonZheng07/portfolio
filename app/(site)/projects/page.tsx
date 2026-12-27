import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Arrow, Label, Lead, d, wrap } from "@/components/ui";
import { pageMeta } from "@/lib/meta";
import { page } from "@/lib/pages";
import { projects } from "@/lib/projects";

export const metadata: Metadata = pageMeta(page("/projects/"));

const flagship = ["hermit", "pystruct", "l3"].map((s) => projects.find((p) => p.slug === s)!);
const rest = projects.filter((p) => !flagship.includes(p));

export default function Projects() {
  return (
    <>
      <header className={`${wrap} pb-12 pt-16 md:pb-16 md:pt-24`}>
        <div data-intro>
          <Label>Work</Label>
        </div>
        <h1
          data-intro
          style={d(80)}
          className="mt-6 max-w-4xl text-[clamp(2.75rem,7vw,5.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]"
        >
          Systems, tools, and things I&apos;ve <span className="text-accent">shipped</span>.
        </h1>
        <p
          data-intro
          style={d(160)}
          className="mt-6 max-w-xl text-lg leading-relaxed text-body md:text-xl"
        >
          Each one has what I built, how it works, and how it came together. The production work is at{" "}
          <Link href="/projects/dealwire/" className="text-ink underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">Dealwire</Link>.
        </p>
      </header>

      <section aria-labelledby="flagship" className={wrap}>
        <h2 id="flagship" className="sr-only">Flagship projects</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {flagship.map((p, i) => (
            <Link
              key={p.slug}
              href={`/projects/${p.slug}/`}
              data-reveal
              style={d(i * 80)}
              className="group flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-line transition-[translate,box-shadow] duration-300 ease-out-quint hover:-translate-y-1 hover:shadow-[0_24px_48px_-28px_rgb(0_0_0/0.35)]"
            >
              {p.shot && (
                <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-soft">
                  <Image src={p.shot} alt={`${p.name} screenshot`} fill sizes="(min-width: 1024px) 380px, (min-width: 768px) 50vw, 92vw" className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.015]" />
                </div>
              )}
              <div className="flex flex-1 flex-col p-7">
                <p className="font-mono text-xs uppercase tracking-wider text-body">{p.kind} · {p.year}</p>
                <h3 className="mt-2 text-2xl font-extrabold tracking-[-0.03em]">{p.name}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-body">{p.tagline}</p>
                {p.tags[0] && (
                  <p className="mt-5 text-sm text-body">
                    <span className="text-xl font-extrabold tracking-[-0.02em] text-accent">{p.tags[0].value}</span> {p.tags[0].label}
                  </p>
                )}
                <span className="mt-auto pt-6 text-[15px] font-semibold text-accent">
                  Read the case study
                  <Arrow />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="more" className={`${wrap} pt-20 md:pt-28`}>
        <h2 id="more" className="text-sm font-bold uppercase tracking-[0.16em] text-body">More projects</h2>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {rest.map((p) => (
            <li key={p.slug}>
              <Link href={`/projects/${p.slug}/`} className="group grid gap-1 py-6 md:grid-cols-[12rem_1fr_auto] md:items-baseline md:gap-8">
                <p className="text-xl font-extrabold tracking-[-0.02em] group-hover:text-accent">{p.name}</p>
                <p className="text-[15px] leading-relaxed text-body">
                  <span className="font-mono text-xs uppercase tracking-wider">{p.kind} · {p.year}</span>
                  <br />
                  {p.tagline}
                </p>
                <span className="text-[15px] font-semibold text-accent">
                  Details
                  <Arrow />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className={`${wrap} flex flex-col items-center pt-24 text-center`}>
        <Label>Explore another way</Label>
        <p className="mt-3 text-body">Turn the wheel: drag, swipe sideways, or use the arrow keys.</p>
      </div>
      {/*
        The wheel: the shot sits in a round porthole with a ship's wheel rim, and the project titles ride an arc under it.
        Drag, swipe sideways, arrow keys or Tab turn it; it loops round with no ends. Effects places the titles on the arc.
      */}
      <section
        data-arc
        aria-label="Project wheel"
        className={`${wrap} flex flex-col justify-center pb-16 pt-10`}
      >
        <div>
          <div>
            <div className="relative mx-auto aspect-square w-[min(70vw,400px)]">
              {/* Handles on the rim */}
              <svg
                aria-hidden="true"
                viewBox="-60 -60 120 120"
                className="absolute -inset-[9%] size-[118%]"
              >
                <defs>
                  <linearGradient
                    id="wood"
                    x1="0"
                    y1="-2.2"
                    x2="0"
                    y2="2.2"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0" stopColor="#4a2a12" />
                    <stop offset="0.35" stopColor="#b5793f" />
                    <stop offset="0.6" stopColor="#8c5629" />
                    <stop offset="1" stopColor="#3b200c" />
                  </linearGradient>
                  <radialGradient
                    id="wood-knob"
                    cx="57.6"
                    cy="-0.7"
                    r="2.6"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0" stopColor="#c58a4f" />
                    <stop offset="1" stopColor="#4a2a12" />
                  </radialGradient>
                  {/* Grain: noise stretched along the handle, laid over it as dark streaks. */}
                  <filter
                    id="grain"
                    x="-20%"
                    y="-60%"
                    width="140%"
                    height="220%"
                  >
                    <feTurbulence
                      type="fractalNoise"
                      baseFrequency="0.18 2.4"
                      numOctaves="2"
                      seed="7"
                    />
                    <feColorMatrix values="0 0 0 0 0.16  0 0 0 0 0.08  0 0 0 0 0.02  0 0 0 -1.6 1.15" />
                    <feComposite in2="SourceGraphic" operator="in" result="g" />
                    <feMerge>
                      <feMergeNode in="SourceGraphic" />
                      <feMergeNode in="g" />
                    </feMerge>
                  </filter>
                </defs>
                {Array.from({ length: 8 }, (_, k) => (
                  <g
                    key={k}
                    transform={`rotate(${k * 45})`}
                    filter="url(#grain)"
                  >
                    <path
                      d="M49 -1.5 L51 -1.5 Q51.8 -2.1 52.6 -1.5 L53.2 -1.1 Q55.4 -1.9 56.6 -1.2 L56.6 1.2 Q55.4 1.9 53.2 1.1 L52.6 1.5 Q51.8 2.1 51 1.5 L49 1.5 Z"
                      fill="url(#wood)"
                    />
                    <circle cx="58.3" cy="0" r="2.1" fill="url(#wood-knob)" />
                  </g>
                ))}
              </svg>
              <div className="absolute inset-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_30%,#2a1a10,var(--color-ink)_70%)] shadow-[0_30px_80px_-30px_rgb(0_0_0/0.5)]">
                {projects.map((p, i) => (
                  <div
                    key={p.slug}
                    data-arc-pane
                    data-i={i}
                    aria-hidden={i !== 0 || undefined}
                    className={`arc-pane absolute inset-0 ${i === 0 ? "on" : ""}`}
                  >
                    {p.shot ? (
                      <>
                        <div className="absolute inset-[9%]">
                          <Image
                            src={p.shot}
                            alt={`${p.name} screenshot`}
                            fill
                            sizes="(min-width: 768px) 360px, 70vw"
                            loading={i < 2 ? "eager" : "lazy"}
                            className="rounded-md object-contain drop-shadow-[0_12px_24px_rgb(0_0_0/0.5)]"
                          />
                        </div>
                      </>
                    ) : (
                      <div className="absolute inset-0">
                        {/* lamp sets position: relative, so it lives on an inner layer to keep this one absolute. */}
                        <div className="lamp flex size-full flex-col items-center justify-center text-center text-white">
                          {/* Sea-chart grid */}
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.07)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.07)_1px,transparent_1px)] bg-[size:36px_36px]"
                          />
                          <p className="relative font-mono text-xs uppercase tracking-wider text-accent">
                            Team project
                          </p>
                          <p className="relative mt-2 text-4xl font-extrabold tracking-[-0.04em] md:text-5xl">
                            {p.name}
                          </p>
                          <p className="relative mt-3 max-w-[70%] text-sm text-white/70">
                            {p.skills.slice(0, 4).join(" · ")}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {/* The porthole rim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full border-[10px] border-ink"
              >
                <span className="absolute inset-1.5 rounded-full border border-dashed border-white/50" />
              </div>
            </div>

            <div
              data-arc-list
              className="relative mt-4 h-[130px] cursor-grab touch-pan-y select-none overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_18%,#000_82%,transparent)] active:cursor-grabbing md:h-[210px]"
            >
              <ol>
                {projects.map((p, i) => (
                  <li
                    key={p.slug}
                    data-arc-item
                    className={`absolute left-1/2 top-[44px] whitespace-nowrap md:top-[56px] ${i === 0 ? "on" : ""}`}
                    style={{ opacity: i === 0 ? 1 : 0 }}
                  >
                    <Link
                      href={`/projects/${p.slug}/`}
                      data-arc-link
                      aria-current={i === 0 ? "true" : undefined}
                      className="arc-title block text-3xl font-extrabold tracking-[-0.04em] md:text-5xl"
                      draggable={false}
                    >
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="mx-auto grid max-w-xl text-center">
            {projects.map((p, i) => (
              <div
                key={p.slug}
                data-arc-pane
                data-i={i}
                aria-hidden={i !== 0 || undefined}
                className={`arc-pane [grid-area:1/1] ${i === 0 ? "on" : ""}`}
              >
                <p className="font-mono text-xs uppercase tracking-wider text-accent">
                  No. {String(i + 1).padStart(2, "0")} · {p.kind} · {p.year}
                </p>
                <p className="mt-2 leading-relaxed text-body md:text-lg">
                  <Lead text={p.tagline} className="text-ink" />
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
