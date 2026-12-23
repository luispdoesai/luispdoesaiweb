// Shared by everything that draws: colours, small helpers, and the state the two drawings and the page read together.
export type Vec = [number, number, number, number];
export type Station = { id: string; cy: number };

const { sin, cos, min, max, floor, PI } = Math;
const browser = typeof window !== "undefined";
/** The visitor asked for less motion. Pages are also rendered on the server, where neither of these exists. */
export const calm = (browser ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false }) as MediaQueryList;
export const root = (browser ? document.documentElement : null) as unknown as HTMLElement;
export const clamp = (x: number) => max(0, min(1, x));
export const ease = (x: number) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};
export const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const rnd = (i: number) => {
  const s = sin(i * 127.1 + 11.7) * 43758.5453;
  return s - floor(s);
};

/** Shape number, three inks from dark to light, then how much height decides the ink. Shape 0 has only a small tile. */
export const LOOK: Record<string, [number, string, string, string, number]> = {
  hero: [11, "#1d4fc0", "#1f9c94", "#53bfa4", 0.75],
  fenlio: [1, "#0a6640", "#1f9a59", "#5cc46a", 0.3],
  factory: [2, "#b32a1b", "#dd5527", "#f39a3c", 0.3],
  workflows: [3, "#1f3b98", "#2f66cf", "#5aa2ee", 0.3],
  pipeline: [0, "#9c3412", "#d3661d", "#f2ab33", 0.6],
  leads: [20, "#15607d", "#1f94a0", "#53bfa4", 0.9],
  salescoach: [5, "#98214a", "#cf4163", "#f08573", 0.3],
  openfunnel: [6, "#0b5550", "#17857a", "#45bb9f", 0.5],
  codon: [7, "#2f6cc4", "#3da388", "#e2587c", 1],
  world: [8, "#395613", "#64892a", "#a3bf45", 0.3],
  editor: [9, "#17171a", "#3b3b42", "#7b7b85", 0.3],
  face: [10, "#17171a", "#17171a", "#17171a", 0],
  salifly: [0, "#1f5f82", "#2f86a6", "#5aaecb", 0],
  access: [0, "#1f3b98", "#2f66cf", "#5aa2ee", 0],
  aci: [0, "#4b6318", "#7f9a2c", "#b4c85a", 0],
  darcads: [0, "#8d2260", "#c94a88", "#f08fb0", 0],
  agent: [0, "#1d4fc0", "#1f9c94", "#ee7d3a", 0],
  magnet: [0, "#98214a", "#d6432f", "#f08573", 0],
};

/** The colours a heading runs through. Dark enough to read at heading size on white. */
const TITLE: Record<string, string[]> = {
  hero: ["#1d4fc0", "#12827a", "#cf5a14"],
  editor: ["#17171a", "#2f66cf", "#cf5a14"],
  codon: ["#2560b5", "#23786a", "#c23b62"],
  fenlio: ["#0a6640", "#17803f"],
  factory: ["#b32a1b", "#d04a1c"],
  leads: ["#15607d", "#157c88"],
  salescoach: ["#98214a", "#cf3a5e"],
  openfunnel: ["#0b5550", "#14756b"],
  world: ["#395613", "#567a1c"],
  salifly: ["#1f5f82", "#24789a"],
  aci: ["#4b6318", "#647a1e"],
  darcads: ["#8d2260", "#b93a77"],
};
export const titleInks = (tone: string) => TITLE[tone] ?? (LOOK[tone].slice(1, 3) as string[]);

/** An 8 by 8 ordered dither pattern. */
export const BAYER = (() => {
  let m = [[0]];
  for (let s = 1; s < 8; s *= 2)
    m = Array.from({ length: s * 2 }, (_, y) =>
      Array.from(
        { length: s * 2 },
        (_, x) =>
          4 * m[y % s][x % s] +
          [
            [0, 2],
            [3, 1],
          ][+(y >= s)][+(x >= s)],
      ),
    );
  return m.map((r) => r.map((v) => (v + 0.5) / 64));
})();

/** Which part of each object the visitor has picked. */
export const picked: Record<string, number> = {};

