import timeline from "@/content/timeline.json";
import { cases } from "@/lib/cases";
import { ChapterHeading, ComicPanel, JourneyPath, Mono, NarrationBox, Note, ParallaxLayer } from "./comic";

const dealwire = timeline.career.find((c) => c.org === "Dealwire")!;
const dealwireCase = cases.find((c) => c.slug === "dealwire")!;
const role = (org: string) => timeline.career.find((c) => c.org === org)!.title.split(" · ")[0];

type Status = "current" | "incoming";

/** The masthead every stop shares: status flag, company, role, dates. */
function ExperiencePanel({
  status,
  flag,
  company,
  sub,
  role,
  dates,
  place,
  logo,
}: {
  status: Status;
  flag: string;
  company: string;
  sub?: string;
  role: string;
  dates: string;
  place: string;
  logo?: React.ReactNode;
}) {
  return (
    <header data-enter>
      <p
        className={`inline-flex items-center gap-2 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.18em] ${
          status === "current" ? "bg-v-ink text-v-off" : "border-2 border-dashed border-v-ink"
        }`}
      >
        <span aria-hidden="true">{status === "current" ? "●" : "○"}</span>
        {flag}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        {logo}
        <h3 className="font-display text-[clamp(2.75rem,7vw,6rem)] uppercase leading-[0.85]">{company}</h3>
        {sub && <span className="font-hand text-3xl">· {sub}</span>}
      </div>
      <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-1 font-mono text-[12px] uppercase tracking-[0.12em]">
        <div className="flex gap-2"><dt className="text-v-char">Role</dt><dd className="font-semibold">{role}</dd></div>
        <div className="flex gap-2"><dt className="text-v-char">Dates</dt><dd className="font-semibold">{dates}</dd></div>
        <div className="flex gap-2"><dt className="text-v-char">Port</dt><dd className="font-semibold">{place}</dd></div>
      </dl>
    </header>
  );
}

