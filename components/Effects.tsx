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

    // Elements that come into view together are staggered so they don't all land at once; an authored d() delay is kept as
    // the element's own offset. Anything already scrolled past shows at once, so a jump or restored scroll never waits on it.
    const reveal = new IntersectionObserver(
      (entries) => {
        let n = 0;
        entries.forEach((e) => {
          if (!e.isIntersecting && e.boundingClientRect.top >= 0) return;
          const el = e.target as HTMLElement;
          const own = el.style.getPropertyValue("--d");
          const delay = !e.isIntersecting ? 0 : own ? parseFloat(own) + 100 : 100 + n++ * 150;
          el.style.setProperty("--d", `${delay}ms`);
          el.classList.add("in");
          reveal.unobserve(el);
        });
      },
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

    // Plain timelines (a case study's build log): the accent line grows with scroll.
    document.querySelectorAll<HTMLElement>("[data-timeline]:not(:has([data-route]))").forEach((tl) => {
      const grow = tl.querySelector<HTMLElement>("[data-fill]");
      if (!grow) return;
      const onGrow = () => {
        const r = tl.getBoundingClientRect();
        grow.style.scale = `1 ${still ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.65 - r.top) / r.height))}`;
      };
      onGrow();
      addEventListener("scroll", onGrow, { passive: true });
      cleanups.push(() => removeEventListener("scroll", onGrow));
    });

    // Voyage route: a curve drawn through every island (a zig-zag on desktop, straight on phones). The wake traces it as you
    // scroll, the ship rides its tip, and each island opens once the ship reaches it and closes if you scroll back above.
    const line = document.querySelector<HTMLElement>("[data-timeline]:has([data-route])");
    const base = line?.querySelector<SVGPathElement>("[data-route]");
    const fill = line?.querySelector<SVGPathElement>("[data-fill]");
    const ship = line?.querySelector<HTMLElement>("[data-ship]");
    const ports = [...(line?.querySelectorAll<HTMLElement>("[data-port]") ?? [])];
    if (line && base && fill) {
      let total = 0;
      let stops: number[] = [];
      const build = () => {
        const pts = ports.map((port) => {
          const m = port.querySelector<HTMLElement>(".port-marker")!;
          return { x: port.offsetLeft + m.offsetLeft + m.offsetWidth / 2, y: port.offsetTop + m.offsetTop + m.offsetHeight * 0.6 };
        });
        if (!pts.length) return;
        const all = [{ x: pts[0].x, y: 0 }, ...pts, { x: pts[pts.length - 1].x, y: line.offsetHeight }];
        let d = `M${all[0].x} ${all[0].y}`;
        for (let k = 1; k < all.length; k++) {
          const a = all[k - 1], b = all[k], my = (a.y + b.y) / 2;
          d += ` C${a.x} ${my} ${b.x} ${my} ${b.x} ${b.y}`;
        }
        base.setAttribute("d", d);
        fill.setAttribute("d", d);
        total = fill.getTotalLength();
        fill.style.strokeDasharray = `${total}`;
        stops = pts.map((pt) => pt.y);
        onScroll();
      };
      const onScroll = () => {
        if (!total) return;
        const r = line.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (innerHeight * 0.65 - r.top) / r.height));
        fill.style.strokeDashoffset = `${total * (1 - p)}`;
        const at = fill.getPointAtLength(total * p);
        if (ship) ship.style.transform = `translate(${at.x - 16}px, ${at.y - 16}px)`;
        ports.forEach((port, k) => port.classList.toggle("reached", still || stops[k] <= at.y + 8));
      };
      const ro = new ResizeObserver(build);
      ro.observe(line);
      addEventListener("scroll", onScroll, { passive: true });
      cleanups.push(() => {
        ro.disconnect();
        removeEventListener("scroll", onScroll);
      });
    }

    // Case-study section ruler: mark the section whose top has passed 40% of the viewport, and show the ruler only while
    // the sections are on screen (it would vanish against the dark header otherwise).
    const ruler = document.querySelector<HTMLElement>("[data-ruler]");
    if (ruler) {
      const ticks = [...ruler.querySelectorAll<HTMLAnchorElement>("a")];
      const secs = ticks.map((t) => document.getElementById(decodeURIComponent(t.hash.slice(1))));
      const onRuler = () => {
        let cur = -1;
        secs.forEach((s, k) => {
          if (s && s.getBoundingClientRect().top < innerHeight * 0.4) cur = k;
        });
        const last = secs[secs.length - 1]?.getBoundingClientRect();
        ruler.classList.toggle("show", cur >= 0 && !!last && last.bottom > innerHeight * 0.3);
        ticks.forEach((t, k) => {
          t.classList.toggle("on", k === cur);
          if (k === cur) t.setAttribute("aria-current", "true");
          else t.removeAttribute("aria-current");
        });
      };
      onRuler();
      addEventListener("scroll", onRuler, { passive: true });
      cleanups.push(() => removeEventListener("scroll", onRuler));
    }

    // Project voyage: on wide screens the row pins and vertical scroll sails it sideways; elsewhere it is a native
    // swipeable row. Either way the ship and its wake follow progress and the counter names the port in view.
    const voyage = document.querySelector<HTMLElement>("[data-voyage]");
    if (voyage) {
      const track = voyage.querySelector<HTMLElement>("[data-voyage-track]")!;
      const ship = voyage.querySelector<HTMLElement>("[data-voyage-ship]")!;
      const wake = voyage.querySelector<HTMLElement>("[data-voyage-wake]")!;
      const count = voyage.querySelector<HTMLElement>("[data-voyage-count]")!;
      const ports = [...track.children] as HTMLElement[];
      const wide = matchMedia("(min-width: 768px)");
      let pinned = false;
      let dist = 0;

      const place = (p: number) => {
        ship.style.left = `calc(${p} * (100% - 2rem))`;
        wake.style.scale = `${p} 1`;
        count.textContent = String(Math.round(p * (ports.length - 1)) + 1).padStart(2, "0");
      };
      const onScroll = () => {
        if (!pinned) return;
        const p = dist > 0 ? Math.min(1, Math.max(0, -voyage.getBoundingClientRect().top / dist)) : 0;
        track.style.transform = `translateX(${-p * dist}px)`;
        place(p);
      };
      const onSwipe = () => {
        if (pinned) return;
        const max = track.scrollWidth - track.clientWidth;
        place(max > 0 ? track.scrollLeft / max : 0);
      };
      const layout = () => {
        pinned = wide.matches && !still;
        voyage.classList.toggle("pinned", pinned);
        track.style.transform = "";
        if (pinned) {
          track.scrollLeft = 0;
          // Measured to the last port plus the row's side padding, since scrollWidth may leave out the trailing padding.
          const pad = parseFloat(getComputedStyle(track).paddingLeft);
          const end = ports[ports.length - 1].getBoundingClientRect().right - track.getBoundingClientRect().left;
          dist = Math.max(0, end + pad - document.documentElement.clientWidth);
          voyage.style.setProperty("--len", `${dist + innerHeight}px`);
          onScroll();
        } else {
          voyage.style.removeProperty("--len");
          onSwipe();
        }
      };
      // Tabbing to a port that is off to the side scrolls the page to the point where that port is centred.
      const onFocus = (e: FocusEvent) => {
        if (!pinned) return;
        const li = ports.find((el) => el.contains(e.target as Node));
        if (!li) return;
        const x = Math.min(dist, Math.max(0, li.offsetLeft - (document.documentElement.clientWidth - li.offsetWidth) / 2));
        scrollTo({ top: voyage.getBoundingClientRect().top + scrollY + x, behavior: "instant" });
      };

      layout();
      addEventListener("scroll", onScroll, { passive: true });
      addEventListener("resize", layout);
      track.addEventListener("scroll", onSwipe, { passive: true });
      track.addEventListener("focusin", onFocus);
      cleanups.push(() => {
        removeEventListener("scroll", onScroll);
        removeEventListener("resize", layout);
        track.removeEventListener("scroll", onSwipe);
        track.removeEventListener("focusin", onFocus);
      });
    }

    return () => cleanups.forEach((c) => c());
  }, [path]);

  return null;
}