type Hook = {
  list: Set<() => void>;
  wake: () => void;
  pose: Record<string, [number, number]>;
  built: Record<string, number>;
  total: Record<string, number>;
  /** The visitor pressed "Yes, build it". */
  yes: boolean;
  cheer: boolean;
  taken: ((e: PointerEvent) => unknown) | null;
  now: string;
  steady: boolean;
  reset: () => void;
};
export const hook: Hook = {
  list: new Set(),
  wake() {
    for (const f of this.list) f();
  },
  pose: {},
  built: {},
  total: {},
  yes: false,
  cheer: false,
  taken: null,
  now: "",
  steady: false,
  reset() {
    this.list.clear();
    this.pose = {};
    this.built = {};
    this.total = {};
    this.taken = null;
    this.now = "";
  },
};

/** A slot can wait for the visitor's yes, or stay a plan for good. Everything else gets built when you reach it. */
export const may = (slot: HTMLElement) => (slot.dataset.build === "ask" ? hook.yes : slot.dataset.build !== "never");

/** Where the page is between two drawings: 0 is resting on A, 1 is resting on B. Both drawings use this, so they agree. */
export function where<S extends Station>(st: S[], H: number, narrow: boolean, still: boolean, doc: number) {
  const line = H * (narrow ? 0.42 : 0.5);
  const at = scrollY + line;
  const end = st.length - 1;
  if (end < 1) return { A: st[0], B: st[0], edge: true, p: 0 };
  // The first and last may sit where the reading line can't get to, so they count as reached at the ends of the page.
  const mid = (i: number) => {
    const y = i === 0 ? min(st[i].cy, line) : st[i].cy;
    return i === end ? min(y, doc - H + line - 4) : y;
  };
  let a = 0;
  while (a < end - 1 && at > mid(a + 1)) a++;
  const edge = a === 0 || a + 1 === end;
  const [lo, len] = edge ? [0.08, 0.8] : [0.3, 0.42];
  const seg = (at - mid(a)) / max(1, mid(a + 1) - mid(a));
  return { A: st[a], B: st[a + 1], edge, p: still ? +(seg > 0.5) : clamp((seg - lo) / len) };
}

const F = (2 * PI) / 5;
const reel = (a: number): Vec => [0.8 * cos(a), 0.8 * sin(a), 0.1, 0.42];
/** Where each part of an object is: x, y, z and how far around it counts. */
export const SPOT: Record<string, (i: number) => Vec> = {
  factory: (i) => [0.98 * cos(i * F), 0, 0.98 * sin(i * F), 0.4],
  workflows: (i) => [0.85, 0.78 * (1 - i), i === 1 ? -0.1 : 0.2, 0.34],
  codon: (i) => [0, 1.15 - i * 0.575, 0, 0.72],
  fenlio: (i) =>
    (
      [
        [-0.75, -0.41, 0, 0.66],
        [0.75, 0.41, 0, 0.66],
      ] as Vec[]
    )[i],
  salescoach: (i) =>
    (
      [
        [-1, 0.34, 0, 0.5],
        [0.32, 0.47, 0, 0.5],
        [0.68, -0.81, 0, 0.5],
      ] as Vec[]
    )[i],
  openfunnel: (i) =>
    (
      [
        [0, 1.35, 0, 1.2],
        [0, 0.25, 0, 0.62],
        [0, -0.75, 0, 0.6],
      ] as Vec[]
    )[i],
  world: (i) =>
    (
      [
        [-0.6, 0.5, 0.62, 0.55],
        [0.2, -0.3, 0.95, 0.55],
        [1.1, 0.62, 0.6, 0.34],
      ] as Vec[]
    )[i],
  editor: (i) => reel(2.4 - i * 1.55),
};

/** What the line next to the object says. */
export const NAMES: Record<string, string[]> = {
  factory: ["Lead", "Architect", "Builder", "Tester", "Reviewer"],
  workflows: ["Strong lead", "Warm lead", "Not a fit"],
  codon: ["Brain", "Heart", "Blood", "Gut", "Muscles"],
  fenlio: ["Fen drafts it", "The coach decides"],
  salescoach: ["Write it down", "Measure it", "Score it"],
  openfunnel: ["A question", "An answer", "A lead"],
  world: ["The bookshelf", "The build site", "Bed"],
  editor: ["Listen", "Cut", "Caption", "Render"],
};
