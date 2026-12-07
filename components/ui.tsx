import Image from "next/image";
import Link from "next/link";
import Magnet from "@/components/reactbits/Magnet";
import Palette, { type PaletteItem } from "@/components/Palette";
import { projects } from "@/lib/projects";
import { site } from "@/lib/site";

export const wrap = "mx-auto max-w-[1200px] px-6";
export const shadow =
  "shadow-[0_40px_80px_-24px_rgb(0_0_0/0.28),0_16px_32px_-16px_rgb(0_0_0/0.18)]";
export const primary =
  "group inline-flex items-center rounded-full bg-accent px-6 py-3 text-[15px] font-semibold text-white hover:bg-[#e64a12] transition-[color,background-color,box-shadow,scale] duration-150 active:scale-[0.97] motion-reduce:active:scale-100";
export const outline =
  "group inline-flex items-center rounded-full px-6 py-3 text-[15px] font-semibold ring-1 transition-[color,background-color,box-shadow,scale] duration-150 active:scale-[0.97] motion-reduce:active:scale-100";
export const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

export function Chevron() {
  return (
    <svg
      viewBox="0 0 10 10"
      aria-hidden="true"
      className="ml-1 inline size-2.5 transition-transform group-hover:translate-x-0.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M3 1.5 6.5 5 3 8.5" />
    </svg>
  );
}

export function Arrow() {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="ml-2 inline size-3.5 transition-transform group-hover:translate-x-0.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
    </svg>
  );
}

/** Two-tone statement: the lead clause (first sentence, else up to the first colon or comma) takes `className`; the rest stays muted. */
export function Lead({ text, className }: { text: string; className: string }) {
  const k = [". ", ": ", " where ", ", "]
    .map((m) => text.indexOf(m))
    .find((i) => i >= 0);
  if (k === undefined) return <>{text}</>;
  return (
    <>
      <span className={className}>{text.slice(0, k + 1)}</span>
      {text.slice(k + 1)}
    </>
  );
}

/** Small uppercase label with an accent dash. */
export function Label({
  children,
  light,
  n,
}: {
  children: React.ReactNode;
  light?: boolean;
  /** Logbook-style section number, e.g. "02". */
  n?: string;
}) {
  return (
    <p
      className={`flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] ${light ? "text-white/70" : "text-body"}`}
    >
      {n && <span className="font-mono tracking-normal text-accent">{n}</span>}
      <span className="h-0.5 w-7 bg-accent" />
      {children}
    </p>
  );
}

/** A screenshot in a slim browser window. */
export function Screen({
  src,
  alt,
  h = 1000,
  className = "",
  style,
  caption,
  url,
  loading = "eager",
}: {
  src: string;
  alt: string;
  h?: number;
  className?: string;
  style?: React.CSSProperties;
  /** Figure label shown in the window bar, e.g. "Fig 1.0 · Hermit". */
  caption?: string;
  /** Live address shown in a centred bar, browser-style. */
  url?: string;
  /** "lazy" for copies that may sit in a display:none container, so hidden ones never download. */
  loading?: "eager" | "lazy";
}) {
  return (
    <div
      className={`overflow-hidden rounded-lg bg-white ring-1 ring-black/10 ${shadow} ${className}`}
      style={style}
    >
      <div
        className={`relative flex items-center gap-1.5 border-b border-black/5 bg-[#f1f1ef] px-3 ${url ? "h-9" : "py-2"}`}
        aria-hidden="true"
      >
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-2 rounded-full bg-black/15" />
        ))}
        {url && (
          <span className="absolute left-1/2 flex w-[min(60%,22rem)] -translate-x-1/2 items-center justify-center gap-1.5 rounded-md bg-white px-3 py-0.5 font-mono text-[11px] text-body ring-1 ring-black/5">
            <svg
              viewBox="0 0 12 12"
              className="size-2.5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="2" y="5.5" width="8" height="5.5" rx="1" />
              <path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" />
            </svg>
            <span className="truncate">
              {url.replace(/^https?:\/\//, "").replace(/\/$/, "")}
            </span>
          </span>
        )}
        {caption && (
          <span className="ml-auto font-mono text-[10px] uppercase tracking-wider text-body">
            {caption}
          </span>
        )}
      </div>
      <Image
        src={src}
        alt={alt}
        width={1600}
        height={h}
        sizes="(min-width: 768px) 800px, 92vw"
        loading={loading}
        className="block h-auto w-full"
      />
    </div>
  );
}

