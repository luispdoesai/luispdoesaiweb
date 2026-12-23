// Coloured headings. The real words stay in the page; a canvas on top fills them with small square dots of colour.
// A heading starts as a dotted plan and is filled in, the same way the objects are.
import { BAYER, calm, clamp, hex, rnd } from "./kit";

const { max, floor, hypot } = Math;
const C = 3;

/** Draws `colours` into heading `h`, whose words sit in a span. Returns null where the browser can't do it, and the heading keeps a plain colour. */
export function ink(h, colours) {
  const words = h.firstElementChild,
    cv = document.createElement("canvas"),
    g = cv.getContext("2d"),
    low = document.createElement("canvas"),
    lg = low.getContext("2d");
  if (!g || !lg || !("letterSpacing" in g)) return null;
  cv.className = "inkc";
  cv.setAttribute("aria-hidden", "true");
  h.append(cv);
  h.classList.add("inked");
  const ks = colours.map(hex);
  const t = {
    seen: false,
    k: calm.matches ? 1 : 0,
    mx: -999,
    my: -999,
    glow: 0,
    want: 0,
    sweep: 0,
    raf: 0,
    last: 0,
    start() {
      if (!t.raf) t.raf = requestAnimationFrame(tick);
    },
    surge() {
      t.sweep = calm.matches ? 0 : 1;
      t.start();
    },
  };
  let W = 0,
    H = 0,
    dpr = 1,
    pad = 0,
    mask = document.createElement("canvas");
  function measure() {
    const box = h.getBoundingClientRect(),
      cs = getComputedStyle(h);
    pad = Math.ceil((parseFloat(cs.fontSize) * 0.16) / C) * C;
    W = Math.ceil((box.width + pad * 2) / C) * C;
    H = Math.ceil((box.height + pad * 2) / C) * C;
    if (box.width < 2) return;
    dpr = Math.min(devicePixelRatio || 1, 2);
    for (const c of [cv, mask]) {
      c.width = W * dpr;
      c.height = H * dpr;
    }
    Object.assign(cv.style, { width: `${W}px`, height: `${H}px`, left: `${-pad}px`, top: `${-pad}px` });
    low.width = W / C;
    low.height = H / C;
    const m = mask.getContext("2d");
    m.setTransform(dpr, 0, 0, dpr, 0, 0);
    m.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    m.letterSpacing = cs.letterSpacing;
    m.fontKerning = "normal";
    if (cs.fontStretch !== "100%" && "fontStretch" in m)
      m.fontStretch = { "75%": "condensed", "87.5%": "semi-condensed" }[cs.fontStretch] || "normal";
    m.fillStyle = "#000";
    const fm = m.measureText("Hg"),
      A = fm.fontBoundingBoxAscent,
      D = fm.fontBoundingBoxDescent,
      r = document.createRange(),
      walk = document.createTreeWalker(words, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());)
      for (const w of n.data.matchAll(/\S+/g)) {
        r.setStart(n, w.index);
        r.setEnd(n, w.index + w[0].length);
        const b = r.getClientRects()[0];
        if (b) m.fillText(w[0], b.left - box.left + pad, b.top - box.top + pad + (b.height - A - D) / 2 + A);
      }
  }
  function draw(time) {
    if (!low.width) return;
    const w = low.width,
      n = low.height,
      im = lg.createImageData(w, n),
      d = im.data,
      top = ks.length - 1,
      sw = (1 - t.sweep) * 1.6 - 0.3;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < w; x++) {
        const u = x / w,
          v = y / n,
          by = BAYER[y & 7][x & 7],
          dist = t.glow > 0.01 ? hypot(x * C - t.mx, y * C - t.my) : 999;
        let f =
          u * 0.72 + v * 0.34 - 0.04 + 0.05 * Math.sin(x * 0.06 + time * 0.5) + (dist < 170 ? (1 - dist / 170) ** 2 * 0.75 * t.glow : 0);
        if (t.sweep > 0) f += max(0, 1 - Math.abs(u - sw) * 5) * 0.8;
        if (f > 1) f = 2 - f;
        f = clamp(f) * top * 0.9999;
        const i = floor(f),
          q = f - i,
          c = ks[i + (q > 0.25 + by * 0.5 ? 1 : 0)],
          o = (y * w + x) * 4,
          ready = t.k * 1.45 - (u * 0.75 + (1 - v) * 0.1 + rnd(x + y * 311) * 0.22),
          a = ready > 0.28 ? 1 : ready > 0 ? 0.95 * +(by < ready / 0.28) || +(by < 0.4) : +(by < 0.4);
        for (let e = 0; e < 3; e++) d[o + e] = c[e] * 255;
        d[o + 3] = a * 255;
      }
    lg.putImageData(im, 0, 0);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, cv.width, cv.height);
    g.drawImage(mask, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.imageSmoothingEnabled = false;
    g.drawImage(low, 0, 0, w * C * dpr, n * C * dpr);
  }
  function tick(ms) {
    t.raf = 0;
    const dt = Math.min(0.05, t.last ? (ms - t.last) / 1000 : 0.016);
    t.last = ms;
    if (t.seen && t.k < 1) t.k = calm.matches ? 1 : Math.min(1, t.k + dt / 1.5);
    t.sweep = max(0, t.sweep - dt / 1.1);
    t.glow += (t.want - t.glow) * 0.12;
    draw(calm.matches ? 0 : ms / 1000);
    if (!calm.matches && t.seen && (t.k < 1 || t.sweep > 0 || Math.abs(t.want - t.glow) > 0.01)) t.start();
    else t.last = 0;
  }
  const again = () => {
    measure();
    t.start();
  };
  const eye = new IntersectionObserver(
    ([e]) => {
      t.seen = e.isIntersecting;
      if (t.seen) t.start();
    },
    { rootMargin: "0px 0px -8% 0px" },
  );
  const size = new ResizeObserver(again);
  const stop = new AbortController();
  eye.observe(h);
  size.observe(h);
  document.fonts.ready.then(() => {
    if (!stop.signal.aborted) again();
  });
  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse" || calm.matches || !t.seen) return;
      const b = h.getBoundingClientRect(),
        near = e.clientX > b.left - 90 && e.clientX < b.right + 90 && e.clientY > b.top - 90 && e.clientY < b.bottom + 90;
      t.want = near ? 1 : 0;
      if (near) {
        t.mx = e.clientX - b.left;
        t.my = e.clientY - b.top;
      }
      if (near || t.glow > 0.02) t.start();
    },
    { passive: true, signal: stop.signal },
  );
  return {
    surge: t.surge,
    stop() {
      stop.abort();
      eye.disconnect();
      size.disconnect();
      cancelAnimationFrame(t.raf);
      cv.remove();
      h.classList.remove("inked");
    },
  };
}
