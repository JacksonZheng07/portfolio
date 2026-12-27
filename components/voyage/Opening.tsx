import { site } from "@/lib/site";
import { Mono, ParallaxLayer } from "./comic";

const wrap = "mx-auto w-full max-w-[1320px] px-5 md:px-10";

/** Opening: one viewport, the title against the Manhattan Bridge, on the Lower East Side. */
export function Prologue() {
  return (
    <section id="prologue" data-chapter="00" aria-labelledby="voyage-title" className="relative flex min-h-svh flex-col overflow-hidden pt-12">
      {/* title */}
      <div data-j="p-title" className={`${wrap} relative z-10 pt-[6vh] md:pt-[12vh]`}>
        <Mono className="text-v-char">From New York to Northeastern, and where it goes next</Mono>
        <h1 id="voyage-title" className="mt-5 font-display text-[clamp(4.5rem,min(15vw,25vh),14rem)] uppercase leading-[0.93] tracking-[-0.01em]">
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

      {/* the bridge, printed straight onto the page: its sky drops out and its edges fade */}
      <div data-j="p-horizon" className="absolute bottom-0 right-0 w-[165vw] origin-bottom-right [mask-image:linear-gradient(90deg,transparent_8%,#000_42%),linear-gradient(0deg,transparent,#000_22%)] [mask-composite:intersect] md:w-[min(74vw,150svh)]">
        <ParallaxLayer name="manhattan-bridge" priority alt="The Manhattan Bridge, seen from the East River" className="w-full" />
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
