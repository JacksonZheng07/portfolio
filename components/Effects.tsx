"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

// The crew: agent cursors that assemble the page as you scroll. Scroll drives the build, so it runs as fast as you scroll
// and comes apart again on the way back up. The rubber duck debugs.
const CREW = [
  ["bosun", "layout", "#ff5a1f"],
  ["first mate", "copy", "#111111"],
  ["deckhand", "styles", "#7d7a73"],
  ["rubber duck", "debugging", "#ff5a1f"],
] as const;
const ARROW = (c: string) =>
  `<svg viewBox="0 0 16 16" width="18" height="18"><path d="M2 1.5 13.5 7 8 8.6 5.6 14z" fill="${c}" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
// Drawn like the ship: flat orange and ink shapes, the wing curved like a sail.
const DUCK = `<svg viewBox="0 0 64 64" width="30" height="30"><path d="M6 26l9 10h23c6 0 10-3 12-7 3 12-4 21-19 21H21C11 50 6 40 6 26z" fill="#ff5a1f"/><circle cx="44" cy="22" r="9.5" fill="#ff5a1f"/><path d="M35 24h14l2 11H34z" fill="#ff5a1f"/><path d="M52.5 20l9 3-9 4z" fill="#111"/><circle cx="47" cy="20" r="1.9" fill="#111"/><path d="M15 37c7-3 14-3 21 0-2 6-7 9-13 9-4-2-7-5-8-9z" fill="#111"/></svg>`;

// What gets assembled: shells (cards, pictures, buttons, pills) are dragged into place, text is typed in.
const SHELL = "figure, .rounded-full, .rounded-2xl, .rounded-3xl, [class*='rounded-['], [data-build]";
const TEXT = "h1, h2, h3, h4, p, [data-type]";

type Box = { x: number; y: number; w: number; h: number };
type Piece = {
  el: HTMLElement;
  text: boolean;
  start: number;
  len: number;
  agent: number;
  r: Box;
  dx: number;
  dy: number;
  bits: HTMLElement[];
  k: number;
  nav: boolean;
};
type Root = { el: HTMLElement; pieces: Piece[]; T: number; p: number; base: number; oy: number };

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

// Where an element rests in the document, ignoring any transform on it.
const rest = (el: HTMLElement): Box => {
  let x = 0, y = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
};

// Text is split once into one span per letter, so it types in without reflowing.
// Each run gets one aria-hidden wrapper (a single flex item) next to a plain screen-reader copy.
const split = (t: HTMLElement) => {
  if (!t.dataset.typed) {
    t.dataset.typed = "1";
    const walk = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    const texts: Text[] = [];
    while (walk.nextNode()) texts.push(walk.currentNode as Text);
    texts.forEach((node) => {
      if (!node.data.trim()) return;
      const wrapEl = document.createElement("span");
      wrapEl.setAttribute("aria-hidden", "true");
      const copy = document.createElement("span");
      copy.className = "sr-only";
      copy.textContent = node.data;
      node.before(copy);
      for (const bit of node.data.split(/(\s)|/)) {
        if (!bit) continue;
        if (/^\s+$/.test(bit)) wrapEl.append(bit);
        else {
          const s = document.createElement("span");
          s.className = "crew-ch";
          s.textContent = bit;
          wrapEl.append(s);
        }
      }
      node.replaceWith(wrapEl);
    });
  }
  return [...t.querySelectorAll<HTMLElement>(".crew-ch")];
};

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
  const agents = CREW.map(([name, job, color]) => {
    const el = add(`crew-agent${name === "rubber duck" ? " duck" : ""}`, `--c:${color}`, `${name === "rubber duck" ? DUCK : ARROW(color)}<span>${name} · <em>${job}</em></span>`);
    return {
      el,
      job: el.querySelector("em")!,
      jobText: job as string,
      caret: add("crew-caret", `--c:${color}`),
      box: add("crew-box", `--c:${color}`, "<i></i>"),
      guides: [add("crew-guide"), add("crew-guide")],
    };
  });

  const roots: Root[] = [];
  // Lays out a block's build: pieces in reading order, each starting a little before the last one ends.
  // `extra` blocks (the nav, on the landing) are built first, ahead of the block itself.
  const plan = (el: HTMLElement, extra: HTMLElement[] = []): Root => {
    const els = [...extra, el].flatMap((b) => [b, ...b.querySelectorAll<HTMLElement>("*")]).filter((n) => {
      if (!n.offsetWidth || n.closest("[data-count], [data-landing], .crew-skip")) return false;
      if (n.matches(TEXT)) return !n.parentElement?.closest(TEXT) && !n.querySelector("[data-count]");
      if (!n.matches(SHELL)) return false;
      // A shell exactly filling another shell (a picture's frame) moves with it.
      const up = n.parentElement?.closest<HTMLElement>(SHELL);
      return !(up && up.contains(n) && (el.contains(up) || extra.some((b) => b.contains(up))) && Math.abs(up.offsetWidth - n.offsetWidth) < 12 && Math.abs(up.offsetHeight - n.offsetHeight) < 12);
    });
    // Pieces inside sibling [data-lane] elements (a row of cards) build side by side, one agent per lane; the rest builds in
    // order around them. The extra blocks run as their own track, alongside the block from the start, with their own agent.
    const timeline = (list: HTMLElement[], crew: number[]) => {
      let t = 0, i = 0, group: Element | null = null, groupEnd = 0;
      const laneT = new Map<Element, number>();
      return list.map((n): Piece => {
        const text = n.matches(TEXT);
        const bits = text ? split(n) : [];
        const r = rest(n);
        const side = r.x + r.w / 2 < innerWidth / 2 ? -1 : 1;
        const len = text ? Math.min(2.6, 0.5 + bits.length * (bits.length > 30 ? 0.025 : 0.05)) : 1.2;
        const lane = n.closest("[data-lane]");
        const g = lane?.parentElement ?? null;
        if (g !== group) {
          if (group) t = groupEnd;
          group = g;
          groupEnd = t;
        }
        let start = t, agent: number;
        if (lane && g) {
          start = laneT.get(lane) ?? t;
          laneT.set(lane, start + len * 0.6);
          groupEnd = Math.max(groupEnd, start + len);
          agent = crew[[...g.children].indexOf(lane) % crew.length];
        } else {
          t += len * 0.6;
          agent = crew[i++ % crew.length];
        }
        return { el: n, text, start, len, agent, r, dx: side * Math.min(160, 40 + r.w * 0.25), dy: Math.min(120, 30 + r.h * 0.2), bits, k: -1, nav: !!n.closest("[data-crew-nav]") };
      });
    };
    const inExtra = (n: HTMLElement) => extra.some((b) => b.contains(n));
    const all = CREW.map((_, j) => j);
    const pieces = extra.length
      ? [...timeline(els.filter(inExtra), [all.length - 1]), ...timeline(els.filter((n) => !inExtra(n)), all.slice(0, -1))]
      : timeline(els, all);
    const T = pieces.length ? Math.max(...pieces.map((q) => q.start + q.len)) : 0;
    return { el, pieces, T, p: -1, base: rest(el).y, oy: 0 };
  };

  // Draws a block at build progress p (0 to 1), touching only pieces whose state changed.
  const render = (root: Root, p: number) => {
    root.p = p;
    const t = p * root.T;
    root.pieces.forEach((q) => {
      const k = clamp01((t - q.start) / q.len);
      if (k === q.k) return;
      q.k = k;
      if (q.text) {
        const n = Math.round(k * q.bits.length);
        q.bits.forEach((b, j) => b.classList.toggle("t", j < n));
        q.el.classList.toggle("crew-wait", n < q.bits.length);
        q.el.classList.toggle("crew-empty", n === 0);
      } else if (k >= 1) {
        q.el.style.opacity = q.el.style.transform = "";
      } else {
        const e = easeInOut(clamp01((k - 0.25) / 0.75));
        q.el.style.opacity = k <= 0 ? "0" : String(0.55 + 0.45 * e);
        q.el.style.transform = `translate(${q.dx * (1 - e)}px, ${q.dy * (1 - e)}px)`;
      }
    });
  };

  // Each agent shows on whichever piece it is working on right now; idle agents fade out.
  const drawAgents = () => {
    layer.style.height = `${document.documentElement.scrollHeight}px`;
    let built = 0, total = 0, busy = false;
    const work: (Piece | undefined)[] = [];
    const shift: number[] = [];
    roots.forEach((root) => {
      root.pieces.forEach((q) => {
        total++;
        if (q.k >= 1) built++;
        if (q.k > 0 && q.k < 1) {
          work[q.agent] = q;
          // The nav is stuck to the top of the screen, so it sits wherever the page has scrolled to.
          shift[q.agent] = q.nav ? scrollY : root.oy;
        }
      });
      if (root.p > 0 && root.p < 1) busy = true;
    });
    agents.forEach((a, j) => {
      const q = work[j];
      a.el.classList.toggle("on", !!q);
      a.caret.classList.toggle("on", !!q?.text);
      a.box.classList.toggle("on", !!q && !q.text);
      a.guides.forEach((g) => g.classList.toggle("on", !!q && !q.text && q.k > 0.8));
      if (!q) return;
      let x: number, y: number;
      if (q.text) {
        const n = q.bits.filter((b) => b.classList.contains("t")).length;
        const b = (q.bits[Math.max(0, n - 1)] ?? q.el).getBoundingClientRect();
        const right = n ? b.right : b.left - 2;
        a.caret.style.cssText = `--c:${CREW[j][2]};left:${right + scrollX + 1}px;top:${b.top + scrollY + b.height * 0.08}px;height:${b.height * 0.84}px`;
        x = right + scrollX + 6;
        y = b.top + scrollY + b.height * 0.9;
        a.job.textContent = "typing";
      } else {
        const e = easeInOut(clamp01((q.k - 0.25) / 0.75));
        const ox = q.dx * (1 - e), oy = q.dy * (1 - e);
        // A pinned stage sits shifted from where it rests in the document by however far it has been held.
        const ry = q.r.y + shift[j];
        x = Math.min(q.r.x + Math.min(q.r.w * 0.35, 200), innerWidth - 200) + ox;
        y = ry + Math.min(q.r.h * 0.4, 40) + oy;
        a.box.style.cssText = `--c:${CREW[j][2]};left:${q.r.x}px;top:${ry}px;width:${q.r.w}px;height:${q.r.h}px;transform:translate(${ox}px,${oy}px)`;
        a.box.firstElementChild!.textContent = q.k > 0.8 ? `${q.r.w} × ${q.r.h}` : "";
        a.guides[0].style.top = `${ry}px`;
        a.guides[1].style.top = `${ry + q.r.h}px`;
        a.el.classList.toggle("grab", q.k > 0.25);
        a.job.textContent = q.k < 0.25 ? "picking up" : "moving";
      }
      if (CREW[j][0] === "rubber duck") a.job.textContent = "debugging";
      a.el.style.transform = `translate(${x}px, ${y}px)`;
    });
    hud.querySelector("span")!.textContent = `${(n => `${n} agent${n === 1 ? "" : "s"}`)(work.filter(Boolean).length || CREW.length)} · ${built} / ${total} layers`;
    hud.classList.toggle("on", busy);
  };

  const add_root = (el: HTMLElement, extra: HTMLElement[] = []) => {
    const root = plan(el, extra);
    roots.push(root);
    render(root, 0);
    return root;
  };
  const destroy = () => {
    roots.forEach((root) => render(root, 1));
    document.querySelectorAll(".crew-wait").forEach((el) => el.classList.remove("crew-wait"));
    layer.remove();
    hud.remove();
  };
  return { add: add_root, render, draw: drawAgents, roots, destroy };
}

/** Scroll reveals, count-ups, the timeline fill and the building crew, wired to data attributes. */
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
    // The layout's head script turns the crew on for wide screens with a mouse and no reduced-motion preference.
    const crew = document.documentElement.classList.contains("crew-on") ? makeCrew() : null;
    if (crew) cleanups.push(crew.destroy);

    // Assembly: each [data-assemble] holds its [data-stage] pinned while scroll builds it, so the page waits until it is put
    // together and scrolling faster builds faster. The landing stage first closes its photo inwards like an iris. Loose
    // reveal blocks elsewhere build as they rise through the screen. Without the crew only the iris runs.
    const wraps = [...document.querySelectorAll<HTMLElement>("[data-assemble]")];
    const loose = crew ? [...document.querySelectorAll<HTMLElement>("[data-reveal]")].filter((el) => !el.closest("[data-assemble]")) : [];
    if (!still && (wraps.length || loose.length)) {
      const PX = 40;
      const NAV = 68; // header height; the landing stage pins just under it
      type Pin = { wrap: HTMLElement; stage: HTMLElement; landing: HTMLElement | null; root?: Root; L: number; B: number; top: number };
      let pins: Pin[] = [];
      let looseRoots: Root[] = [];
      let queued = 0;
      let lastY = scrollY;
      let gliding = false;
      // Once you nudge into the landing, the photo plays all the way open (or shut, going up) with the page held still.
      const glide = (to: number) => {
        gliding = true;
        hold(true);
        lenis!.scrollTo(to, { duration: 1.3, easing: easeInOut, force: true, lock: true, onComplete: () => ((gliding = false), hold(false)) });
      };
      const tick = () => {
        queued = 0;
        const dir = scrollY - lastY;
        lastY = scrollY;
        pins.forEach((pin) => {
          const held = Math.max(0, pin.top - pin.wrap.getBoundingClientRect().top);
          if (pin.landing && lenis && !gliding && held > 1 && held < pin.L - 1 && dir)
            glide(scrollY + (dir > 0 ? pin.L - held : -held));
          if (pin.landing) {
            // The iris is fully open 70% of the way down the runway, the caption follows, then the landing fades away.
            const l = clamp01(held / pin.L);
            const st = pin.landing.style;
            st.setProperty("--o", easeInOut(clamp01(l / 0.7)).toFixed(4));
            st.setProperty("--c", clamp01((l - 0.6) / 0.15).toFixed(4));
            st.setProperty("--f", clamp01((l - 0.8) / 0.12).toFixed(4));
            st.visibility = l >= 1 ? "hidden" : "";
            // What sits under the landing waits until it has faded away, so the two never show through each other.
            const under = clamp01((l - 0.9) / 0.1);
            for (const c of pin.stage.children) if (c !== pin.landing) (c as HTMLElement).style.opacity = under < 1 ? String(under) : "";
          }
          if (pin.root && crew) {
            crew.render(pin.root, pin.B ? clamp01((held - pin.L) / pin.B) : 1);
            pin.root.oy = pin.stage.getBoundingClientRect().top + scrollY - pin.root.base;
          }
        });
        looseRoots.forEach((root) => crew?.render(root, clamp01((innerHeight * 0.92 - root.el.getBoundingClientRect().top) / (innerHeight * 0.5))));
        crew?.draw();
      };
      const queue = () => (queued ||= requestAnimationFrame(tick));
      const setup = () => {
        if (crew) {
          crew.roots.forEach((root) => crew.render(root, 1));
          crew.roots.length = 0;
        }
        pins = wraps.map((wrap) => {
          const stage = wrap.querySelector<HTMLElement>("[data-stage]")!;
          stage.style.minHeight = "";
          const landing = wrap.querySelector<HTMLElement>("[data-landing]");
          wrap.style.height = "";
          const nav = document.querySelector<HTMLElement>("[data-crew-nav] > div");
          const root = crew?.add(stage, landing && nav ? [nav] : []);
          const L = landing ? innerHeight * 1.3 : 0;
          const B = root ? root.T * PX : 0;
          // Each stage fills the screen under the nav while it is held, so its runway never shows as a blank band;
          // one taller than that pins with its bottom on the screen's bottom edge.
          if (crew && !landing) {
            stage.style.minHeight = `${innerHeight - NAV}px`;
            stage.style.display = "grid";
            stage.style.alignContent = "center";
          }
          const top = Math.min(NAV, innerHeight - stage.offsetHeight);
          if (crew) {
            stage.style.position = "sticky";
            stage.style.top = `${top}px`;
          }
          // A sticky stage only travels inside its parent's content box, so the wrapper grows by height, not padding.
          if (L + B) wrap.style.height = `${stage.offsetHeight + L + B}px`;
          return { wrap, stage, landing, root, L, B, top };
        });
        looseRoots = crew ? loose.map((el) => crew.add(el)) : [];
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
        wraps.forEach((w) => (w.style.height = ""));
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
