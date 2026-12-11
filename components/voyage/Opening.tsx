import { site } from "@/lib/site";
import { ChapterMark, ComicPanel, Mono, NarrationBox, Note, ParallaxLayer, Rails, Route, Sun } from "./comic";

const wrap = "mx-auto w-full max-w-[1320px] px-5 md:px-10";

/** Opening: one viewport, the traveller on the near shore with the city on the horizon he's leaving from. */
export function Prologue() {
  return (
    <section id="prologue" data-chapter="00" aria-labelledby="voyage-title" className="relative flex min-h-svh flex-col overflow-hidden pt-12">
      {/* sky */}
      <div data-speed="-36" className="absolute right-[3%] top-[16%] w-[min(60vw,560px)] md:right-[6%] md:top-[14%]">
        <Sun />
      </div>
      <ParallaxLayer name="clouds" speed={-18} className="absolute left-[44%] top-[14%] w-[min(34vw,360px)] opacity-80" />

      {/* title, set into the sky */}
      <div className={`${wrap} relative z-10 pt-[6vh] md:pt-[12vh]`}>
        <Mono className="text-v-char">A graphic novel in four ports</Mono>
        <h1 id="voyage-title" className="mt-3 font-display text-[clamp(4.5rem,min(15vw,25vh),14rem)] uppercase leading-[0.8] tracking-[-0.01em]">
          The
          <br />
          Voyage.
          <span className="sr-only"> {site.name}, software engineer.</span>
        </h1>
        <div aria-hidden="true" className="mt-6 border-l-2 border-v-ink pl-4">
          <p className="font-display text-3xl uppercase leading-none md:text-5xl">{site.name}</p>
          <p className="mt-2 font-mono text-[12px] uppercase tracking-[0.2em]">Software Engineer</p>
        </div>
      </div>

      {/* horizon: the water, and Manhattan across it */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-[16vh] md:bottom-[18vh]">
        <ParallaxLayer name="nyc-skyline" speed={-10} className="absolute bottom-0 right-[2%] w-[min(58vw,520px)] md:right-[4%]" />
        <span className="absolute inset-x-0 bottom-0 h-0.5 bg-v-ink" />
      </div>
      <ParallaxLayer name="waves" className="absolute bottom-[5vh] left-[6%] w-[min(40vw,380px)] opacity-80" />
      <ParallaxLayer name="waves" className="absolute bottom-[9vh] right-[10%] hidden w-[min(28vw,300px)] opacity-60 md:block" />

      {/* the traveller, standing on the near shore, looking up at what's next */}
      <div className="pointer-events-none absolute bottom-[2vh] right-[34%] h-[min(56svh,520px)] md:right-[42%] md:h-[min(80svh,700px)] lg:right-[38%]">
        <ParallaxLayer
          name="hero-standing"
          priority
          alt="Jackson, backpack on and hands in pockets, standing on the shore and looking up toward the horizon"
          className="h-full w-auto"
        />
      </div>

      <div className={`${wrap} relative mt-auto pb-4`}>
        <span className="flex w-max flex-col items-center gap-2">
          <Mono className="bg-v-orange px-2 py-0.5">Scroll to begin</Mono>
          <span aria-hidden="true" className="scroll-cue block h-8 w-0.5 bg-v-ink" />
        </span>
      </div>
    </section>
  );
}

/** Chapter 01: one wide street scene, a close-up inset, and the traveller walking out of the frame. */
export function NewYork() {
  return (
    <section id="nyc" data-chapter="01" aria-labelledby="nyc-title" className="relative pt-16 md:pt-24">
      <div className={wrap}>
        <ChapterMark n="01" id="nyc-title" title="Where it all began" kicker="Lower East Side, Manhattan" />

        <div className="relative mt-10 grid grid-cols-12 gap-5 md:mt-14 md:gap-6">
          <ComicPanel className="col-span-12 md:col-span-9" label="A Lower East Side street">
            <ParallaxLayer
              name="nyc-street"
              alt="Jackson on a Lower East Side street lined with fire escapes and storefronts, the Empire State Building beyond and an elevated railway alongside"
              className="w-full"
            />
            <NarrationBox className="absolute left-3 top-3 max-w-[15rem] md:left-5 md:top-5 md:max-w-[17rem]">
              I grew up on the Lower East Side of Manhattan.
            </NarrationBox>
          </ComicPanel>

          {/* the margin: a close-up that overlaps the street, then the voice-over */}
          <div className="col-span-12 grid grid-cols-2 items-end gap-5 md:col-span-3 md:flex md:flex-col md:items-stretch md:justify-end md:gap-8">
            <ComicPanel className="relative z-10 md:-ml-28 md:w-[calc(100%+7rem)]" label="Close-up: looking up at the buildings">
              <ParallaxLayer name="portrait-up" alt="Close-up of Jackson looking up" className="w-full" />
            </ComicPanel>
            <div className="md:pb-14">
              <NarrationBox dark>New York City, all my life, until Northeastern.</NarrationBox>
            </div>
          </div>

          {/* walking out of the panel, toward the train */}
          <div className="pointer-events-none absolute -bottom-20 right-[24%] z-10 hidden w-[min(15vw,180px)] md:block">
            <ParallaxLayer name="walking-full" alt="Jackson walking off with his backpack" className="w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}

/** The train north, then Boston rising out of the window view. Ordinary vertical scrolling throughout. */
export function Transit() {
  return (
    <section data-chapter="01" aria-labelledby="transit-title" className="relative pt-28 md:pt-40">
      <div className={`${wrap} relative`}>
        {/* the track the reader follows down the page */}
        <Rails d="M50 0 C 50 22, 18 30, 22 52 S 80 78, 60 100" className="absolute -top-24 bottom-[28%] left-0 hidden w-24 md:block lg:-left-4" />

        <div className="md:pl-28">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Mono>NYC</Mono>
            <Route d="M0 50 C 25 10, 45 90, 70 45 S 95 40, 100 50" className="h-4 w-28 md:w-56" />
            <Mono>BOS</Mono>
            <h2 id="transit-title" className="font-hand text-2xl leading-none md:ml-4 md:text-3xl">Northbound</h2>
          </div>

          <div className="relative mt-8 grid grid-cols-12 gap-5 md:gap-6">
            <div className="col-span-12 flex flex-col gap-6 md:col-span-4 md:justify-between">
              <NarrationBox tag="New York" className="max-w-xs">Leaving the Lower East Side.</NarrationBox>
              {/* what's left behind: Manhattan, small on its own horizon */}
              <div aria-hidden="true">
                <ParallaxLayer name="nyc-skyline" className="w-[70%] max-w-[260px] opacity-80 md:w-full" />
                <span className="block h-0.5 bg-v-ink" />
                <Mono className="mt-2 text-v-char">Manhattan, behind</Mono>
              </div>
            </div>
            <ComicPanel className="col-span-12 md:col-span-8" label="The train north">
              <ParallaxLayer
                name="train-boston"
                alt="Inside the train: Jackson at the window as a commuter rail runs beside the river and the Boston skyline appears"
                className="w-full"
              />
              <NarrationBox className="absolute bottom-3 right-3 max-w-[15rem] md:bottom-5 md:right-5">
                The skyline gets smaller in the window, and then a different one appears.
              </NarrationBox>
            </ComicPanel>
          </div>
        </div>

        {/* Boston comes up over the water */}
        <div aria-hidden="true" className="relative mt-16 h-[clamp(120px,16vw,200px)] md:mt-24">
          <span className="absolute inset-x-0 bottom-8 h-0.5 bg-v-ink" />
          <ParallaxLayer name="boston-skyline" speed={-24} className="absolute bottom-8 right-[6%] w-[min(70vw,520px)]" />
          <ParallaxLayer name="sailboat" fade className="absolute bottom-6 left-[28%] w-10 md:w-14" />
          <ParallaxLayer name="waves" className="absolute -bottom-2 left-[8%] w-[min(40vw,320px)] opacity-70" />
        </div>

        {/* arrival in the city */}
        <div className="relative mt-12 grid grid-cols-12 gap-5 md:mt-16 md:gap-6">
          <ComicPanel className="col-span-12 md:col-span-7" label="Boston, from the Charles">
            <ParallaxLayer
              name="boston-arrival"
              alt="Jackson by the Charles River, looking up at the Prudential Tower beyond a stone bridge"
              className="w-full"
            />
            <NarrationBox dark tag="Boston, MA" className="absolute left-3 top-3 max-w-[14rem] md:left-5 md:top-5">
              A new city. A new chapter.
            </NarrationBox>
          </ComicPanel>
          <div className="col-span-12 flex flex-col gap-5 md:col-span-5 md:gap-6 md:pt-20">
            <ComicPanel className="md:-ml-16" label="The Charles River and Back Bay">
              <ParallaxLayer name="charles-river" alt="A sailboat on the Charles River below the Back Bay skyline" className="w-full" />
            </ComicPanel>
            <div className="grid grid-cols-5 items-start gap-5">
              <ComicPanel className="col-span-3" label="A Green Line trolley">
                <ParallaxLayer name="mbta-green-line" alt="An MBTA Green Line trolley" className="w-full" />
              </ComicPanel>
              <Note className="col-span-2 pt-2">The Green Line, Back Bay, the Charles.</Note>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