const wavePath =
  "M0 60 Q180 20 360 60 T720 60 T1080 60 T1440 60 T1800 60 T2160 60 T2520 60 T2880 60 V120 H0Z";

/** The little sailboat: ink hull and mainsail, accent jib. */
export function Ship({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <path d="M31 6v36" stroke="var(--color-ink)" strokeWidth="2.5" />
      <path d="M33 9c9 8 13 18 13 29H33z" fill="var(--color-ink)" />
      <path d="M29 14c-6 7-9 15-9 24h9z" fill="var(--color-accent)" />
      <path d="M8 44h48l-7 10H15z" fill="var(--color-ink)" />
    </svg>
  );
}

export function Anchor(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="16" cy="6.5" r="3" />
      <path d="M16 9.5V28M10 14h12M5 19c0 5 5 9 11 9s11-4 11-9M5 19l3 2M27 19l-3 2" />
    </svg>
  );
}

/** A rubber duck in the ship's style: flat orange and ink, its wing curved like a sail. */
export function Duck({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <path
        d="M6 26l9 10h23c6 0 10-3 12-7 3 12-4 21-19 21H21C11 50 6 40 6 26z"
        fill="var(--color-accent)"
      />
      <circle cx="44" cy="22" r="9.5" fill="var(--color-accent)" />
      <path d="M35 24h14l2 11H34z" fill="var(--color-accent)" />
      <path d="M52.5 20l9 3-9 4z" fill="var(--color-ink)" />
      <circle cx="47" cy="20" r="1.9" fill="var(--color-ink)" />
      <path
        d="M15 37c7-3 14-3 21 0-2 6-7 9-13 9-4-2-7-5-8-9z"
        fill="var(--color-ink)"
      />
    </svg>
  );
}

