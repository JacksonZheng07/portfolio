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
              <NarrationBox dark>New York City, all my life, until Northeastern.</NarrationBox>
            </div>
          </div>
        </div>
      </div>

      <div className={`${wrap} relative pt-28 md:pt-40`}>
        <Rails d="M50 0 C 50 22, 18 30, 22 52 S 80 78, 60 100" className="absolute -top-24 bottom-[28%] left-0 hidden w-24 md:block lg:-left-4" />
        <div className="md:pl-28">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Mono>NYC</Mono>
            <Route d="M0 50 C 25 10, 45 90, 70 45 S 95 40, 100 50" className="h-4 w-28 md:w-56" />
            <Mono>BOS</Mono>
            <p className="font-hand text-2xl leading-none md:ml-4 md:text-3xl">Northbound</p>
          </div>
          <div className="relative mt-8 grid grid-cols-12 gap-5 md:gap-6">
            <div className="col-span-12 flex flex-col gap-6 md:col-span-4 md:justify-between">
              <NarrationBox tag="New York" className="max-w-xs">Leaving the Lower East Side.</NarrationBox>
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
              A new city. A new chapter.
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

/* Train geometry, in the SVG's own units: one long carriage, 2400 x 600, eight windows. The
   camera pushes into window 4, so Motion and the CSS below share these numbers. */
