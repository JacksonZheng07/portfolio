import { useId } from "react";
import { ink, type InkName } from "@/lib/voyage-assets";

type Reveal = "left" | "right" | "up" | "down" | "wipe" | "pop" | "diag";

/**
 * One ink layer from the asset pack. `speed` moves it against the scroll (parallax: negative is
 * farther away), `drift` slides it sideways, `reveal` brings it in. Decorative unless given alt.
 */
export function ParallaxLayer({
  name,
  alt = "",
  className = "",
  style,
  speed,
  drift,
  reveal,
  priority,
}: {
  name: InkName;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  speed?: number;
  drift?: number;
  reveal?: Reveal;
  priority?: boolean;
}) {
  const a = ink[name];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static export, images are pre-sized WebP
    <img
      src={a.src}
      width={a.w}
      height={a.h}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      draggable={false}
      data-speed={speed}
      data-drift={drift}
      data-enter={reveal}
      className={`pointer-events-none block h-auto select-none ${className}`}
      style={style}
    />
  );
}

/** A framed comic panel. `clip` slants its edges; `open` lets art break out of the frame. */
export function ComicPanel({
  children,
  className = "",
  clip,
  open,
  reveal,
  label,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  clip?: string;
  open?: boolean;
  reveal?: Reveal;
  label?: string;
  style?: React.CSSProperties;
}) {
  return (
    <figure
      data-enter={reveal}
      aria-label={label}
      className={`panel ${open ? "panel-open" : ""} ${className}`}
      style={{ clipPath: clip, ...style }}
    >
      {children}
    </figure>
  );
}

/** Rectangular narration caption, the comic's voice-over. */
export function NarrationBox({
  children,
  className = "",
  dark,
  reveal = "pop",
  tag,
}: {
  children: React.ReactNode;
  className?: string;
  dark?: boolean;
  /** null: no entrance, for captions a scene timeline drives itself. */
  reveal?: Reveal | null;
  tag?: string;
}) {
  return (
    <div data-enter={reveal ?? undefined} className={`narration ${dark ? "narration-dark" : ""} ${className}`}>
      {tag && <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] opacity-70">{tag}</p>}
      {children}
    </div>
  );
}

/** Small handwritten margin note. */
export function Note({ children, className = "", reveal = "pop" }: { children: React.ReactNode; className?: string; reveal?: Reveal }) {
  return (
    <p data-enter={reveal} className={`font-hand text-xl leading-tight text-v-ink md:text-2xl ${className}`}>
      {children}
    </p>
  );
}

/**
 * A chapter opens with a black diagonal slab that inks itself across the page as you reach it.
 * `tilt` flips the diagonal so consecutive chapters lean opposite ways.
 */
export function ChapterHeading({
  n,
  title,
  kicker,
  tilt = "left",
  id,
}: {
  n: string;
  title: string;
  kicker: string;
  tilt?: "left" | "right";
  id?: string;
}) {
  const clip = tilt === "left" ? "polygon(0 12%, 100% 0, 100% 88%, 0 100%)" : "polygon(0 0, 100% 12%, 100% 100%, 0 88%)";
  return (
    <header data-wipe={tilt} className="relative bg-v-ink py-16 text-v-off md:py-24" style={{ clipPath: clip }}>
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-end justify-between gap-x-10 gap-y-4 px-6 md:px-10">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-v-gray">Chapter {n}</p>
          <h2 id={id} className="mt-3 font-display text-[clamp(3rem,9vw,8.5rem)] uppercase leading-[0.85] tracking-[-0.01em]">
            {title}
          </h2>
        </div>
        <p className="max-w-xs font-hand text-2xl leading-tight text-v-orange md:text-3xl">{kicker}</p>
      </div>
    </header>
  );
}

/**
 * A dotted route that draws itself as it scrolls into view. `d` is an SVG path in a 0 0 100 100
 * box stretched to the container; Motion reveals it top to bottom.
 */
export function JourneyPath({ d, className = "" }: { d: string; className?: string }) {
  return (
    <div data-draw aria-hidden="true" className={`pointer-events-none ${className}`}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full overflow-visible">
        <path d={d} fill="none" stroke="var(--color-v-ink)" strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

/** Small mono label: technical information set like a chart annotation. */
export function Mono({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`font-mono text-[11px] uppercase tracking-[0.18em] ${className}`}>{children}</p>;
}

/** The setting sun: a halftone disc sinking behind ruled horizon lines. Drawn, so it stays crisp at any size. */
export function Sun({ className = "" }: { className?: string }) {
  // Two suns share the page; a fixed pattern id would make one paint with the other's (possibly hidden) pattern.
  const dots = useId();
  return (
    <svg viewBox="0 0 200 120" aria-hidden="true" className={`w-full ${className}`}>
      <defs>
        <pattern id={dots} width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.3" fill="var(--color-v-ink)" />
        </pattern>
      </defs>
      <path d="M22 100 A78 78 0 0 1 178 100 Z" fill={`url(#${dots})`} opacity=".55" />
      <path d="M22 100 A78 78 0 0 1 178 100" fill="none" stroke="var(--color-v-ink)" strokeWidth="1.6" />
      {[100, 106, 111, 115, 118].map((y, i) => (
        <line key={y} x1={20 + i * 14} x2={180 - i * 14} y1={y} y2={y} stroke="var(--color-v-ink)" strokeWidth={1.6 - i * 0.25} />
      ))}
    </svg>
  );
}
