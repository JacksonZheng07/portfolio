"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

/** Scroll reveals, count-ups, the hero tilt and the timeline fill, wired to data attributes. */
export default function Effects() {
  // Re-run on every client-side navigation so the new page's elements get wired too.
  const path = usePathname();
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: (() => void)[] = [];

    // Elements that come into view together are staggered so they don't all land at once.
    const reveal = new IntersectionObserver(
      (entries) =>
        entries
          // Anything already scrolled past counts too, so a fast scroll or a jump link never leaves it hidden.
          .filter((e) => e.isIntersecting || e.boundingClientRect.top < 0)
          .forEach((e, i) => {
            (e.target as HTMLElement).style.setProperty("--d", `${100 + i * 150}ms`);
            e.target.classList.add("in");
            reveal.unobserve(e.target);
          }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => reveal.observe(el));
    cleanups.push(() => reveal.disconnect());

    // Numbers like "16,500+" or "40×" count up from zero; anything else is left as written.
    const counter = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        counter.unobserve(e.target);
        const el = e.target as HTMLElement;
        const text = el.dataset.count ?? "";
        const target = Number(text.replace(/[^\d]/g, ""));
        const suffix = text.replace(/[\d,]/g, "");
        if (still || !target) return;
        const t0 = performance.now();
        const step = (now: number) => {
          const k = Math.min(1, (now - t0) / 1600);
          el.textContent = Math.round(target * easeOut(k)).toLocaleString("en-US") + suffix;
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }),
    );
    document.querySelectorAll("[data-count]").forEach((el) => counter.observe(el));
    cleanups.push(() => counter.disconnect());

    const stage = document.querySelector<HTMLElement>("[data-tilt]");
    if (stage && !still && matchMedia("(pointer: fine)").matches) {
      const move = (e: PointerEvent) => {
        const x = e.clientX / innerWidth - 0.5;
        const y = e.clientY / innerHeight - 0.5;
        stage.style.transform = `rotateX(${10 - y * 8}deg) rotateY(${-18 + x * 12}deg) rotateZ(2deg)`;
      };
      addEventListener("pointermove", move);
      cleanups.push(() => removeEventListener("pointermove", move));
    }

    const line = document.querySelector<HTMLElement>("[data-timeline]");
    const fill = line?.querySelector<HTMLElement>("[data-fill]");
    const ship = line?.querySelector<HTMLElement>("[data-ship]");
    const ports = [...(line?.querySelectorAll<HTMLElement>("[data-port]") ?? [])];
    if (line && fill) {
      const onScroll = () => {
        const r = line.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (innerHeight * 0.65 - r.top) / r.height));
        fill.style.transform = `scaleY(${p})`;
        const shipY = p * (r.height - 16) + 16;
        if (ship) ship.style.transform = `translateY(${shipY}px)`;
        // A port opens once the ship reaches its marker, and closes again if you scroll back above it.
        ports.forEach((port) => port.classList.toggle("reached", still || port.offsetTop + 30 <= shipY));
      };
      onScroll();
      addEventListener("scroll", onScroll, { passive: true });
      cleanups.push(() => removeEventListener("scroll", onScroll));
    }

    // Project deck: as the next card slides over one, the covered card shrinks and dims a little.
    const deck = [...document.querySelectorAll<HTMLElement>("[data-stack] [data-stack-card]")];
    if (deck.length > 1 && !still) {
      const onDeck = () => {
        deck.forEach((card, i) => {
          const next = deck[i + 1];
          if (!next) return;
          const a = card.getBoundingClientRect();
          const b = next.getBoundingClientRect();
          const p = Math.min(1, Math.max(0, (a.bottom - b.top) / a.height));
          card.style.transform = `scale(${1 - p * 0.06})`;
          card.style.filter = `brightness(${1 - p * 0.3})`;
        });
      };
      onDeck();
      addEventListener("scroll", onDeck, { passive: true });
      cleanups.push(() => removeEventListener("scroll", onDeck));
    }

    return () => cleanups.forEach((c) => c());
  }, [path]);

  return null;
}