/** Two drifting wave layers with the ship riding them; `sail` sends it slowly across instead of bobbing in place. */
export function Sea({
  className = "",
  sail,
}: {
  className?: string;
  sail?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`relative h-28 overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 2880 120"
        preserveAspectRatio="none"
        className="wave-slow absolute bottom-0 left-0 h-20 w-[200%] fill-ink/10"
      >
        <path d={wavePath} />
      </svg>
      <div
        data-build
        className={`absolute bottom-9 size-14 ${sail ? "sail" : "left-[14%]"}`}
      >
        <Ship className="bob size-full" />
      </div>
      {/* A rubber duck rides the swell, its bottom tucked behind the front wave so it sits in the water. */}
      <div
        data-build
        className={`absolute bottom-[18px] size-10 ${sail ? "right-[18%]" : "left-[24%]"}`}
      >
        <Duck className="duck-bob size-full" />
      </div>
      <svg
        viewBox="0 0 2880 120"
        preserveAspectRatio="none"
        className="wave absolute -bottom-2 left-0 h-14 w-[200%] fill-ink"
      >
        <path d={wavePath} />
      </svg>
    </div>
  );
}

const paletteItems: PaletteItem[] = [
  { label: "Home", hint: "Page", href: "/" },
  { label: "Projects", hint: "Page", href: "/projects/" },
  { label: "My voyage", hint: "Page", href: "/experience/" },
  { label: "Photos of the world", hint: "Page", href: "/photos/" },
  ...projects.map((p) => ({
    label: p.name,
    hint: p.kind,
    href: `/projects/${p.slug}/`,
  })),
  { label: "Copy email", hint: site.email, copy: site.email },
  { label: "GitHub", hint: "github.com", href: site.github },
  { label: "LinkedIn", hint: "linkedin.com", href: site.linkedin },
];

export function Nav() {
  return (
    // A detached pill that floats over the page as it scrolls underneath.
    <header
      data-crew-nav
      className="pointer-events-none sticky top-0 z-30 -mb-[68px] h-[68px] px-3 pt-3"
    >
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between pointer-events-auto rounded-full bg-paper/80 pl-4 pr-4 sm:pl-5 shadow-[0_10px_30px_-14px_rgb(0_0_0/0.22)] ring-1 ring-black/[0.07] backdrop-blur-md sm:pr-2.5">
        <Link
          href="/"
          data-build
          className="flex items-center gap-2 whitespace-nowrap text-base font-extrabold tracking-tight sm:text-lg"
        >
          <Ship className="size-7 -translate-y-0.5" />
          <span data-type className="max-[419px]:sr-only">
            {site.name}
            <span className="text-accent">.</span>
          </span>
        </Link>
        <nav
          aria-label="Pages"
          className="flex items-center gap-3 text-sm font-medium sm:gap-6 md:gap-9"
        >
          <Palette items={paletteItems} />
          <Link href="/projects/" data-type className="hover:text-accent">
            Projects
          </Link>
          <Link href="/experience/" data-type className="hover:text-accent">
            Voyage
          </Link>
          <Link href="/photos/" data-type className="hover:text-accent">
            Photos
          </Link>
          <Magnet
            padding={50}
            magnetStrength={6}
            wrapperClassName="max-sm:hidden!"
          >
            <a
              href="#contact"
              className="group inline-flex items-center rounded-full px-4 py-2 font-semibold ring-1 ring-ink/80 hover:bg-ink hover:text-white transition-[color,background-color,box-shadow,scale] duration-150 active:scale-[0.97] motion-reduce:active:scale-100"
            >
              Get in touch
              <Arrow />
            </a>
          </Magnet>
        </nav>
      </div>
    </header>
  );
}

/** Site footer, shared by every page; "Get in touch" links here. */
export function Footer() {
  const link = "hover:text-accent";
  return (
    <>
      <Sea sail className="mt-16" />
      <footer id="contact" className="-mt-px bg-ink text-white">
        <div
          className={`${wrap} grid grid-cols-2 gap-12 py-16 md:grid-cols-[1.5fr_1fr_1fr]`}
        >
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="text-xl font-extrabold tracking-tight">
              {site.name}
              <span className="text-accent">.</span>
            </Link>
            <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-white/60">
              Software engineer in {site.location}. Always up for talking
              backends and infrastructure.
            </p>
            <a
              href={`mailto:${site.email}`}
              className="group mt-6 inline-flex items-center text-lg font-semibold hover:text-accent"
            >
              {site.email}
              <Arrow />
            </a>
          </div>
          <nav aria-label="Footer">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/50">
              Pages
            </p>
            <ul className="mt-4 grid gap-2.5 text-[15px]">
              <li>
                <Link href="/" className={link}>
                  Home
                </Link>
              </li>
              <li>
                <Link href="/projects/" className={link}>
                  Projects
                </Link>
              </li>
              <li>
                <Link href="/experience/" className={link}>
                  Voyage
                </Link>
              </li>
              <li>
                <Link href="/photos/" className={link}>
                  Photos
                </Link>
              </li>
            </ul>
          </nav>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/50">
              Elsewhere
            </p>
            <ul className="mt-4 grid gap-2.5 text-[15px]">
              <li>
                <a
                  href={site.github}
                  target="_blank"
                  rel="noreferrer"
                  className={`group ${link}`}
                >
                  GitHub
                  <span
                    aria-hidden="true"
                    className="ml-1 inline-block text-white/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  >
                    ↗
                  </span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a
                  href={site.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className={`group ${link}`}
                >
                  LinkedIn
                  <span
                    aria-hidden="true"
                    className="ml-1 inline-block text-white/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  >
                    ↗
                  </span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className={link}>
                  Email
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div
            className={`${wrap} flex items-center justify-between gap-6 py-6 text-sm text-white/50`}
          >
            <p>© 2026 {site.name}</p>
            <p className="font-serif text-base italic text-white/70">
              Fair winds.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
