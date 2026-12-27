import { Fragment } from "react";
import { ChapterMark, ComicPanel, Mono, NarrationBox, Note, ParallaxLayer, type PhotoName, Rails, Route } from "./comic";

const wrap = "mx-auto w-full max-w-[1320px] px-5 md:px-10";

/**
 * Chapter 01, New York to Northeastern. Two renderings of one story: a stacked comic (phones,
 * reduced motion, no JS) and a pinned stage that Motion films as one camera move. CSS shows
 * exactly one of them, keyed to the same media query Motion uses.
 */
export default function Journey() {
  return (
    <section id="nyc" data-chapter="01" aria-labelledby="nyc-title" className="relative">
      <JourneyStatic />
      <JourneyStage />
    </section>
  );
}

function JourneyStatic() {
  return (
    <div className="journey-static">
      <div className={`${wrap} pt-16 md:pt-24`}>
        <ChapterMark n="01" id="nyc-title" title="Where it all began" kicker="Lower East Side, Manhattan" />

        <div className="relative mt-10 grid grid-cols-12 gap-5 md:mt-14 md:gap-6">
          <ComicPanel className="col-span-12 md:col-span-9" label="A Lower East Side street">
            <ParallaxLayer
              name="orchard-street"
              alt="Orchard Street on the Lower East Side, lined with fire escapes and shop signs"
              className="w-full"
            />
            <NarrationBox className="absolute left-3 top-3 max-w-[15rem] md:left-5 md:top-5 md:max-w-[17rem]">
              I grew up on the Lower East Side of Manhattan.
            </NarrationBox>
          </ComicPanel>
          <div className="col-span-12 grid grid-cols-2 items-end gap-5 md:col-span-3 md:flex md:flex-col md:items-stretch md:justify-end md:gap-8">
            <ComicPanel reveal="emerge" className="relative z-10 md:-ml-28 md:w-[calc(100%+7rem)]" label="Fire escapes on Orchard Street">
              <ParallaxLayer name="fire-escapes" alt="Fire escapes on a brick tenement at 97 Orchard Street" className="w-full" />
            </ComicPanel>
            <div className="md:pb-14">
              <NarrationBox dark>New York City, all my life. Then Northeastern, to study computer science.</NarrationBox>
            </div>
          </div>
        </div>
      </div>

      <div className={`${wrap} relative pt-28 md:pt-40`}>
        <Rails d="M50 0 C 50 22, 18 30, 22 52 S 80 78, 60 100" className="absolute -top-24 bottom-[28%] left-0 hidden w-24 md:block lg:-left-4" />
        <div className="md:pl-28">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Mono>NYC</Mono>
            <Route d="M0 50 C 25 10, 45 90, 70 45 S 95 40, 100 50" className="h-4 w-16 md:w-56" />
            <Mono>Boston</Mono>
            <Route d="M0 50H100" className="h-4 w-10 md:w-28" />
            <Mono>Northeastern</Mono>
          </div>
          <div className="relative mt-8 grid grid-cols-12 gap-5 md:gap-6">
            <div className="col-span-12 flex flex-col gap-6 md:col-span-4 md:justify-between">
              <NarrationBox tag="New York → Boston" className="max-w-xs">Bound for Northeastern, to study computer science.</NarrationBox>
              <div aria-hidden="true">
                <ParallaxLayer name="manhattan-skyline" className="w-full border-2 border-v-ink" />
                <Mono className="mt-2 text-v-char">Manhattan, behind</Mono>
              </div>
            </div>
            <ComicPanel reveal="wipe-l" className="col-span-12 md:col-span-8" label="The train north">
              <ParallaxLayer
                name="northeast-corridor"
                alt="Railway tracks and overhead wires on the Northeast Corridor"
                className="w-full"
              />
              <NarrationBox className="absolute bottom-3 right-3 max-w-[15rem] md:bottom-5 md:right-5">
                The skyline gets smaller in the window, and then a different one appears.
              </NarrationBox>
            </ComicPanel>
          </div>
        </div>

        <div className="relative mt-12 grid grid-cols-12 gap-5 md:mt-16 md:gap-6">
          <ComicPanel reveal="iris" className="col-span-12 md:col-span-7" label="Boston, from the Charles">
            <ParallaxLayer name="charles-basin" alt="Sailboats moored on the Charles River below the Back Bay skyline" className="w-full" />
            <NarrationBox dark tag="Boston, MA" className="absolute left-3 top-3 max-w-[14rem] md:left-5 md:top-5">
              A new city. One more ride to campus.
            </NarrationBox>
          </ComicPanel>
          <div className="col-span-12 flex flex-col gap-5 md:col-span-5 md:gap-6 md:pt-20">
            <ComicPanel reveal="rise" className="md:-ml-16" label="The Charles River and Back Bay">
              <ParallaxLayer name="charles-sailing" alt="Sailboats racing on the Charles River in front of Boston" className="w-full" />
            </ComicPanel>
            <div className="grid grid-cols-5 items-start gap-5">
              <ComicPanel className="col-span-3" label="A Green Line trolley">
                <ParallaxLayer name="green-line" alt="A Green Line trolley on South Huntington Avenue" className="w-full" />
              </ComicPanel>
              <Note className="col-span-2 pt-2">The Green Line, Back Bay, the Charles.</Note>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Train geometry, in the SVG's own units: one carriage, 3060 x 600, nose to the left. The camera
   pushes into window 2; Motion names that window and its neighbours. */
const CAR = { w: 3060, h: 600, vh: 88, top: 9.4 };
const WIN = { w: 330, h: 230, y: 105, x: [490, 890, 1290, 1690, 2240, 2640], into: 2 };
const WINDOW_PHOTOS: PhotoName[] = ["orchard-corner", "orchard-street", "manhattan-bridge", "fire-escapes", "manhattan-skyline", "orchard-corner"];
const DOORS = [345, 2075];
const BOGIES = [600, 1130, 1780, 2560];
const EDGE = 2; // photos stop just under the inner edge of the window frame's 6-unit stroke
const intoX = WIN.x[WIN.into] + WIN.w / 2;
const intoY = WIN.y + WIN.h / 2;
const roundRect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 -${r} ${r}h-${w - 2 * r}a${r} ${r} 0 0 1 -${r} -${r}v-${h - 2 * r}a${r} ${r} 0 0 1 ${r} -${r}z`;
const windows = WIN.x.map((x) => roundRect(x, WIN.y, WIN.w, WIN.h, 30));
const INK = "var(--color-v-ink)";
const ORANGE = "var(--color-v-orange)";

/** Two line weights only: 6 for what frames the scene, 2.5 for detail. */
function Train() {
  return (
    <svg viewBox={`0 0 ${CAR.w} ${CAR.h}`} className="size-full overflow-visible" aria-hidden="true">
      {/* roof */}
      <path d="M176 62l34-28H3020l12 28z" fill={INK} />
      {/* body: a raked nose, and the windows cut right through it */}
      <path
        fillRule="evenodd"
        fill={INK}
        d={`M192 60H3022a34 34 0 0 1 34 34V456a34 34 0 0 1 -34 34H44Q8 490 6 452L12 384Q18 336 44 288L122 108Q144 60 192 60z${windows.join("")}`}
      />
      {/* cab: windscreen, side glass, headlight, coupler */}
      <path d="M154 126H196V268H88z" fill={ORANGE} stroke={ORANGE} strokeWidth="10" strokeLinejoin="round" />
      <rect x="222" y="121" width="86" height="152" rx="10" fill={ORANGE} />
      <path d="M26 402l44-14v34l-46 10z" fill="var(--color-v-off)" />
      <rect x="-22" y="452" width="34" height="18" rx="4" fill={INK} />

      {/* livery */}
      <path d="M92 372H3056v16H84z" fill={ORANGE} />
      <path d="M80 397H3056v3H79z" fill={ORANGE} />
      <g stroke={ORANGE} strokeWidth="2.5" opacity="0.45">
        {[855, 1100, 1810, 2205, 2605, 3005].map((x) => <path key={x} d={`M${x} 412V484`} />)}
        {[925, 1880, 2700].map((x) => <path key={x} d={[0, 1, 2, 3, 4].map((i) => `M${x} ${424 + i * 11}h120`).join("")} />)}
      </g>
      <text x={intoX} y="466" textAnchor="middle" fontSize="54" letterSpacing="5" fill={ORANGE} className="font-display uppercase">New York — Boston</text>

      {windows.map((d) => <path key={d} d={d} fill="none" stroke={ORANGE} strokeWidth="6" />)}

      {/* double doors under a lit sign */}
      {DOORS.map((x) => (
        <g key={x}>
          <text x={x + 55} y="94" textAnchor="middle" fontSize="24" letterSpacing="3" fill="var(--color-v-off)" className="font-display uppercase">Boston</text>
          <rect x={x} y="105" width="110" height="379" rx="8" fill={INK} stroke={ORANGE} strokeWidth="6" />
          <path d={`M${x + 55} 105v379`} stroke={ORANGE} strokeWidth="2.5" />
          {[14, 65].map((dx) => <rect key={dx} x={x + dx} y="130" width="31" height="176" rx="6" fill={ORANGE} />)}
          <path d={`M${x + 47} 340v44M${x + 63} 340v44`} stroke={ORANGE} strokeWidth="2.5" />
        </g>
      ))}

      {/* under the floor */}
      {[[790, 150], [1330, 250], [1970, 180], [2210, 150]].map(([x, w]) => (
        <g key={x}>
          <rect x={x} y="488" width={w} height="42" rx="4" fill={INK} />
          <path d={`M${x + 14} 503h${w - 28}M${x + 14} 515h${w - 28}`} stroke={ORANGE} strokeWidth="2.5" opacity="0.6" />
        </g>
      ))}
      {BOGIES.map((x) => (
        <g key={x}>
          {[-88, 88].map((dx) => (
            <g key={dx}>
              <circle cx={x + dx} cy="532" r="38" fill={INK} />
              <circle cx={x + dx} cy="532" r="29" fill="none" stroke={ORANGE} strokeWidth="2.5" />
            </g>
          ))}
          <path d={`M${x - 150} 488h300v20l-26 26h-36l-22 14h-132l-22-14h-36l-26-26z`} fill={INK} stroke={ORANGE} strokeWidth="2.5" strokeLinejoin="round" />
          {[-88, 88].map((dx) => <circle key={dx} cx={x + dx} cy="528" r="9" fill={ORANGE} />)}
          <path d={`M${x - 22} 498l44 8l-44 8l44 8l-44 8`} fill="none" stroke={ORANGE} strokeWidth="2.5" />
        </g>
      ))}
    </svg>
  );
}

/** A Green Line car, side on, drawn like the train. The pole and wire behind it (in the stage) hide the wipe to campus. */
function Trolley() {
  return (
    <svg viewBox="0 0 850 600" className="relative h-full w-auto overflow-visible" aria-hidden="true">
      {/* pantograph and wheels carry an orange edge, so they read over the river and the skyline */}
      {([[ORANGE, 13], [INK, 7]] as const).map(([c, w]) => (
        <path key={c} d="M250 70l52-26l-52-26M330 70l-52-26l52-26M222 16h136" fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
      ))}
      <rect x="120" y="66" width="610" height="34" rx="10" fill={INK} stroke={ORANGE} strokeWidth="3" />
      {[170, 250, 600, 680].map((x) => (
        <g key={x}>
          <circle cx={x} cy="538" r="40" fill={INK} stroke={ORANGE} strokeWidth="3" />
          <circle cx={x} cy="538" r="28" fill="none" stroke={ORANGE} strokeWidth="2.5" />
          <circle cx={x} cy="538" r="9" fill={ORANGE} />
        </g>
      ))}
      <rect x="10" y="94" width="830" height="410" rx="40" fill={INK} stroke={ORANGE} strokeWidth="6" />
      {[50, 270, 390, 510, 710].map((x) => <rect key={x} x={x} y="150" width="90" height="130" rx="10" fill={ORANGE} />)}
      {[158, 618].map((x) => (
        <g key={x} stroke={ORANGE}>
          <rect x={x} y="140" width="76" height="350" rx="6" fill="none" strokeWidth="6" />
          <path d={`M${x + 38} 140v350`} strokeWidth="2.5" />
          {[10, 45].map((dx) => <rect key={dx} x={x + dx} y="160" width="21" height="150" rx="4" fill={ORANGE} stroke="none" />)}
        </g>
      ))}
      {[[24, 126], [242, 368], [702, 124]].map(([x, w]) => <rect key={x} x={x} y="330" width={w} height="16" fill={ORANGE} />)}
      <text x="426" y="434" textAnchor="middle" fontSize="50" letterSpacing="3" fill={ORANGE} className="font-display uppercase">Northeastern</text>
    </svg>
  );
}

/** A cast-iron street lamp, drawn so it stays crisp when it sweeps past the camera. */
function Lamp({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 60 600" aria-hidden="true" className={className} style={style}>
      <g fill="var(--color-v-ink)">
        <path d="M30 0l5 14h-10z" />
        <path d="M12 34h36l-8-20h-20z" />
        <path d="M16 34h28l-6 64h-16z" fill="none" stroke="var(--color-v-ink)" strokeWidth="4" />
        <rect x="15" y="98" width="30" height="9" />
        <path d="M23 107h14l-2 24h-10z" />
        <rect x="26.5" y="131" width="7" height="432" />
        <rect x="21" y="210" width="18" height="6" />
        <path d="M17 600l4-40h18l4 40z" />
      </g>
    </svg>
  );
}

const tag = "absolute bg-v-ink px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.18em] text-v-off";

const STOPS = ["New York", "Boston", "Northeastern"];

/** Where this is all going: the stop ahead, and the whole route with the reader's place on it. Always in view. */
function Itinerary() {
  return (
    <div className="absolute inset-x-0 top-12 z-10 h-11 overflow-hidden border-b-2 border-v-ink bg-v-orange">
      <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between gap-8 px-10">
        <div className="grid shrink-0">
          {[
            ["Leaving", "Lower East Side, Manhattan"],
            ["Next stop", "Boston"],
            ["Next stop", "Northeastern University"],
            ["Arrived", "Northeastern University"],
          ].map(([k, v], i) => (
            <p key={k + v} data-j={`label-${i}`} className="col-start-1 row-start-1 flex items-center gap-3" style={i ? { visibility: "hidden" } : undefined}>
              <span className="bg-v-ink px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.24em] text-v-off">{k}</span>
              <span className="font-hand text-2xl leading-none">{v}</span>
            </p>
          ))}
        </div>
        <div aria-hidden="true" className="flex w-[52%] items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em]">
          {STOPS.map((stop, i) => (
            <Fragment key={stop}>
              {i > 0 && (
                <span className="relative h-0 flex-1 border-t-2 border-dashed border-v-ink/60">
                  <span data-j={`leg-${i}`} className="absolute -top-[3px] left-0 h-1 w-0 bg-v-ink">
                    <span data-dot className="absolute -right-2 -top-1.5 size-4 rounded-full border-[3px] border-v-ink bg-v-off" />
                  </span>
                </span>
              )}
              <span data-j={`stop-${i}`} className={`border-2 border-v-ink px-2 py-0.5 ${i ? "" : "bg-v-ink text-v-off"}`}>{stop}</span>
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * The filmed version. Every layer sits where its scene needs it; Motion's master timeline moves
 * them. Layer order, back to front: outside the window (Boston) · New York · train · window
 * overlays · campus · trolley · labels.
 */
function JourneyStage() {
  return (
    <div data-stage className="journey-stage">
      {/* --gw/--gh: window 2 once the camera is aboard (Motion's `framed`), for what is hung around it */}
      <div data-stage-frame className="relative h-screen overflow-hidden [--gh:calc(var(--gw)*0.697)] [--gw:max(83.2vh,min(62vw,100.4vh))]">
        <h2 className="sr-only">New York to Northeastern</h2>

        {/* outside the window: the Charles, Back Bay, and Boston from the riverbank */}
        <div data-j="outside" className="paper absolute inset-0">
          <div data-j="o-boston" className="absolute inset-y-0 left-0 w-[125vw]">
            <ParallaxLayer name="back-bay" alt="The Back Bay skyline across the Charles River" className="!h-full w-full object-cover" />
          </div>
          {/* the way there: the corridor, until Boston's sign passes with the city behind it */}
          <div data-j="o-way" className="absolute inset-y-0 left-0 w-[130vw]">
            <ParallaxLayer name="northeast-corridor" alt="Railway tracks and overhead wires on the Northeast Corridor" className="!h-full w-full object-cover" />
          </div>
          <div data-j="o-stations" aria-hidden="true" className="absolute inset-y-0 left-0">
            {([[0], [44, "New Haven"], [88], [128, "Providence"], [170], [212, "Boston"]] as [number, string?][]).map(([x, name]) => (
              <div key={x} className="absolute inset-y-0" style={{ left: `${x}vw` }}>
                <span className="absolute inset-y-0 -ml-[0.6vw] w-[1.2vw] bg-v-ink" />
                {name && <span className="absolute left-0 top-[30vh] -translate-x-1/2 whitespace-nowrap border-[3px] border-v-ink bg-v-off px-[1.6vw] py-[1vh] font-display text-[clamp(1.75rem,3.4vw,4rem)] uppercase leading-none">{name}</span>}
              </div>
            ))}
          </div>
          <div data-j="o-arrival" className="absolute right-[4vw] top-[calc(92px+4vh)] w-[min(30vw,52vh)]">
            <ComicPanel reveal={null} label="Boston, from the Charles">
              <ParallaxLayer name="charles-basin" alt="Sailboats moored on the Charles River below the Back Bay skyline" className="w-full" />
            </ComicPanel>
            <NarrationBox dark tag="Boston, MA" className="absolute -bottom-6 -left-10 max-w-[15rem]">
              A new city. One more ride to campus.
            </NarrationBox>
          </div>
        </div>

        {/* New York: the ground the photos stand on */}
        <div data-j="nyc" className="paper absolute inset-0">
          <span className="absolute inset-x-0 bottom-[7vh] h-0.5 bg-v-ink" />
        </div>
        {/* the northbound train: it pulls in, and the camera boards through window 2 */}
        <div
          data-j="tracks"
          aria-hidden="true"
          className="absolute inset-x-0 top-[93vh] h-[2.4vh] border-t-[3px] border-v-ink bg-[repeating-linear-gradient(90deg,var(--color-v-ink)_0_5px,transparent_5px_26px)]"
        />
        <div
          data-j="train"
          className="absolute"
          style={{ top: `${CAR.top}vh`, height: `${CAR.vh}vh`, width: `${(CAR.w / CAR.h) * CAR.vh}vh`, left: `calc(50vw - ${(intoX / CAR.h) * CAR.vh}vh)`, transformOrigin: `${(intoX / CAR.w) * 100}% ${(intoY / CAR.h) * 100}%` }}
        >
          {/* what each window shows. Three stay empty until their photo lands; window 2 then opens onto Boston */}
          {/* the first one has its blind down while the street photo passes over it */}
          <span className="absolute bg-[repeating-linear-gradient(0deg,var(--color-v-ink)_0_3px,var(--color-v-orange)_3px_1.5vh)]" style={{ left: `${(WIN.x[0] / CAR.w) * 100}%`, top: `${(WIN.y / CAR.h) * 100}%`, width: `${(WIN.w / CAR.w) * 100}%`, height: `${(WIN.h / CAR.h) * 100}%` }} />
          {WINDOW_PHOTOS.map((name, i) => (
            <div key={i} data-window={i} className="absolute overflow-hidden" style={{ left: `${((WIN.x[i] + EDGE) / CAR.w) * 100}%`, top: `${((WIN.y + EDGE) / CAR.h) * 100}%`, width: `${((WIN.w - 2 * EDGE) / CAR.w) * 100}%`, height: `${((WIN.h - 2 * EDGE) / CAR.h) * 100}%`, borderRadius: "8.3% / 12.1%" }}>
              <div className="relative size-full bg-v-orange">
                <ParallaxLayer name={name} className="!h-full w-full object-cover" />
                {/* the pillar that wipes New York off the glass */}
                {i === WIN.into && <span className="absolute inset-y-0 left-[calc(100%-1px)] w-[24%] bg-v-ink" />}
              </div>
            </div>
          ))}
          <div className="absolute inset-0"><Train /></div>
        </div>

        {/* New York's photos: they start on the street and collapse into the train's windows */}
        <div className="absolute inset-0">
          <div data-j="n-far" className="absolute inset-0">
            <div data-j="n-bridge" className="absolute bottom-[7vh] left-[40vw] w-[66vw]">
              <div>
                <ParallaxLayer name="manhattan-bridge" className="w-full [mask-image:linear-gradient(90deg,rgb(0_0_0/var(--edge,0)),#000_35%)]" />
              </div>
            </div>
          </div>
          <div data-j="n-panel" className="absolute left-[5vw] top-[calc(92px+4vh)] w-[min(56vw,98vh)]">
            <ComicPanel reveal={null} label="A Lower East Side street">
              <div data-j="n-panel-art">
                <ParallaxLayer
                  name="orchard-street"
                  alt="Orchard Street on the Lower East Side, lined with fire escapes and shop signs"
                  className="w-full"
                />
              </div>
            </ComicPanel>
          </div>
          <div className="absolute right-[5vw] top-[calc(92px+3vh)] w-[15vw]">
            <div data-j="n-close">
              <ComicPanel reveal={null} label="Fire escapes on Orchard Street">
                <ParallaxLayer name="fire-escapes" alt="Fire escapes on a brick tenement at 97 Orchard Street" className="w-full" />
              </ComicPanel>
            </div>
          </div>
        </div>
        <div data-j="lamps" className="absolute inset-0">
          {[72, 128, 190].map((x) => (
            <Lamp key={x} className="absolute bottom-0 h-[calc(100vh-104px)] w-auto" style={{ left: `${x}vw` }} />
          ))}
        </div>

        {/* the words, nearer than the lamps so nothing sweeps across them */}
        <div data-j="n-caption" className="absolute left-[5vw] top-[calc(92px+4vh)] w-[min(56vw,98vh)]">
          <NarrationBox className="absolute left-4 top-4 max-w-[17rem]">I grew up on the Lower East Side of Manhattan.</NarrationBox>
        </div>
        <div data-j="n-note" className="absolute right-[5vw] top-[calc(92px+3vh+15vw+20px)] w-[15vw]">
          <NarrationBox dark>New York City, all my life. Then Northeastern, to study computer science.</NarrationBox>
        </div>

        {/* aboard: why the trip, in the window's corner */}
        <div data-j="t-inset" className="absolute bottom-[calc(48.3vh-var(--gh)/2+4vh)] left-[calc(50vw-var(--gw)/2+4vh)] w-[min(24vw,40vh)]">
          <NarrationBox tag="New York → Boston">Bound for Northeastern, to study computer science.</NarrationBox>
        </div>

        {/* Northeastern: revealed behind the trolley as it crosses */}
        <div data-j="campus" className="absolute inset-y-0 left-0 w-[calc(100vw+44vh)] overflow-hidden">
          <div data-j="c-inner" className="paper absolute inset-y-0 left-0 w-screen">
            {/* three prints at three depths, sized off one box so they overlap the same way on every screen */}
            <div data-j="c-prints" className="absolute left-1/2 top-[calc(92px+6vh)] aspect-[1.62] w-[min(88vw,calc((90vh-92px)*1.62))] -translate-x-1/2 origin-[60%_70%]">
            <div data-j="c-isec" className="absolute left-0 top-0 w-1/2">
              <ComicPanel reveal={null} label="ISEC"><ParallaxLayer name="isec" alt="ISEC, Northeastern's Interdisciplinary Science and Engineering Complex" className="w-full" /></ComicPanel>
              <span data-tag className={`${tag} -top-3 left-4 z-10`}>ISEC</span>
            </div>
            <div data-j="c-exp" className="absolute right-0 top-[10%] w-[40%]">
              <ComicPanel reveal={null} label="Behrakis"><ParallaxLayer name="behrakis" alt="The glass front of the Behrakis Health Sciences Center" className="w-full" /></ComicPanel>
              <span data-tag className={`${tag} -top-3 right-4 z-10`}>Behrakis</span>
            </div>
            <div data-j="c-pedx" className="absolute bottom-0 left-[34%] w-1/2">
              <ComicPanel reveal={null} label="PedX"><ParallaxLayer name="isec-bridge" alt="People crossing the pedestrian bridge toward campus" className="w-full" /></ComicPanel>
              <span data-tag className={`${tag} -top-3 left-4 z-10`}>PedX</span>
            </div>
            <div data-j="c-note" className="absolute bottom-[12%] left-0 w-[30%] max-w-[17rem]">
              <NarrationBox dark tag="Huntington Ave, Boston">Where I was headed: a B.S. in Computer Science.</NarrationBox>
            </div>
            </div>
          </div>
        </div>
        <div data-j="trolley" className="absolute bottom-[2vh] left-0 h-[62vh]">
          {/* the pole stands exactly on the wipe's edge; the wire and rail run past both sides of the frame */}
          <div data-j="rig" aria-hidden="true">
            <span className="absolute -bottom-[2vh] left-1/2 h-screen w-[18px] -translate-x-1/2 border-x-2 border-v-orange bg-v-ink" />
            <span className="absolute left-1/2 top-[1.2vh] h-1 w-[340vw] -translate-x-1/2 border-t-[3px] border-v-ink" />
            <span className="absolute bottom-[1.6vh] left-1/2 h-1 w-[340vw] -translate-x-1/2 border-y-2 border-x-0 border-b-v-orange border-t-v-ink bg-v-ink" />
          </div>
          <Trolley />
        </div>

        <Itinerary />
      </div>
    </div>
  );
}
