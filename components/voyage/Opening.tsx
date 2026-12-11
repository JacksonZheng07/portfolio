import { site } from "@/lib/site";
import { ChapterHeading, ComicPanel, Mono, NarrationBox, Note, ParallaxLayer, Sun } from "./comic";

/** Prologue: the traveller alone at the horizon; scrolling closes in on his face, then the city rises. */
export function Prologue() {
  return (
    <section id="prologue" data-chapter="00" data-scene="prologue" aria-labelledby="voyage-title" className="relative h-[280vh] motion-reduce:h-auto">
      <div data-stage className="sticky top-0 h-svh overflow-hidden motion-reduce:relative">
        {/* sky */}
        <div data-p="sun" className="absolute right-[6%] top-[16%] w-[min(42vw,520px)] md:right-[12%]">
          <Sun />
        </div>
        <ParallaxLayer name="cloud-bank" drift={10} className="absolute left-[2%] top-[12%] w-[46vw] max-w-[620px] opacity-90" />
        <ParallaxLayer name="thin-clouds" drift={-14} className="absolute right-0 top-[7%] w-[40vw] max-w-[540px]" />
        <ParallaxLayer name="birds" drift={18} className="absolute left-[44%] top-[30%] w-[22vw] max-w-[260px]" />

        {/* horizon */}
        <ParallaxLayer name="mountains" className="absolute bottom-[26%] right-[38%] w-[26vw] max-w-[360px] opacity-70" />
        <ParallaxLayer name="island-city" className="absolute bottom-[26%] right-[2%] w-[34vw] max-w-[460px]" />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-[26%] h-0.5 bg-v-ink" />
        <ParallaxLayer name="water-ripples" className="absolute bottom-[11%] left-[34%] w-[46vw] max-w-[620px] opacity-80" />

        {/* the traveller */}
        <div data-p="hero" className="absolute bottom-[3%] left-[4%] w-[min(72vw,33vh)] max-w-[360px] origin-bottom md:left-[8%] md:w-[min(24vw,33vh)]">
          <ParallaxLayer name="standing-on-rock" priority alt="The traveller, seen from behind, standing alone on a rock and looking out to sea" className="w-full" />
        </div>
        <ParallaxLayer name="rock-foreground" className="absolute -bottom-1 left-0 w-full" />

        {/* title */}
        <div data-p="title" className="absolute inset-x-0 top-[10vh] px-5 md:top-[12vh] md:px-10">
          <Mono className="text-v-char">Log 00 · Every voyage begins somewhere</Mono>
          <h1 id="voyage-title" className="mt-3 font-display text-[clamp(3.5rem,min(17vw,22vh),17rem)] uppercase leading-[0.8] tracking-[-0.01em]">
            The Voyage
            <span className="sr-only"> of {site.name}, software engineer</span>
          </h1>
          <div className="mt-5 flex flex-wrap items-baseline gap-x-5 gap-y-1">
            <p className="font-display text-2xl uppercase tracking-wide md:text-4xl">{site.name}</p>
            <Mono className="text-v-char">{site.role} · Lower East Side → Boston</Mono>
          </div>
        </div>

        {/* close-up: the inset that slides over the wide shot */}
        <figure data-p="closeup" className="panel absolute right-4 top-[44%] w-[56vw] max-w-[430px] md:right-[7%] md:top-[30%] md:w-[30vw]" style={{ clipPath: "polygon(0 0, 100% 0, 100% 22%, 83.5% 100%, 0 100%)" }}>
          <ParallaxLayer name="portrait-big" alt="Close-up: the traveller looking up toward the horizon" className="w-full" />
        </figure>
        <div data-p="caption" className="absolute bottom-[8%] right-4 max-w-[17rem] md:bottom-[12%] md:right-[9%]">
          <NarrationBox reveal={null}>
            Every voyage begins somewhere. <strong>Mine began on the Lower East Side.</strong>
          </NarrationBox>
        </div>

        {/* the city rises in, and chapter 01 opens in the emptied sky above it */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 motion-reduce:hidden">
          <div data-p="ch1" className="invisible mb-6 bg-v-ink py-10 text-v-off motion-reduce:hidden md:py-14" style={{ clipPath: "polygon(0 12%, 100% 0, 100% 88%, 0 100%)" }}>
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-end justify-between gap-x-10 gap-y-3 px-6 md:px-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-v-gray">Chapter 01</p>
              <p className="mt-3 font-display text-[clamp(2.75rem,min(8vw,14vh),8.5rem)] uppercase leading-[0.85]">Where it all began</p>
            </div>
            <p className="max-w-xs font-hand text-2xl leading-tight text-v-orange md:text-3xl">Lower East Side, Manhattan.</p>
          </div>
        </div>
          <div data-p="city" className="mx-auto flex w-[min(100%,190vh)] items-end justify-center">
            <ParallaxLayer name="nyc-brownstones" className="w-[31%]" />
            <ParallaxLayer name="manhattan-skyline" className="w-[19%]" />
            <ParallaxLayer name="brooklyn-bridge" className="w-[46%]" />
          </div>
        </div>

        <div data-p="cue" className="absolute bottom-5 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 motion-reduce:hidden">
          <Mono className="bg-v-orange px-2 py-0.5 text-v-ink">Scroll to begin</Mono>
          <span aria-hidden="true" className="scroll-cue block h-10 w-0.5 bg-v-ink" />
        </div>
      </div>
    </section>
  );
}

/** Chapter 01: New York, in overlapping panels from different angles. */
export function NewYork() {
  return (
    <section id="nyc" data-chapter="01" aria-labelledby="nyc-title" className="relative">
      {/* the visible chapter 01 title plays inside the prologue; this one serves screen readers and reduced motion */}
      <div className="sr-only motion-reduce:not-sr-only">
        <ChapterHeading id="nyc-title" n="01" title="Where it all began" kicker="Lower East Side, Manhattan." />
      </div>

      <div className="mx-auto grid max-w-[1400px] grid-cols-12 gap-4 px-4 pb-20 pt-12 md:gap-6 md:px-10 md:pb-32 md:pt-16">
        {/* row 1: the establishing shot and the street */}
        <ComicPanel reveal="diag" className="col-span-12 md:col-span-8" clip="polygon(0 0, 100% 0, 96% 100%, 0 100%)" label="The traveller as a kid looking up at the Manhattan skyline">
          <ParallaxLayer name="pj-nyc" alt="The traveller looking up at the Manhattan skyline and the Brooklyn Bridge" className="w-full" />
          <div className="absolute left-3 top-3 md:left-5 md:top-5">
            <NarrationBox tag="Chapter 01 · Lower East Side">I grew up on the Lower East Side of Manhattan.</NarrationBox>
          </div>
        </ComicPanel>
        <ComicPanel reveal="right" className="col-span-12 md:col-span-4" label="New York walk-ups with stoops and fire escapes">
          <ParallaxLayer name="nyc-brownstones" alt="A row of New York walk-ups with stoops and fire escapes" className="h-full w-full object-cover" />
        </ComicPanel>

        {/* row 2: the skyline, the voice-over, the eyes */}
        <ComicPanel reveal="up" className="col-span-5 md:col-span-3" label="The Empire State Building above the midtown skyline">
          <ParallaxLayer name="manhattan-skyline" alt="The Empire State Building above the midtown skyline" className="mx-auto w-[78%] pt-4" />
        </ComicPanel>
        <div className="col-span-7 self-center md:col-span-5">
          <NarrationBox dark>New York City, all my life, until Northeastern.</NarrationBox>
        </div>
        <ComicPanel reveal="up" className="col-span-12 self-center md:col-span-4" label="A close-up of the traveller's eyes under his hood">
          {/* the drawing carries its own frame; scale it past the panel edge so only one border shows */}
          <ParallaxLayer name="eye-closeup" alt="Close-up of the traveller's eyes" className="w-full scale-[1.1]" />
        </ComicPanel>
      </div>

      {/* the walk across the bridge */}
      <div data-scene="walk" className="relative overflow-hidden border-y-2 border-v-ink">
        <div className="halftone halftone-fade absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="relative mx-auto flex max-w-[1400px] items-end justify-between px-4 pt-16 md:px-10">
          <ParallaxLayer name="brooklyn-bridge" speed={-0.1} alt="The Brooklyn Bridge with lower Manhattan behind it" className="w-[64%] max-w-[760px]" />
          <ParallaxLayer name="manhattan-skyline" speed={-0.2} className="w-[16%] max-w-[180px] opacity-80" />
          <ParallaxLayer name="nyc-brownstones" className="hidden w-[18%] max-w-[260px] md:block" />
        </div>
        <div data-walker className="absolute bottom-0 left-0 w-[22vw] max-w-[190px]">
          <ParallaxLayer name="walking-backpack" alt="The traveller walking with a backpack" className="w-full" />
        </div>
        <Mono className="absolute right-4 top-4 text-v-char md:right-10">Lower East Side · Manhattan</Mono>
      </div>

      <div className="mx-auto max-w-[1400px] px-4 py-6 md:px-10 md:py-8">
        <Note className="ml-auto max-w-md rotate-1 text-right">Then north, to Boston →</Note>
      </div>
    </section>
  );
}

/** The train north: on desktop vertical scroll pans across the NYC→Boston panorama; on touch it swipes. */
export function Transit() {
  const stops = [
    { at: "4%", top: "8%", tag: "New York", body: "Leaving the Lower East Side." },
    { at: "33%", top: "62%", tag: "Northbound", body: "The skyline gets smaller in the window." },
    { at: "53%", top: "4%", tag: "NYC → BOS", body: "One dotted line on the map." },
    { at: "75%", top: "70%", tag: "Boston", body: "A new city. A new chapter.", dark: true },
  ];
  return (
    <section data-scene="transit" data-chapter="01" aria-label="The journey from New York to Boston" className="relative bg-v-orange">
      <div className="flex h-[86svh] flex-col md:h-svh md:pt-12">
        <div className="flex items-center gap-4 border-y-2 border-v-ink px-4 py-3 md:px-10">
          <Mono>NYC</Mono>
          <div className="relative h-0.5 flex-1">
            <span aria-hidden="true" className="absolute inset-0 border-t-2 border-dotted border-v-ink/60" />
            <span aria-hidden="true" data-train-fill className="absolute inset-0 origin-left bg-v-ink" />
            <span aria-hidden="true" data-train-dot className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 border-2 border-v-ink bg-v-off" style={{ left: "100%" }} />
          </div>
          <Mono>BOS</Mono>
          <Mono className="hidden text-v-char md:block">· swipe or scroll</Mono>
        </div>
        <div data-strip className="strip relative flex-1">
          <div data-track className="relative h-full w-max">
            <ParallaxLayer
              name="panorama"
              alt="Panorama from a New York street with the traveller and the Empire State, through a train window and a route map, to Boston and Northeastern University"
              className="h-full w-auto max-w-none"
            />
            {stops.map((s) => (
              <div key={s.tag} className="absolute w-[15rem] snap-start md:w-[18rem]" style={{ left: s.at, top: s.top }}>
                <NarrationBox tag={s.tag} dark={s.dark} reveal={null}>
                  {s.body}
                </NarrationBox>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
