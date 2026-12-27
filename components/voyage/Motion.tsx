"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect } from "react";

/* Keep in step with the .journey-stage rule in globals.css. */
const CINE = "(prefers-reduced-motion: no-preference) and (min-width: 900px) and (min-height: 560px)";
const HEADER = 56;
/* Wipes keep a margin past the right/bottom edges so the narration boxes' hard shadow survives. */
const WIPE = { from: "inset(0% 100% -20% 0%)", to: "inset(-4% -6% -20% -4%)" };
const CLIP: Record<string, [string, string]> = {
  wipe: ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"],
  "wipe-l": ["inset(0% 0% 0% 100%)", "inset(0% 0% 0% 0%)"],
  rise: ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"],
  iris: ["circle(0% at 50% 50%)", "circle(75% at 50% 50%)"],
  emerge: ["inset(0% 100% 100% 0%)", "inset(0% 0% 0% 0%)"],
};

/** Adds a panel's frame drawing itself clockwise from the top-left to a timeline. */
function drawFrame(tl: gsap.core.Timeline, panel: Element | null, at: number, duration = 0.8) {
  const edges = panel ? gsap.utils.toArray<HTMLElement>(panel.querySelectorAll(":scope > .panel-frame > [data-edge]")) : [];
  edges.forEach((e, i) => tl.fromTo(e, i % 2 ? { scaleY: 0 } : { scaleX: 0 }, { scaleX: 1, scaleY: 1, duration: duration / 4, ease: "none" }, at + (i * duration) / 4));
  return tl;
}

const vw = (n: number) => () => (innerWidth * n) / 100;
const vh = (n: number) => () => (innerHeight * n) / 100;
const outsideStage = (el: Element) => !el.closest("[data-stage]");

/**
 * The whole page's motion, on one clock: GSAP's ticker drives Lenis, and Lenis reports to
 * ScrollTrigger, so there is a single rAF loop and a single owner of the scroll position.
 * - motion allowed: Lenis smoothing, panel/narration reveals, routes inking in
 * - motion allowed, desktop: depth parallax, and chapter 01 filmed on a pinned stage
 * - always: the progress rail and the active chapter in the nav
 */
