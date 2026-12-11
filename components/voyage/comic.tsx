import { useId } from "react";
import { ink, type InkName } from "@/lib/voyage-assets";

/**
 * One ink drawing from the asset pack. `speed` is a parallax travel in px across its section
 * (negative drifts up, i.e. farther away); `fade` lets a decorative layer ease in. Both are
 * desktop/motion-only extras: without them the drawing simply sits where the layout puts it.
 * Keep transform classes off anything with `speed`: GSAP owns its transform.
 */
export function ParallaxLayer({
  name,
  alt = "",
  className = "",
  style,
  speed,
  fade,
  priority,
}: {
  name: InkName;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  speed?: number;
  fade?: boolean;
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
      data-fade={fade || undefined}
      className={`pointer-events-none block h-auto select-none ${className}`}
      style={style}
    />
  );
}

export type Reveal = "wipe" | "wipe-l" | "rise" | "iris" | "emerge";

/**
 * A framed comic panel. The ink frame is four edges so Motion can draw it in; `reveal` picks how
 * the art opens inside it. Without JS the frame is simply drawn and the art shown.
 */
export function ComicPanel({
  children,
  className = "",
  label,
  reveal = "wipe",
  dashed,
}: {
  children: React.ReactNode;
  className?: string;
  label?: string;
  reveal?: Reveal | null;
  dashed?: boolean;
}) {
  return (
    <figure aria-label={label} data-panel={reveal ?? undefined} className={`panel self-start ${dashed ? "panel-dashed" : ""} ${className}`}>
      {children}
      {!dashed && <PanelFrame />}
    </figure>
  );
}

/** The panel's ink line as four edges, so Motion can draw it round clockwise with plain transforms. */
export function PanelFrame() {
  return (
    <span aria-hidden="true" className="panel-frame">
      <i data-edge />
      <i data-edge />
      <i data-edge />
      <i data-edge />
    </span>
  );
}

/** Rectangular narration caption, the comic's voice-over. */
export function NarrationBox({
  children,
  className = "",
  dark,
  tag,
}: {
  children: React.ReactNode;
  className?: string;
  dark?: boolean;
  tag?: string;
}) {
  return (
    <div data-narr className={`narration ${dark ? "narration-dark" : ""} ${className}`}>
      {tag && <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] opacity-70">{tag}</p>}
      {children}
    </div>
  );
}

/** Small handwritten margin note. */
export function Note({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`font-hand text-xl leading-tight text-v-ink md:text-2xl ${className}`}>{children}</p>;
}

/** A chapter label set into the page like an editorial running head, not a title card. */
export function ChapterMark({ n, title, kicker, id }: { n: string; title: string; kicker?: string; id?: string }) {
  return (
    <header className="border-t-2 border-v-ink pt-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <p className="bg-v-ink px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.24em] text-v-off">Chapter {n}</p>
        {kicker && <p className="font-hand text-2xl leading-none md:text-3xl">{kicker}</p>}
      </div>
      <h2 id={id} className="mt-4 font-display text-[clamp(2.5rem,6vw,5.25rem)] uppercase leading-[0.88]">
        {title}
      </h2>
    </header>
  );
}

/**
 * A dotted route in a 0 0 100 100 box stretched to its container. It is fully drawn by default;
 * Motion inks it in along its length by animating the mask path (`data-draw`).
 */
export function Route({ d, className = "" }: { d: string; className?: string }) {
  const id = useId();
  return (
    <div aria-hidden="true" className={`pointer-events-none ${className}`}>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full overflow-visible">
      <mask id={id} maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140">
        <path data-draw d={d} pathLength={1} strokeDasharray="1 1" fill="none" stroke="#fff" strokeWidth="40" />
      </mask>
      <path d={d} mask={`url(#${id})`} fill="none" stroke="var(--color-v-ink)" strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
    </div>
  );
}

/** Railway track along a path: ties underneath, then two rails cut from one thick stroke. */
export function Rails({ d, className = "" }: { d: string; className?: string }) {
  const s = { fill: "none", vectorEffect: "non-scaling-stroke" } as const;
  return (
    <div aria-hidden="true" className={`pointer-events-none ${className}`}>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full overflow-visible">
      <path d={d} {...s} stroke="var(--color-v-ink)" strokeWidth="22" strokeDasharray="3 9" />
      <path d={d} {...s} stroke="var(--color-v-ink)" strokeWidth="13" />
      <path d={d} {...s} stroke="var(--color-v-orange)" strokeWidth="9" />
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
  // Two suns share the page; a fixed pattern id would make one paint with the other's pattern.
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
