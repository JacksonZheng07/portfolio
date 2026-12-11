"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";

/*
 * Progressive enhancement over a static comic: nothing pins, snaps or hides content.
 * - always: the progress rail and the active chapter in the nav
 * - motion allowed: decorative fades and dotted routes inking in
 * - motion allowed, desktop: a few px of parallax on background layers
 */
export default function Motion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".voyage");
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const all = (sel: string) => gsap.utils.toArray<HTMLElement>(root.querySelectorAll(sel));

    const base = gsap.context(() => {
      const rail = root.querySelector("[data-progress]");
      if (rail) gsap.fromTo(rail, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true } });
      const nav = root.querySelector("[data-voyage-nav]");
      all("[data-chapter]").forEach((el, i, list) =>
        ScrollTrigger.create({
          trigger: el,
          start: "top 50%",
          end: i === list.length - 1 ? "max" : "bottom 50%",
          onToggle: (self) => self.isActive && nav?.setAttribute("data-active", el.dataset.chapter!),
        }),
      );
    }, root);

    const mm = gsap.matchMedia(root);
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 900px)" }, (ctx) => {
      const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
      if (!motion) return;

      all("[data-fade]").forEach((el) =>
        gsap.from(el, { autoAlpha: 0, y: 12, duration: 0.5, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } }),
      );
      all("[data-draw]").forEach((path) =>
        gsap.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: path.closest("svg"), start: "top 85%", end: "bottom 55%", scrub: true } }),
      );

      if (!desktop) return;
      const across = (el: HTMLElement) => ({ trigger: el.closest("section") ?? el, start: "top bottom", end: "bottom top", scrub: true });
      all("[data-speed]").forEach((el) => {
        const s = Number(el.dataset.speed);
        gsap.fromTo(el, { y: -s }, { y: s, ease: "none", scrollTrigger: across(el) });
      });
      all("[data-drift]").forEach((el) => {
        const s = Number(el.dataset.drift);
        gsap.fromTo(el, { x: -s }, { x: s, ease: "none", scrollTrigger: across(el) });
      });
    });

    return () => {
      mm.revert();
      base.revert();
    };
  }, []);

  return null;
}
