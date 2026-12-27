import type { Metadata } from "next";
import Link from "next/link";
import LangLab from "@/components/lab/LangLab";
import LoadLab from "@/components/lab/LoadLab";
import MatchLab from "@/components/lab/MatchLab";
import { Arrow, Label, d, wrap } from "@/components/ui";
import { pageMeta } from "@/lib/meta";
import { page } from "@/lib/pages";

export const metadata: Metadata = pageMeta(page("/lab/"));

function Experiment({ id, title, children, tryThis, href, from, lab }: {
  id: string; title: string; children: React.ReactNode; tryThis: string; href: string; from: string; lab: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 border-t border-line py-16 md:py-24">
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-16">
        <h2 id={`${id}-title`} className="text-[clamp(2rem,4.5vw,3.5rem)] font-extrabold leading-[1.02] tracking-[-0.045em]">{title}</h2>
        <div className="text-[17px] leading-relaxed text-body">
          {children}
          <p className="mt-3 text-ink"><strong>Try this:</strong> {tryThis}</p>
        </div>
      </div>
      <div className="mt-10">{lab}</div>
      <Link href={href} className="group mt-6 inline-flex items-center py-2 font-semibold hover:text-accent">
        Where this comes from: {from}<Arrow />
      </Link>
    </section>
  );
}

export default function Lab() {
  return (
    <div className={`${wrap} pb-8`}>
      <header className="pb-14 pt-16 md:pb-20 md:pt-24">
        <div data-intro><Label>The lab</Label></div>
        <h1 data-intro style={d(80)} className="mt-6 max-w-5xl text-balance text-[clamp(2.75rem,7vw,5.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
          Don&apos;t take my word for it.<br />Run it.
        </h1>
        <p data-intro style={d(160)} className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-body md:text-xl">
          Three ideas from my projects, small enough to play with. Everything here is computed in your browser as you change it.
        </p>
      </header>

      <Experiment
        id="load"
        title="A cache is the difference between 1ms and falling over"
        tryThis="turn the cache off and watch the queue fill, then turn it back on and see how long recovery takes."
        href="/projects/dealwire/"
        from="the property data layer at Dealwire"
        lab={<LoadLab />}
      >
        <p>Some records are read far more than others. Keep those in memory and most requests never touch the database. This is a simulation with made-up sizes, not Dealwire&apos;s numbers.</p>
      </Experiment>

      <Experiment
        id="rooms"
        title="Fitting a business into rooms that already exist"
        tryThis="switch between the two methods, then give the storage room plumbing."
        href="/projects/hermit/"
        from="room matching in Hermit"
        lab={<MatchLab />}
      >
        <p>Each number is roughly how much work a room would need. The Hungarian algorithm finds the cheapest set of choices overall, without trying every combination. The floor plan is invented.</p>
      </Experiment>

      <Experiment
        id="language"
        title="What a program looks like from the inside"
        tryThis="step through the loop, then break something and read the error."
        href="/projects/pystruct/"
        from="PyStruct, my full interpreter"
        lab={<LangLab />}
      >
        <p>A pocket-sized language written for this page: a tokenizer, a parser and an evaluator that pauses after every statement so you can see what it knows.</p>
      </Experiment>
    </div>
  );
}