export default function Motion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".voyage");
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const all = (sel: string, scope: ParentNode = root) => gsap.utils.toArray<HTMLElement>(scope.querySelectorAll(sel)).filter(outsideStage);

    let lenis: Lenis | null = null;
    const raf = (t: number) => lenis?.raf(t * 1000);

    const mm = gsap.matchMedia(root);
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 900px)", cine: CINE }, (ctx) => {
      const { motion, desktop, cine } = ctx.conditions as Record<string, boolean>;
      if (!motion) return;

      lenis = new Lenis({ lerp: 0.12, anchors: true, autoRaf: false }); // anchors honour the CSS scroll-margin
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      if (cine) journey(root);
      if (desktop) prologue(root);
      reveals(root, all);
      all("[data-draw]").forEach((path) =>
        gsap.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", autoRound: false, scrollTrigger: { trigger: path.closest("svg"), start: "top 85%", end: "bottom 55%", scrub: true } }),
      );
      if (desktop) {
        const across = (el: HTMLElement) => ({ trigger: el.closest("section") ?? el, start: "top bottom", end: "bottom top", scrub: true });
        all("[data-speed]").forEach((el) => gsap.fromTo(el, { y: -Number(el.dataset.speed) }, { y: Number(el.dataset.speed), ease: "none", scrollTrigger: across(el) }));
        all("[data-drift]").forEach((el) => gsap.fromTo(el, { x: -Number(el.dataset.drift) }, { x: Number(el.dataset.drift), ease: "none", scrollTrigger: across(el) }));
      }

      return () => {
        gsap.ticker.remove(raf);
        gsap.ticker.lagSmoothing(500, 33);
        lenis?.destroy();
        lenis = null;
      };
    });

    const base = gsap.context(() => {
      const rail = root.querySelector("[data-progress]");
      if (rail) gsap.fromTo(rail, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true } });
      const nav = root.querySelector("[data-voyage-nav]");
      gsap.utils.toArray<HTMLElement>(root.querySelectorAll("[data-chapter]")).forEach((el, i, list) =>
        ScrollTrigger.create({
          trigger: el,
          start: "top 50%",
          end: i === list.length - 1 ? "max" : "bottom 50%",
          onToggle: (self) => self.isActive && nav?.setAttribute("data-active", el.dataset.chapter!),
        }),
      );
    }, root);
    ScrollTrigger.sort();

    // The pin adds ~7 screens above every later chapter, so a #hash or a restored scroll position
    // the browser resolved before it existed lands in the wrong place. Do both once it's measured.
    const KEY = `voyage-scroll:${location.pathname}`;
    history.scrollRestoration = "manual";
    const save = () => sessionStorage.setItem(KEY, String(scrollY));
    addEventListener("pagehide", save);
    const target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    const saved = Number(sessionStorage.getItem(KEY) ?? NaN);
    const reload = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "reload";
    if (target || (reload && saved > 0)) {
      ScrollTrigger.refresh();
      const y = target ? target.getBoundingClientRect().top + scrollY - HEADER : saved;
      const smooth = lenis as Lenis | null; // set inside mm.add, which has already run
      smooth?.resize(); // Lenis measured the page before the pin spacer existed
      if (smooth) smooth.scrollTo(y, { immediate: true, force: true });
      else scrollTo(0, y);
    }

    // Decode what's left while the reader is still on the opening, so no scene decodes mid-scroll.
    const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1200));
    let warm = 0;
    const warmUp = () => (warm = idle(() => {
      root.querySelectorAll<HTMLImageElement>("img[loading=lazy]").forEach((img) => {
        if (!img.offsetParent && !img.closest("[data-stage]")) return; // the hidden rendering of chapter 01
        img.loading = "eager";
        img.decode().catch(() => {});
      });
    }) as number);
    // Not before the page has loaded, or these compete with the opening photo on a slow connection.
    if (document.readyState === "complete") warmUp();
    else addEventListener("load", warmUp, { once: true });

    return () => {
      removeEventListener("load", warmUp);
      save();
      removeEventListener("pagehide", save);
      history.scrollRestoration = "auto";
      (window.cancelIdleCallback ?? clearTimeout)(warm);
      mm.revert();
      base.revert();
    };
  }, []);

  return null;
}

/** Panels draw their frame, then open their art; their narration follows. Reverses on the way back up. */
function reveals(root: HTMLElement, all: (sel: string, scope?: ParentNode) => HTMLElement[]) {
  all("[data-panel]").forEach((panel) => {
    const kind = panel.dataset.panel ?? "wipe";
    const art = panel.querySelector("img");
    const tl = gsap.timeline({ scrollTrigger: { trigger: panel, start: "top 88%", toggleActions: "play none none reverse" } });
    drawFrame(tl, panel, 0, 0.8);
    if (art) {
      tl.fromTo(art, { clipPath: CLIP[kind][0] }, { clipPath: CLIP[kind][1], duration: 0.65, ease: "power3.out" }, 0.2);
      tl.fromTo(art, { scale: 1.14 }, { scale: 1, duration: 1.1, ease: "power2.out" }, 0.2);
    }
    if (kind === "emerge") tl.fromTo(panel, { scale: 0.72, transformOrigin: "100% 100%" }, { scale: 1, duration: 0.65, ease: "power3.out" }, 0.1);
    const narr = panel.querySelectorAll("[data-narr]");
    if (narr.length) tl.fromTo(narr, { clipPath: WIPE.from }, { clipPath: WIPE.to, duration: 0.45, ease: "power2.out", stagger: 0.1 }, 0.55);
  });
  all("[data-narr]")
    .filter((n) => !n.closest("[data-panel]"))
    .forEach((n) =>
      gsap.fromTo(n, { clipPath: WIPE.from }, { clipPath: WIPE.to, duration: 0.45, ease: "power2.out", scrollTrigger: { trigger: n, start: "top 90%", toggleActions: "play none none reverse" } }),
    );
  all("[data-fade]").forEach((el) =>
    gsap.fromTo(el, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none reverse" } }),
  );
}

/** Leaving the opening: the title lifts away and the bridge comes closer. */
function prologue(root: HTMLElement) {
  const pro = root.querySelector("#prologue");
  const q = (n: string) => root.querySelector(`[data-j="${n}"]`);
  if (!pro) return;
  gsap
    .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: pro, start: "top top", end: "bottom top", scrub: true } })
    .to(q("p-title"), { y: vh(-24) }, 0)
    .to(q("p-horizon"), { scale: 1.3 }, 0);
}

