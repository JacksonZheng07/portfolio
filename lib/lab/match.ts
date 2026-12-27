/** Assigning the rooms a business needs to the rooms a space has, as a minimum-cost matching. */
export type Room = { id: string; name: string; sqft: number; water: boolean; x: number; y: number; w: number; h: number };
export type Need = { id: string; name: string; sqft: number; water: boolean };

/** Cheap stand-in for "how much work would it be": size gap, plus plumbing if the room has none. */
export const PLUMBING = 60;
export function cost(need: Need, room: Room) {
  const gap = (room.sqft - need.sqft) / need.sqft;
  // Too small hurts three times as much as too big: you can leave space empty, not invent it.
  const size = Math.round(100 * (gap < 0 ? -gap * 3 : gap * 0.5));
  return size + (need.water && !room.water ? PLUMBING : 0);
}

/** Hungarian algorithm with potentials, O(n²m). `c` is rows × columns with rows ≤ columns; returns the column for each row. */
export function hungarian(c: number[][]): number[] {
  const n = c.length;
  if (!n) return [];
  const m = c[0].length;
  if (n > m) throw new Error("more rows than columns");
  const u = new Array<number>(n + 1).fill(0);
  const v = new Array<number>(m + 1).fill(0);
  const p = new Array<number>(m + 1).fill(0);
  const way = new Array<number>(m + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    const min = new Array<number>(m + 1).fill(Infinity);
    const used = new Array<boolean>(m + 1).fill(false);
    do {
      used[j0] = true;
      const i0 = p[j0];
      let delta = Infinity, j1 = 0;
      for (let j = 1; j <= m; j++) {
        if (used[j]) continue;
        const cur = c[i0 - 1][j - 1] - u[i0] - v[j];
        if (cur < min[j]) {
          min[j] = cur;
          way[j] = j0;
        }
        if (min[j] < delta) {
          delta = min[j];
          j1 = j;
        }
      }
      for (let j = 0; j <= m; j++) {
        if (used[j]) {
          u[p[j]] += delta;
          v[j] -= delta;
        } else min[j] -= delta;
      }
      j0 = j1;
    } while (p[j0] !== 0);
    do {
      const j1 = way[j0];
      p[j0] = p[j1];
      j0 = j1;
    } while (j0);
  }
  const out = new Array<number>(n).fill(-1);
  for (let j = 1; j <= m; j++) if (p[j]) out[p[j] - 1] = j - 1;
  return out;
}

/** What you'd do by hand: take each need in order and give it the best room still free. */
export function greedy(c: number[][]): number[] {
  const taken = new Set<number>();
  return c.map((row) => {
    let best = -1;
    row.forEach((x, j) => {
      if (!taken.has(j) && (best < 0 || x < row[best])) best = j;
    });
    taken.add(best);
    return best;
  });
}

export const total = (c: number[][], pick: number[]) => pick.reduce((s, j, i) => s + c[i][j], 0);
