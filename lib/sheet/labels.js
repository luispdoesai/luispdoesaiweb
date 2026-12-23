// The line that names the part you picked, and the count of how many blocks are in place.
import { NAMES, SPOT, calm, hook, picked } from "./kit";

const { cos, sin, max, round } = Math;
const count = (n) => n.toLocaleString("en-US");

export function labels({ slots, signal }) {
  const tags = slots
    .filter((s) => s.querySelector(".count"))
    .map((s) => ({
      s,
      id: s.dataset.pic,
      count: s.querySelector(".count"),
      name: s.querySelector(".lead span"),
      path: s.querySelector(".lead path"),
      dot: s.querySelector(".lead rect"),
      x: 0,
      y: 0,
    }));
  let raf = 0;

  function place(t) {
    const w = t.s.offsetWidth,
      S = w / 2 / 1.69,
      i = picked[t.id] || 0,
      at = SPOT[t.id](i),
      [y, x] = hook.pose[t.id] || [0.5, -0.36],
      cy = cos(y),
      sy = sin(y),
      px = w / 2 + (cy * at[0] - sy * at[2]) * S,
      py = w / 2 - (sin(x) * sy * at[0] + cos(x) * at[1] + sin(x) * cy * at[2]) * S;
    if (t.name.textContent !== NAMES[t.id][i]) t.name.textContent = NAMES[t.id][i];
    const k = calm.matches || !t.x ? 1 : 0.16;
    t.x += (px - t.x) * k;
    t.y += (py - t.y) * k;
    const ex = t.name.offsetLeft + t.name.offsetWidth + 10,
      ey = t.name.offsetHeight / 2 + 2,
      bend = max(ex + 12, t.x - max(0, t.y - ey) * 0.7);
    t.path.setAttribute("d", `M${ex} ${ey}H${bend.toFixed(1)}L${t.x.toFixed(1)} ${t.y.toFixed(1)}`);
    t.dot.setAttribute("x", (t.x - 4.5).toFixed(1));
    t.dot.setAttribute("y", (t.y - 4.5).toFixed(1));
  }

  function frame() {
    raf = 0;
    if (signal.aborted) return;
    for (const t of tags) {
      const live = hook.now === t.id && hook.steady;
      t.s.classList.toggle("live", live);
      if (hook.now !== t.id) continue;
      const built = hook.built[t.id] || 0,
        n = hook.total[t.id] || 0,
        words = built === 0 ? "The plan" : built < 1 ? `${count(round(n * built))} of ${count(n)} blocks` : `Built from ${count(n)} blocks`;
      if (t.count.textContent !== words) t.count.textContent = words;
      if (t.path) place(t);
    }
    if (!calm.matches && !document.hidden) next();
  }
  const next = () => {
    if (!raf && !signal.aborted) raf = requestAnimationFrame(frame);
  };
  // With less motion there is no running loop, so it redraws just after the drawings do.
  hook.list.add(() => (calm.matches ? setTimeout(next, 60) : next()));
  document.addEventListener("visibilitychange", next, { signal });
  signal.addEventListener("abort", () => cancelAnimationFrame(raf));
  next();
}
