/**
 * A read path under load: Poisson arrivals ask for Zipf-popular records, an optional LRU cache answers what it can,
 * and the rest wait for a fixed pool of database connections. Time is simulated, in milliseconds.
 */
export type LoadConfig = { rate: number; cache: boolean; cacheSize: number };

export const KEYS = 5000;
export const DB_CONNECTIONS = 12;
export const DB_MS = 40;
export const HIT_MS = 1;
/** Requests past this many waiting are refused, as a real pool would time them out. */
export const QUEUE_LIMIT = 600;
/** What the pool can serve on its own, in requests a second. */
export const DB_CAPACITY = (DB_CONNECTIONS * 1000) / DB_MS;
const WINDOW = 800;

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Map keeps insertion order, so re-inserting on use leaves the least recently used key first. */
export class Lru {
  private m = new Map<number, true>();
  constructor(public size: number) {}
  has(k: number) {
    if (!this.m.delete(k)) return false;
    this.m.set(k, true);
    return true;
  }
  add(k: number) {
    this.m.delete(k);
    this.m.set(k, true);
    this.trim();
  }
  trim() {
    while (this.m.size > this.size) this.m.delete(this.m.keys().next().value!);
  }
  clear() {
    this.m.clear();
  }
  get count() {
    return this.m.size;
  }
}

export type Outcome = "hit" | "miss" | "refused";
export type Stats = { p50: number; p95: number; hitRate: number; queue: number; refusedRate: number };

export class LoadSim {
  now = 0;
  private next = 0;
  private rand: () => number;
  private cdf: Float64Array;
  private free = new Array<number>(DB_CONNECTIONS).fill(0);
  private inFlight: { start: number; end: number; key: number }[] = [];
  private recent: { ms: number; kind: Outcome }[] = [];
  readonly lru: Lru;

  constructor(public config: LoadConfig, seed = 7) {
    this.rand = rng(seed);
    this.lru = new Lru(config.cacheSize);
    this.cdf = new Float64Array(KEYS);
    let sum = 0;
    for (let i = 0; i < KEYS; i++) this.cdf[i] = sum += 1 / (i + 1);
    for (let i = 0; i < KEYS; i++) this.cdf[i] /= sum;
  }

  set(c: Partial<LoadConfig>) {
    this.config = { ...this.config, ...c };
    this.lru.size = this.config.cacheSize;
    this.lru.trim();
    if (!this.config.cache) this.lru.clear();
  }

  /** Start with the most popular records already cached, as a service that has been up for a while would. */
  warm() {
    for (let k = Math.min(KEYS, this.config.cacheSize) - 1; k >= 0; k--) this.lru.add(k);
    return this;
  }

  private key() {
    const u = this.rand();
    let lo = 0, hi = KEYS - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.cdf[mid] < u) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  private settle() {
    // Rows reach the cache only once the database has answered.
    this.inFlight = this.inFlight.filter((f) => {
      if (f.end > this.now) return true;
      if (this.config.cache) this.lru.add(f.key);
      return false;
    });
  }

  /** Advance by `ms` and return what happened to each request that arrived. */
  tick(ms: number): Outcome[] {
    const until = this.now + ms;
    const out: Outcome[] = [];
    while (this.next <= until) {
      this.now = Math.max(this.now, this.next);
      this.settle();
      this.next = this.now + (-Math.log(1 - this.rand()) * 1000) / this.config.rate;
      out.push(this.arrive(this.key()));
    }
    this.now = until;
    this.settle();
    return out;
  }

  private arrive(key: number): Outcome {
    if (this.config.cache && this.lru.has(key)) return this.record(HIT_MS, "hit");
    if (this.queue >= QUEUE_LIMIT) return this.record(0, "refused");
    let w = 0;
    for (let i = 1; i < DB_CONNECTIONS; i++) if (this.free[i] < this.free[w]) w = i;
    const start = Math.max(this.now, this.free[w]);
    const end = (this.free[w] = start + DB_MS);
    this.inFlight.push({ start, end, key });
    return this.record(end - this.now, "miss");
  }

  private record(ms: number, kind: Outcome) {
    this.recent.push({ ms, kind });
    if (this.recent.length > WINDOW) this.recent.shift();
    return kind;
  }

  get queue() {
    let n = 0;
    for (const f of this.inFlight) if (f.start > this.now) n++;
    return n;
  }

  stats(): Stats {
    const served = this.recent.filter((r) => r.kind !== "refused");
    const ms = served.map((r) => r.ms).sort((a, b) => a - b);
    const at = (q: number) => ms[Math.min(ms.length - 1, Math.floor(ms.length * q))] ?? 0;
    const n = this.recent.length || 1;
    return {
      p50: at(0.5),
      p95: at(0.95),
      hitRate: served.length ? served.filter((r) => r.kind === "hit").length / served.length : 0,
      queue: this.queue,
      refusedRate: (this.recent.length - served.length) / n,
    };
  }
}
