// Small block pictures, drawn as a line plan first and then built. Used on the shelf, in What I do and in the short list.
import { LOOK, calm, clamp, hex, rnd } from "./kit";

const { round, sin, PI } = Math;
const ART = {
  fenlio: ".1.....1.|12.....21|12.....21|123333321|12.....21|12.....21|.1.....1.",
  factory: "..2.2.2..|.2222222.|222...222|.22...22.|222...222|.2222222.|..2.2.2..",
  workflows: "......33.|....2233.|....2....|11222.33.|11..2233.|....2....|....2233.|......33.",
  pipeline: "333......|.2.......|.2..222..|.2..2.2..|.2222.2..|......2..|.....333.",
  salescoach: "..22222..|.2.....2.|2.......2|2.......2|33.....33|33.....33|33.....33|........1|.....111.",
  openfunnel: "333333333|.2222222.|..22222..|...222...|....2....|....1....|....1....",
  codon: ".33...33.|3332.3333|332233333|333233333|.3333333.|..33333..|...333...|....3....",
  world: "...222...|.2233222.|.2333322.|223332222|222223322|.2222332.|.2222222.|...222...",
  editor: "3k3k3k3k3|222222222|222w22222|222ww2222|222www222|222ww2222|222w22222",
  salifly: ".2222222.|222222222|22w2w2w22|222222222|.2222222.|...22....|...2.....",
  access: ".222.....|2...2....|2...22222|2...2.2.2|.222..2.2",
  aci: "1111.....|111111111|222222222|222222222|222222222|222222222|222222222",
  darcads: ".1111111.|.1222221.|.12w2221.|.12ww221.|.12www21.|.12ww221.|.12w2221.|.1222221.|.1111111.",
  agent: "....3....|....1....|.2222222.|.2kkkkk2.|12kwkwk21|12kkkkk21|.2kwwwk2.|.2222222.",
  magnet: "ww.....ww|22.....22|22.....22|22.....22|222...222|.2222222.|..22222..",
};
const model = (id) => {
  const rows = ART[id].split("|"),
    L = LOOK[id],
    pal = { 1: L[1], 2: L[2], 3: L[3], w: "#ffffff", k: "#22232b" },
    at = new Set(),
    list = [];
  rows.forEach((r, j) =>
    [...r].forEach((c, i) => {
      if (c !== ".")
        for (const z of [0, 1]) {
          at.add(`${i},${rows.length - 1 - j},${z}`);
          list.push({ x: i, y: rows.length - 1 - j, z, c: hex(z ? pal[c] : c === "k" || c === "w" ? L[2] : pal[c]) });
        }
    }),
  );
  for (const v of list) {
    v.t = !at.has(`${v.x},${v.y + 1},${v.z}`);
    v.f = !at.has(`${v.x},${v.y},${v.z + 1}`);
    v.r = !at.has(`${v.x + 1},${v.y},${v.z}`);
  }
  return { list: list.sort((a, b) => a.z - b.z || a.x - b.x || a.y - b.y), w: 9, h: rows.length };
};
const css = (c, k) => `rgb(${c.map((v) => round(Math.min(1, v * k + (k > 1 ? 0.06 : 0)) * 255)).join(" ")})`;
/** Draws tile `id` on `cv`, `size` pixels square. It builds itself the first time it is seen, `wait` milliseconds later. */
export function mini(cv, id, size, wait = 0) {
  const g = cv.getContext("2d"),
    m = model(id),
    dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = cv.height = size * dpr;
  const u = size / 14.6,
    ax = u * 0.86,
    ay = u * 0.4,
    uy = u * 0.98,
    ox = size / 2 - ((9 - 2) * ax) / 2,
    oy = size / 2 + (m.h * uy) / 2 - (11 * ay) / 2 + u * 0.4;
  let k = 0,
    want = 0,
    raf = 0,
    last = 0,
    hop = 0;
  const P = (x, y, z) => [ox + (x - z) * ax, oy + (x + z) * ay - y * uy],
    quad = (a, b, c, d) => {
      g.beginPath();
      g.moveTo(...a);
      g.lineTo(...b);
      g.lineTo(...c);
      g.lineTo(...d);
      g.closePath();
    };
  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, size, size);
    const line = getComputedStyle(cv).getPropertyValue("--plan").trim() || "#8a93ad";
    g.lineWidth = 1;
    g.lineJoin = "round";
    for (const pass of [0, 1])
      for (const v of m.list) {
        const h = clamp((k * 1.5 - (v.y / m.h) * 0.8 - rnd(v.x * 9 + v.y * 31 + v.z) * 0.25) / 0.4),
          on = h > 0;
        if (pass ? !on : h >= 1) continue;
        const lift = pass ? (1 - h * h) * u * 5 * -1 : 0,
          wave = hop > 0 ? -sin(clamp(hop * 1.6 - v.x * 0.07) * PI) * u * 0.9 : 0,
          q = (x, y, z) => {
            const p = P(x, y, z);
            return [p[0], p[1] + lift + wave];
          },
          { x, y, z } = v;
        if (v.t) {
          quad(q(x, y + 1, z), q(x + 1, y + 1, z), q(x + 1, y + 1, z + 1), q(x, y + 1, z + 1));
          if (pass) {
            g.fillStyle = g.strokeStyle = css(v.c, 1.2);
            g.fill();
            g.lineWidth = 0.6;
          } else {
            g.strokeStyle = line;
            g.lineWidth = 1;
          }
          g.stroke();
        }
        if (v.f) {
          quad(q(x, y, z + 1), q(x + 1, y, z + 1), q(x + 1, y + 1, z + 1), q(x, y + 1, z + 1));
          if (pass) {
            g.fillStyle = css(v.c, 1);
            g.strokeStyle = css(v.c, 0.86);
            g.fill();
            g.lineWidth = 0.6;
          } else {
            g.strokeStyle = line;
            g.lineWidth = 1;
          }
          g.stroke();
        }
        if (v.r) {
          quad(q(x + 1, y, z + 1), q(x + 1, y, z), q(x + 1, y + 1, z), q(x + 1, y + 1, z + 1));
          if (pass) {
            g.fillStyle = g.strokeStyle = css(v.c, 0.7);
            g.fill();
            g.lineWidth = 0.6;
          } else {
            g.strokeStyle = line;
            g.lineWidth = 1;
          }
          g.stroke();
        }
      }
  }
  function tick(ms) {
    raf = 0;
    const dt = Math.min(0.05, last ? (ms - last) / 1000 : 0.016);
    last = ms;
    k = calm.matches ? want : k + Math.sign(want - k) * Math.min(Math.abs(want - k), dt / (want ? 0.9 : 0.5));
    hop = Math.max(0, hop - dt * 1.5);
    draw();
    if (k !== want || hop > 0) go();
    else last = 0;
  }
  const go = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };
  go();
  let timer = 0;
  const eye = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      eye.disconnect();
      timer = setTimeout(
        () => {
          want = 1;
          go();
        },
        calm.matches ? 0 : wait,
      );
    },
    { threshold: 0.35 },
  );
  eye.observe(cv);
  return {
    hop() {
      if (!calm.matches && k === 1) hop = 1;
      go();
    },
    stop() {
      eye.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    },
  };
}
