import timeline from "@/content/timeline.json";
import { site } from "@/lib/site";
import photos from "@/content/photos.json";
import { ChapterMark, ComicPanel, Mono, NextStop, ParallaxLayer } from "./comic";

// Reflections, each drawn from the work it came out of; nothing here is a claim the projects don't back.
const entries = [
  { when: "On building", title: "Backends that hold under load.", body: "Gmail sync, property data, an MCP server teams build on: the work I like best is the part that has to keep running." },
  { when: "On numbers", title: "If a number matters, compute it.", body: "SkyPrint takes its CO2 and contrail figures from aircraft data, not model output. Hermit's agent plans; deterministic code does the matching." },
  { when: "On testing", title: "Break it on purpose.", body: "PyStruct runs 49,000+ randomized assertions against 49 invariants, from tokenizer to evaluator." },
  { when: "On crews", title: "Ship with a crew.", body: "Led a five-person team to first place at HackBeanPot with Impact Trails." },
];
const tally = [
  ["HackBeanPot 2026", "1st · Impact Trails"],
  ["MIT Bitcoin Hackathon", "3rd · L3"],
  ["HackPrinceton 2026", "Hermit · 186 commits in 2 days"],
  ["VitalHack", "AfterCare · 1 day, start to demo"],
];
const current = timeline.academic.find((t) => "current" in t && t.current);

/** Jackson's own photos have no license and need no credit. */
type Photo = { src: string; title?: string; by?: string; license?: string; page?: string };

/** "CC BY-SA 4.0" -> its page on creativecommons.org */
const licenseUrl = (l: string) => `https://creativecommons.org/licenses/${l.slice(3).toLowerCase().replace(" ", "/")}/`;

/** A project screenshot, cropped to the top and printed in the page's ink. */
const Shot = ({ src, alt }: { src: string; alt: string }) => (
  // eslint-disable-next-line @next/next/no-img-element -- static export, images are pre-sized WebP
  <img src={src} alt={alt} width={1600} height={1000} loading="lazy" decoding="async" className="aspect-square w-full object-cover object-left-top mix-blend-multiply grayscale" />
);

