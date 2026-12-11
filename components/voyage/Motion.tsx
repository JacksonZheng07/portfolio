"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";

/*
 * All scroll motion for the voyage, wired to data attributes the chapters put on their markup.
 * Everything is scrubbed to scroll position (native scrolling, no hijack) and only runs when the
 * visitor allows motion; without it, or without JS, the page is a static comic with nothing hidden.
 */

const FROM: Record<string, gsap.TweenVars> = {
  left: { xPercent: -18, autoAlpha: 0 },
  right: { xPercent: 18, autoAlpha: 0 },
  up: { yPercent: 22, autoAlpha: 0 },
  down: { yPercent: -22, autoAlpha: 0 },
  pop: { scale: 0.86, rotate: -2, autoAlpha: 0 },
  diag: { clipPath: "polygon(0 0, 0 0, 0 100%, 0 100%)" },
  wipe: { clipPath: "inset(0 100% 0 0)" },
};
const TO_CLIP: Record<string, string> = { diag: "polygon(0 0, 120% 0, 100% 100%, 0 100%)", wipe: "inset(0 0% 0 0)" };

export default function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    const all = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => gsap.utils.toArray<T>(root.querySelectorAll(sel));

    // Progress rail and active chapter: these run regardless of motion preference.
    const rail = document.querySelector<HTMLElement>("[data-progress]");
    const nav = document.querySelector<HTMLElement>("[data-voyage-nav]");
    const base = gsap.context(() => {
      if (rail) gsap.fromTo(rail, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true } });
      all("[data-chapter]").forEach((el, i, list) =>
        ScrollTrigger.create({
          trigger: el,
          start: "top 50%",
          end: i === list.length - 1 ? "max" : "bottom 50%",
          onToggle: (self) => self.isActive && nav?.setAttribute("data-active", el.dataset.chapter!),
        }),
      );
    });

    mm.add(
      { motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 900px)" },
      (ctx) => {
        const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
        if (!motion) return;

        // Panels, captions and props arriving from their side.
        all("[data-enter]").forEach((el) => {
          const kind = el.dataset.enter!;
          if (!FROM[kind]) return;
          const to: gsap.TweenVars = { xPercent: 0, yPercent: 0, scale: 1, rotate: 0, autoAlpha: 1, ease: "power2.out" };
          if (TO_CLIP[kind]) to.clipPath = TO_CLIP[kind];
          // Plays once on arrival rather than scrubbing, so nothing can be left half-faded mid-scroll.
          gsap.fromTo(el, FROM[kind], { ...to, duration: 0.6, scrollTrigger: { trigger: el, start: "top 90%", toggleActions: "play none none reverse" } });
        });

        // Parallax: a layer's speed is how far it travels, in % of its height, across its scene.
        all("[data-speed]").forEach((el) => {
          const s = Number(el.dataset.speed);
          const scene = el.closest("[data-scene]") ?? el;
          gsap.fromTo(el, { yPercent: -s * 50 }, { yPercent: s * 50, ease: "none", scrollTrigger: { trigger: scene, start: "top bottom", end: "bottom top", scrub: true } });
        });
        all("[data-drift]").forEach((el) => {
          const s = Number(el.dataset.drift);
          const scene = el.closest("[data-scene]") ?? el;
          gsap.fromTo(el, { xPercent: -s }, { xPercent: s, ease: "none", scrollTrigger: { trigger: scene, start: "top bottom", end: "bottom top", scrub: true } });
        });

        // Dotted routes ink themselves in, top to bottom.
        all("[data-draw]").forEach((el) =>
          gsap.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", ease: "none", scrollTrigger: { trigger: el.closest("section") ?? el, start: "top 75%", end: "bottom 60%", scrub: true } }),
        );

        // Chapter slabs open out of a thin diagonal line as they arrive.
        all("[data-wipe]").forEach((el) => {
          const left = el.dataset.wipe === "left";
          gsap.from(el, {
            clipPath: left ? "polygon(0 56%, 100% 44%, 100% 44%, 0 56%)" : "polygon(0 44%, 100% 56%, 100% 56%, 0 44%)",
            ease: "power1.out",
            scrollTrigger: { trigger: el, start: "top bottom", end: "top 35%", scrub: true },
          });
        });

        // Things that turn: compass needles, ship wheels.
        all("[data-spin]").forEach((el) =>
          gsap.fromTo(el, { rotate: -Number(el.dataset.spin) }, { rotate: Number(el.dataset.spin), ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }),
        );

        return scenes(desktop);
      },
    );

    return () => {
      mm.revert();
      base.revert();
    };
  }, []);

  return null;
}

