import type { Metadata } from "next";
import { primary, wrap } from "@/components/ui";
import timeline from "@/content/timeline.json";
import { pageMeta } from "@/lib/meta";
import { page } from "@/lib/pages";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMeta(page("/resume/"));

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const when = (s: string) => (s === "present" ? "Present" : `${months[Number(s.slice(5, 7)) - 1]} ${s.slice(0, 4)}`);
const range = (e: { start: string; end?: string }) =>
  e.start === "incoming" ? "Incoming" : [e.start, e.end].filter((s): s is string => !!s).map(when).join(" – ");
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "");

const work = timeline.career.filter((e) => e.kind === "work");
const built = timeline.career.filter((e) => e.kind !== "work" && e.title !== "AfterCare");

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-9 print:mt-3">
      <h2 className="border-b border-ink pb-1 text-lg font-extrabold tracking-[-0.02em] print:text-[11pt]">{title}</h2>
      {children}
    </section>
  );
}

function Entry({ name, role, dates, points }: { name: string; role: string; dates: string; points: string[] }) {
  return (
    <article className="mt-4 break-inside-avoid print:mt-1.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <h3 className="font-bold">{name}<span className="font-normal text-body print:text-ink">, {role}</span></h3>
        <p className="text-sm text-body print:text-[8.5pt] print:text-ink">{dates}</p>
      </div>
      {points.length > 0 && (
        <ul className="mt-1 list-disc pl-5 marker:text-accent">
          {points.map((p) => <li key={p} className="mt-1 print:mt-0">{p}</li>)}
        </ul>
      )}
    </article>
  );
}

export default function Resume() {
  return (
    <div className={`${wrap} py-14 md:py-20 print:max-w-none print:p-0`}>
      <a href="/Jackson-Zheng-Resume.pdf" download className={`${primary} no-print mb-8`}>Download the PDF</a>
      <article className="max-w-[860px] rounded-2xl bg-white p-6 text-[15px] leading-relaxed ring-1 ring-line sm:p-12 print:max-w-none print:rounded-none print:p-0 print:text-[8.7pt] print:leading-[1.32] print:ring-0">
        <h1 className="text-4xl font-extrabold tracking-[-0.045em] print:text-[20pt]">{site.name}</h1>
        <p className="mt-2 flex flex-wrap gap-x-5 text-body print:mt-0 print:text-ink">
          <a className="hover:text-accent" href={`mailto:${site.email}`}>{site.email}</a>
          <a className="hover:text-accent" href={site.linkedin}>{bare(site.linkedin)}</a>
          <a className="hover:text-accent" href={site.github}>{bare(site.github)}</a>
          <span>{site.location}</span>
        </p>
        <Block title="Education">
          <Entry name={timeline.education.school} role={timeline.education.degree} dates={timeline.education.dates} points={[timeline.education.honors.join(", ")]} />
        </Block>
        <Block title="Experience">
          {work.map((e) => <Entry key={e.org} name={e.org} role={e.title} dates={range(e)} points={e.points} />)}
        </Block>
        <Block title="Projects">
          {built.map((e) => <Entry key={e.title} name={e.title} role={e.org} dates={range(e)} points={e.points} />)}
        </Block>
        <Block title="Skills">
          <dl className="mt-3 grid gap-1 print:mt-1 print:gap-0">
            {timeline.skills.map((s) => (
              <div key={s.area} className="sm:grid sm:grid-cols-[9rem_1fr] print:grid print:grid-cols-[7rem_1fr]">
                <dt className="font-bold">{s.area}</dt>
                <dd>{s.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </Block>
      </article>
    </div>
  );
}