/** Chapter 04: a two-page journal spread. */
export function CaptainsLog() {
  return (
    <section id="log" data-chapter="04" aria-labelledby="log-title" className="relative pt-28 md:pt-40">
      <div className="mx-auto w-full max-w-[1320px] px-5 md:px-10">
        <ChapterMark n="04" id="log-title" title="The captain's log" kicker="Notes from between the ports." />
        <div className="relative mt-10 grid border-2 border-v-ink md:mt-14 md:grid-cols-2">
          <span aria-hidden="true" className="absolute inset-y-0 left-1/2 hidden w-0.5 bg-v-ink md:block" />
          {/* left page */}
          <div className="ruled relative p-6 md:p-10">
            <Mono className="text-v-char">Log · {current?.term ?? "Now"}</Mono>
            <ol className="mt-6 space-y-9">
              {entries.map((e, i) => (
                <li key={e.title} className={i % 2 ? "md:pl-10" : ""}>
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-v-char">{e.when}</p>
                  <h3 className="mt-1 font-hand text-4xl font-bold leading-none">{e.title}</h3>
                  <p className="mt-2 max-w-md text-[15px] leading-relaxed">{e.body}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* right page */}
          <div className="ruled relative border-t-2 border-v-ink p-6 md:border-t-0 md:p-10">
            <div className="grid grid-cols-2 gap-4">
              <ComicPanel label="Hermit">
                <Shot src="/shots/hermit.webp" alt="Hermit, built at HackPrinceton" />
              </ComicPanel>
              <ComicPanel className="mt-8" label="AfterCare">
                <Shot src="/shots/aftercare.webp" alt="AfterCare, built at VitalHack" />
              </ComicPanel>
            </div>

            <div className="mt-8">
              <Mono className="text-v-char">Hackathon tally</Mono>
              <table className="mt-3 w-full border-collapse text-left text-[14px]">
                <tbody>
                  {tally.map(([where, what]) => (
                    <tr key={where} className="border-b border-v-ink/40">
                      <th scope="row" className="py-2 pr-4 font-semibold">{where}</th>
                      <td className="py-2 font-mono text-[12px] uppercase tracking-[0.08em]">{what}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {current && (
              <div className="mt-8 flex items-start gap-4">
                <div>
                  <Mono className="text-v-char">Currently studying</Mono>
                  <p className="mt-1 font-hand text-2xl leading-tight">{current.courses.map((c) => c.name).join(", ")}</p>
                </div>
              </div>
            )}
          </div>
        </div>
        <NextStop to="Klaviyo" why="Spring 2027, back in Boston." />
      </div>
    </section>
  );
}

/** Epilogue: aboard, sailing for a horizon not yet drawn. */
export function Epilogue() {
  const links = [
    { label: "GitHub", href: site.github, hint: "github.com/JacksonZheng07" },
    { label: "LinkedIn", href: site.linkedin, hint: "in/zheng-jackson" },
    { label: "Email", href: `mailto:${site.email}`, hint: site.email },
  ];
  return (
    <section id="contact" data-chapter="05" aria-labelledby="contact-title" className="relative overflow-hidden pt-28 md:pt-40">
      <div className="relative z-10 px-5 text-center">
        <Mono className="text-v-char">Epilogue · Beyond the horizon</Mono>
        <h2 id="contact-title" className="mt-5 font-display text-[clamp(3.5rem,10vw,9.5rem)] uppercase leading-[0.93]">
          The voyage
          <br />
          continues.
        </h2>
      </div>

      {/* the closing scene: Boston Light, its sky fading into the page */}
      <div className="relative [mask-image:linear-gradient(180deg,transparent,#000_35%)]">
        <ParallaxLayer name="boston-light" alt="Boston Light on Little Brewster Island at dusk" className="h-[clamp(300px,54vw,860px)]! w-full object-cover" />
      </div>

        <footer className="relative border-t-2 border-v-ink bg-v-ink text-v-off">
          <ul className="mx-auto grid max-w-[1400px] grid-cols-2 md:grid-cols-3">
            {links.map((l, i) => (
              <li key={l.label} className={`border-v-char ${i % 2 === 0 ? "border-r" : ""} ${i < 2 ? "border-b md:border-b-0" : ""} ${i === 2 ? "col-span-2 md:col-span-1" : ""} md:border-r last:border-r-0`}>
                <a
                  href={l.href}
                  {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="group flex flex-col gap-1 px-5 py-5 transition-colors hover:bg-v-orange hover:text-v-ink md:px-8 md:py-7"
                >
                  <span className="font-display text-3xl uppercase md:text-5xl">
                    {l.label} <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                  </span>
                  <span className="truncate font-mono text-[11px] tracking-[0.08em] text-v-gray group-hover:text-v-ink">{l.hint}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="mx-auto flex max-w-[1400px] flex-wrap justify-between gap-2 border-t border-v-char px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-v-gray md:px-8">
            <span>© {new Date().getFullYear()} {site.name} · {site.location}</span>
            <a href="#prologue" className="hover:text-v-off">↑ Back to the beginning</a>
          </div>
          <details className="mx-auto max-w-[1400px] border-t border-v-char px-5 py-3 text-[13px] text-v-off/80 md:px-8">
            <summary className="w-max cursor-pointer py-1">Photo credits</summary>
            <p className="mt-2">Photos from Wikimedia Commons, cropped and printed in one ink. The adapted versions keep each photo&apos;s license.</p>
            <ul className="mt-3 grid gap-x-8 gap-y-2 pb-4 md:grid-cols-2">
              {(Object.values(photos) as Photo[]).filter((p) => p.license).map((p) => (
                <li key={p.src}>
                  <a href={p.page} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-v-orange">{p.title}</a>, {p.by},{" "}
                  {p.license === "Public domain" || !p.license ? "public domain" : <a href={licenseUrl(p.license)} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-v-orange">{p.license}</a>}
                </li>
              ))}
            </ul>
          </details>
        </footer>
    </section>
  );
}