export default function Experience() {
  return (
    <section id="experience" data-chapter="03" aria-labelledby="experience-title" className="relative">
      <ChapterHeading id="experience-title" n="03" title="Learning to navigate" kicker="Every port taught me a new instrument." />

      <div className="relative mx-auto max-w-[1400px] px-4 pb-12 pt-20 md:px-10 md:pb-16 md:pt-28">
        {/* the route between stops */}
        <JourneyPath d="M50 0 C 46 20, 54 30, 50 50 S 46 80, 50 100" className="absolute bottom-0 left-0 top-0 hidden w-16 md:block" />

        <ol className="space-y-24 md:space-y-32 md:pl-20">
          {/* 1 — Dealwire: the workstation, in port now */}
          <li className="relative">
            <span aria-hidden="true" className="absolute -left-[3.15rem] top-2 hidden size-5 rotate-45 border-2 border-v-ink bg-v-ink md:block" />
            <ExperiencePanel
              status="current"
              flag="In port · current"
              company="Dealwire.ai"
              sub="Foxfield"
              role={dealwire.title}
              dates="May 2026 — Present"
              place="Boston, MA"
            />
            <div className="mt-10 grid grid-cols-12 gap-4 md:gap-6">
              <ComicPanel className="col-span-12 md:col-span-7" clip="polygon(0 0, 100% 0, 100% 92%, 0 100%)" label="At the workstation">
                <ParallaxLayer name="pj-monitors" alt="The traveller at a workstation reading code across two monitors" className="w-full" />
                <div className="absolute bottom-6 left-3 max-w-xs md:left-5">
                  <NarrationBox>{dealwireCase.summary}</NarrationBox>
                </div>
              </ComicPanel>
              <dl className="col-span-12 grid grid-cols-2 border-2 border-v-ink md:col-span-5">
                {dealwireCase.tags.map((t, i) => (
                  <div key={t.label} data-enter className={`blueprint flex flex-col justify-end p-4 md:p-5 ${i % 2 === 0 ? "border-r-2 border-v-ink" : ""} ${i < 2 ? "border-b-2 border-v-ink" : ""}`}>
                    <dt className="order-2 mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-v-char">{t.label}</dt>
                    <dd className="font-display text-[clamp(2rem,4.2vw,3.75rem)] leading-none tabular-nums">{t.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="blueprint relative col-span-12 border-2 border-v-ink p-5 md:col-span-10 md:col-start-2 md:p-8">
                <Mono className="text-v-char">Engineering log · Dealwire</Mono>
                <ol className="mt-4 grid gap-5 md:grid-cols-2 md:gap-x-10">
                  {dealwire.points.map((p, i) => (
                    <li key={i} data-enter className="flex gap-3 text-[15px] leading-relaxed">
                      <span className="font-mono text-[11px] leading-6 text-v-char">0{i + 1}</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-6 border-t-2 border-v-ink pt-3 font-mono text-[12px] uppercase tracking-[0.12em]">
                  Stack · {dealwire.stack.join(" · ")}
                </p>
                <ParallaxLayer name="pocket-compass" speed={-0.3} className="absolute -right-6 -top-14 w-24 rotate-12 md:-right-10 md:w-32" />
              </div>
            </div>
          </li>

          {/* 2 — Klaviyo: next port, seen through the telescope */}
          <li className="relative">
            <span aria-hidden="true" className="absolute -left-[3.15rem] top-2 hidden size-5 rotate-45 border-2 border-v-ink bg-v-orange md:block" />
            <div className="grid grid-cols-12 items-center gap-6">
              <div className="col-span-12 md:col-span-6">
                <ExperiencePanel status="incoming" flag="Next port · incoming" company="Klaviyo" role={role("Klaviyo")} dates="Spring 2027 · Jan — May" place="Boston, MA" />
                <p className="mt-6 max-w-md border-l-2 border-dashed border-v-ink pl-4 text-[15px] leading-relaxed">
                  Not yet sailed. This page of the log stays blank until the work is done.
                </p>
              </div>
              <div className="relative col-span-12 md:col-span-6">
                <ComicPanel clip="polygon(6% 0, 100% 0, 100% 100%, 0 100%)" className="border-dashed" label="Looking toward the next port">
                  <ParallaxLayer name="vs-sun-portrait" alt="The traveller looking out toward a rising sun" className="w-full" />
                </ComicPanel>
                <ParallaxLayer name="telescope" speed={-0.25} className="absolute -bottom-10 -left-6 w-40 -rotate-12 md:-left-16 md:w-56" />
              </div>
            </div>
          </li>

          {/* 3 — IBM: further out, plotted on the chart */}
          <li className="relative">
            <span aria-hidden="true" className="absolute -left-[3.15rem] top-2 hidden size-5 rotate-45 border-2 border-v-ink bg-v-orange md:block" />
            <div className="grid grid-cols-12 items-center gap-6">
              <div className="relative order-2 col-span-12 md:order-1 md:col-span-7">
                <ComicPanel className="grid place-items-center border-dashed px-10 py-8" label="A course plotted on a chart">
                  <ParallaxLayer name="treasure-map" alt="A chart with a dotted course leading to an X" className="w-[62%]" />
                </ComicPanel>
                <div data-spin="120" className="absolute -right-4 -top-14 w-28 md:-right-10 md:w-40"><ParallaxLayer name="compass-rose" className="w-full" /></div>

              </div>
              <div className="order-1 col-span-12 md:order-2 md:col-span-5">
                <ExperiencePanel
                  status="incoming"
                  flag="On the chart · incoming"
                  company="IBM"
                  sub="Z Atlas"
                  role={role("IBM")}
                  dates="Summer 2027"
                  place="Poughkeepsie, NY"
                  // eslint-disable-next-line @next/next/no-img-element
                  logo={<img src="/logos/ibm.svg" alt="" width={64} height={64} className="size-12 md:size-16" />}
                />
                <Note className="mt-6">course plotted — details logged on arrival</Note>
              </div>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