/**
 * Chapter 01 as one camera move, scrubbed by scroll (positions are in story beats, ~0.6 screens each):
 *  0    New York: the camera tracks along the street; lamps sweep past, the close-up opens out of the street
 *  1.6  the photos shrink to panes; a northbound train pulls in, stops on window 2 and collects them
 *  4.5  the camera pushes into that window, and a pillar wipes New York off the glass
 *  5.1  Boston passes outside the glass; the tracks appear over the carriage wall
 *  7.2  the window opens out into the full riverbank; the arrival panel irises in
 *  9.3  a Green Line trolley crosses the frame and Northeastern is revealed behind it
 *  9.7  prints of ISEC, Behrakis and PedX settle into depth
 */
function journey(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>("[data-stage]");
  if (!stage || getComputedStyle(stage).display === "none") return; // e.g. no @media (scripting) support
  const j = (n: string) => stage.querySelector<HTMLElement>(`[data-j="${n}"]`)!;
  const frameOf = (el: Element) => el.querySelector(".panel");
  const narr = (el: Element) => el.querySelectorAll("[data-narr]");
  stage.querySelectorAll("img").forEach((img) => {
    img.loading = "eager";
    img.decode().catch(() => {});
  });

  const train = j("train");
  const pane = stage.querySelector<HTMLElement>('[data-window="2"]')!;
  // As big as the frame allows, but never so small that the carriage stops filling the screen (1.72).
  const framed = () => Math.max(1.72, Math.min((0.62 * innerWidth) / pane.offsetWidth, (0.7 * innerHeight) / pane.offsetHeight));
  const through = () => 1.25 * Math.max(innerWidth / pane.offsetWidth, innerHeight / pane.offsetHeight);
  const [far, panel, close, nyc] = ["n-far", "n-panel", "n-close", "nyc"].map(j);
  const [inset, arrival, trolley] = ["t-inset", "o-arrival", "trolley"].map(j);

  // Photo -> window: each shrinks to the size of the glass where it hangs, then follows the moving
  // train until it lands and the copy inside the window takes over. `at` is scrubbed by the timeline.
  const flights = ([["n-panel", 1], ["n-bridge", 2], ["n-close", 3]] as const).map(([name, win]) => {
    const home = j(name);
    return { home, el: home.firstElementChild as HTMLElement, win, glass: stage.querySelector<HTMLElement>(`[data-window="${win}"]`)!, at: 0 };
  });
  const phase = (from: number, to: number, at: number) => gsap.utils.clamp(0, 1, (at - from) / (to - from));
  const fly = () => {
    const rects = flights.map((f) => [f.home.getBoundingClientRect(), f.glass.getBoundingClientRect()] as const);
    flights.forEach(({ el, glass, win, at }, i) => {
      const [a, b] = rects[i];
      const landed = at >= 1;
      glass.style.visibility = landed ? "visible" : "hidden";
      el.style.visibility = landed ? "hidden" : "";
      if (at <= 0 || landed) {
        el.style.transform = el.style.clipPath = el.style.background = "";
        el.style.removeProperty("--edge");
        return;
      }
      const small = phase(0, 0.6, at), go = phase(0.25, 1, at);
      const cover = Math.max(b.width / a.width, b.height / a.height), scale = 1 + (cover - 1) * small;
      // While its window is still off screen, a photo waits at the edge for it instead of chasing it out of view,
      // spaced as the windows are (one every 400 units, glass 326 wide) so the photos keep apart too.
      const glassX = b.left + b.width / 2;
      const meetX = Math.min(glassX, Math.max(innerWidth - b.width / 2 - 40 - Math.max(0, 2 - win) * b.width * (400 / 326), glassX - Number(gsap.getProperty(train, "x"))));
      const x = (meetX - a.left - a.width / 2) * go, y = (b.top + b.height / 2 - a.top - a.height / 2) * go;
      const cx = ((a.width - b.width / cover) / 2) * small, cy = ((a.height - b.height / cover) / 2) * small;
      el.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      el.style.clipPath = `inset(${cy}px ${cx}px round ${((0.083 * b.width) / cover) * small}px)`;
      el.style.background = `rgb(255 123 38 / ${phase(0, 0.1, at)})`;
      el.style.setProperty("--edge", String(small));
    });
  };

  // Coming up from the opening: the street settles into its frame before the pin takes over.
  const enter = gsap
    .timeline({ defaults: { ease: "none" }, onUpdate: fly, scrollTrigger: { trigger: stage, start: "top bottom", end: "top top", scrub: true } })
    .fromTo(j("n-panel-art"), { scale: 1.16 }, { scale: 1 }, 0)
    .fromTo(far, { y: vh(16) }, { y: 0 }, 0)
    .fromTo(narr(j("n-caption")), { clipPath: WIPE.from }, { clipPath: WIPE.to, duration: 0.35 }, 0.62);
  drawFrame(enter, frameOf(panel), 0.05, 0.75);

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    onUpdate: fly,
    scrollTrigger: { onRefresh: fly, trigger: stage, start: "top top", end: () => `+=${innerHeight * 7.2}`, pin: true, scrub: true, refreshPriority: 1, invalidateOnRefresh: true },
  });
  const label = (from: number, to: number, at: number) =>
    tl
      .to(j(`label-${from}`), { autoAlpha: 0, yPercent: -70, duration: 0.3, ease: "power1.in" }, at)
      .fromTo(j(`label-${to}`), { autoAlpha: 0, yPercent: 70 }, { autoAlpha: 1, yPercent: 0, duration: 0.3, ease: "power1.out" }, at + 0.25);

  // New York
  tl.fromTo(far, { x: 0 }, { x: vw(-4), duration: 4.4 }, 0)
    .fromTo([panel, j("n-caption")], { x: 0 }, { x: vw(-12), duration: 4.4 }, 0)
    .fromTo(j("lamps"), { x: vw(10) }, { x: vw(-200), duration: 3 }, 0)
    .fromTo(close, { xPercent: -260, yPercent: 120, scale: 0.18, autoAlpha: 0 }, { xPercent: 0, yPercent: 0, scale: 1, autoAlpha: 1, duration: 1.1, ease: "power3.out" }, 0.5)
    .fromTo(narr(j("n-note")), { clipPath: WIPE.from }, { clipPath: WIPE.to, duration: 0.4, ease: "power2.out" }, 1.0);
  drawFrame(tl, frameOf(close), 0.8, 0.9);

  // the train pulls in and stops on window 2
  tl.fromTo(j("tracks"), { autoAlpha: 0, y: vh(4) }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" }, 1.7)
    .fromTo(train, { x: () => innerWidth - train.offsetLeft + 0.045 * innerHeight }, { x: 0, duration: 2.4, ease: "sine.inOut" }, 1.9);
  tl.to([j("n-caption"), j("n-note")], { autoAlpha: 0, duration: 0.25 }, 1.75)
    .to(flights[1], { at: 1, duration: 2.4, ease: "power1.inOut" }, 1.6)
    .to(flights[0], { at: 1, duration: 1.9, ease: "power1.inOut" }, 2.0)
    .to(flights[2], { at: 1, duration: 1.3, ease: "power1.inOut" }, 3.1);
  // the first window stays lit but empty while the street photo passes over it
  tl.fromTo(stage.querySelector('[data-window="0"]'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 3.9);
  label(0, 1, 2.4);

  // boarding: push into the window, then New York slides away as the train leaves
  tl.fromTo(train, { scale: 1, y: 0 }, { scale: framed, y: vh(10), duration: 1.15, ease: "power2.inOut" }, 4.5)
    .to(j("tracks"), { autoAlpha: 0, duration: 0.4 }, 4.5)
    .set(nyc, { autoAlpha: 0 }, 5.25) // the carriage fills the screen by now
    .fromTo(flights[1].glass.firstElementChild, { xPercent: 0 }, { xPercent: -125, duration: 1.2, ease: "power2.inOut" }, 5.25)
    .fromTo(j("o-boston"), { x: 0 }, { x: vw(-24), duration: 6.5 }, 4.4);

  // aboard: New Haven, Providence and Boston pass the glass, and the itinerary keeps count
  tl.fromTo(j("o-stations"), { x: vw(100) }, { x: vw(-240), duration: 2.5 }, 5.6);
  const travel = (leg: number, at: number, duration: number) =>
    tl.fromTo(j(`leg-${leg}`), { width: "0%" }, { width: "100%", duration }, at)
      .fromTo(j(`stop-${leg}`), { backgroundColor: "rgb(20 20 20 / 0)", color: "#141414" }, { backgroundColor: "rgb(20 20 20 / 1)", color: "#f3efe8", duration: 0.2 }, at + duration - 0.1);
  travel(1, 4.4, 3.4);
  travel(2, 9.1, 1.8);
  // one marker, handed from the first leg to the second
  tl.set(j("leg-1").querySelector("[data-dot]"), { autoAlpha: 0 }, 9.1)
    .fromTo(j("leg-2").querySelector("[data-dot]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 9.1);
  tl.fromTo(narr(inset), { clipPath: WIPE.from }, { clipPath: WIPE.to, duration: 0.45, ease: "power2.out" }, 6.2)
    // the corridor's far edge rides on Boston's signpost: same speed, 136vw a beat
    .fromTo(j("o-way"), { x: 0 }, { x: vw(-30), duration: 1.96 }, 5.2)
    .to(j("o-way"), { x: vw(-130), duration: 100 / 136 }, 7.16);

  // the window opens into the riverbank
  tl.to(train, { scale: through, duration: 1.1, ease: "power2.in" }, 7.2)
    .to(inset, { x: vw(-60), y: vh(50), duration: 1.1, ease: "power2.in" }, 7.2)
    .set(train, { autoAlpha: 0 }, 8.35);
  label(1, 2, 8.0);
  const arrivalPanel = arrival.querySelector(".panel")!;
  tl.fromTo(arrivalPanel, { clipPath: "circle(0% at 60% 40%)" }, { clipPath: "circle(110% at 60% 40%)", duration: 0.9, ease: "power2.inOut" }, 8.0)
    .fromTo(arrivalPanel.querySelector("img"), { scale: 1.2 }, { scale: 1, duration: 1.1, ease: "power2.out" }, 8.0)
    .fromTo(narr(arrival), { clipPath: WIPE.from }, { clipPath: WIPE.to, duration: 0.45, ease: "power2.out" }, 8.3);

  // the trolley crosses; Northeastern is behind it, revealed by a wipe whose edge is the trolley's
  // middle all the way across (the campus box is half a trolley wider than the frame, to allow it)
  const half = () => trolley.offsetWidth / 2;
  tl.fromTo(trolley, { x: () => innerWidth }, { x: () => -trolley.offsetWidth, duration: 2 }, 9.3)
    .fromTo(j("campus"), { x: () => innerWidth + half() }, { x: () => -half(), duration: 2 }, 9.3)
    .fromTo(j("c-inner"), { x: () => -innerWidth - half() }, { x: half, duration: 2 }, 9.3)
    .set(j("outside"), { autoAlpha: 0 }, 11.3)
    .fromTo(j("rig"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 9.1)
    .to(j("rig"), { autoAlpha: 0, duration: 0.2 }, 11)
    .fromTo(j("c-prints"), { scale: 0.95 }, { scale: 1.02, duration: 2.4 }, 10);
  label(2, 3, 10.8);
  tl.fromTo(j("c-isec"), { x: vw(8), y: vh(4) }, { x: 0, y: 0, duration: 2.4, ease: "power2.out" }, 9.8)
    .fromTo(j("c-exp"), { x: vw(14) }, { x: 0, duration: 2.4, ease: "power2.out" }, 9.8)
    .fromTo(j("c-pedx"), { x: vw(22) }, { x: 0, duration: 2.2, ease: "power2.out" }, 9.7)
    .fromTo(narr(j("c-note")), { clipPath: WIPE.from }, { clipPath: WIPE.to, duration: 0.45, ease: "power2.out" }, 10.8)
    .fromTo(stage.querySelectorAll("[data-tag]"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.15, ease: "power2.out" }, 11)
    .to({}, { duration: 0.4 }, 12);
}
