import Link from "next/link";
import timeline from "@/content/timeline.json";
import { cases } from "@/lib/cases";
import { ChapterMark, ComicPanel, Mono, NarrationBox, ParallaxLayer, Route } from "./comic";

const dealwire = timeline.career.find((c) => c.org === "Dealwire")!;
const dealwireCase = cases.find((c) => c.slug === "dealwire")!;
const role = (org: string) => timeline.career.find((c) => c.org === org)!.title.split(" · ")[0];

function Facts({ items }: { items: [string, string][] }) {
  return (
    <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 font-mono text-[12px] uppercase tracking-[0.12em]">
      {items.map(([k, v]) => (
        <div key={k} className="flex gap-2">
          <dt className="text-v-char">{k}</dt>
          <dd className="font-semibold">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A destination on the route ahead: honest about being ahead. */
function Destination({
  flag,
  company,
  sub,
  roleName,
  dates,
  place,
  children,
  route,
  className = "",
}: {
  flag: string;
  company: string;
  sub?: string;
  roleName: string;
  dates: string;
  place: string;
  children: React.ReactNode;
  route?: React.ReactNode;
  className?: string;
}) {
  return (
    <li className={`relative grid grid-cols-12 items-end gap-5 md:gap-6 ${className}`}>
      {route}
      <div className="col-span-12 sm:col-span-5">{children}</div>
      <div className="col-span-12 sm:col-span-7">
        <p className="inline-flex items-center gap-2 border-2 border-dashed border-v-ink px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.18em]">
          <span aria-hidden="true">○</span>
          {flag}
        </p>
        <h3 className="mt-3 font-display text-[clamp(2.5rem,5.5vw,4.5rem)] uppercase leading-[0.85]">
          {company}
          {sub && <span className="ml-3 font-hand text-3xl normal-case">· {sub}</span>}
        </h3>
        <Facts items={[["Role", roleName], ["Dates", dates], ["Port", place]]} />
      </div>
    </li>
  );
}

export default function Experience() {
  return (
    <section id="experience" data-chapter="03" aria-labelledby="experience-title" className="relative pt-28 md:pt-40">
      <div className="mx-auto w-full max-w-[1320px] px-5 md:px-10">
        <ChapterMark n="03" id="experience-title" title="Learning to navigate" kicker="Every port taught me a new instrument." />

        {/* in port now: annotated like a blueprint */}
        <article className="mt-10 md:mt-14" aria-labelledby="dealwire-title">
          <p className="inline-flex items-center gap-2 bg-v-ink px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-v-off">
            <span aria-hidden="true">●</span>In port · current
          </p>
          <h3 id="dealwire-title" className="mt-3 font-display text-[clamp(2.75rem,7vw,6rem)] uppercase leading-[0.85]">
            Dealwire.ai <span className="font-hand text-3xl normal-case md:text-4xl">· Foxfield</span>
          </h3>
          <Facts items={[["Role", dealwire.title], ["Dates", "May 2026 — Present"], ["Port", "Boston, MA"]]} />

          <div className="blueprint relative mt-8 grid grid-cols-12 gap-5 border-2 border-v-ink p-4 md:gap-8 md:p-8">
            <Mono className="col-span-12 text-v-char">Sheet 03.1 · Engineering log · Dealwire</Mono>
            <ComicPanel className="col-span-12 md:col-span-6" label="Server racks">
              <ParallaxLayer name="server-room" alt="Racks of servers in a server room" className="w-full" />
              <NarrationBox className="absolute bottom-3 left-3 right-3 text-[14px] md:bottom-4 md:left-4 md:right-auto md:max-w-[19rem]">
                {dealwireCase.summary}
              </NarrationBox>
            </ComicPanel>

            {/* the figures, each with a leader line back to the drawing */}
            <dl className="col-span-12 grid grid-cols-2 content-center gap-x-6 gap-y-6 md:col-span-6">
              {dealwireCase.tags.map((t) => (
                <div key={t.label} className="relative border-t-2 border-v-ink pt-2">
                  <span aria-hidden="true" className="absolute -top-[5px] left-0 size-2 bg-v-ink" />
                  <dd className="font-display text-[clamp(2.25rem,4.4vw,3.75rem)] leading-none tabular-nums">{t.value}</dd>
                  <dt className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-v-char">{t.label}</dt>
                </div>
              ))}
            </dl>

            <ol className="col-span-12 grid gap-5 border-t-2 border-v-ink pt-6 md:grid-cols-2 md:gap-x-10">
              {dealwire.points.map((p, i) => (
                <li key={i} className="flex gap-3 text-[15px] leading-relaxed">
                  <span className="font-mono text-[11px] leading-6 text-v-char">0{i + 1}</span>
                  <span>{p}</span>
                </li>
              ))}
            </ol>
            <div className="col-span-12 flex flex-wrap items-center justify-between gap-3 border-t-2 border-v-ink pt-3">
              <p className="font-mono text-[12px] uppercase tracking-[0.12em]">Stack · {dealwire.stack.join(" · ")}</p>
              <Link href="/experience/" className="ink-link font-mono text-[12px] uppercase tracking-[0.12em]">
                Full experience log →
              </Link>
            </div>
          </div>
        </article>

        {/* the route ahead */}
        <div className="relative mt-20 md:mt-28">
          <Mono className="relative text-v-char">The route ahead · two ports plotted</Mono>
          <ol className="relative mt-8 space-y-16 md:space-y-24">
            <Destination flag="Next port · incoming" company="Klaviyo" roleName={role("Klaviyo")} dates="Spring 2027 · Jan — May" place="Boston, MA" className="md:pr-[22%]"
              // down the empty right-hand side, through the gap, into the top of the next photo
              route={
                <div aria-hidden="true" className="absolute inset-x-0 -bottom-24 -top-12 hidden md:block">
                  <Route d="M92 0 C 94 30, 95 82, 80 88 S 40 84, 40 100" className="size-full" />
                  <span className="absolute left-[40%] top-full z-10 -ml-2 -mt-2 size-4 rounded-full border-[3px] border-v-ink bg-v-orange" />
                </div>
              }
            >
              <ComicPanel dashed label="Boston from the air">
                <ParallaxLayer name="boston-aerial" alt="Back Bay and the Charles River from the air" className="w-full" />
              </ComicPanel>
            </Destination>
            <Destination
              flag="On the chart · incoming"
              company="IBM"
              sub="Z Atlas"
              roleName={role("IBM")}
              dates="Summer 2027"
              place="Poughkeepsie, NY"
              className="md:pl-[22%]"
            >
              <ComicPanel dashed label="Poughkeepsie">
                <ParallaxLayer name="mid-hudson-bridge" alt="Driving over the Mid-Hudson Bridge at Poughkeepsie" className="w-full" />
              </ComicPanel>
            </Destination>
          </ol>
          <p className="mt-10 max-w-md border-l-2 border-dashed border-v-ink pl-4 text-[15px] leading-relaxed md:ml-[22%]">
            Neither has sailed yet. These pages of the log stay blank until the work is done.
          </p>
        </div>
      </div>
    </section>
  );
}
