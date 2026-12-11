import timeline from "@/content/timeline.json";
import type { InkName } from "@/lib/voyage-assets";
import { ChapterMark, ComicPanel, Mono, NarrationBox, ParallaxLayer } from "./comic";

const { education, academic } = timeline;

// Coursework from the timeline, sorted into three margins.
const courses = academic.flatMap((t) => t.courses).filter((c) => !/seminar/i.test(c.name));
const isMath = (n: string) => /calculus|linear|differential|probability|discrete/i.test(n);
const isSystems = (n: string) => /cloud|database|logic|theory/i.test(n);
const subjects = [
  { title: "Programming", list: courses.filter((c) => !isMath(c.name) && !isSystems(c.name)) },
  { title: "Mathematics", list: courses.filter((c) => isMath(c.name)) },
  { title: "Systems & theory", list: courses.filter((c) => isSystems(c.name)) },
];
const current = academic.find((t) => "current" in t && t.current);

// Smaller panels set around the arrival shot, each at its own size and offset.
const around: { art: InkName; name: string; className: string }[] = [
  { art: "snell-library", name: "Snell Library", className: "col-span-12 sm:col-span-6 md:col-span-4 md:-mt-24 md:ml-8" },
  { art: "shillman-hall", name: "Shillman Hall", className: "col-span-6 md:col-span-3 md:mt-10" },
  { art: "krentzman-quad", name: "Krentzman Quad", className: "col-span-6 md:col-span-5 md:-mt-6" },
];

export default function Campus() {
  return (
    <section id="campus" data-chapter="02" aria-labelledby="campus-title" className="relative pt-28 md:pt-40">
      <div className="mx-auto w-full max-w-[1320px] px-5 md:px-10">
        <ChapterMark n="02" id="campus-title" title="Arriving at Northeastern" kicker="Huntington Ave, Boston" />

        {/* the arrival: one establishing shot with the manifest in its margin */}
        <div className="mt-10 grid grid-cols-12 gap-5 md:mt-14 md:gap-6">
          <ComicPanel className="col-span-12 md:col-span-8" label="Arriving on campus between ISEC and EXP">
            <ParallaxLayer
              name="neu-arrival"
              alt="Jackson, seen from behind with his backpack, walking onto Northeastern's campus between ISEC, EXP and the PedX bridge"
              className="w-full"
            />
            <div aria-hidden="true" className="absolute inset-0 hidden font-mono text-[10px] uppercase tracking-[0.18em] sm:block">
              <span className="absolute left-[10%] top-[8%] bg-v-ink px-1.5 py-0.5 text-v-off">ISEC</span>
              <span className="absolute right-[16%] top-[44%] bg-v-ink px-1.5 py-0.5 text-v-off">PedX</span>
              <span className="absolute right-[10%] top-[8%] bg-v-ink px-1.5 py-0.5 text-v-off">EXP</span>
            </div>
          </ComicPanel>

          <aside className="col-span-12 flex flex-col gap-5 md:col-span-4 md:justify-end md:pb-6" aria-label="Education">
            <div className="narration p-5 md:p-6">
              <Mono className="text-v-char">Ship&apos;s manifest · Education</Mono>
              <p className="mt-3 font-display text-3xl uppercase leading-none md:text-4xl">{education.school}</p>
              <p className="mt-2 text-[15px]">{education.degree}</p>
              <ul className="mt-4 space-y-1 border-t-2 border-v-ink pt-3 font-mono text-[12px] uppercase tracking-[0.08em]">
                <li className="font-semibold">Boston, MA</li>
                {education.honors.map((h) => (
                  <li key={h}>✦ {h}</li>
                ))}
              </ul>
            </div>
          </aside>

          {around.map((b, i) => (
            <figure key={b.name} className={`relative z-10 ${b.className}`}>
              <ComicPanel reveal={i === 1 ? "rise" : i === 2 ? "wipe-l" : "wipe"} className="w-full">
                <ParallaxLayer name={b.art} alt={`${b.name}, Northeastern University`} className="w-full scale-[1.08]" />
              </ComicPanel>
              <figcaption className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em]">{b.name}</figcaption>
            </figure>
          ))}
        </div>

        {/* studying: the figure at the desk, coursework set in the margins around him */}
        <div className="mt-20 grid grid-cols-12 items-start gap-6 md:mt-28">
          <div className="col-span-12 md:col-span-4">
            <ParallaxLayer name="studying" alt="Jackson typing on a laptop with books stacked beside him" className="w-[80%] max-w-[360px] md:w-full" />
            {current && (
              <NarrationBox dark tag={`Currently · ${current.term}`} className="mt-6">
                {current.courses.map((c) => c.name).join(" · ")}
              </NarrationBox>
            )}
          </div>
          <div className="col-span-12 grid gap-8 sm:grid-cols-3 md:col-span-8 md:gap-6 md:pt-10">
            {subjects.map((s) => (
              <div key={s.title}>
                <h3 className="border-b-2 border-v-ink pb-2 font-display text-2xl uppercase md:text-3xl">{s.title}</h3>
                <ul className="mt-3 space-y-2 text-[15px] leading-snug">
                  {s.list.map((c) => (
                    <li key={c.name}>
                      {"code" in c && c.code && <span className="block font-mono text-[10px] tracking-[0.12em] text-v-char">{c.code}</span>}
                      {c.name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
