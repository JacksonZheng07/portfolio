import Link from "next/link";

export const chapters = [
  { n: "00", id: "prologue", label: "Prologue" },
  { n: "01", id: "nyc", label: "New York" },
  { n: "02", id: "campus", label: "Education" },
  { n: "03", id: "experience", label: "Experience" },
  { n: "04", id: "log", label: "Captain's log" },
  { n: "05", id: "contact", label: "Contact" },
] as const;

const jump = [
  { id: "campus", label: "Education", short: "Edu" },
  { id: "experience", label: "Experience", short: "Work" },
  { id: "contact", label: "Contact", short: "Contact" },
];

/**
 * The persistent chrome: a mono wordmark and jump links up top, and a thin chapter rail on the
 * right whose ink fills with scroll. Motion sets data-active to the chapter in view.
 */
export default function VoyageProgress() {
  return (
    <div data-voyage-nav data-active="00">
      <header className="fixed inset-x-0 top-0 z-40 border-b-2 border-v-ink bg-v-orange/95">
        <div className="mx-auto flex h-12 max-w-[1400px] items-center justify-between gap-4 px-4 md:px-10">
          <Link href="/" className="font-display text-lg uppercase tracking-wide" aria-label="Jackson Zheng, home">
            J. Zheng<span className="hidden font-mono text-[11px] normal-case tracking-[0.18em] sm:inline"> · the voyage</span>
          </Link>
          <nav aria-label="Chapters" className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] sm:gap-6">
            {jump.map((j) => (
              <a key={j.id} href={`#${j.id}`} className="nav-link py-3">
                <span className="sm:hidden">{j.short}</span>
                <span className="hidden sm:inline">{j.label}</span>
              </a>
            ))}
          </nav>
          <Link href="/projects/" className="hidden items-center border border-v-ink px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] hover:bg-v-ink hover:text-v-off lg:inline-flex">View work</Link>
        </div>
      </header>

      <nav aria-label="Chapter progress" className="fixed right-0 top-1/2 z-40 hidden -translate-y-1/2 min-[1440px]:block">
        <div className="relative flex flex-col gap-5 border-2 border-r-0 border-v-ink bg-v-orange py-3 pl-4 pr-3">
          <span aria-hidden="true" className="absolute inset-y-3 left-2 w-px bg-v-ink/25" />
          <span aria-hidden="true" data-progress className="absolute inset-y-3 left-2 w-0.5 origin-top bg-v-ink" />
          {chapters.map((c) => (
            <a key={c.id} href={`#${c.id}`} data-n={c.n} className="rail-link group flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em]">
              <span>{c.n}</span>
              <span className="rail-label">{c.label}</span>
            </a>
          ))}
        </div>
      </nav>
    </div>
  );
}
