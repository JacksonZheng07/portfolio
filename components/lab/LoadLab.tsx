"use client";

import { useEffect, useRef, useState } from "react";
import { DB_CAPACITY, LoadSim, QUEUE_LIMIT, type Outcome, type Stats } from "@/lib/lab/load";

const ORANGE = "#ff713b", PALE = "#f4efe6", DIM = "rgba(244,239,230,.28)";
const HISTORY = 120; // quarter-second samples: 30 seconds
type Dot = { kind: Outcome; t0: number; lane: number };

const ms = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(1)}s` : `${Math.round(v)}ms`);
const pct = (v: number) => `${Math.round(v * 100)}%`;

type Reading = Stats & { growing: boolean };

function verdict(s: Reading, rate: number, cache: boolean) {
  if (s.refusedRate > 0.02) return `Overloaded. The database can serve ${DB_CAPACITY} requests a second and it's being asked for more, so ${pct(s.refusedRate)} are refused.`;
  if (s.queue > 40 && !s.growing) return cache ? "Draining. The cache is taking the popular reads and the queue is working itself off." : "Draining. Requests now arrive slower than the database can answer.";
  if (s.queue > 40 && cache) return "Falling behind. Even with the cache, more reads reach the database than it can answer.";
  if (s.queue > 40) return "Falling behind. Requests arrive faster than the database can answer.";
  if (cache) return `Holding. ${pct(s.hitRate)} of reads never reach the database.`;
  return rate > DB_CAPACITY ? "Falling behind. Requests arrive faster than the database can answer." : "Holding. The database can keep up at this rate by itself.";
}

