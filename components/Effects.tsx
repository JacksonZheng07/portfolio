"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export default function Effects() {
  // Re-run on every client-side navigation so the new page's elements get wired too.
  const path = usePathname();
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: (() => void)[] = [];
    // Smooth, slightly slower wheel scrolling; touch and keyboard stay native.
    let lenis: Lenis | null = null;
    if (!still) {
      lenis = new Lenis({ lerp: 0.07, wheelMultiplier: 0.85, anchors: true, autoRaf: true, allowNestedScroll: true });
      cleanups.push(() => lenis?.destroy());
    }
    // Holds the page still (wheel, touch and scroll keys) while the landing plays something through.
    const keys = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);
    const block = (e: Event) => {
      if (e instanceof KeyboardEvent && !keys.has(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const opts = { capture: true, passive: false };
    const hold = (on: boolean) =>
      ["wheel", "touchmove", "keydown"].forEach((t) => (on ? addEventListener : removeEventListener)(t, block, opts));
    cleanups.push(() => hold(false));
    // The landing holds the page still until its greeting has finished fading in.
    const intro = document.querySelector<HTMLElement>(".landing-in");
    if (intro && !still && scrollY < 10) {
      hold(true);
      const t = window.setTimeout(() => hold(false), 1600);
      intro.addEventListener("animationend", () => (clearTimeout(t), hold(false)), { once: true });
      cleanups.push(() => clearTimeout(t));
    }
    // Landing: a full-screen photo that opens like an iris over a runway of scroll, then fades into the hero. Once nudged it
    // plays all the way open (or shut, going up) with the page held still.
    const wrap = document.querySelector<HTMLElement>("[data-assemble]");
    const stage = wrap?.querySelector<HTMLElement>("[data-stage]");
    const landing = wrap?.querySelector<HTMLElement>("[data-landing]");
    if (!still && wrap && stage && landing) {
      const NAV = 68; // header height; the stage pins just under it
      let L = 0;
      let queued = 0;
      let lastY = scrollY;
      let gliding = false;
      const glide = (to: number) => {
        gliding = true;
        hold(true);
        lenis!.scrollTo(to, { duration: 1.3, easing: easeInOut, force: true, lock: true, onComplete: () => ((gliding = false), hold(false)) });
      };
      const tick = () => {
        queued = 0;
        const dir = scrollY - lastY;
        lastY = scrollY;
        const held = Math.max(0, NAV - wrap.getBoundingClientRect().top);
        if (lenis && !gliding && held > 1 && held < L - 1 && dir) glide(scrollY + (dir > 0 ? L - held : -held));
        const l = clamp01(held / L);
        const st = landing.style;
        st.setProperty("--o", easeInOut(clamp01(l / 0.7)).toFixed(4));
        st.setProperty("--c", clamp01((l - 0.6) / 0.15).toFixed(4));
        st.setProperty("--f", clamp01((l - 0.8) / 0.12).toFixed(4));
        st.visibility = l >= 1 ? "hidden" : "";
        // What sits under the landing waits until it has faded away, so the two never show through each other.
        const under = clamp01((l - 0.9) / 0.1);
        for (const c of stage.children) if (c !== landing) (c as HTMLElement).style.opacity = under < 1 ? String(under) : "";
      };
      const queue = () => (queued ||= requestAnimationFrame(tick));
      // A sticky stage only travels inside its parent's content box, so the wrapper grows by height, not padding.
      const setup = () => {
        L = innerHeight * 1.3;
        wrap.style.height = `${stage.offsetHeight + L}px`;
        tick();
      };
      setup();
      let resizeT = 0;
      const onResize = () => (clearTimeout(resizeT), (resizeT = window.setTimeout(setup, 150)));
      addEventListener("scroll", queue, { passive: true });
      addEventListener("resize", onResize);
      cleanups.push(() => {
        cancelAnimationFrame(queued);
        clearTimeout(resizeT);
        removeEventListener("scroll", queue);
        removeEventListener("resize", onResize);
        wrap.style.height = "";
      });
    }

    // Elements that come into view together are staggered so they don't all land at once; an authored d() delay is kept as
    // the element's own offset. Anything already scrolled past shows at once, so a jump or restored scroll never waits on it.
    const reveal = new IntersectionObserver(
      (entries) => {
        let n = 0;
        entries.forEach((e) => {
          const el = e.target as HTMLElement;
          if ((!e.isIntersecting && e.boundingClientRect.top >= 0) || el.classList.contains("in")) return;
          el.dataset.d ??= el.style.getPropertyValue("--d");
          const own = el.dataset.d;
          const delay = !e.isIntersecting ? 0 : own ? parseFloat(own) + 100 : 100 + n++ * 150;
          el.style.setProperty("--d", `${delay}ms`);
          el.style.transitionDelay = "";
          el.classList.add("in");
        });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    // Once fully below the fold again it resets, so scrolling back down plays the rise again.
    const rearm = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        const el = e.target as HTMLElement;
        if (e.isIntersecting || e.boundingClientRect.top < 0) return;
        el.style.transitionDelay = "0ms";
        el.classList.remove("in");
      }),
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => (reveal.observe(el), rearm.observe(el)));
    cleanups.push(() => (reveal.disconnect(), rearm.disconnect()));

    // Numbers like "16,500+" or "40×" count up from zero; anything else is left as written.
    const frames = new Map<Element, number>();
    const counter = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        const el = e.target as HTMLElement;
        if (!e.isIntersecting) {
          if (e.boundingClientRect.top > 0 && el.dataset.counted) {
            delete el.dataset.counted;
            cancelAnimationFrame(frames.get(el) ?? 0);
            if (!still) el.textContent = (el.dataset.count ?? "").replace(/\d[\d,]*/, "0");
          }
          return;
        }
        if (el.dataset.counted) return;
        el.dataset.counted = "1";
        const text = el.dataset.count ?? "";
        const target = Number(text.replace(/[^\d]/g, ""));
        const suffix = text.replace(/[\d,]/g, "");
        if (still || !target) return;
        const t0 = performance.now();
        const step = (now: number) => {
          const k = Math.min(1, (now - t0) / 1600);
          el.textContent = Math.round(target * easeOut(k)).toLocaleString("en-US") + suffix;
          if (k < 1) frames.set(el, requestAnimationFrame(step));
        };
        frames.set(el, requestAnimationFrame(step));
      }),
    );
    document.querySelectorAll("[data-count]").forEach((el) => counter.observe(el));
    cleanups.push(() => (counter.disconnect(), frames.forEach((f) => cancelAnimationFrame(f))));

    // Scroll-scrubbed scenes: each [data-scrub] gets --p from 0 to 1 by its scroll position, and CSS turns that into motion,
    // so every scene plays forwards on the way down and backwards on the way up.
    //   (default) enter: 0 as its top meets the bottom of the screen, 1 once it is 40% of the way up (eased)
    //   leave: 0 at rest, 1 once it has scrolled fully off the top
    //   pin: progress through a tall section whose stage is sticky; its [data-track] slides sideways by --dist
    const scrubs = [...document.querySelectorAll<HTMLElement>("[data-scrub]")];
    if (scrubs.length && !still) {
      const clamp = (x: number) => Math.min(1, Math.max(0, x));
      let queued = 0;
      const tick = () => {
        queued = 0;
        const vh = innerHeight;
        scrubs.forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.bottom < -vh || r.top > vh * 2) return;
          const mode = el.dataset.scrub;
          let p: number;
          if (mode === "leave") p = clamp(-r.top / r.height);
          else if (mode === "pin") p = clamp(-r.top / (r.height - vh));
          else {
            p = easeOut(clamp((vh - r.top) / (vh * 0.6)));
          }
          el.style.setProperty("--p", p.toFixed(4));
        });
      };
      const queue = () => (queued ||= requestAnimationFrame(tick));
      const measure = () => {
        scrubs.forEach((el) => {
          const track = el.querySelector<HTMLElement>("[data-track]");
          if (track) el.style.setProperty("--dist", `${Math.max(0, track.scrollWidth - innerWidth)}px`);
        });
        tick();
      };
      measure();
      addEventListener("scroll", queue, { passive: true });
      addEventListener("resize", measure);
      cleanups.push(() => {
        cancelAnimationFrame(queued);
        removeEventListener("scroll", queue);
        removeEventListener("resize", measure);
      });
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

    // Projects wheel: titles ride an arc under the porthole, each turned to the arc's tangent; `pos` glides toward `target`.
    // It loops: positions are unbounded and each title sits at its shortest distance from `pos`, so the far end wraps
    // round out of sight (it has faded to nothing before it swaps sides).
    const arc = document.querySelector<HTMLElement>("[data-arc]");
    if (arc) {
      const list = arc.querySelector<HTMLElement>("[data-arc-list]")!;
      const items = [...arc.querySelectorAll<HTMLElement>("[data-arc-item]")];
      const links = items.map((li) => li.querySelector<HTMLAnchorElement>("[data-arc-link]")!);
      const panes = [...arc.querySelectorAll<HTMLElement>("[data-arc-pane]")];
      const wide = matchMedia("(min-width: 768px)");
      const n = items.length;
      let pos = 0, target = 0, raf = 0;
      const wrapI = (i: number) => ((Math.round(i) % n) + n) % n;
      // The arc is a circle of radius R whose centre sits below the list; titles are THETA radians apart on it.
      const R = () => (wide.matches ? 1100 : 600);
      const THETA = () => (wide.matches ? 0.21 : 0.26);
      const stepPx = () => R() * THETA();
      const shown: string[] = [];
      const render = () => {
        const r = R(), th = THETA();
        items.forEach((li, i) => {
          const d = i - pos, k = d - n * Math.round(d / n), ak = Math.abs(k);
          li.style.transform = `translate(-50%, -50%) translateY(${r}px) rotate(${k * th}rad) translateY(${-r}px) scale(${Math.max(0.7, 1 - ak * 0.1)})`;
          li.style.opacity = String(Math.max(0, 1 - ak * 0.35));
          const vis = ak > 2.8 ? "hidden" : "visible";
          if (shown[i] !== vis) li.style.visibility = shown[i] = vis;
        });
      };
      // Time-based easing (same feel at 60Hz and 120Hz): closes ~63% of the gap every TAU seconds, so a turn settles in ~0.3s.
      const TAU = 0.1;
      let lastFrame = 0;
      const glide = (now: number) => {
        const dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 1 / 60;
        lastFrame = now;
        pos += still ? target - pos : (target - pos) * (1 - Math.exp(-dt / TAU));
        if (Math.abs(target - pos) < 0.0005) pos = target;
        render();
        if (pos !== target) raf = requestAnimationFrame(glide);
        else {
          raf = 0;
          lastFrame = 0;
        }
      };
      let settle = 0;
      // Highlight title i, its shot and its subtitle.
      let marked = 0;
      const mark = (i: number) => {
        if (i === marked) return;
        marked = i;
        items.forEach((li, k) => li.classList.toggle("on", k === i));
        panes.forEach((pn) => {
          const on = Number(pn.dataset.i) === i;
          pn.classList.toggle("on", on);
          if (on) pn.removeAttribute("aria-hidden");
          else pn.setAttribute("aria-hidden", "true");
        });
        links.forEach((a, k) => (k === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
      };
      const go = (to: number) => {
        clearTimeout(settle);
        settle = 0;
        target = Math.round(to);
        mark(wrapI(target));
        if (!raf) raf = requestAnimationFrame(glide);
      };
      // Follow a live gesture directly (no easing lag); the title nearest the helm lights up as it passes.
      const follow = (p: number) => {
        pos = p;
        target = Math.round(pos);
        mark(wrapI(target));
        cancelAnimationFrame(raf);
        raf = 0;
        lastFrame = 0;
        render();
      };

      // Sideways swipes (trackpad, or Shift+wheel) turn it with the fingers; vertical scrolling is left to the page. Each
      // gesture locks to one axis from its first few pixels, so a scroll down that drifts sideways never grabs the wheel.
      // Once the swipe's momentum fades it snaps to the next title in the direction of travel and ignores the rest of the tail.
      let axis: "x" | "y" | null = null, wx = 0, wy = 0, lastWheel = 0, snapped = false, from0 = 0;
      const onWheel = (e: WheelEvent) => {
        const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
        const dx = e.deltaX * scale, dy = e.deltaY * scale;
        const now = performance.now();
        if (now - lastWheel > 140) {
          axis = null;
          wx = wy = 0;
          snapped = false;
          from0 = pos;
        }
        lastWheel = now;
        if (!axis) {
          wx += Math.abs(dx);
          wy += Math.abs(dy);
          if (wx + wy < 6) return;
          axis = wx > wy * 1.3 ? "x" : "y";
        }
        if (axis === "y") return;
        e.preventDefault();
        e.stopPropagation();
        if (snapped) return;
        if (Math.abs(dx) < 3 && Math.abs(pos - from0) > 0.15) {
          snapped = true;
          go(Math.round(pos + 0.4 * Math.sign(pos - from0)));
          return;
        }
        follow(pos + dx / stepPx());
        clearTimeout(settle);
        settle = window.setTimeout(() => go(Math.round(pos)), 80);
      };

      // Drag: follows the pointer, then settles on the nearest title, carried a little by the flick.
      let start = 0, from = 0, dragging = false, moved = false, lastT = 0, lastP = 0, vel = 0;
      const onDown = (e: PointerEvent) => {
        if (e.button !== 0) return;
        clearTimeout(settle);
        settle = 0;
        dragging = true;
        moved = false;
        start = lastP = e.clientX;
        lastT = performance.now();
        from = pos;
        vel = 0;
      };
      const onMoveDrag = (e: PointerEvent) => {
        if (dragging && !e.buttons) dragging = false;
        if (!dragging) return;
        const c = e.clientX;
        if (!moved && Math.abs(c - start) < 6) return;
        if (!moved) {
          moved = true;
          list.setPointerCapture(e.pointerId);
        }
        const now = performance.now();
        vel = (lastP - c) / stepPx() / Math.max(1, now - lastT);
        lastP = c;
        lastT = now;
        follow(from + (start - c) / stepPx());
      };
      const onUp = () => {
        if (!dragging) return;
        dragging = false;
        if (performance.now() - lastT > 80) vel = 0;
        if (moved) go(Math.round(pos + vel * 0.6 * 300));
        // Cleared after the click that follows this release has been swallowed, so a later keyboard Enter isn't.
        setTimeout(() => (moved = false));
      };
      // A drag must not end in a link click; a click on a title that isn't at the helm turns it there first.
      // The unbounded position of title i closest to where the wheel is now: goTo takes the shortest way round.
      const nearest = (i: number) => {
        const d = i - target;
        return target + d - n * Math.round(d / n);
      };
      const onClick = (e: MouseEvent) => {
        const i = links.findIndex((a) => a.contains(e.target as Node));
        if (i < 0) return;
        if (moved || i !== wrapI(target)) {
          e.preventDefault();
          if (!moved) go(nearest(i));
        }
      };
      // Only keyboard focus turns the wheel; a mouse press focuses the link too, and the click handler owns that case.
      const kbd = (el: Element | null) => !!el?.matches(":focus-visible");
      const onFocus = (e: FocusEvent) => {
        // The clipped row can scroll to reveal a focused title; the wheel does the moving instead.
        list.scrollLeft = 0;
        if (!kbd(e.target as Element)) return;
        const i = links.indexOf(e.target as HTMLAnchorElement);
        if (i >= 0 && i !== wrapI(target)) go(nearest(i));
      };
      const onKey = (e: KeyboardEvent) => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        go(target + d);
        links[wrapI(target)].focus({ preventScroll: true });
      };

      // Autoplay: the active title's fill animation is the clock. Paused while you're at the helm or it's off screen.
      const onFilled = (e: AnimationEvent) => {
        if (e.animationName === "arc-fill" && links[wrapI(target)].contains(e.target as Node)) go(target + 1);
      };
      const hold = new Set<string>();
      const pause = (why: string, on: boolean) => {
        if (on) hold.add(why);
        else hold.delete(why);
        arc.classList.toggle("paused", hold.size > 0);
      };
      const onEnter = () => pause("hover", true);
      const onLeave = () => pause("hover", false);
      const onIn = (e: FocusEvent) => pause("focus", kbd(e.target as Element));
      const onOut = () => pause("focus", kbd(document.activeElement) && arc.contains(document.activeElement));
      const io = new IntersectionObserver(([en]) => pause("offscreen", !en.isIntersecting));
      io.observe(arc);

      list.addEventListener("wheel", onWheel, { passive: false });
      list.addEventListener("pointerdown", onDown);
      list.addEventListener("pointermove", onMoveDrag);
      list.addEventListener("pointerup", onUp);
      list.addEventListener("pointercancel", onUp);
      list.addEventListener("click", onClick, true);
      list.addEventListener("focusin", onFocus);
      list.addEventListener("keydown", onKey);
      arc.addEventListener("animationend", onFilled);
      arc.addEventListener("pointerenter", onEnter);
      arc.addEventListener("pointerleave", onLeave);
      arc.addEventListener("focusin", onIn);
      arc.addEventListener("focusout", onOut);
      wide.addEventListener("change", render);
      render();
      cleanups.push(() => {
        cancelAnimationFrame(raf);
        clearTimeout(settle);
        io.disconnect();
        list.removeEventListener("wheel", onWheel);
        list.removeEventListener("pointerdown", onDown);
        list.removeEventListener("pointermove", onMoveDrag);
        list.removeEventListener("pointerup", onUp);
        list.removeEventListener("pointercancel", onUp);
        list.removeEventListener("click", onClick, true);
        list.removeEventListener("focusin", onFocus);
        list.removeEventListener("keydown", onKey);
        arc.removeEventListener("animationend", onFilled);
        arc.removeEventListener("pointerenter", onEnter);
        arc.removeEventListener("pointerleave", onLeave);
        arc.removeEventListener("focusin", onIn);
        arc.removeEventListener("focusout", onOut);
        wide.removeEventListener("change", render);
      });
    }

    return () => cleanups.forEach((c) => c());
  }, [path]);

  return null;
}