/** The pinned, cinematic moments. Each scene's markup lives in its chapter. */
function scenes(desktop: boolean): (() => void) | undefined {
  const q = (s: string) => document.querySelector<HTMLElement>(s);

  // Prologue: the sticky stage plays as the tall section scrolls past.
  const prologue = q("[data-scene=prologue]");
  if (prologue) {
    const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: prologue, start: "top top", end: "bottom bottom", scrub: true } });
    // Phases run one after another so the scene never stacks on top of the city:
    // title lifts away → close-up in and out → the coast clears → the city rises → chapter 01 opens.
    tl.to("[data-p=title]", { yPercent: -60, autoAlpha: 0, duration: 0.25 }, 0)
      .to("[data-p=cue]", { autoAlpha: 0, duration: 0.05 }, 0)
      .to("[data-p=hero]", { scale: 1.12, xPercent: -6, duration: 0.5 }, 0)
      .to("[data-p=sun]", { yPercent: 35, duration: 0.6 }, 0)
      .fromTo("[data-p=closeup]", { clipPath: "polygon(100% 0, 100% 0, 100% 22%, 100% 100%, 100% 100%)" }, { clipPath: "polygon(0 0, 100% 0, 100% 22%, 83.5% 100%, 0 100%)", duration: 0.2 }, 0.2)
      .fromTo("[data-p=caption]", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.35)
      .to("[data-p=closeup], [data-p=caption]", { xPercent: 30, autoAlpha: 0, duration: 0.08 }, 0.5)
      .to("[data-scene=prologue] [data-stage] > :not(:has([data-p=city])):not([data-drift])", { autoAlpha: 0, duration: 0.1 }, 0.56)
      .fromTo("[data-p=city]", { yPercent: 100 }, { yPercent: 0, duration: 0.2 }, 0.6)
      .fromTo("[data-p=ch1]", { autoAlpha: 1, clipPath: "polygon(0 56%, 100% 44%, 100% 44%, 0 56%)" }, { autoAlpha: 1, clipPath: "polygon(0 12%, 100% 0, 100% 88%, 0 100%)", duration: 0.15, ease: "power1.out" }, 0.78);
  }

  // NYC: the traveller walks across the bridge strip.
  const walk = q("[data-scene=walk]");
  if (walk) {
    gsap.fromTo("[data-walker]", { x: "-10vw" }, { x: "75vw", ease: "none", scrollTrigger: { trigger: walk, start: "top 85%", end: "bottom 15%", scrub: true } });
  }

  // The train north: vertical scroll becomes a horizontal pan across the panorama (desktop only;
  // touch keeps a native swipeable strip).
  const transit = q("[data-scene=transit]");
  const track = q("[data-track]");
  if (transit && track && desktop) {
    const strip = q("[data-strip]")!;
    strip.style.overflow = "hidden";
    const distance = () => track.scrollWidth - window.innerWidth;
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: transit, start: "top top", end: () => `+=${distance()}`, pin: true, anticipatePin: 1, scrub: true, invalidateOnRefresh: true },
    });
    tl.to(track, { x: () => -distance() }, 0)
      .fromTo("[data-train-fill]", { scaleX: 0 }, { scaleX: 1 }, 0)
      .fromTo("[data-train-dot]", { left: "0%" }, { left: "100%" }, 0);
  }

  // Epilogue: the ship crosses the horizon as the voyage closes.
  const epilogue = q("[data-scene=epilogue]");
  if (epilogue) {
    gsap
      .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: epilogue, start: "top top", end: "bottom bottom", scrub: true } })
      .fromTo("[data-ship]", { xPercent: -120, y: 0 }, { xPercent: desktop ? 380 : 160, duration: 1 }, 0)
      .to("[data-ship]", { y: -10, rotate: 2, yoyo: true, repeat: 5, duration: 1 / 6, ease: "sine.inOut" }, 0)
      .fromTo("[data-e=sun]", { yPercent: -10 }, { yPercent: 25, duration: 1 }, 0);
  }

  return () => {
    const strip = q("[data-strip]");
    if (strip) strip.style.overflow = "";
  };
}