/** The load experiment, live. `compact` is the home page hero: same simulation, fewer controls. */
export default function LoadLab({ compact }: { compact?: boolean }) {
  const [rate, setRate] = useState(900);
  const [cache, setCache] = useState(true);
  const [size, setSize] = useState(1000);
  const [sim] = useState(() => {
    const s = new LoadSim({ rate: 900, cache: true, cacheSize: 1000 }).warm();
    s.tick(2000);
    return s;
  });
  const [stats, setStats] = useState<Reading>(() => ({ ...sim.stats(), growing: false }));
  const canvas = useRef<HTMLCanvasElement>(null);
  const redrawStill = useRef<() => void>(undefined);

  useEffect(() => {
    sim.set({ rate, cache, cacheSize: size });
    redrawStill.current?.();
  }, [sim, rate, cache, size]);

  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const font = getComputedStyle(el).fontFamily;
    let W = 0, H = 0, raf = 0, last = 0, sampled = 0, seen = true, lane = 0;
    let dots: Dot[] = [];
    const history: number[] = still ? [] : new Array<number>(HISTORY).fill(sim.stats().p95);

    const box = (x: number, y: number, w: number, h: number, name: string, on: boolean) => {
      g.setLineDash(on ? [] : [4, 5]);
      g.strokeStyle = on ? "rgba(244,239,230,.55)" : DIM;
      g.fillStyle = "#232322";
      g.beginPath();
      g.roundRect(x - w / 2, y - h / 2, w, h, 8);
      g.fill();
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = on ? PALE : "rgba(244,239,230,.6)";
      g.textAlign = "center";
      g.fillText(name, x, y + 4);
    };

    const draw = (now: number) => {
      g.clearRect(0, 0, W, H);
      g.font = `600 12px ${font}`;
      const y = H * 0.3, xa = 44, xb = W * 0.44, xc = W - 54;
      const on = sim.config.cache;
      g.strokeStyle = DIM;
      g.beginPath();
      g.moveTo(xa, y - 9); g.lineTo(xc, y - 9);
      g.moveTo(xa, y + 9); g.lineTo(xc, y + 9);
      g.stroke();

      // Waiting requests pile up in front of the database, five to a dot.
      const waiting = Math.ceil(sim.queue / 5), rows = 10;
      g.fillStyle = PALE;
      for (let i = 0; i < waiting; i++) {
        g.globalAlpha = 0.85;
        g.fillRect(xc - 48 - Math.floor(i / rows) * 7, y - 36 + (i % rows) * 7.4, 4, 4);
      }
      g.globalAlpha = 1;

      dots = dots.filter((d) => {
        const hit = d.kind === "hit";
        const k = (now - d.t0) / (hit ? 750 : 1500);
        if (k >= 1) return false;
        const far = hit ? xb : d.kind === "refused" ? xc - 60 : xc;
        const out = k < 0.5;
        const x = out ? xa + (far - xa) * k * 2 : far - (far - xa) * (k - 0.5) * 2;
        g.fillStyle = hit ? ORANGE : PALE;
        g.globalAlpha = d.kind === "refused" && !out ? 0.25 : 1;
        g.beginPath();
        g.arc(x, y + (out ? -9 : 9) + d.lane, 2.6, 0, 7);
        g.fill();
        g.globalAlpha = 1;
        return true;
      });
      box(xa, y, 68, 40, "Clients", true);
      box(xb, y, 76, 40, on ? "Cache" : "No cache", on);
      box(xc, y, 84, 40, "Database", true);

      // Slowest 5% over the last 30 seconds, on a log scale.
      const top = H * 0.62, bottom = H - 8, left = 44;
      const at = (v: number) => bottom - ((Math.log10(Math.max(1, v)) / 3.5) * (bottom - top));
      g.font = `11px ${font}`;
      g.textAlign = "left";
      for (const [v, name] of [[1, "1ms"], [30, "30ms"], [1000, "1s"]] as const) {
        g.strokeStyle = "rgba(244,239,230,.13)";
        g.beginPath(); g.moveTo(left, at(v)); g.lineTo(W - 10, at(v)); g.stroke();
        g.fillStyle = "rgba(244,239,230,.7)";
        g.fillText(name, 10, at(v) + 3);
      }
      g.strokeStyle = ORANGE;
      g.lineWidth = 2;
      g.beginPath();
      history.forEach((v, i) => {
        const x = W - 10 - (history.length - 1 - i) * ((W - 10 - left) / (HISTORY - 1));
        if (i) g.lineTo(x, at(v));
        else g.moveTo(x, at(v));
      });
      g.stroke();
      g.lineWidth = 1;
    };

    const queues: number[] = [];
    const sample = () => {
      const s = sim.stats();
      // Compared with two seconds ago, so the verdict doesn't flicker on noise.
      queues.push(s.queue);
      const growing = s.queue >= queues[0];
      if (queues.length > 8) queues.shift();
      history.push(s.p95);
      if (history.length > HISTORY) history.shift();
      return { ...s, growing };
    };

    const frame = (now: number) => {
      const dt = Math.min(100, now - (last || now));
      last = now;
      const share = Math.min(1, 45 / sim.config.rate);
      for (const kind of sim.tick(dt)) {
        lane += share;
        if (lane < 1) continue;
        lane -= 1;
        dots.push({ kind, t0: now, lane: ((dots.length * 7) % 15) - 7 });
      }
      if (now - sampled > 250) {
        sampled = now;
        setStats(sample());
      }
      draw(now);
      raf = seen ? requestAnimationFrame(frame) : 0;
    };

    // Reduced motion: run 30 seconds at once and show the result as a still.
    const settle = () => {
      for (let i = 0; i < HISTORY; i++) {
        sim.tick(250);
        setStats(sample());
      }
      draw(0);
    };
    // The first run of the config effect happens before this is set, so a still panel is drawn once, by the observer below.
    if (still) redrawStill.current = settle;

    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio);
      W = r.width; H = r.height;
      el.width = W * dpr; el.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (still && !history.length) settle();
      else draw(performance.now());
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && !still && !raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
      seen = false;
      redrawStill.current = undefined;
    };
  }, [sim]);

  const text = verdict(stats, rate, cache);
  const readouts = [
    ["Slowest 5%", ms(stats.p95)],
    ["From cache", pct(stats.hitRate)],
    ["Waiting", stats.queue >= QUEUE_LIMIT * 0.98 ? `${QUEUE_LIMIT} (full)` : String(stats.queue)],
  ];

  return (
    <div className={`lab-panel ${compact ? "lab-compact" : ""}`}>
      <canvas ref={canvas} aria-hidden="true" className="block w-full" style={{ height: compact ? 280 : 340 }} />
      <dl className="lab-readouts">
        {readouts.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <p className="lab-verdict">{text}</p>
      {/* Only the state, so a screen reader hears changes and not every new percentage. */}
      <p role="status" className="sr-only">Database status: {text.split(".")[0]}</p>
      <div className="lab-controls">
        <button type="button" onClick={() => setCache((c) => !c)} className="lab-button">
          {cache ? "Turn the cache off" : "Turn the cache on"}
        </button>
        <label className="lab-range">
          <span>Requests a second <span className="lab-value">{rate.toLocaleString("en-US")}</span></span>
          <input type="range" min={50} max={2000} step={50} value={rate} onChange={(e) => setRate(Number(e.target.value))} />
        </label>
        {!compact && (
          <label className="lab-range">
            <span>Records the cache can hold <span className="lab-value">{size.toLocaleString("en-US")} of 5,000</span></span>
            <input type="range" min={10} max={5000} step={10} value={size} disabled={!cache} onChange={(e) => setSize(Number(e.target.value))} />
          </label>
        )}
      </div>
    </div>
  );
}
