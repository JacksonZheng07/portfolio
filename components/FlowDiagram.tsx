/**
 * A project's data flow as boxes and animated connectors. Steps snake across rows of four on wide screens
 * (left to right, then right to left) and stack vertically on phones.
 */
const COLS = 4;

function Node({ label, i, last }: { label: string; i: number; last: boolean }) {
  const edge = i === 0 || last;
  return (
    <div className={`flex h-full flex-col justify-center rounded-xl px-4 py-3 ${edge ? "bg-ink text-white" : "bg-white ring-1 ring-line"}`}>
      <span className={`font-mono text-[11px] ${edge ? "text-accent" : "text-body"}`}>{String(i + 1).padStart(2, "0")}</span>
      <span className="mt-0.5 text-sm font-semibold leading-snug">{label}</span>
    </div>
  );
}

function Wire({ dir, i }: { dir: "right" | "left" | "down"; i: number }) {
  const v = dir === "down";
  return (
    <div aria-hidden="true" className={`relative flex ${v ? "h-10 justify-center" : "h-full items-center"}`}>
      <span className={v ? "h-full w-px bg-ink/25" : "h-px w-full bg-ink/25"} />
      <span
        className={`flow-dot absolute size-1.5 rounded-full bg-accent ${v ? "flow-v left-1/2 -ml-[3px]" : `flow-h top-1/2 -mt-[3px] ${dir === "left" ? "[animation-direction:reverse]" : ""}`}`}
        style={{ animationDelay: `${i * 0.18}s` }}
      />
    </div>
  );
}

export default function FlowDiagram({ steps, title }: { steps: string[]; title: string }) {
  const cells: React.ReactNode[] = [];
  steps.forEach((s, i) => {
    const row = Math.floor(i / COLS);
    const col = row % 2 ? COLS - 1 - (i % COLS) : i % COLS;
    const last = i === steps.length - 1;
    cells.push(
      <div key={`n${i}`} style={{ gridRow: 2 * row + 1, gridColumn: 2 * col + 1 }}>
        <Node label={s} i={i} last={last} />
      </div>,
    );
    if (last) return;
    const nextRow = Math.floor((i + 1) / COLS);
    if (nextRow === row) {
      const right = row % 2 === 0;
      cells.push(
        <div key={`w${i}`} style={{ gridRow: 2 * row + 1, gridColumn: 2 * col + (right ? 2 : 0) }}>
          <Wire dir={right ? "right" : "left"} i={i} />
        </div>,
      );
    } else {
      cells.push(
        <div key={`w${i}`} style={{ gridRow: 2 * row + 2, gridColumn: 2 * col + 1 }}>
          <Wire dir="down" i={i} />
        </div>,
      );
    }
  });

  return (
    <figure className="overflow-hidden rounded-2xl bg-white ring-1 ring-line">
      <figcaption className="flex items-center gap-1.5 border-b border-black/5 bg-[#f1f1ef] px-4 py-2.5">
        {[0, 1, 2].map((k) => (
          <span key={k} aria-hidden="true" className="size-2.5 rounded-full bg-black/15" />
        ))}
        <span className="ml-3 font-mono text-[11px] text-body">{title} · data flow</span>
      </figcaption>
      <div className="bg-[radial-gradient(#e2e0da_1px,transparent_1px)] p-5 [background-size:16px_16px] md:p-8">
        <div className="hidden md:grid md:grid-cols-[1fr_40px_1fr_40px_1fr_40px_1fr]">{cells}</div>
        <ol className="md:hidden">
          {steps.map((s, i) => (
            <li key={s}>
              <Node label={s} i={i} last={i === steps.length - 1} />
              {i < steps.length - 1 && <Wire dir="down" i={i} />}
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}
