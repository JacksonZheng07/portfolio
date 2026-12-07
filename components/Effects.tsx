"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

// The crew: agent cursors that "build" each block as it scrolls in, taking turns like agents splitting up the work.
const CREW = [
  ["bosun", "layout", "#ff5a1f"],
  ["first mate", "copy", "#111111"],
  ["deckhand", "styles", "#7d7a73"],
] as const;

// What the crew builds inside a block: shells (cards, pictures, buttons, pills) get dragged into place, text gets typed.
const SHELL = "figure, a.rounded-full, .rounded-full, .rounded-2xl, .rounded-3xl, [class*='rounded-[']";
const TEXT = "h1, h2, h3, h4, p";

type Agent = { el: HTMLElement; caret: HTMLElement; job: HTMLElement; color: string; y: number; free: number; idle: number };
type Step = { root: HTMLElement; el: HTMLElement; flush: () => void; run: (a: Agent, speed: number) => number };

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
  const add = (cls: string, css = "", html = "") => {
    const el = document.createElement("div");
    el.className = cls;
    el.style.cssText = css;
    el.innerHTML = html;
    layer.appendChild(el);
    return el;
  };
  const agents: Agent[] = CREW.map(([name, job, color]) => {
    const el = add("crew-agent", `--c:${color}`, `<svg viewBox="0 0 16 16" width="18" height="18"><path d="M2 1.5 13.5 7 8 8.6 5.6 14z" fill="${color}" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg><span>${name} · <em>${job}</em></span>`);
    return { el, caret: add("crew-caret", `--c:${color}`), job: el.querySelector("em")!, color, y: -9999, free: 0, idle: 0 };
  });
  const timers = new Set<number>();
  const later = (fn: () => void, ms: number) => {
    const t = window.setTimeout(() => (timers.delete(t), fn()), ms);
    timers.add(t);
    return t;
  };
  const stop = (t: number) => (clearTimeout(t), timers.delete(t));
  // Where an element rests in the document, ignoring any transform it is mid-way through.
  const rest = (el: HTMLElement) => {
    let x = 0, y = 0;
    for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  };
  const place = (a: Agent, x: number, y: number, move = "") => {
    a.el.style.transition = move;
    a.el.style.transform = `translate(${x}px, ${y}px)`;
    a.el.classList.add("on");
    stop(a.idle);
    a.idle = later(() => (a.el.classList.remove("on"), a.caret.classList.remove("on")), 1600);
  };
  // Coming from far away, an agent enters from just off the side of the screen instead of streaking across the page.
  const arrive = (a: Agent, x: number, y: number) => {
    if (Math.abs(y - a.y) > innerHeight) {
      place(a, x < innerWidth / 2 ? -60 : innerWidth + 20, y + 140, "none");
      void a.el.offsetWidth;
    }
    a.y = y;
  };

  // The HUD counts helpers on deck and pieces built, out of every piece on the page.
  const built = new Set<HTMLElement>();
  let mites = 0, hudIdle = 0, pieces = 0;
  const tally = (el: HTMLElement) => {
    built.add(el);
    pieces ||= document.querySelectorAll(`main :is(${SHELL}, ${TEXT})`).length;
    hud.querySelector("span")!.textContent = `${CREW.length + mites} agents · ${built.size} / ${Math.max(pieces, built.size)} layers`;
    hud.classList.add("on");
    stop(hudIdle);
    hudIdle = later(() => hud.classList.remove("on"), 3000);
  };
  const swarm = (r: { x: number; y: number; w: number; h: number }) => {
    for (let i = 0; i < 3; i++) {
      const at = () => `translate(${r.x + Math.random() * r.w}px, ${r.y + Math.random() * r.h}px)`;
      const m = add("crew-mite", `transform:${at()}`, `<svg viewBox="0 0 16 16" width="11" height="11"><path d="M2 1.5 13.5 7 8 8.6 5.6 14z" fill="${CREW[(i + 1) % 3][2]}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>`);
      mites++;
      later(() => m.classList.add("on"), 20 + i * 80);
      later(() => (m.style.transform = at()), 380 + i * 80);
      later(() => m.classList.remove("on"), 950 + i * 80);
      later(() => (m.remove(), mites--), 1300 + i * 80);
    }
  };

  // Text is split once into spans, letters for short lines and words for long ones, so it types in without reflowing.
  const pieces_of = (t: HTMLElement) => {
    if (!t.dataset.typed) {
      t.dataset.typed = "1";
      const words = (t.textContent?.length ?? 0) > 80;
      const walk = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
      const texts: Text[] = [];
      while (walk.nextNode()) texts.push(walk.currentNode as Text);
      texts.forEach((node) => {
        if (!node.data.trim()) return;
        // One wrapper per text run, so a flex or grid parent still sees a single item; screen readers get a plain copy.
        const frag = document.createElement("span");
        frag.setAttribute("aria-hidden", "true");
        const copy = document.createElement("span");
        copy.className = "sr-only";
        copy.textContent = node.data;
        node.before(copy);
        for (const bit of node.data.split(words ? /(\s+)/ : /(\s)|/)) {
          if (!bit) continue;
          if (/^\s+$/.test(bit)) frag.append(bit);
          else {
            const s = document.createElement("span");
            s.className = "crew-ch";
            s.textContent = bit;
            frag.append(s);
          }
        }
        node.replaceWith(frag);
      });
    }
    return [...t.querySelectorAll<HTMLElement>(".crew-ch")];
  };

  const ease = "cubic-bezier(0.55, 0, 0.25, 1)";
  const shellStep = (root: HTMLElement, el: HTMLElement): Step => {
    el.classList.add("crew-hold");
    let anim: Animation | undefined;
    const flush = () => (anim?.cancel(), el.classList.remove("crew-hold"));
    return {
      root,
      el,
      flush,
      run: (a, speed) => {
        const r = rest(el);
        const side = r.x + r.w / 2 < innerWidth / 2 ? -1 : 1;
        const dx = side * Math.min(160, 40 + r.w * 0.25), dy = Math.min(120, 30 + r.h * 0.2);
        const FLY = 380 / speed, DRAG = 850 / speed;
        const gx = Math.min(r.x + Math.min(r.w * 0.35, 200), innerWidth - 190), gy = r.y + Math.min(r.h * 0.4, 40);
        arrive(a, gx + dx, gy + dy);
        a.job.textContent = "moving";
        a.caret.classList.remove("on");
        place(a, gx + dx, gy + dy, `transform ${FLY}ms ${ease}, opacity 0.3s`);
        // Picked up off to the side, dragged in under its selection box, then it snaps and shows its size.
        el.classList.remove("crew-hold");
        anim = el.animate([{ transform: `translate(${dx}px, ${dy}px)`, opacity: 0.55 }, { transform: `translate(${dx}px, ${dy}px)`, opacity: 0.9, offset: FLY / (FLY + DRAG), easing: ease }, { transform: "none", opacity: 1 }], FLY + DRAG);
        const box = add("crew-box", `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;--c:${a.color}`);
        const boxAnim = box.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${dx}px, ${dy}px)`, offset: FLY / (FLY + DRAG), easing: ease }, { transform: "none" }], FLY + DRAG);
        later(() => {
          a.el.classList.add("grab");
          place(a, gx, gy, `transform ${DRAG}ms ${ease}, opacity 0.3s`);
        }, FLY);
        later(() => {
          a.el.classList.remove("grab");
          boxAnim.cancel();
          box.classList.add("set");
          box.innerHTML = `<i>${r.w} × ${r.h}</i>`;
          const g1 = add("crew-guide", `top:${r.y}px`), g2 = add("crew-guide", `top:${r.y + r.h}px`);
          if (r.w > 240) swarm(r);
          tally(el);
          later(() => (box.remove(), g1.remove(), g2.remove()), 650);
        }, FLY + DRAG);
        return FLY + DRAG + 200 / speed;
      },
    };
  };
  const textStep = (root: HTMLElement, el: HTMLElement): Step | null => {
    const bits = pieces_of(el);
    if (!bits.length) return null;
    el.classList.add("crew-wait");
    bits.forEach((b) => b.classList.remove("t"));
    const flush = () => el.classList.remove("crew-wait");
    return {
      root,
      el,
      flush,
      run: (a, speed) => {
        const words = bits.length < (el.textContent?.length ?? 0) / 2.5;
        const per = Math.min(words ? 70 : 48, (words ? 1700 : 1500) / bits.length) / speed;
        const first = bits[0].getBoundingClientRect();
        const sx = first.left + scrollX, sy = first.top + scrollY;
        arrive(a, sx, sy);
        a.job.textContent = "typing";
        place(a, sx + 4, sy + first.height * 0.9, `transform ${300 / speed}ms ${ease}, opacity 0.3s`);
        const caret = (b: DOMRect) => {
          a.caret.style.cssText = `--c:${a.color};left:${b.right + scrollX + 1}px;top:${b.top + scrollY + b.height * 0.08}px;height:${b.height * 0.84}px`;
          a.caret.classList.add("on", "typing");
        };
        caret(new DOMRect(first.left - 2, first.top, 0, first.height));
        const lead = 320 / speed;
        bits.forEach((b, i) =>
          later(() => {
            b.classList.add("t");
            const r = b.getBoundingClientRect();
            caret(r);
            place(a, r.right + scrollX + 6, r.top + scrollY + r.height * 0.9, "transform 0.09s linear, opacity 0.3s");
          }, lead + i * per),
        );
        const done = lead + bits.length * per;
        later(() => {
          el.classList.remove("crew-wait");
          a.caret.classList.remove("typing");
          tally(el);
        }, done);
        return done + 120 / speed;
      },
    };
  };

  // One queue for the whole page, so everything is built in reading order; agents take turns and overlap a little.
  const queue: Step[] = [];
  const live = new Set<HTMLElement>();
  let nextAt = 0, pumpT = 0;
  const offscreen = (el: HTMLElement) => {
    const b = el.getBoundingClientRect();
    return b.bottom < 0 || b.top > innerHeight;
  };
  const settle = (root: HTMLElement) => {
    for (let i = queue.length - 1; i >= 0; i--) if (queue[i].root === root) queue.splice(i, 1)[0].flush();
    live.delete(root);
  };
  const pump = () => {
    pumpT = 0;
    while (queue.length) {
      const s = queue[0];
      // A block scrolled away before its turn just appears, so nothing is left half-built off screen.
      if (!s.el.isConnected || offscreen(s.root)) {
        settle(s.root);
        continue;
      }
      const a = agents.reduce((m, x) => (x.free < m.free ? x : m));
      const now = performance.now();
      const wait = Math.max(nextAt, a.free) - now;
      if (wait > 4) return void (pumpT = later(pump, wait));
      queue.shift();
      layer.style.height = `${document.documentElement.scrollHeight}px`;
      const speed = Math.min(3, 1 + queue.length / 10);
      const dur = s.run(a, speed);
      a.free = now + dur;
      nextAt = now + dur * 0.45;
      if (!queue.some((q) => q.root === s.root)) later(() => live.delete(s.root), dur);
    }
  };
  // Blocks are held (pieces hidden) while still below the screen, so nothing shows before its agent gets to it.
  const pending = new Map<HTMLElement, Step[]>();
  const prep = (root: HTMLElement) => {
    if (pending.has(root) || live.has(root)) return;
    const els = [root, ...root.querySelectorAll<HTMLElement>("*")].filter((el) => {
      if (!el.offsetWidth || el.closest("[data-count], .crew-skip")) return false;
      if (el.matches(TEXT)) return !el.parentElement?.closest(TEXT) && !el.querySelector("[data-count]");
      if (!el.matches(SHELL)) return false;
      // A shell exactly filling another shell (a picture's frame) moves with it.
      const up = el.parentElement?.closest<HTMLElement>(SHELL);
      return !(up && root.contains(up) && Math.abs(up.offsetWidth - el.offsetWidth) < 12 && Math.abs(up.offsetHeight - el.offsetHeight) < 12);
    });
    pending.set(root, els.map((el) => (el.matches(TEXT) ? textStep(root, el) : shellStep(root, el))).filter((s): s is Step => !!s));
    root.classList.add("crew-ready");
  };
  const unhold = (root: HTMLElement) => {
    pending.get(root)?.forEach((s) => s.flush());
    pending.delete(root);
  };
  const build = (root: HTMLElement) => {
    if (live.has(root) || offscreen(root)) return;
    prep(root);
    const steps = pending.get(root)!;
    pending.delete(root);
    if (!steps.length) return;
    live.add(root);
    queue.push(...steps);
    if (!pumpT) pump();
  };
  // Below the screen: hold it for the next pass. Scrolled past above without being built: just show it.
  const io = new IntersectionObserver((entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) return;
      const root = e.target as HTMLElement;
      if (e.boundingClientRect.top > 0) prep(root);
      else unhold(root);
    }),
  );
  const watch = (root: HTMLElement) => io.observe(root);
  const destroy = () => {
    timers.forEach(clearTimeout);
    io.disconnect();
    queue.splice(0).forEach((s) => s.flush());
    document.querySelectorAll(".crew-hold, .crew-wait").forEach((el) => el.classList.remove("crew-hold", "crew-wait"));
    layer.remove();
    hud.remove();
  };
  return { build, watch, destroy };
}

/** Scroll reveals, count-ups, the timeline fill and the building crew, wired to data attributes. */
export default function Effects() {
  // Re-run on every client-side navigation so the new page's elements get wired too.
  const path = usePathname();
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: (() => void)[] = [];
    // Smooth, slightly slower wheel scrolling; touch and keyboard stay native.
    if (!still) {
      const lenis = new Lenis({ lerp: 0.07, wheelMultiplier: 0.85, anchors: true, autoRaf: true, allowNestedScroll: true });
      cleanups.push(() => lenis.destroy());
    }
    // The layout's head script turns the crew on for wide screens with a mouse and no reduced-motion preference.
    const crew = document.documentElement.classList.contains("crew-on") ? makeCrew() : null;
    if (crew) {
      cleanups.push(crew.destroy);
      document
        .querySelectorAll<HTMLElement>("[data-reveal], [data-scrub]:not([data-scrub='leave'], [data-scrub='pin']), .port-card")
        .forEach(crew.watch);
      document.querySelectorAll<HTMLElement>("[data-intro]").forEach((el) => crew.build(el));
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
          if (e.isIntersecting) crew?.build(el);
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
            if (past && !half.get(el)) crew?.build(el);
            half.set(el, past);
            // With the crew on, it builds the scene instead, so the scroll motion would only fight it.
            if (crew) p = 1;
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
          if (!was && port.classList.contains("reached")) crew?.build(port.querySelector<HTMLElement>(".port-card") ?? port);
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
