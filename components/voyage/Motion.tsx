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
        gsap.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: path.closest("svg"), start: "top 85%", end: "bottom 55%", scrub: true } }),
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
    const warm = idle(() => {
      root.querySelectorAll<HTMLImageElement>("img[loading=lazy]").forEach((img) => {
        if (!img.offsetParent && !img.closest("[data-stage]")) return; // the hidden rendering of chapter 01
        img.loading = "eager";
        img.decode().catch(() => {});
      });
    });

    return () => {
      save();
      removeEventListener("pagehide", save);
      history.scrollRestoration = "auto";
      (window.cancelIdleCallback ?? clearTimeout)(warm as number);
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

/** Leaving the opening: the title lifts away fastest, the traveller less, and Manhattan comes closer. */
function prologue(root: HTMLElement) {
  const pro = root.querySelector("#prologue");
  const q = (n: string) => root.querySelector(`[data-j="${n}"]`);
  if (!pro) return;
  gsap
    .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: pro, start: "top top", end: "bottom top", scrub: true } })
    .to(q("p-title"), { y: vh(-24) }, 0)
    .to(q("p-hero"), { y: vh(-7) }, 0)
    .to(q("p-horizon"), { scale: 1.3 }, 0);
}

/**
 * Chapter 01 as one camera move, scrubbed by scroll (positions are in story beats, ~0.6 screens each):
 *  0    New York: the camera tracks the walker; lamps sweep past, the close-up opens out of the street
 *  2.1  a northbound train pulls in across the street and stops on window 4
 *  4.4  the camera pushes into that window; the train pulls out and New York slides away behind it
 *  5.1  Boston slides in outside the glass; Jackson's own window seat appears over the carriage wall
 *  7.2  the window opens out into the full riverbank; the arrival panel irises in
 *  8.9  a Green Line trolley crosses the frame and Northeastern is revealed behind it
 *  9.4  ISEC, EXP and PedX settle into depth while Jackson walks onto campus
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
  const unit = () => train.offsetHeight / 600; // px per SVG unit; window 4 is 200 x 150 units
  const framed = () => (0.46 * innerWidth) / (200 * unit());
  const through = () => 1.25 * Math.max(innerWidth / (200 * unit()), innerHeight / (150 * unit()));
  const [far, panel, walker, close, nyc] = ["n-far", "n-panel", "n-walker", "n-close", "nyc"].map(j);
  const [route, inset, arrival, trolley] = ["t-route", "t-inset", "o-arrival", "trolley"].map(j);

  // Coming up from the opening: the street settles into its frame before the pin takes over.
  const enter = gsap
    .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: stage, start: "top bottom", end: "top top", scrub: true } })
    .fromTo(j("n-panel-art"), { scale: 1.16 }, { scale: 1 }, 0)
    .fromTo(far, { y: vh(16) }, { y: 0 }, 0)
    .fromTo(walker, { xPercent: -45 }, { xPercent: 0 }, 0)
    .fromTo(narr(panel), { clipPath: WIPE.from }, { clipPath: WIPE.to, duration: 0.35 }, 0.62);
  drawFrame(enter, frameOf(panel), 0.05, 0.75);

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: stage, start: "top top", end: () => `+=${innerHeight * 7.2}`, pin: true, scrub: true, refreshPriority: 1, invalidateOnRefresh: true },
  });
  const label = (from: number, to: number, at: number) =>
    tl
      .to(j(`label-${from}`), { autoAlpha: 0, yPercent: -70, duration: 0.3, ease: "power1.in" }, at)
      .fromTo(j(`label-${to}`), { autoAlpha: 0, yPercent: 70 }, { autoAlpha: 1, yPercent: 0, duration: 0.3, ease: "power1.out" }, at + 0.25);

  // New York
  tl.fromTo(far, { x: 0 }, { x: vw(-4), duration: 4.4 }, 0)
    .fromTo(panel, { x: 0 }, { x: vw(-12), duration: 4.4 }, 0)
    .fromTo(walker, { x: 0 }, { x: vw(7), duration: 4.4 }, 0)
    .fromTo(j("lamps"), { x: vw(10) }, { x: vw(-200), duration: 4.4 }, 0)
    .fromTo(close, { xPercent: -260, yPercent: 120, scale: 0.18, autoAlpha: 0 }, { xPercent: 0, yPercent: 0, scale: 1, autoAlpha: 1, duration: 1.1, ease: "power3.out" }, 0.5)
    .fromTo(narr(close.parentElement!), { clipPath: WIPE.from }, { clipPath: WIPE.to, duration: 0.5, ease: "power2.out" }, 1.5);
  drawFrame(tl, frameOf(close), 0.8, 0.9);

  // the train pulls in and stops on window 4
  tl.fromTo(j("tracks"), { autoAlpha: 0, y: vh(4) }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" }, 2.0)
    .fromTo(train, { x: () => innerWidth - train.offsetLeft + 24 }, { x: 0, duration: 2.3, ease: "power2.out" }, 2.1);
  label(0, 1, 4.0);

  // boarding: push into the window, then New York slides away as the train leaves
  tl.fromTo(train, { scale: 1 }, { scale: framed, duration: 1.2, ease: "power2.inOut" }, 4.4)
    .to(j("tracks"), { autoAlpha: 0, duration: 0.4 }, 4.5)
    .to(nyc, { x: vw(-105), duration: 1.8, ease: "power2.in" }, 4.9)
    .to(far, { x: vw(58), scale: 0.8, autoAlpha: 0, duration: 1.8, ease: "power1.in" }, 4.9)
    .fromTo(j("o-boston"), { x: vw(48) }, { x: 0, duration: 2.2, ease: "power2.out" }, 5.1)
    .fromTo(j("o-water"), { x: 0 }, { x: vw(-36), duration: 6.5 }, 4.4)
    .fromTo(j("o-sky"), { x: 0 }, { x: vw(-8), duration: 6.5 }, 4.4)
    .set(nyc, { autoAlpha: 0 }, 6.8);

  // aboard: the route overhead, Jackson at his own window
  const insetPanel = inset.querySelector(".panel")!;
  tl.fromTo(route, { autoAlpha: 0, y: -24 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" }, 5.2)
    .fromTo(route.querySelector("[data-draw]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2 }, 5.4)
    .fromTo(inset, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 5.4)
    .fromTo(insetPanel, { clipPath: CLIP["wipe-l"][0] }, { clipPath: CLIP["wipe-l"][1], duration: 0.9, ease: "power3.out" }, 5.45)
    .fromTo(insetPanel.querySelector("img"), { scale: 1.2 }, { scale: 1, duration: 1.2, ease: "power2.out" }, 5.45)
    .fromTo(narr(inset), { clipPath: WIPE.from }, { clipPath: WIPE.to, duration: 0.45, ease: "power2.out" }, 5.95);
  drawFrame(tl, insetPanel, 5.7, 0.8);

  // the window opens into the riverbank
  tl.to(train, { scale: through, duration: 1.1, ease: "power2.in" }, 7.2)
    .to(inset, { x: vw(-42), y: vh(8), duration: 1.1, ease: "power2.in" }, 7.2)
    .to(route, { y: vh(-14), autoAlpha: 0, duration: 0.8, ease: "power2.in" }, 7.3)
    .set(train, { autoAlpha: 0 }, 8.35);
  label(1, 2, 7.7);
  const arrivalPanel = arrival.querySelector(".panel")!;
  tl.fromTo(arrivalPanel, { clipPath: "circle(0% at 60% 40%)" }, { clipPath: "circle(110% at 60% 40%)", duration: 0.9, ease: "power2.inOut" }, 8.0)
    .fromTo(arrivalPanel.querySelector("img"), { scale: 1.2 }, { scale: 1, duration: 1.1, ease: "power2.out" }, 8.0)
    .fromTo(narr(arrival), { clipPath: WIPE.from }, { clipPath: WIPE.to, duration: 0.45, ease: "power2.out" }, 8.55);

  // the trolley crosses; Northeastern is behind it, revealed by a wipe whose edge rides at the
  // trolley's middle (same speed, so it reaches 0 at 0.82 of the crossing for a ~0.88vh-wide car)
  const lead = () => innerWidth + trolley.offsetWidth / 2;
  tl.fromTo(trolley, { x: () => innerWidth }, { x: () => -trolley.offsetWidth, duration: 2 }, 8.9)
    .fromTo(j("campus"), { x: lead }, { x: 0, duration: 1.64 }, 8.9)
    .fromTo(j("c-inner"), { x: () => -lead() }, { x: 0, duration: 1.64 }, 8.9)
    .set(j("outside"), { autoAlpha: 0 }, 10.9);
  label(2, 3, 9.6);
  tl.fromTo(j("c-isec"), { x: vw(8), y: vh(4) }, { x: 0, y: 0, duration: 2.4, ease: "power2.out" }, 9.4)
    .fromTo(j("c-exp"), { x: vw(14) }, { x: 0, duration: 2.4, ease: "power2.out" }, 9.4)
    .fromTo(j("c-pedx"), { x: vw(22) }, { x: 0, duration: 2.2, ease: "power2.out" }, 9.3)
    .fromTo(j("c-walker"), { x: vw(-22) }, { x: vw(28), duration: 2.4 }, 9.6)
    .fromTo(narr(j("c-note")), { clipPath: WIPE.from }, { clipPath: WIPE.to, duration: 0.45, ease: "power2.out" }, 10.4)
    .fromTo(stage.querySelectorAll("[data-tag]"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.15, ease: "power2.out" }, 10.6)
    .to({}, { duration: 0.4 }, 12);

  // secondary motion, running only while the stage is on screen
  const ambient = [
    gsap.to(j("o-sail"), { y: -6, rotation: 3, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
    gsap.to(stage.querySelectorAll('[data-j="o-water"] img'), { x: 18, duration: 3.4, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.6, paused: true }),
  ];
  ScrollTrigger.create({
    trigger: stage,
    start: "top bottom",
    end: () => tl.scrollTrigger!.end + innerHeight,
    onToggle: (s) => ambient.forEach((a) => (s.isActive ? a.play() : a.pause())),
  });
}
