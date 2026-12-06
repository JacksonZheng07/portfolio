"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export type PaletteItem = { label: string; hint: string; href?: string; copy?: string };

/** ⌘K / Ctrl+K command menu: jump to any page or case study, or copy the email, from the keyboard. */
export default function Palette({ items }: { items: PaletteItem[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [copied, setCopied] = useState(false);
  const [mod, setMod] = useState("⌘");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const downOnBackdrop = useRef(false);
  const shown = items.filter((it) => `${it.label} ${it.hint}`.toLowerCase().includes(q.trim().toLowerCase()));

  useEffect(() => {
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) setMod("Ctrl");
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const d = ref.current;
        if (d?.open) d.close();
        else d?.showModal();
      }
    };
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("keydown", onKey);
      clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    document.getElementById(`pal-${sel}`)?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  const run = (it?: PaletteItem) => {
    if (!it) return;
    if (it.copy) {
      navigator.clipboard?.writeText(it.copy).then(
        () => {
          setCopied(true);
          timer.current = setTimeout(() => ref.current?.close(), 700);
        },
        () => {},
      );
      return;
    }
    ref.current?.close();
    if (it.href?.startsWith("http")) window.open(it.href, "_blank", "noopener");
    else if (it.href) router.push(it.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing || !shown.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setSel((s) => (s + step + shown.length) % shown.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(shown[Math.min(sel, shown.length - 1)]);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        aria-label="Open command menu"
        className="hidden items-center gap-1 rounded-md px-2 py-1 font-mono text-xs text-body ring-1 ring-line hover:text-ink hover:ring-ink/40 md:inline-flex transition-[color,background-color,box-shadow,scale] duration-150 active:scale-[0.97] motion-reduce:active:scale-100"
      >
        <kbd>{mod}</kbd>
        <kbd>K</kbd>
      </button>
      <dialog
        ref={ref}
        aria-label="Command menu"
        onClose={() => {
          clearTimeout(timer.current);
          setQ("");
          setSel(0);
          setCopied(false);
        }}
        // Close on a backdrop click only when the press also started there, so a drag-select out of the input doesn't close it.
        onMouseDown={(e) => (downOnBackdrop.current = e.target === ref.current)}
        onClick={(e) => downOnBackdrop.current && e.target === ref.current && ref.current.close()}
        className="palette mx-auto mt-[16vh] w-[min(560px,92vw)] overflow-hidden rounded-2xl bg-white p-0 text-ink shadow-2xl ring-1 ring-black/10 backdrop:bg-ink/30 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center gap-3 border-b border-line px-5">
          <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4 shrink-0 text-body" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="9" cy="9" r="6" />
            <path d="m14 14 4 4" />
          </svg>
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setSel(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Where to, captain?"
            role="combobox"
            aria-expanded="true"
            aria-controls="pal-list"
            aria-activedescendant={shown[sel] ? `pal-${sel}` : undefined}
            aria-label="Search pages and projects"
            className="h-14 w-full bg-transparent text-[15px] outline-none placeholder:text-body/70"
          />
        </div>
        <ul id="pal-list" role="listbox" aria-label="Results" className="max-h-[50vh] overflow-y-auto p-2">
          {shown.map((it, k) => (
            <li
              key={it.label}
              id={`pal-${k}`}
              role="option"
              aria-selected={k === sel}
              onMouseMove={() => setSel(k)}
              onClick={() => run(it)}
              className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-[15px] ${k === sel ? "bg-paper" : ""}`}
            >
              <span className="flex items-center gap-3">
                <span className={`size-1.5 rounded-full ${k === sel ? "bg-accent" : "bg-line"}`} />
                {it.copy && copied ? "Copied to clipboard" : it.label}
              </span>
              <span className="text-xs text-body">{it.hint}</span>
            </li>
          ))}
        </ul>
        <div aria-live="polite" className={shown.length ? "sr-only" : "px-5 pb-6 text-center text-sm text-body"}>
          {copied ? "Email copied to clipboard" : shown.length ? `${shown.length} results` : `Nothing on the charts for “${q}”.`}
        </div>
        <div className="flex items-center gap-4 border-t border-line bg-paper/60 px-5 py-2.5 text-xs text-body">
          <span className="flex items-center gap-1.5"><kbd className="kbd">↑</kbd><kbd className="kbd">↓</kbd> move</span>
          <span className="flex items-center gap-1.5"><kbd className="kbd">↵</kbd> open</span>
          <span className="flex items-center gap-1.5"><kbd className="kbd">esc</kbd> close</span>
        </div>
      </dialog>
    </>
  );
}
