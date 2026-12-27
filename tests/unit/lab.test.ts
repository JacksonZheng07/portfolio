import { describe, expect, it } from "vitest";
import { DB_CAPACITY, DB_MS, KEYS, LoadSim, Lru, QUEUE_LIMIT, rng } from "@/lib/lab/load";
import { greedy, hungarian, total } from "@/lib/lab/match";
import { type Expr, LangError, MAX_VALUES, evaluate, parse, run } from "@/lib/lab/lang";

describe("load", () => {
  it("LRU matches a brute-force list", () => {
    const r = rng(1);
    const lru = new Lru(8);
    let list: number[] = [];
    for (let i = 0; i < 5000; i++) {
      const k = Math.floor(r() * 20);
      const hit = list.includes(k);
      expect(lru.has(k)).toBe(hit);
      if (!hit) lru.add(k);
      list = [...list.filter((x) => x !== k), k].slice(-8);
    }
  });
  it("without a cache, holds under capacity and collapses over it", () => {
    const calm = new LoadSim({ rate: DB_CAPACITY * 0.5, cache: false, cacheSize: 0 });
    calm.tick(20_000);
    expect(calm.stats().p95).toBeLessThan(DB_MS * 2);
    const hot = new LoadSim({ rate: DB_CAPACITY * 3, cache: false, cacheSize: 0 });
    hot.tick(20_000);
    expect(hot.stats().queue).toBeGreaterThan(QUEUE_LIMIT * 0.9);
    // Little's law: a full queue drains at the pool's capacity.
    expect(hot.stats().p50).toBeGreaterThan((QUEUE_LIMIT / DB_CAPACITY) * 1000 * 0.9);
  });
  it("a cache rescues the same traffic, and a full-size one answers nearly everything", () => {
    const s = new LoadSim({ rate: DB_CAPACITY * 3, cache: false, cacheSize: 1000 });
    s.tick(10_000);
    s.set({ cache: true });
    s.tick(20_000);
    expect(s.stats().queue).toBe(0);
    expect(s.stats().p50).toBeLessThan(5);
    s.set({ cacheSize: KEYS });
    s.tick(120_000);
    expect(s.stats().hitRate).toBeGreaterThan(0.97);
  });
});

describe("match", () => {
  const brute = (c: number[][], i = 0, used = new Set<number>()): number =>
    i === c.length ? 0 : Math.min(...c[i].map((x, j) => (used.has(j) ? Infinity : x + brute(c, i + 1, new Set(used).add(j)))));
  it("is optimal against every permutation, and never worse than greedy", () => {
    const r = rng(2);
    for (let t = 0; t < 400; t++) {
      const n = 1 + Math.floor(r() * 5), m = n + Math.floor(r() * 3);
      const c = Array.from({ length: n }, () => Array.from({ length: m }, () => Math.floor(r() * 50)));
      const pick = hungarian(c);
      expect(new Set(pick).size).toBe(n);
      expect(total(c, pick)).toBe(brute(c));
      expect(total(c, pick)).toBeLessThanOrEqual(total(c, greedy(c)));
    }
  });
});

describe("lang", () => {
  const last = (src: string) => [...run(parse(src))].at(-1)!;
  const value = (src: string) => evaluate((parse(`x = ${src}`)[0] as { e: Expr }).e, {}, 1);
  it("agrees with JavaScript on random arithmetic", () => {
    const r = rng(3);
    const gen = (d: number): string => {
      if (d === 0 || r() < 0.2) return String(1 + Math.floor(r() * 9));
      const op = ["+", "-", "*", "/"][Math.floor(r() * 4)];
      const s = `${gen(d - 1)} ${op} ${gen(d - 1)}`;
      return r() < 0.5 ? `(${s})` : s;
    };
    for (let i = 0; i < 2000; i++) {
      const src = gen(4);
      const js = Function(`return ${src}`)() as number;
      if (Number.isFinite(js) && !/\/ \(/.test(src)) expect(value(src)).toBeCloseTo(js, 6);
    }
  });
  it("follows Python where Python differs", () => {
    expect(value("-2 ** 2")).toBe(-4);
    expect(value("2 ** 3 ** 2")).toBe(512);
    expect(value("2 ** -1")).toBe(0.5);
    expect(value("-7 % 3")).toBe(2);
    expect(value("-7 // 2")).toBe(-4);
    expect(value("not 1 == 2")).toBe(true);
    expect(value("0 or 5")).toBe(5);
  });
  it("runs loops, branches and prints", () => {
    const s = last("n = 5\nf = 1\nwhile n > 1:\n    f = f * n\n    n = n - 1\nif f == 120:\n    print('ok', f)\nelse:\n    print('no')");
    expect(s.out).toEqual(["ok 120"]);
    expect(s.vars).toEqual({ n: 1, f: 120 });
  });
  it.each([
    ["x = ", 1], ["x = y", 1], ["x = 1\n  y = 2", 2], ["while True:\nx = 1", 2], ["x = 1 / 0", 1],
    ["x = 'a' - 1", 1], ["x = 1 $ 2", 1], ["while True:\n    x = 1", 1], ["x = toString", 1], ["print(1", 1],
  ])("reports %j on line %i", (src, line) => {
    let err: unknown;
    try { last(src); } catch (e) { err = e; }
    expect(err).toBeInstanceOf(LangError);
    expect((err as LangError).line).toBe(line);
  });
  it.each([
    ["nested parens", "x = " + "(".repeat(2400) + "1" + ")".repeat(2400)], ["a long sum", "x = 1" + "+1".repeat(1000)],
    ["minus signs", "x = " + "-".repeat(4000) + "1"], ["nots", "x = " + "not ".repeat(1000) + "1"], ["powers", "x = 1" + "**1".repeat(1500)],
    ["a huge program", "x = 1\n".repeat(5000)], ["deep blocks", Array.from({ length: 300 }, (_, i) => " ".repeat(i) + "if 1:").join("\n")],
    ["endless output", `s = '${"a".repeat(4000)}'\nwhile True:\n    print(s, s)`], ["a big power", "x = 9 ** 999"], ["a big literal", "x = 9007199254740993"],
    ["a property name as an operator", "print(7 toString 4)"],
  ])("refuses %s politely", (_, src) => {
    expect(() => last(src)).toThrow(LangError);
  });
  it("allows a full line of values and odd names", () => {
    expect(value(Array(MAX_VALUES).fill("1").join(" + "))).toBe(MAX_VALUES);
    expect(last("__proto__ = 5\nprint(__proto__)").out).toEqual(["5"]);
  });
});
