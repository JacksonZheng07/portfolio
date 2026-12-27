"use client";

import { useState } from "react";
import { type Need, type Room, cost, greedy, hungarian, total } from "@/lib/lab/match";

const room = (id: string, name: string, x: number, y: number, w: number, h: number, water = false): Room => ({ id, name, x, y, w, h, water, sqft: w * h });
const ROOMS: Room[] = [
  room("a", "Front room", 0, 0, 24, 16),
  room("b", "Corner office", 24, 0, 14, 16),
  room("c", "Break room", 38, 0, 12, 16, true),
  room("d", "Storage", 50, 0, 10, 16),
  room("e", "Open area", 0, 21, 22, 17),
  room("f", "Office", 22, 21, 11, 17),
  room("g", "Old lab", 33, 21, 13, 17, true),
  room("h", "Meeting room", 46, 21, 14, 17),
];
const need = (name: string, sqft: number, water = false): Need => ({ id: name, name, sqft, water });
const PRESETS: Record<string, Need[]> = {
  Clinic: [need("Office", 190), need("Exam room", 180, true), need("Lab", 210, true), need("Waiting", 340), need("Files", 150)],
  Salon: [need("Front desk", 200), need("Wash station", 180, true), need("Color bar", 200, true), need("Cutting floor", 370)],
  Café: [need("Pantry", 180), need("Counter", 200, true), need("Kitchen", 230, true), need("Dining", 380)],
};

export default function MatchLab() {
  const [preset, setPreset] = useState("Clinic");
  const [needs, setNeeds] = useState(PRESETS.Clinic);
  const [wet, setWet] = useState<Record<string, boolean>>({});
  const [best, setBest] = useState(true);

  const rooms = ROOMS.map((r) => ({ ...r, water: wet[r.id] ?? r.water }));
  const table = needs.map((n) => rooms.map((r) => cost(n, r)));
  const optimal = hungarian(table), byHand = greedy(table);
  const pick = best ? optimal : byHand;
  const totals = [total(table, optimal), total(table, byHand)];
  const saved = totals[1] - totals[0];

  return (
    <div className="lab-panel">
      <div className="lab-controls lab-controls-top">
        <div role="group" aria-label="Business" className="lab-tabs">
          {Object.keys(PRESETS).map((k) => (
            <button key={k} type="button" aria-pressed={k === preset} onClick={() => (setPreset(k), setNeeds(PRESETS[k]))}>{k}</button>
          ))}
        </div>
        <div role="group" aria-label="Method" className="lab-tabs">
          <button type="button" aria-pressed={!best} onClick={() => setBest(false)}>One at a time</button>
          <button type="button" aria-pressed={best} onClick={() => setBest(true)}>All at once</button>
        </div>
      </div>
      <div className="grid gap-px bg-white/15 lg:grid-cols-[1.35fr_1fr]">
        <div className="bg-[#181817] p-4 sm:p-6">
          <div role="img" aria-label="Floor plan. The table beside it lists every assignment." className="lab-plan">
            {rooms.map((r, j) => {
              const i = pick.indexOf(j);
              return (
                <div key={r.id} data-used={i >= 0} style={{ left: `${(r.x / 60) * 100}%`, top: `${(r.y / 38) * 100}%`, width: `${(r.w / 60) * 100}%`, height: `${(r.h / 38) * 100}%` }}>
                  {r.water && <svg viewBox="0 0 10 14" fill="currentColor" aria-hidden="true"><path d="M5 0c3.5 4.6 5 6.8 5 9A5 5 0 0 1 0 9c0-2.2 1.5-4.4 5-9z" /></svg>}
                  <strong>{i < 0 ? r.name : needs[i].name}</strong>
                  <span>{r.sqft} sq ft</span>
                </div>
              );
            })}
          </div>
          <fieldset className="mt-4">
            <legend className="text-[13px] text-white/75">Rooms with plumbing</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {rooms.map((r) => (
                <label key={r.id} className="lab-check">
                  <input type="checkbox" checked={r.water} onChange={(e) => setWet({ ...wet, [r.id]: e.target.checked })} />
                  {r.name}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="bg-[#181817] p-4 sm:p-6">
          <ul className="grid gap-4">
            {needs.map((n, i) => {
              const r = rooms[pick[i]];
              return (
                <li key={n.id}>
                  <div className="flex items-baseline justify-between gap-3 text-[15px]">
                    <span><strong>{n.name}</strong>{n.water && <span className="text-white/70"> · needs water</span>}</span>
                    <span className="font-mono text-sm text-[#ff8a5c]">{table[i][pick[i]]}</span>
                  </div>
                  <p className="text-[13px] text-white/75">goes in {r.name.toLowerCase()}{n.water && !r.water ? ", add plumbing" : ""}{r.sqft < n.sqft ? `, ${n.sqft - r.sqft} sq ft short` : ""}</p>
                  <label className="lab-range mt-1">
                    <span className="sr-only">{n.name} size</span>
                    <input type="range" min={100} max={400} step={10} value={n.sqft} aria-valuetext={`${n.sqft} square feet`} onChange={(e) => setNeeds(needs.map((x) => (x.id === n.id ? { ...x, sqft: Number(e.target.value) } : x)))} />
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <dl className="lab-readouts">
        <div><dt>One at a time</dt><dd>{totals[1]}</dd></div>
        <div><dt>All at once</dt><dd>{totals[0]}</dd></div>
        <div><dt>Work avoided</dt><dd>{saved ? `${Math.round((saved / totals[1]) * 100)}%` : "none"}</dd></div>
      </dl>
      <p className="lab-verdict" role="status">
        {saved
          ? `Giving each need its favorite room in turn costs ${totals[1]}. Deciding together costs ${totals[0]}, because an early pick stops taking a room a later one needs more.`
          : "Both methods agree here. Change a size or the plumbing until they don't."}
      </p>
    </div>
  );
}
