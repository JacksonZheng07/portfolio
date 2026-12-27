"use client";

import { useEffect, useMemo, useState } from "react";
import { type Expr, LangError, type Step, type Stmt, parse, run, show } from "@/lib/lab/lang";

const EXAMPLES: Record<string, string> = {
  Factorial: "n = 6\nresult = 1\nwhile n > 1:\n    result = result * n\n    n = n - 1\nprint(\"6! is\", result)",
  Primes: "n = 2\nwhile n < 30:\n    d = 2\n    prime = True\n    while d * d <= n and prime:\n        if n % d == 0:\n            prime = False\n        d = d + 1\n    if prime:\n        print(n)\n    n = n + 1",
  Collatz: "n = 27\nsteps = 0\nwhile n != 1:\n    if n % 2 == 0:\n        n = n // 2\n    else:\n        n = 3 * n + 1\n    steps = steps + 1\nprint(steps, \"steps to reach 1\")",
};
const LINE = 26;

function Tree({ e }: { e: Expr }) {
  const kids = e.k === "bin" ? [e.l, e.r] : e.k === "un" ? [e.e] : [];
  const name = e.k === "bin" || e.k === "un" ? e.op : e.k === "var" ? e.name : e.k === "str" ? `"${e.v}"` : show(e.v);
  return (
    <li>
      <span className={kids.length ? "text-[#ff8a5c]" : ""}>{name}</span>
      {kids.length > 0 && <ul className="ml-[5px] border-l border-white/25 pl-4">{kids.map((k, i) => <Tree key={i} e={k} />)}</ul>}
    </li>
  );
}

const flat = (list: Stmt[]): Stmt[] => list.flatMap((s) => [s, ...(s.k === "if" ? flat([...s.body, ...s.other]) : s.k === "while" ? flat(s.body) : [])]);
const exprs = (s?: Stmt) => (!s ? [] : s.k === "set" ? [s.e] : s.k === "print" ? s.args : [s.cond]);

export default function LangLab() {
  const [src, setSrc] = useState(EXAMPLES.Factorial);
  // Opens partway through the loop, so there is something to read before anyone presses Run.
  const [at, setAt] = useState(7);
  const [playing, setPlaying] = useState(false);

  const { steps, stmts, error } = useMemo(() => {
    const steps: Step[] = [];
    let stmts: Stmt[] = [];
    try {
      const prog = parse(src);
      stmts = flat(prog);
      for (const s of run(prog)) steps.push(s);
    } catch (e) {
      if (!(e instanceof LangError)) throw e;
      return { steps, stmts, error: { line: e.line, message: e.message } };
    }
    return { steps, stmts, error: undefined };
  }, [src]);

  const last = steps.length;
  const step = at > 0 ? steps[at - 1] : undefined;
  const line = step?.line;
  const failed = error && at === last;

  useEffect(() => {
    if (!playing) return;
    if (at >= last) return setPlaying(false);
    const id = setTimeout(() => setAt(at + 1), Math.max(25, Math.min(260, 9000 / last)));
    return () => clearTimeout(id);
  }, [playing, at, last]);

  const load = (s: string) => {
    setSrc(s);
    setAt(0);
    setPlaying(false);
  };
  const go = (n: number) => {
    setPlaying(false);
    setAt(Math.max(0, Math.min(last, n)));
  };
  const lines = src.split("\n").length;

  return (
    <div className="lab-panel">
      <div className="lab-controls lab-controls-top">
        <div role="group" aria-label="Example programs" className="lab-tabs">
          {Object.entries(EXAMPLES).map(([k, v]) => (
            <button key={k} type="button" aria-pressed={v === src} onClick={() => load(v)}>{k}</button>
          ))}
        </div>
      </div>
      <div className="grid gap-px bg-white/15 lg:grid-cols-[1.35fr_1fr]">
        <div className="overflow-x-auto bg-[#181817] py-4">
          <div className="relative flex min-w-fit font-mono text-base sm:text-[15px]" style={{ lineHeight: `${LINE}px` }}>
            {(failed || line) && (
              <span aria-hidden="true" className={`absolute inset-x-0 ${failed ? "bg-[#ff713b]/45" : "bg-white/15"}`} style={{ height: LINE, top: ((failed ? error.line : line!) - 1) * LINE }} />
            )}
            <span aria-hidden="true" className="relative w-12 shrink-0 select-none pr-4 text-right text-white/60">
              {Array.from({ length: lines }, (_, i) => <span key={i} className="block">{i + 1}</span>)}
            </span>
            <textarea
              id="lab-code"
              aria-label="Program"
              aria-describedby="lab-code-status"
              value={src}
              onChange={(e) => load(e.target.value)}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              wrap="off"
              rows={lines}
              className="relative block w-full min-w-[34ch] flex-1 resize-none overflow-hidden bg-transparent pr-4 text-[#f4efe6]"
              style={{ height: lines * LINE, lineHeight: `${LINE}px` }}
            />
          </div>
        </div>
        <div className="grid content-start gap-6 bg-[#181817] p-4 sm:p-6">
          <section aria-label="Variables">
            <h3 className="text-[13px] text-white/75">Variables</h3>
            <dl className="mt-2 grid min-h-[52px] grid-cols-[auto_1fr] gap-x-6 font-mono text-sm leading-[26px]">
              {Object.entries(step?.vars ?? {}).map(([k, v]) => (
                <div key={k} className="contents"><dt className="text-[#ff8a5c]">{k}</dt><dd className="break-all">{show(v)}</dd></div>
              ))}
            </dl>
          </section>
          <section aria-label="Parsed expression">
            <h3 className="text-[13px] text-white/75">{line ? `Line ${line}, as the parser sees it` : "Parsed expression"}</h3>
            <ul tabIndex={0} aria-label="Parse tree" className="mt-2 min-h-[120px] max-h-80 overflow-auto font-mono text-sm leading-6">
              {exprs(stmts.find((s) => s.line === line)).map((e, i) => <Tree key={i} e={e} />)}
            </ul>
          </section>
          <section aria-label="Output">
            <h3 className="text-[13px] text-white/75">Output</h3>
            <pre tabIndex={0} className="mt-2 max-h-40 min-h-[52px] overflow-auto whitespace-pre-wrap font-mono text-sm leading-[26px]">{step?.out.join("\n")}</pre>
          </section>
        </div>
      </div>
      <div className="lab-controls">
        <button type="button" className="lab-button" disabled={!last} onClick={() => (playing ? setPlaying(false) : (at >= last && setAt(0), setPlaying(true)))}>{playing ? "Pause" : "Run"}</button>
        <div className="lab-tabs">
          <button type="button" onClick={() => go(at - 1)} aria-disabled={at === 0}>Step back</button>
          <button type="button" onClick={() => go(at + 1)} aria-disabled={at >= last}>Step</button>
        </div>
        <label className="lab-range">
          <span>Step <span className="lab-value">{at} of {last}</span></span>
          <input type="range" min={0} max={last} value={at} disabled={!last} onChange={(e) => go(Number(e.target.value))} />
        </label>
      </div>
      <p id="lab-code-status" role="status" className="lab-verdict">
        {error && (failed || !last) ? `Line ${error.line}: ${error.message}.` : at === last && last ? `Finished in ${last} steps.` : "Edit the program, then run it or step through it."}
      </p>
    </div>
  );
}
