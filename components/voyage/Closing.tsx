import timeline from "@/content/timeline.json";
import { site } from "@/lib/site";
import { ChapterHeading, ComicPanel, Mono, ParallaxLayer, Sun } from "./comic";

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

/** Chapter 05: a two-page journal spread. */
export function CaptainsLog() {
  return (
    <section id="log" data-chapter="04" aria-labelledby="log-title" className="relative">
      <ChapterHeading id="log-title" n="04" title="The captain's log" kicker="Notes from between the ports." />
      <div className="mx-auto max-w-[1400px] px-4 py-20 md:px-10 md:py-28">
        <div className="relative grid border-2 border-v-ink md:grid-cols-2">
          <span aria-hidden="true" className="absolute inset-y-0 left-1/2 hidden w-0.5 bg-v-ink md:block" />
          {/* left page */}
          <div className="ruled relative p-6 md:p-10">
            <Mono className="text-v-char">Log · {current?.term ?? "Now"}</Mono>
            <ol className="mt-6 space-y-9">
              {entries.map((e, i) => (
                <li key={e.title} data-enter={i % 2 ? "right" : "left"} className={i % 2 ? "md:pl-10" : ""}>
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-v-char">{e.when}</p>
                  <h3 className="mt-1 font-hand text-4xl font-bold leading-none">{e.title}</h3>
                  <p className="mt-2 max-w-md text-[15px] leading-relaxed">{e.body}</p>
                </li>
              ))}
            </ol>
            <ParallaxLayer name="quill" speed={-0.08} className="absolute -left-4 bottom-6 hidden w-12 -rotate-12 md:block" />
          </div>

          {/* right page */}
          <div className="ruled relative border-t-2 border-v-ink p-6 md:border-t-0 md:p-10">
            <ComicPanel label="Resting on a ridge, looking out over the mountains">
              <ParallaxLayer name="pj-mountains" alt="The traveller resting on a ridge, looking out over mountains" className="w-full" />
            </ComicPanel>
            <ParallaxLayer name="portrait-looking-up" speed={-0.15} alt="The traveller looking up at the sky" className="ml-auto mt-6 w-40 md:w-48" />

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
                <ParallaxLayer name="pocket-compass" className="w-14 shrink-0 md:w-16" />
                <div>
                  <Mono className="text-v-char">Currently studying</Mono>
                  <p className="mt-1 font-hand text-2xl leading-tight">{current.courses.map((c) => c.name).join(", ")}</p>
                </div>
              </div>
            )}
            <ParallaxLayer name="postage-stamp" className="absolute -right-5 -top-6 w-16 rotate-6 md:w-20" />
          </div>
        </div>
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
    <section id="contact" data-chapter="05" aria-labelledby="contact-title" className="relative mt-8">
      {/* a tall runway with a sticky stage: the ship crosses the horizon as you scroll */}
      <div data-scene="epilogue" className="relative h-[220vh]">
      <div className="sticky top-0 h-svh min-h-[560px] overflow-hidden">
        <div data-e="sun" className="absolute left-1/2 top-[27%] w-[min(64vw,620px)] -translate-x-1/2">
          <Sun />
        </div>
        <ParallaxLayer name="cloud-bank" drift={6} className="absolute -left-[4%] top-[44%] w-[30vw] max-w-[420px]" />
        <ParallaxLayer name="thin-clouds" drift={-8} className="absolute -right-[2%] top-[40%] w-[28vw] max-w-[380px]" />
        <ParallaxLayer name="birds" drift={10} className="absolute right-[18%] top-[36%] w-[14vw] max-w-[180px]" />
        <ParallaxLayer name="lighthouse-coast" className="absolute bottom-[30%] left-0 w-[44vw] max-w-[620px] opacity-80" />
        <ParallaxLayer name="island-city" className="absolute bottom-[30%] right-[3%] w-[22vw] max-w-[300px] opacity-70" />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-[30%] h-0.5 bg-v-ink" />
        <div className="absolute inset-x-[4%] bottom-[12%] h-0">
          <div data-ship className="absolute bottom-0 left-0 w-[40vw] max-w-[280px] md:w-[18vw]">
            <ParallaxLayer name="sailing-ship" alt="The traveller's ship under full sail, heading for the horizon" className="w-full" />
          </div>
        </div>
        <ParallaxLayer name="water-ripples" className="absolute bottom-[20%] left-[40%] w-[40vw] max-w-[540px]" />
        <div aria-hidden="true" className="absolute inset-x-0 -bottom-2 flex">
          <ParallaxLayer name="wave" className="w-1/3 min-w-[260px]" />
          <ParallaxLayer name="wave" className="w-1/3 min-w-[260px] -scale-x-100" />
          <ParallaxLayer name="wave" className="w-1/3 min-w-[260px]" />
        </div>

        <div data-e="title" className="absolute inset-x-0 top-[8%] z-10 px-5 text-center">
          <Mono className="text-v-char">Epilogue · Beyond the horizon</Mono>
          <h2 id="contact-title" className="mt-3 font-display text-[clamp(3.5rem,10.5vw,10rem)] uppercase leading-[0.82]">
            The voyage<br />continues.
          </h2>
        </div>
      </div>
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
        </footer>
    </section>
  );
}
