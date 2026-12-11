import { site } from "@/lib/site";
import { Mono, ParallaxLayer, Sun } from "./comic";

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
      <div data-j="p-title" className={`${wrap} relative z-10 pt-[6vh] md:pt-[12vh]`}>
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
      <div data-j="p-horizon" aria-hidden="true" className="absolute inset-x-0 bottom-[16vh] origin-bottom-right md:bottom-[18vh]">
        <ParallaxLayer name="nyc-skyline" speed={-10} className="absolute bottom-0 right-[2%] w-[min(58vw,520px)] md:right-[4%]" />
        <span className="absolute inset-x-0 bottom-0 h-0.5 bg-v-ink" />
      </div>
      <ParallaxLayer name="waves" className="absolute bottom-[5vh] left-[6%] w-[min(40vw,380px)] opacity-80" />
      <ParallaxLayer name="waves" className="absolute bottom-[9vh] right-[10%] hidden w-[min(28vw,300px)] opacity-60 md:block" />

      {/* the traveller, standing on the near shore, looking up at what's next */}
      <div data-j="p-hero" className="pointer-events-none absolute bottom-[2vh] right-[34%] h-[min(56svh,520px)] md:right-[42%] md:h-[min(80svh,700px)] lg:right-[38%]">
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
