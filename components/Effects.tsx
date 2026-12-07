"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

// The crew: agent cursors that "build" each block as it scrolls in, taking turns like agents splitting up the work.
const CREW = [
  ["bosun", "layout", "#ff5a1f"],
  ["first mate", "copy", "#111111"],
  ["deckhand", "styles", "#7d7a73"],
] as const;

function makeCrew() {
  const layer = document.createElement("div");
  layer.className = "crew";
  layer.setAttribute("aria-hidden", "true");
  document.body.appendChild(layer);
  const hud = document.createElement("div");
  hud.className = "crew-hud";
  hud.setAttribute("aria-hidden", "true");
  hud.innerHTML = `<b>${CREW.map((c) => `<i style="background:${c[2]}"></i>`).join("")}</b><span></span><em>Building</em>`;
  document.body.appendChild(hud);
  const agents = CREW.map(([name, job, color]) => {
    const el = document.createElement("div");
    el.className = "crew-agent";
    el.style.setProperty("--c", color);
    el.innerHTML = `<svg viewBox="0 0 16 16" width="18" height="18"><path d="M2 1.5 13.5 7 8 8.6 5.6 14z" fill="${color}" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg><span>${name} · <em>${job}</em></span>`;
    layer.appendChild(el);
    return { el, color, job: el.querySelector("em")!, y: -9999, idle: 0, free: 0 };
  });
  const timers = new Set<number>();
  const later = (fn: () => void, ms: number) => {
    const t = window.setTimeout(() => (timers.delete(t), fn()), ms);
    timers.add(t);
    return t;
  };
  const add = (cls: string, css: string, html = "") => {
    const el = document.createElement("div");
    el.className = cls;
    el.style.cssText = css;
    el.innerHTML = html;
    layer.appendChild(el);
    return el;
  };
  // Where a block rests in the document, ignoring the slide-in transform it may be mid-way through.
  const rest = (el: HTMLElement) => {
    let x = 0, y = 0;
    for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  };
  // The HUD counts helpers on deck and layers built: every element inside the blocks built so far, out of the whole page.
  const built = new Map<HTMLElement, number>();
  const layers = () => [...built.values()].reduce((a, b) => a + b, 0);
  const total = () => Math.max(document.querySelectorAll("main *").length, layers());
  let mites = 0, hudIdle = 0;
  const tally = () => {
    hud.querySelector("span")!.textContent = `${CREW.length + mites} agents · ${layers()} / ${total()} layers`;
    hud.classList.add("on");
    clearTimeout(hudIdle);
    timers.delete(hudIdle);
    hudIdle = later(() => hud.classList.remove("on"), 3500);
  };
  // Small unnamed cursors that swarm over a block while it builds, then leave.
  const swarm = (r: { x: number; y: number; w: number; h: number }) => {
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const c = CREW[(i + 1) % CREW.length][2];
      const at = () => `translate(${r.x + Math.random() * r.w}px, ${r.y + Math.random() * r.h}px)`;
      const m = add("crew-mite", `transform:${at()}`, `<svg viewBox="0 0 16 16" width="11" height="11"><path d="M2 1.5 13.5 7 8 8.6 5.6 14z" fill="${c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>`);
      mites++;
      later(() => m.classList.add("on"), 20 + i * 90);
      later(() => (m.style.transform = at()), 420 + i * 90);
      later(() => m.classList.remove("on"), 1100 + i * 90);
      later(() => (m.remove(), mites--), 1500 + i * 90);
    }
  };
  // A block's headings are split into one span per letter (once), so they can be typed in without the text reflowing.
  const letters = (block: HTMLElement) =>
    [...(block.matches("h2, h3") ? [block] : []), ...block.querySelectorAll<HTMLElement>("h2, h3")].flatMap((h) => {
      if (!h.dataset.typed) {
        h.dataset.typed = "1";
        if (!h.hasAttribute("aria-hidden")) h.setAttribute("aria-label", h.textContent?.trim() ?? "");
        const walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
        const texts: Text[] = [];
        while (walk.nextNode()) texts.push(walk.currentNode as Text);
        texts.forEach((t) => {
          const frag = document.createDocumentFragment();
          for (const ch of t.data) {
            if (/\s/.test(ch)) frag.append(ch);
            else {
              const s = document.createElement("span");
              s.className = "crew-ch";
              s.setAttribute("aria-hidden", "true");
              s.textContent = ch;
              frag.append(s);
            }
          }
          t.replaceWith(frag);
        });
      }
      return [...h.querySelectorAll<HTMLElement>(".crew-ch")];
    });
  const live = new Map<HTMLElement, () => void>();
  const place = (a: (typeof agents)[number], x: number, y: number, move: string) => {
    a.el.style.transition = move;
    a.el.style.transform = `translate(${x}px, ${y}px)`;
  };
  // An agent picks the block up off to one side, drags it into place, then types its headings in letter by letter.
  const build = (target: HTMLElement, delay: number) => {
    if (live.has(target)) return;
    const r = rest(target);
    if (r.y + r.h < scrollY || r.y > scrollY + innerHeight) return;
    const a = agents.reduce((m, x) => (x.free < m.free ? x : m));
    const now = performance.now();
    const go = Math.max(delay, a.free + 150 - now, 520);
    const chars = letters(target);
    const drag = !target.querySelector(".sc-from-left, .sc-from-right");
    // Held outwards from the middle of the page, so it gets pulled in towards its place.
    const side = r.x + r.w / 2 < innerWidth / 2 ? -1 : 1;
    const dx = drag ? side * (r.w > innerWidth * 0.6 ? 70 : 150) : 0;
    const dy = drag ? 110 : 0;
    const DRAG = drag ? 1100 : 0;
    const TYPE = Math.min(42, 2000 / Math.max(1, chars.length));
    const ease = "cubic-bezier(0.55, 0, 0.25, 1)";
    const typed = go + DRAG + 200;
    const end = typed + chars.length * TYPE + 350;
    a.free = now + end;
    target.classList.add("crew-wait");
    const anims = drag
      ? [target.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: DRAG, delay: go, easing: ease, fill: "backwards" })]
      : [];
    const parts: HTMLElement[] = [];
    const finish = () => {
      anims.forEach((x) => x.cancel());
      target.classList.remove("crew-wait");
      chars.forEach((c) => c.classList.remove("t"));
      parts.forEach((p) => p.remove());
      live.delete(target);
    };
    live.set(target, finish);
    const gx = Math.min(r.x + Math.min(r.w * 0.3, 220), innerWidth - 190);
    const gy = r.y + Math.min(r.h * 0.3, 60);
    later(() => {
      if (r.y + r.h < scrollY || r.y > scrollY + innerHeight) return finish();
      layer.style.height = `${document.documentElement.scrollHeight}px`;
      // Coming from far away, enter from just off the side of the screen instead of streaking across the page.
      if (Math.abs(gy - a.y) > innerHeight) {
        place(a, side < 0 ? -60 : innerWidth + 20, gy + dy + 140, "none");
        void a.el.offsetWidth;
      }
      a.y = gy;
      a.job.textContent = drag ? "moving" : "typing";
      place(a, gx + dx, gy + dy, "");
      a.el.classList.add("on");
      clearTimeout(a.idle);
      timers.delete(a.idle);
    }, go - 500);
    later(() => {
      if (!live.has(target)) return;
      const box = add("crew-box", `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;--c:${a.color}`);
      parts.push(box);
      if (drag) {
        a.el.classList.add("grab");
        anims.push(box.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: DRAG, easing: ease, fill: "backwards" }));
        place(a, gx, gy, `transform ${DRAG}ms ${ease}, opacity 0.3s`);
      }
    }, go);
    // Dropped: it snaps to the guides and shows its size, and the helpers swarm over it.
    later(() => {
      if (!live.has(target)) return;
      a.el.classList.remove("grab");
      parts[0]?.classList.add("set");
      parts[0]?.insertAdjacentHTML("beforeend", `<i>${r.w} × ${r.h}</i>`);
      parts.push(add("crew-guide", `top:${r.y}px`), add("crew-guide", `top:${r.y + r.h}px`));
      swarm(r);
      built.set(target, target.getElementsByTagName("*").length + 1);
      tally();
      if (chars.length) a.job.textContent = "typing";
    }, go + DRAG);
    chars.forEach((c, i) =>
      later(() => {
        if (!live.has(target)) return;
        c.classList.add("t");
        const b = c.getBoundingClientRect();
        place(a, b.right + scrollX, b.top + scrollY + b.height * 0.55, "transform 0.12s linear, opacity 0.3s");
      }, typed + i * TYPE),
    );
    later(() => {
      finish();
      a.idle = later(() => a.el.classList.remove("on"), 1800);
    }, end);
  };
  const destroy = () => {
    timers.forEach(clearTimeout);
    live.forEach((f) => f());
    layer.remove();
    hud.remove();
  };
  return { build, destroy };
}

/** Scroll reveals, count-ups, the timeline fill and the building crew, wired to data attributes. */
export default function Effects() {
  // Re-run on every client-side navigation so the new page's elements get wired too.
  const path = usePathname();
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: (() => void)[] = [];
    const crew = !still && matchMedia("(min-width: 768px) and (pointer: fine)").matches ? makeCrew() : null;
    if (crew) cleanups.push(crew.destroy);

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
          if (e.isIntersecting) crew?.build(el, delay);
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
      const half = new WeakMap<HTMLElement, boolean>();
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
            // The crew builds each scene as it comes most of the way in, again on every pass.
            const past = p > 0.5;
            if (past && !half.get(el)) crew?.build(el, 0);
            half.set(el, past);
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
        ports.forEach((port, k) => {
          const was = port.classList.contains("reached");
          port.classList.toggle("reached", still || stops[k] <= at.y + 8);
          if (!was && port.classList.contains("reached")) crew?.build(port.querySelector<HTMLElement>(".port-card") ?? port, 75);
        });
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
