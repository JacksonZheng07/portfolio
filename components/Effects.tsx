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

    // Project ledger: the entry nearest mid-screen (or the one under the pointer) lights up and the ship sails to it; with a
    // mouse, that project's shot (the peek) follows the cursor.
    const ledger = document.querySelector<HTMLElement>("[data-ledger]");
    if (ledger) {
      const rows = [...ledger.querySelectorAll<HTMLElement>("[data-ledger-row]")];
      const charts = [...ledger.querySelectorAll<HTMLElement>("[data-ledger-chart]")];
      const ship = ledger.querySelector<HTMLElement>("[data-ledger-ship]");
      const peek = ledger.querySelector<HTMLElement>("[data-ledger-peek]");
      let hovering = false;
      // The peek eases toward the cursor and leans with its speed, like a sail catching the wind.
      let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
      const tick = () => {
        if (!peek) return;
        const dx = tx - x;
        x += still ? dx : dx * 0.18;
        y += still ? ty - y : (ty - y) * 0.18;
        const lean = still ? 0 : Math.max(-8, Math.min(8, dx * 0.08));
        peek.style.transform = `translate(${x}px, ${y}px) rotate(${lean}deg)`;
        raf = Math.abs(dx) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0;
      };
      const aim = (cx: number, cy: number, snap = false) => {
        if (!peek) return;
        const w = peek.offsetWidth, hgt = peek.offsetHeight;
        // Sit to the right of the cursor, or flip left near the edge; keep inside the viewport vertically.
        tx = cx + 32 + w > innerWidth ? cx - 32 - w : cx + 32;
        ty = Math.max(80, Math.min(innerHeight - hgt - 16, cy - hgt / 2));
        if (snap) { x = tx; y = ty; }
        if (!raf) raf = requestAnimationFrame(tick);
      };
      const onMove = (e: PointerEvent) => aim(e.clientX, e.clientY);
      const set = (n: number) => {
        peek?.classList.toggle("show", hovering);
        rows.forEach((r, i) => r.classList.toggle("on", i === n));
        charts.forEach((c, i) => c.classList.toggle("on", i === n));
        const li = rows[n].parentElement!;
        if (ship) ship.style.transform = `translateY(${li.offsetTop + li.offsetHeight / 2 - 16}px)`;
      };
      const onScroll = () => {
        if (hovering) {
          // The list scrolls under a still cursor; hide the peek until the pointer moves onto a row again.
          if (rows.some((r) => r.matches(":hover, :focus"))) return;
          hovering = false;
        }
        const mid = innerHeight / 2;
        let best = 0;
        rows.forEach((r, i) => {
          const a = r.getBoundingClientRect(), b = rows[best].getBoundingClientRect();
          if (Math.abs(a.top + a.height / 2 - mid) < Math.abs(b.top + b.height / 2 - mid)) best = i;
        });
        set(best);
      };
      const enter = (e: Event) => {
        hovering = true;
        const row = e.currentTarget as HTMLElement;
        // Keyboard focus has no cursor, so anchor the peek beside the focused entry's text.
        // A fresh hover starts the peek at the cursor rather than gliding in from wherever it last was.
        if (e instanceof PointerEvent && !peek?.classList.contains("show")) aim(e.clientX, e.clientY, true);
        if (e.type === "focus" && !row.matches(":hover")) {
          const r = row.getBoundingClientRect();
          aim(r.left + Math.min(r.width * 0.55, 640), r.top + r.height / 2, true);
        }
        set(rows.indexOf(row));
      };
      // Pointer and keyboard can both hold a row; when one lets go, fall back to whichever still does, else to scroll.
      // Deferred a frame so moving straight onto the next row hands over without the peek blinking out.
      const leave = () => requestAnimationFrame(() => {
        const held = rows.findIndex((r) => r.matches(":hover, :focus"));
        hovering = held >= 0;
        if (hovering) set(held);
        else onScroll();
      });
      // Rows can change height after first paint (font swap, wrapping), so re-place the ship when the list resizes.
      const ro = new ResizeObserver(leave);
      ro.observe(ledger.querySelector("ol")!);
      ledger.addEventListener("pointermove", onMove);
      rows.forEach((r) => {
        r.addEventListener("pointerenter", enter);
        r.addEventListener("focus", enter);
        r.addEventListener("pointerleave", leave);
        r.addEventListener("blur", leave);
      });
      onScroll();
      addEventListener("scroll", onScroll, { passive: true });
      cleanups.push(() => {
        ro.disconnect();
        cancelAnimationFrame(raf);
        ledger.removeEventListener("pointermove", onMove);
        removeEventListener("scroll", onScroll);
        rows.forEach((r) => {
          r.removeEventListener("pointerenter", enter);
          r.removeEventListener("focus", enter);
          r.removeEventListener("pointerleave", leave);
          r.removeEventListener("blur", leave);
        });
      });
    }

    // Projects porthole: over the pinned runway a soft-edged circle grows from a porthole to past the frame's corners,
    // the shot settles from a slight zoom, the rim fades out and the caption surfaces near the end.
    const hole = document.querySelector<HTMLElement>("[data-porthole]");
    if (hole && !still) {
      const frame = hole.querySelector<HTMLElement>("[data-porthole-frame]")!;
      const img = hole.querySelector<HTMLElement>("[data-porthole-img]")!;
      const rim = hole.querySelector<HTMLElement>("[data-porthole-rim]")!;
      const cap = hole.querySelector<HTMLElement>("[data-porthole-caption]")!;
      hole.classList.add("on");
      const clamp = (v: number) => Math.min(1, Math.max(0, v));
      const onHole = () => {
        const r = hole.getBoundingClientRect();
        const p = clamp(-r.top / (r.height - innerHeight));
        const e = easeOut(clamp(p / 0.84));
        const w = frame.offsetWidth, hh = frame.offsetHeight;
        const start = Math.min(w, hh) * 0.22, end = Math.hypot(w, hh) / 2 + 40;
        const rad = start + (end - start) * e;
        frame.style.maskImage = `radial-gradient(circle ${rad}px at 50% 50%, #000 ${rad - 24}px, transparent ${rad}px)`;
        img.style.scale = String(1.14 - 0.14 * e);
        rim.style.width = rim.style.height = `${rad * 2 + 8}px`;
        // The stage centres the frame below the 68px nav strip, so the rim sits 34px under the stage's middle.
        rim.style.translate = "-50% calc(-50% + 34px)";
        rim.style.opacity = String(clamp(1 - e * 1.6));
        const o = clamp((p - 0.7) / 0.2);
        cap.style.opacity = String(o);
        cap.style.translate = `0 ${(1 - o) * 16}px`;
        // Hidden (not just transparent) until it surfaces, so its link can't be tabbed to or clicked unseen.
        cap.style.visibility = o > 0 ? "visible" : "hidden";
      };
      onHole();
      addEventListener("scroll", onHole, { passive: true });
      addEventListener("resize", onHole);
      cleanups.push(() => {
        removeEventListener("scroll", onHole);
        removeEventListener("resize", onHole);
      });
    }

    // Mono waves: a stack of thin lines rolling like a swell, white by default or ink with data-waves="ink". Drawn only while on screen; one still frame under
    // reduced motion.
    document.querySelectorAll<HTMLCanvasElement>("canvas[data-waves]").forEach((cv) => {
      const ctx = cv.getContext("2d");
      if (!ctx) return;
      const LINES = 14;
      const rgb = cv.dataset.waves === "ink" ? "17,17,17" : "255,255,255";
      let raf = 0, visible = false, t = 0;
      const draw = () => {
        const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, devicePixelRatio);
        if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
          cv.width = Math.round(w * dpr);
          cv.height = Math.round(h * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.lineWidth = 1;
        for (let i = 0; i < LINES; i++) {
          const base = (h / (LINES + 1)) * (i + 1);
          const amp = 6 + 10 * Math.sin((i / LINES) * Math.PI);
          ctx.strokeStyle = `rgba(${rgb},${0.05 + 0.09 * Math.sin((i / LINES) * Math.PI)})`;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 8) {
            const y = base + amp * Math.sin(x * 0.006 + t * 0.9 + i * 0.45) + amp * 0.5 * Math.sin(x * 0.013 - t * 0.6 + i * 0.9);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      };
      const loop = () => {
        t += 0.012;
        draw();
        raf = visible ? requestAnimationFrame(loop) : 0;
      };
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting && !still;
        if (visible && !raf) raf = requestAnimationFrame(loop);
      });
      io.observe(cv);
      draw();
      addEventListener("resize", draw);
      cleanups.push(() => {
        io.disconnect();
        cancelAnimationFrame(raf);
        removeEventListener("resize", draw);
      });
    });

    return () => cleanups.forEach((c) => c());
  }, [path]);

  return null;
}