const WIN = { w: 200, h: 150, y: 150, gap: 290, x0: 60, n: 8, into: 4 };
const WINDOW_PHOTOS: PhotoName[] = ["orchard-corner", "manhattan-skyline", "orchard-corner", "orchard-street", "manhattan-bridge", "fire-escapes", "manhattan-skyline", "orchard-corner"];
const winX = (i: number) => WIN.x0 + i * WIN.gap;
const roundRect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 -${r} ${r}h-${w - 2 * r}a${r} ${r} 0 0 1 -${r} -${r}v-${h - 2 * r}a${r} ${r} 0 0 1 ${r} -${r}z`;
const windows = Array.from({ length: WIN.n }, (_, i) => roundRect(winX(i), WIN.y, WIN.w, WIN.h, 22));

function Train() {
  return (
    <svg viewBox="0 0 2400 600" className="size-full overflow-visible" aria-hidden="true">
      <path fillRule="evenodd" fill="var(--color-v-ink)" d={`${roundRect(0, 60, 2400, 430, 34)}${windows.join("")}`} />
      {windows.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="var(--color-v-orange)" strokeWidth="5" />
      ))}
      <rect x="0" y="372" width="2400" height="16" fill="var(--color-v-orange)" />
      <rect x="0" y="398" width="2400" height="4" fill="var(--color-v-orange)" />
      <rect x="1165" y="70" width="6" height="410" fill="var(--color-v-orange)" />
      <rect x="30" y="34" width="2340" height="30" rx="12" fill="var(--color-v-ink)" />
      {[260, 760, 1640, 2140].map((x) => (
        <g key={x} fill="var(--color-v-ink)">
          <rect x={x - 130} y="488" width="260" height="34" />
          {[-70, 70].map((dx) => (
            <g key={dx}>
              <circle cx={x + dx} cy="534" r="36" />
              <circle cx={x + dx} cy="534" r="12" fill="var(--color-v-orange)" />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

/** A Green Line car, side on, drawn like the train above. Its middle hides the edge of the wipe to campus. */
function Trolley() {
  return (
    <svg viewBox="0 0 850 600" className="h-full w-auto" aria-hidden="true">
      <path d="M400 70l60-52h90M460 18l50 52" fill="none" stroke="var(--color-v-ink)" strokeWidth="7" />
      <rect x="120" y="66" width="610" height="34" rx="10" fill="var(--color-v-ink)" />
      <rect x="10" y="94" width="830" height="410" rx="40" fill="var(--color-v-ink)" stroke="var(--color-v-orange)" strokeWidth="6" />
      {[50, 270, 390, 510, 710].map((x) => <rect key={x} x={x} y="150" width="90" height="130" rx="10" fill="var(--color-v-off)" />)}
      {[158, 618].map((x) => (
        <g key={x} fill="none" stroke="var(--color-v-orange)" strokeWidth="5">
          <rect x={x} y="140" width="76" height="350" rx="6" />
          <path d={`M${x + 38} 140v350`} />
        </g>
      ))}
      {[[24, 126], [242, 368], [702, 124]].map(([x, w]) => <rect key={x} x={x} y="330" width={w} height="16" fill="var(--color-v-orange)" />)}
      {[170, 250, 600, 680].map((x) => (
        <g key={x}><circle cx={x} cy="538" r="40" fill="var(--color-v-ink)" /><circle cx={x} cy="538" r="13" fill="var(--color-v-orange)" /></g>
      ))}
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

/**
 * The filmed version. Every layer sits where its scene needs it; Motion's master timeline moves
 * them. Layer order, back to front: outside the window (Boston) · New York · train · window
 * overlays · campus · trolley · labels.
 */
function JourneyStage() {
  return (
    <div data-stage className="journey-stage">
      <div data-stage-frame className="relative h-screen overflow-hidden">
        <h2 className="sr-only">New York to Northeastern</h2>

        {/* outside the window: the Charles, Back Bay, and Boston from the riverbank */}
        <div data-j="outside" className="paper absolute inset-0">
          <div data-j="o-boston" className="absolute inset-y-0 left-0 w-[125vw]">
            <ParallaxLayer name="back-bay" alt="The Back Bay skyline across the Charles River" className="!h-full w-full object-cover" />
          </div>
          <div data-j="o-arrival" className="absolute right-[4vw] top-[calc(48px+8vh)] w-[min(30vw,52vh)]">
            <ComicPanel reveal={null} label="Boston, from the Charles">
              <ParallaxLayer name="charles-basin" alt="Sailboats moored on the Charles River below the Back Bay skyline" className="w-full" />
            </ComicPanel>
            <NarrationBox dark tag="Boston, MA" className="absolute -bottom-6 -left-10 max-w-[15rem]">
              A new city. A new chapter.
            </NarrationBox>
          </div>
        </div>

        {/* New York: the ground the photos stand on */}
        <div data-j="nyc" className="paper absolute inset-0">
          <span className="absolute inset-x-0 bottom-[7vh] h-0.5 bg-v-ink" />
        </div>
        {/* the northbound train: it pulls in, and the camera boards through window 4 */}
        <div
          data-j="tracks"
          aria-hidden="true"
          className="absolute inset-x-0 top-[calc(26.75vh+58.9vh)] h-[2.4vh] border-t-[3px] border-v-ink bg-[repeating-linear-gradient(90deg,var(--color-v-ink)_0_5px,transparent_5px_26px)]"
        />
        <div
          data-j="train"
          className="absolute top-[26.75vh] h-[62vh] w-[248vh]"
          style={{ left: `calc(50vw - ${((winX(WIN.into) + WIN.w / 2) / 600) * 62}vh)`, transformOrigin: `${((winX(WIN.into) + WIN.w / 2) / 2400) * 100}% ${((WIN.y + WIN.h / 2) / 600) * 100}%` }}
        >
          {/* what each window shows. Three stay empty until their photo lands; window 4 then opens onto Boston */}
          {WINDOW_PHOTOS.map((name, i) => (
            <div key={i} data-window={i} className="absolute overflow-hidden" style={{ left: `${(winX(i) / 2400) * 100}%`, top: `${(WIN.y / 600) * 100}%`, width: `${(WIN.w / 2400) * 100}%`, height: `${(WIN.h / 600) * 100}%` }}>
              <div className="size-full bg-v-orange"><ParallaxLayer name={name} className="!h-full w-full object-cover" /></div>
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
          <div data-j="n-panel" className="absolute left-[5vw] top-[calc(48px+8vh)] w-[min(56vw,98vh)]">
            <ComicPanel reveal={null} label="A Lower East Side street">
              <div data-j="n-panel-art">
                <ParallaxLayer
                  name="orchard-street"
                  alt="Orchard Street on the Lower East Side, lined with fire escapes and shop signs"
                  className="w-full"
                />
              </div>
              <NarrationBox className="absolute left-4 top-4 max-w-[17rem]">I grew up on the Lower East Side of Manhattan.</NarrationBox>
            </ComicPanel>
          </div>
          <div className="absolute right-[5vw] top-[calc(48px+5vh)] flex w-[15vw] flex-col gap-5">
            <div data-j="n-close">
              <ComicPanel reveal={null} label="Fire escapes on Orchard Street">
                <ParallaxLayer name="fire-escapes" alt="Fire escapes on a brick tenement at 97 Orchard Street" className="w-full" />
              </ComicPanel>
            </div>
            <div data-j="n-note"><NarrationBox dark>New York City, all my life, until Northeastern.</NarrationBox></div>
          </div>
        </div>
        <div data-j="lamps" className="absolute inset-0">
          {[72, 128, 190].map((x) => (
            <Lamp key={x} className="absolute bottom-0 h-[96vh] w-auto" style={{ left: `${x}vw` }} />
          ))}
        </div>

        {/* aboard: the route overhead and Jackson at the glass, over the carriage wall */}
        <div data-j="t-route" className="narration absolute left-1/2 top-[calc(48px+5vh)] flex -translate-x-1/2 items-center gap-4 py-2">
          <Mono>NYC</Mono>
          <Route d="M0 50 C 25 10, 45 90, 70 45 S 95 40, 100 50" className="h-4 w-[18vw]" />
          <Mono>BOS</Mono>
          <span className="font-hand text-2xl leading-none">Northbound</span>
        </div>
        <div data-j="t-inset" className="absolute bottom-[8vh] left-[5vw] w-[min(28vw,50vh)]">
          <NarrationBox tag="New York" className="mb-4 max-w-[15rem]">Leaving the Lower East Side.</NarrationBox>
          <ComicPanel reveal={null} label="The train north">
            <ParallaxLayer
              name="northeast-corridor"
              alt="Railway tracks and overhead wires on the Northeast Corridor"
              className="w-full"
            />
          </ComicPanel>
        </div>

        {/* Northeastern: revealed behind the trolley as it crosses */}
        <div data-j="campus" className="absolute inset-0 overflow-hidden">
          <div data-j="c-inner" className="paper absolute inset-0">
            {/* three prints at three depths */}
            <div data-j="c-isec" className="absolute left-[24vw] top-[calc(48px+8vh)] w-[min(36vw,62vh)]">
              <ComicPanel reveal={null} label="ISEC"><ParallaxLayer name="isec" alt="ISEC, Northeastern's Interdisciplinary Science and Engineering Complex" className="w-full" /></ComicPanel>
              <span data-tag className={`${tag} -top-3 left-4 z-10`}>ISEC</span>
            </div>
            <div data-j="c-exp" className="absolute right-[4vw] top-[calc(48px+13vh)] w-[min(31vw,54vh)]">
              <ComicPanel reveal={null} label="Behrakis"><ParallaxLayer name="behrakis" alt="The glass front of the Behrakis Health Sciences Center" className="w-full" /></ComicPanel>
              <span data-tag className={`${tag} -top-3 right-4 z-10`}>Behrakis</span>
            </div>
            <div data-j="c-pedx" className="absolute bottom-[4vh] left-[40vw] w-[min(42vw,72vh)]">
              <ComicPanel reveal={null} label="PedX"><ParallaxLayer name="isec-bridge" alt="People crossing the pedestrian bridge toward campus" className="w-full" /></ComicPanel>
              <span data-tag className={`${tag} -top-3 left-4 z-10`}>PedX</span>
            </div>
            <div data-j="c-note" className="absolute left-[4vw] top-[calc(48px+11vh)] max-w-[17rem]">
              <NarrationBox dark tag="Huntington Ave, Boston">Northeastern University.</NarrationBox>
            </div>
          </div>
        </div>
        <div data-j="trolley" className="absolute bottom-[2vh] left-0 h-[62vh]">
          <Trolley />
        </div>

        {/* running head: where the camera is */}
        <div className="pointer-events-none absolute left-[4vw] top-[calc(48px+3vh)] z-10 grid">
          {[
            ["Chapter 01", "Lower East Side, Manhattan"],
            ["In transit", "New York → Boston"],
            ["Boston, MA", "Back Bay & the Charles"],
            ["Chapter 02", "Northeastern University"],
          ].map(([k, v], i) => (
            <p key={k} data-j={`label-${i}`} className="col-start-1 row-start-1 flex items-baseline gap-3" style={i ? { visibility: "hidden" } : undefined}>
              <span className="bg-v-ink px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.24em] text-v-off">{k}</span>
              <span className="bg-v-orange px-1.5 font-hand text-2xl leading-none">{v}</span>
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
