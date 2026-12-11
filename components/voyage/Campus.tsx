import timeline from "@/content/timeline.json";
import type { InkName } from "@/lib/voyage-assets";
import { ChapterHeading, ComicPanel, JourneyPath, Mono, NarrationBox, ParallaxLayer } from "./comic";

const { education, academic } = timeline;

// Coursework from the timeline, sorted into the three things the study panels show.
const courses = academic.flatMap((t) => t.courses).filter((c) => !/seminar/i.test(c.name));
const isMath = (n: string) => /calculus|linear|differential|probability|discrete/i.test(n);
const isSystems = (n: string) => /cloud|database|logic|theory/i.test(n);
const subjects: { title: string; art: InkName; alt: string; list: typeof courses }[] = [
  { title: "Programming", art: "pj-laptop", alt: "The traveller coding on a laptop in a study space", list: courses.filter((c) => !isMath(c.name) && !isSystems(c.name)) },
  { title: "Mathematics", art: "vw-lantern", alt: "Writing by lantern light and plotting points on a chart", list: courses.filter((c) => isMath(c.name)) },
  { title: "Systems & theory", art: "pj-robot", alt: "The traveller assembling a small wheeled machine at a workbench", list: courses.filter((c) => isSystems(c.name)) },
];
const current = academic.find((t) => "current" in t && t.current);

const buildings: { art: InkName; name: string; note: string; clip: string; speed: number }[] = [
  { art: "isec", name: "ISEC", note: "Interdisciplinary Science & Engineering Complex", clip: "polygon(0 0, 100% 4%, 100% 100%, 0 96%)", speed: -0.1 },
  { art: "pedx-walkway", name: "PedX", note: "The pedestrian bridge over the tracks", clip: "polygon(0 6%, 100% 0, 100% 94%, 0 100%)", speed: 0.08 },
  { art: "exp", name: "EXP", note: "Science and engineering research", clip: "polygon(0 0, 100% 0, 97% 100%, 3% 100%)", speed: -0.06 },
  { art: "snell-library", name: "Snell Library", note: "Snell Library", clip: "polygon(3% 0, 100% 0, 100% 100%, 0 100%)", speed: 0.1 },
  { art: "shillman-hall", name: "Shillman Hall", note: "Shillman Hall", clip: "polygon(0 0, 97% 0, 100% 100%, 0 100%)", speed: -0.08 },
  { art: "krentzman-quad", name: "Krentzman Quad", note: "Krentzman Quad", clip: "polygon(0 4%, 100% 0, 100% 100%, 0 100%)", speed: 0.06 },
];

export default function Campus() {
  return (
    <section id="campus" data-chapter="02" aria-labelledby="campus-title" className="relative">
      <ChapterHeading id="campus-title" n="02" title="Uncharted territory" kicker="Northeastern University, Boston." tilt="right" />

      {/* arrival */}
      <div className="mx-auto grid max-w-[1400px] grid-cols-12 gap-4 px-4 py-20 md:gap-6 md:px-10 md:py-28">
        <ComicPanel reveal="diag" className="col-span-12 self-start md:col-span-7" label="Arriving at Shillman Hall">
          <ParallaxLayer name="arrival-shillman" alt="The traveller with his backpack arriving at Shillman Hall, Northeastern University" className="w-full" />
        </ComicPanel>

        <div className="relative col-span-12 flex flex-col gap-5 md:col-span-5">
          <div data-enter="right" className="narration p-5 md:p-7">
            <Mono className="text-v-char">Ship&apos;s manifest · Education</Mono>
            <p className="mt-3 font-display text-3xl uppercase leading-none md:text-4xl">{education.school}</p>
            <p className="mt-2 text-[15px]">{education.degree}</p>
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t-2 border-v-ink pt-4 font-mono text-[12px] uppercase tracking-[0.08em]">
              <div className="col-span-2">
                <dt className="text-v-char">Port</dt>
                <dd className="text-[15px] font-semibold">Boston, MA</dd>
              </div>
              {education.honors.map((h) => (
                <div key={h} className="col-span-2 sm:col-span-1">
                  <dt className="sr-only">Honor</dt>
                  <dd className="text-[13px] font-semibold">✦ {h}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="grid grid-cols-5 gap-4">
            <ComicPanel reveal="up" className="col-span-2" label="A Northeastern banner">
              <ParallaxLayer name="n-banner" alt="A Northeastern N banner on a lamp post" className="w-full" />
            </ComicPanel>
            <ComicPanel reveal="left" className="col-span-3 self-end" label="Walking onto campus">
              <ParallaxLayer name="feet" alt="Sneakers stepping onto the campus walkway" className="w-full" />
            </ComicPanel>
          </div>
        </div>
      </div>

      {/* the campus, building by building, each layer moving on its own */}
      <div data-scene="campus" className="relative">
        <div className="mx-auto max-w-[1400px] px-4 md:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Mono className="text-v-char">Chart 02.1 · Huntington Ave, Boston</Mono>
          </div>
        </div>
        <div className="relative mx-auto mt-8 max-w-[1400px] px-4 md:px-10">
          <JourneyPath d="M2 8 C 30 0, 40 40, 60 30 S 90 50, 98 46 M98 54 C 70 60, 50 95, 20 80 S 4 96, 2 98" className="absolute inset-0 hidden h-full w-full md:block" />
          <ol className="relative grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-8 md:gap-y-16">
            {buildings.map((b, i) => (
              <li key={b.name} className={i % 3 === 1 ? "md:translate-y-16" : ""}>
                <figure>
                  <div data-enter={i % 2 ? "right" : "left"} className="panel" style={{ clipPath: b.clip }}>
                    <ParallaxLayer name={b.art} speed={b.speed} alt={`${b.name}, Northeastern University`} className="w-full scale-[1.12]" />
                  </div>
                  <figcaption className="mt-3 flex items-baseline gap-3">
                    <span className="font-mono text-[11px] text-v-char">0{i + 1}</span>
                    <span className="font-display text-xl uppercase md:text-2xl">{b.name}</span>
                    {b.note !== b.name && <span className="hidden text-[13px] text-v-char lg:inline">{b.note}</span>}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* studies */}
      <div className="mx-auto max-w-[1400px] px-4 pb-12 pt-24 md:px-10 md:pb-16 md:pt-36">
        <div className="grid gap-10 md:grid-cols-3 md:gap-6">
          {subjects.map((s, i) => (
            <article key={s.title} className={i === 1 ? "md:mt-20" : i === 2 ? "md:mt-8" : ""}>
              <ComicPanel reveal={i === 1 ? "up" : i === 0 ? "left" : "right"} clip={i === 1 ? "polygon(0 4%, 100% 0, 100% 100%, 0 96%)" : undefined} label={s.alt}>
                <ParallaxLayer name={s.art} alt={s.alt} className="w-full" />
              </ComicPanel>
              <h3 className="mt-4 font-display text-3xl uppercase">{s.title}</h3>
              <ul className="mt-3 space-y-1.5 border-l-2 border-v-ink pl-4 text-[15px]">
                {s.list.map((c) => (
                  <li key={c.name}>
                    {"code" in c && c.code && <span className="mr-2 font-mono text-[11px] text-v-char">{c.code}</span>}
                    {c.name}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        {current && (
          <div className="mt-10 flex justify-end">
            <NarrationBox dark tag={`Currently · ${current.term}`} className="max-w-md">
              {current.courses.map((c) => c.name).join(" · ")}
            </NarrationBox>
          </div>
        )}
      </div>
    </section>
  );
}
