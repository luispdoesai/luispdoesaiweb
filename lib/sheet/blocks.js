// The build: when a plan is approved, small cubes drop in layer by layer and five robots work on them.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { FACE } from "./face";
import { LOOK, SPOT, calm, clamp, ease, hex, hook, may, picked, rnd, root, where } from "./kit";

const { sin, cos, abs, hypot, min, max, round, floor, atan2, PI } = Math,
  MOST = 1500, // blocks in one object; the portrait can have more
  V = 0.135,
  R = 11,
  TILT = 0.36,
  mix = (a, b, t) => a + (b - a) * t;
const cap = (x, y, z, a, b, r) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    q = [x - a[0], y - a[1], z - a[2]],
    t = clamp((q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2));
  return hypot(q[0] - d[0] * t, q[1] - d[1] * t, q[2] - d[2] * t) < r;
};
const turn2 = (x, y, a) => [x * cos(a) + y * sin(a), -x * sin(a) + y * cos(a)];
const SOLID = {
  hero(x, y, z) {
    const a = abs(x),
      b = abs(y + 0.12),
      c = abs(z);
    if (a < 1.02 && b < 0.76 && c < 0.7) return !(a > 0.88 && b > 0.62) && !(a > 0.88 && c > 0.56) && !(b > 0.62 && c > 0.56);
    return (a < 1.22 && b < 0.3 && c < 0.3) || (a < 0.1 && c < 0.1 && y > 0 && y < 1.1) || (a < 0.21 && c < 0.21 && y > 0.98 && y < 1.3);
  },
  fenlio(x0, y0, z) {
    const [x, y] = turn2(x0, y0, 0.5),
      r = hypot(y, z),
      a = abs(x);
    return r < 0.12 || (r < 0.7 && abs(a - 0.72) < 0.14) || (r < 0.48 && abs(a - 1.02) < 0.13) ? a < 1.25 : false;
  },
  factory(x, y, z) {
    if (hypot(hypot(x, z) - 0.98, y) < 0.085) return true;
    for (let i = 0; i < 5; i++) if (hypot(x - 0.98 * cos(i * PI * 0.4), y, z - 0.98 * sin(i * PI * 0.4)) < 0.36) return true;
    return false;
  },
  workflows(x, y, z) {
    if (hypot(x + 0.95, y, z) < 0.44) return true;
    for (const i of [-1, 0, 1]) {
      const e = [0.85, i * 0.82, i * i * 0.3 - 0.1];
      if (hypot(x - e[0], y - e[1], z - e[2]) < 0.31 || cap(x, y, z, [-0.95, 0, 0], e, 0.085)) return true;
    }
    return false;
  },
  salescoach(x0, y0, z) {
    const [x, y] = turn2(x0, y0, -0.6),
      a = abs(x);
    if (y > -0.35 && hypot(hypot(x, y + 0.55) - 1.12, z) < 0.2) return true;
    const [u, v] = turn2(a - 1.02, y + 0.28, 0.32);
    return hypot(u, z) < 0.42 && abs(v) < 0.2;
  },
  openfunnel(x, y, z) {
    const w = y > -0.1 ? mix(0.2, 1.1, ease((y + 0.1) / 1.15)) : 0.2;
    return abs(y) < 1.12 && abs(hypot(x, z) - w) < 0.11;
  },
  codon(x0, y, z0) {
    if (abs(y) > 1.42) return false;
    const [x, z] = turn2(x0, z0, y * 2.3),
      f = (y + 1.42) % 0.405 < 0.135;
    return hypot(x - 0.62, z) < 0.18 || hypot(x + 0.62, z) < 0.18 || (f && abs(z) < 0.075 && abs(x) < 0.6);
  },
  world(x, y, z) {
    const r = hypot(x, y, z);
    if (r < 1.0) return true;
    const [, b] = turn2(x, y, 0.45),
      [a] = turn2(x, y, 0.45);
    return hypot(hypot(a, z) - 1.38, b) < 0.075 || hypot(x - 1.1, y - 0.62, z - 0.6) < 0.18;
  },
  editor(x, y, z) {
    const r = hypot(x, y);
    if (r > 1.15 || abs(z) > (r > 1.0 ? 0.24 : 0.12) || r < 0.14) return false;
    for (let i = 0; i < 5; i++) if (hypot(x - 0.62 * cos(i * PI * 0.4 + 0.3), y - 0.62 * sin(i * PI * 0.4 + 0.3)) < 0.25) return false;
    return true;
  },
};
const SUN = [-0.55, 0.62, 0.56]; // light, as the object sees it
function build(id, fine) {
  const out = [],
    look = LOOK[id],
    ink = look.slice(1, 4).map(hex),
    shade = (t) => {
      t = clamp(t) * 1.999;
      const i = floor(t);
      return ink[i].map((v, n) => mix(v, ink[i + 1][n], t - i));
    };
  if (id === "face") {
    // Luis's photo in gray blocks: one block for each square of the picture, and darker ones stand further out.
    const px = atob(FACE),
      n = fine ? 100 : 62,
      tones = fine ? 40 : 13,
      step = 200 / n;
    for (let j = n - 1; j >= 0; j--)
      for (let i = 0; i < n; i++) {
        let sum = 0,
          count = 0;
        for (let y = floor(j * step); y < (j + 1) * step && y < 200; y++)
          for (let x = floor(i * step); x < (i + 1) * step && x < 200; x++, count++) sum += px.charCodeAt(y * 200 + x);
        const g = sum / count / 255;
        if (g > 0.93) continue; // the white background
        const tone = round(clamp((g - 0.07) * 1.36) ** 0.95 * tones) / tones;
        out.push([
          ((i + 0.5) / n) * 2 - 1,
          1 - ((j + 0.5) / n) * 2,
          round((1 - tone) * 3) * (fine ? 0.004 : 0.014),
          Array(3).fill(0.09 + tone * 0.98),
        ]);
      }
    return { v: 2 / n, row: true, fine, list: out };
  }
  if (id === "leads") {
    for (let j = 0; j < 10; j++)
      for (let k = 0; k < 5; k++)
        for (let i = 0; i < 16; i++) {
          const l = 0.86 + 0.14 * rnd(i + j * 20 + k * 300);
          out.push([(i - 7.5) * 0.155, (j - 4.5) * 0.155, (k - 2) * 0.155, shade(0.15 + j / 11).map((c) => c * l)]);
        }
    return { v: 0.146, list: out };
  }
  const at = new Set(),
    key = (i, j, k) => (i + 32) * 4096 + (j + 32) * 64 + k + 32,
    has = (i, j, k) => at.has(key(round(i), round(j), round(k)));
  for (let i = -R; i <= R; i++)
    for (let j = -R; j <= R; j++) for (let k = -R; k <= R; k++) if (SOLID[id](i * V, j * V, k * V)) at.add(key(i, j, k));
  for (let j = -R; j <= R; j++)
    for (let i = -R; i <= R; i++)
      for (let k = -R; k <= R; k++) {
        if (
          !has(i, j, k) ||
          (has(i + 1, j, k) && has(i - 1, j, k) && has(i, j + 1, k) && has(i, j - 1, k) && has(i, j, k + 1) && has(i, j, k - 1))
        )
          continue;
        let l = 1;
        for (let s = 1.5; s < 9; s++)
          if (has(i + SUN[0] * s, j + SUN[1] * s, k + SUN[2] * s)) {
            l = 0.74;
            break;
          }
        l *= 0.93 + 0.1 * rnd(i * 7 + j * 131 + k * 977);
        if (id === "hero") {
          const x = abs(i),
            front = k === 5,
            plate = front && x <= 6 && j >= -4 && j <= 3,
            eye = plate && (x === 3 || x === 4) && j >= 0 && j <= 2,
            smile = plate && ((x <= 1 && j === -3) || (x === 2 && j === -2)),
            top = j >= 8,
            ear = x >= 8;
          const c =
            eye || smile
              ? [1.5, 1.5, 1.45]
              : plate
                ? [0.13, 0.14, 0.18]
                : top
                  ? hex("#ee7d3a")
                  : ear || j >= 5
                    ? hex("#2f66cf")
                    : shade(0.42 + j * 0.035 + 0.05 * sin(i + k));
          out.push([i * V, j * V, k * V, plate ? c : c.map((q) => min(1, q * l * 1.12 + 0.03)), eye]);
          continue;
        }
        out.push([
          i * V,
          j * V,
          k * V,
          shade(mix(0.55 + 0.35 * sin(i * 0.4 + k * 0.3), (j * V) / 2.2 + 0.5, look[4])).map((c) => min(1, c * l * 1.12 + 0.03)),
        ]);
      }
  while (out.length > MOST) out.splice(floor(rnd(out.length) * out.length), 1);
  return { v: V * 0.95, list: out };
}
const TEAM = [
  ["Lead", "#26262b", "You decide, and I keep us on the goal."],
  ["Architect", "#2f66cf", "I read everything first, so nobody after me has to."],
  ["Builder", "#1f9a59", "If the plan is wrong, I stop and say so."],
  ["Tester", "#e2a52a", "I check what it does, not what it means to do."],
  ["Reviewer", "#d6432f", "I assume there's a bug. Then I look for it."],
];
function robot(colour) {
  const g = new THREE.Group(),
    box = (w, h, d, c, x, y, z, r = 0.12) => {
      const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r * min(w, h, d) * 2), new THREE.MeshLambertMaterial({ color: c }));
      m.position.set(x, y, z);
      return m;
    };
  const limb = (x, y, c, len) => {
    const p = new THREE.Group();
    p.position.set(x, y, 0);
    p.add(box(0.2, len, 0.22, c, 0, -len / 2 + 0.04, 0));
    g.add(p);
    return p;
  };
  const body = box(0.62, 0.52, 0.42, colour, 0, 0.6, 0),
    head = new THREE.Group();
  head.position.y = 0.9;
  head.add(
    box(0.84, 0.6, 0.62, colour, 0, 0.3, 0, 0.2),
    box(0.64, 0.32, 0.08, "#15161a", 0, 0.29, 0.3, 0.2),
    box(0.1, 0.12, 0.05, "#fff", -0.15, 0.3, 0.35, 0),
    box(0.1, 0.12, 0.05, "#fff", 0.15, 0.3, 0.35, 0),
    box(0.06, 0.2, 0.06, "#8b8b92", 0, 0.68, 0, 0),
    box(0.14, 0.12, 0.14, "#f6f5f0", 0, 0.82, 0),
  );
  g.add(body, head);
  const cube = box(0.34, 0.34, 0.34, colour, 0, 1.95, 0.05);
  g.add(cube);
  g.userData = {
    head,
    cube,
    l: limb(-0.17, 0.36, "#3a3b42", 0.36),
    r: limb(0.17, 0.36, "#3a3b42", 0.36),
    a: limb(-0.42, 0.8, colour, 0.42),
    b: limb(0.42, 0.8, colour, 0.42),
  };
  return g;
}

/** Starts the blocks on `cv`. The talking robot's words go in `say`. Everything stops when `signal` aborts. */
export function blocks({ cv, say, main, slots, signal, fail }) {
  const ren = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(),
    cam = new THREE.OrthographicCamera(0, 1, 1, 0, -3000, 3000),
    sun = new THREE.DirectionalLight("#fff4e2", 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.intensity = 0.62;
  scene.add(new THREE.HemisphereLight("#ffffff", "#aeb2d6", 2), sun, sun.target);
  const made = {};
  for (const s of slots) made[s.dataset.pic] ??= build(s.dataset.pic, s.dataset.detail === "fine");
  const K = max(...Object.values(made).map((o) => o.list.length));
  // Rounded blocks for everything, and plain ones for the fine portrait, where they are too small to tell apart.
  const rounded = new RoundedBoxGeometry(1, 1, 1, 2, 0.1),
    plain = new THREE.BoxGeometry(1, 1, 1);
  const mesh = new THREE.InstancedMesh(rounded, new THREE.MeshLambertMaterial(), K);
  mesh.frustumCulled = false;
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(K * 3), 3);
  scene.add(mesh);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ color: "#0b1030", opacity: 0.26 }));
  ground.receiveShadow = true;
  ground.rotation.x = -PI / 2 + TILT;
  scene.add(ground);
  const team = TEAM.map(([name, colour, line], i) => {
    const g = robot(colour);
    g.traverse((m) => {
      if (m.isMesh) m.castShadow = m.receiveShadow = true;
    });
    scene.add(g);
    const a = PI * (0.1 + 0.2 * i);
    return { g, name, line, i, a, to: a, wait: i * 0.7, face: 0, hop: 0 };
  });
  let talk = null,
    talkEnd = 0,
    lastPick = 0;
  const mouse = { x: -999, y: -999, on: 0, want: 0 },
    off = new Float32Array(K * 3),
    vel = new Float32Array(K * 3),
    free = new Float32Array(K),
    rot = new Float32Array(K),
    sx = new Float32Array(K),
    sy = new Float32Array(K);
  let st = [],
    W = 0,
    H = 0,
    over = 0,
    narrow = false,
    gut = 0,
    raf = 0,
    last = 0,
    nextPop = 0,
    before = null,
    doc = 0;
  function layout() {
    W = root.clientWidth;
    H = innerHeight;
    over = round(H * 0.14);
    narrow = W <= 820;
    gut = min(84, max(20, W * 0.05));
    ren.setPixelRatio(min(devicePixelRatio || 1, 2));
    ren.setSize(W, H + over * 2);
    cam.right = W;
    cam.top = H + over * 2;
    cam.updateProjectionMatrix();
    doc = root.scrollHeight;
    st = slots.map((s) => {
      const r = s.getBoundingClientRect(),
        id = s.dataset.pic,
        o = made[id];
      o.low ??= min(...o.list.map((c) => c[1])) - V / 2;
      hook.total[id] = o.list.length;
      return { id, slot: s, o, S: o.row ? r.width / 2 : r.width / 2 / 1.69, cx: r.left + r.width / 2, cy: r.top + scrollY + r.height / 2 };
    });
  }
  const m4 = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    qs = new THREE.Quaternion(),
    P = new THREE.Vector3(),
    Z = new THREE.Vector3(),
    B3 = new THREE.Matrix4(),
    axis = new THREE.Vector3(0.6, 0.7, 0.4).normalize();
  function pose(s) {
    const [y, x] = hook.pose[s.id] || [s.id === "hero" ? -0.3 : 0.5, -TILT],
      c = cos(y),
      n = sin(y),
      e = cos(x),
      f = sin(x),
      m = [c, 0, -n, f * n, e, f * c, e * n, -f, e * c];
    B3.set(m[0], m[1], m[2], 0, m[3], m[4], m[5], 0, m[6], m[7], m[8], 0, 0, 0, 0, 1);
    return { m, q: new THREE.Quaternion().setFromRotationMatrix(B3), at: s.id in picked ? SPOT[s.id]?.(picked[s.id]) : null };
  }
  function burst(x, y, r) {
    for (let n = 0; n < mesh.count; n++) {
      const dx = sx[n] - x,
        dy = sy[n] - y,
        d = hypot(dx, dy);
      if (d > r) continue;
      const u = 1 - d / r,
        a = rnd(n + x) * 6.28;
      vel[n * 3] = (dx / (d + 8)) * u * 460 + cos(a) * 170;
      vel[n * 3 + 1] = 280 + rnd(n + 77) * 360 - (dy / (d + 8)) * u * 160;
      vel[n * 3 + 2] = 220;
      free[n] = 0.75 + rnd(n + 5) * 0.7;
    }
  }
  function frame(ms) {
    raf = 0;
    if (signal.aborted) return;
    const still = calm.matches,
      t = still ? 3 : ms / 1000,
      dt = min(0.04, last ? t - last : 0.016);
    last = t;
    const Hc = H + over * 2,
      y0 = max(0, scrollY - over),
      { A, B, edge, p } = where(st, H, narrow, still, doc),
      cur = p < 0.5 ? A : B;
    cv.style.transform = `translateY(${y0}px)`;
    for (const s of st) {
      const go = s === cur && (still || p < 0.04 || p > 0.96) && may(s.slot),
        b = hook.built[s.id] || 0;
      if (still && b !== +go) setTimeout(() => hook.wake(), 0);
      hook.built[s.id] = still ? +go : clamp(b + (go ? dt / 2.1 : -dt / 0.45));
      s.up = go;
    }
    if (cur !== before) {
      before = cur;
      off.fill(0);
      vel.fill(0);
      free.fill(0);
      rot.fill(0);
    }
    hook.now = cur.id;
    hook.steady = p < 0.04 || p > 0.96;
    const w = pose(cur),
      mx = mouse.x,
      my = mouse.y + scrollY,
      m = w.m,
      S = cur.S,
      col = mesh.instanceColor.array,
      b = hook.built[cur.id] || 0;
    mouse.on += (mouse.want - mouse.on) * 0.14;
    mesh.visible = b > 0;
    mesh.count = cur.o.list.length;
    mesh.geometry = cur.o.fine ? plain : rounded;
    // Now and then a block hops. Not in the portrait, where it would leave a hole in the face.
    if (!still && t > nextPop && b === 1 && !cur.o.row) {
      nextPop = t + 0.6 + rnd(t) * 1.2;
      const n = floor(rnd(t * 3) * mesh.count);
      if (free[n] <= 0) {
        vel[n * 3 + 1] = 330;
        free[n] = 0.62;
      }
    }
    if (mesh.visible)
      for (let n = 0; n < mesh.count; n++) {
        const N = mesh.count,
          i = n * 3;
        const c0 = cur.o.list[n],
          j1 = rnd(n + 1) * 2 - 1,
          j2 = rnd(n + 5000),
          h = clamp((b * 1.32 - (n / N) * 0.86 - j2 * 0.14) / 0.32),
          e = 1 - (1 - h) ** 3;
        let c = c0[3],
          spin = (1 - e) * (2 + j2 * 4) * (j1 > 0 ? 1 : -1),
          g = S * cur.o.v * min(1, h * 5);
        let x = cur.cx + (m[0] * c0[0] + m[1] * c0[1] + m[2] * c0[2]) * S,
          y = cur.cy - (m[3] * c0[0] + m[4] * c0[1] + m[5] * c0[2]) * S,
          z = (m[6] * c0[0] + m[7] * c0[1] + m[8] * c0[2]) * S;
        if (h < 1) {
          x += (1 - e) * j1 * S * 0.9;
          y += cur.up ? -(1 - e) * S * (0.9 + j2) : (1 - e) * S * (0.5 + j2 * 0.8);
        }
        if (h <= 0) g = 0.0001;
        if (free[n] > 0) {
          free[n] -= dt;
          vel[i + 1] -= 1500 * dt;
          for (let k = 0; k < 3; k++) off[i + k] += vel[i + k] * dt;
          rot[n] += dt * (4 + j2 * 6);
        } else if (off[i] || off[i + 1] || off[i + 2]) {
          const k = Math.exp(-dt * 8);
          for (let u = 0; u < 3; u++) {
            off[i + u] *= k;
            if (abs(off[i + u]) < 0.05) off[i + u] = 0;
          }
          rot[n] *= k;
        }
        x += off[i];
        y -= off[i + 1];
        z += off[i + 2];
        sx[n] = x;
        sy[n] = y;
        if (mouse.on > 0.01) {
          const dx = x - mx,
            dy = y - my,
            d = hypot(dx, dy),
            far = S * 0.42;
          if (d < far) {
            const k = (1 - d / far) ** 2 * mouse.on;
            x += (dx / (d + 1)) * k * 22;
            y += (dy / (d + 1)) * k * 22 - k * 8;
            spin += k * 0.6;
            z += k * 70;
          }
        }
        let pale = 0;
        if (c0[4] && !still && t % 3.7 < 0.13) c = [0.13, 0.14, 0.18];
        if (w.at) {
          const d = hypot(c0[0] - w.at[0], c0[1] - w.at[1], c0[2] - w.at[2]),
            keep = clamp((w.at[3] + 0.12 - d) / 0.12);
          pale = (1 - keep) * 0.42;
          if (keep > 0.5) {
            g *= 1.06 + 0.05 * sin(t * 4);
            z += S * 0.03;
          }
        }
        for (let k = 0; k < 3; k++) {
          const v = mix(c[k], 0.95, pale);
          col[i + k] = v <= 0.04 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        }
        P.set(x, Hc - (y - y0), z);
        Z.setScalar(g);
        q.copy(w.q);
        if (abs(spin) > 0.001 || rot[n]) {
          qs.setFromAxisAngle(axis, spin + rot[n]);
          q.multiply(qs);
        }
        m4.compose(P, q, Z);
        m4.toArray(mesh.instanceMatrix.array, n * 16);
      }
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    {
      const low = cur.o.low,
        cy = Hc - (cur.cy - low * cos(TILT) * S - y0),
        o = sun.shadow.camera,
        z = low * sin(TILT) * S;
      ground.visible = !cur.o.row && hook.steady;
      ground.position.set(cur.cx, cy, z);
      ground.scale.set(S * 5, S * 5, 1);
      sun.target.position.set(cur.cx, Hc - (cur.cy - y0), 0);
      sun.position.set(cur.cx - S * 1.6, Hc - (cur.cy - y0) + S * 3.4, S * 2.3);
      const f = S * 2.5;
      if (o.right !== f) {
        o.left = o.bottom = -f;
        o.right = o.top = f;
        o.near = 1;
        o.far = S * 9;
        o.updateProjectionMatrix();
        sun.shadow.normalBias = S * 0.012;
        sun.shadow.bias = -0.0006;
      }
    }
    crew(t, dt, p, A, B, y0, Hc, edge);
    ren.render(scene, cam);
    if (!still && !document.hidden) wake();
  }
  function crew(t, dt, p, A, B, y0, Hc, edge) {
    const s = p < 0.5 ? A : B,
      moving = p > 0.02 && p < 0.98,
      big = edge && !narrow,
      lane = narrow ? W - 13 : big ? gut * 0.42 : W / 2,
      spotOn = (s, a, o, i) => {
        const r = s.o.row ? 1.12 : 1.42,
          gx = s.o.row ? (i - 2) * (narrow ? 0.4 : 0.44) + sin(a) * 0.05 : cos(a) * r,
          gz = s.o.row ? 0.5 : sin(a) * r,
          y = s.o.low;
        o.x = s.cx + gx * s.S;
        o.y = s.cy - (y * cos(TILT) + sin(TILT) * -gz) * s.S - 2;
        if (s.o.row) o.y = s.cy + s.S + s.S * (narrow ? 0.3 : 0.26) * 2.35;
        o.z = gz * s.S * cos(TILT) + y * sin(TILT) * s.S + 4;
      };
    if (s.id === "factory" && (picked.factory || 0) !== lastPick) {
      lastPick = picked.factory || 0;
      team[lastPick].hop = 0.5;
    }
    if (hook.cheer) {
      hook.cheer = false;
      team.forEach((h) => {
        h.hop = 0.5;
      });
    }
    const working = (hook.built[s.id] || 0) > 0 && hook.built[s.id] < 1;
    for (const h of team) {
      const u = h.g.userData,
        a = {},
        b = {};
      h.wait -= dt;
      let walk = false,
        hit = false;
      if (!moving) {
        const d = h.to - h.a;
        if (abs(d) > 0.02) {
          walk = true;
          h.a += Math.sign(d) * min(abs(d), dt * 0.55);
          h.face = Math.sign(d) > 0 ? atan2(-sin(h.a), cos(h.a) * 0.6) : atan2(sin(h.a), -cos(h.a) * 0.6);
        } else {
          hit = working || (h.wait > 0 && h.i !== 0 && hook.built[s.id] === 1);
          const f = working ? atan2(-cos(h.a), -sin(h.a) + 0.2) : atan2(-cos(h.a), -sin(h.a) + 1.1);
          h.face += (f - h.face) * 0.1;
          if (h.wait <= 0) {
            h.to = PI * (0.1 + 0.2 * h.i + (rnd(t + h.i) - 0.5) * 0.12);
            h.wait = 2.4 + rnd(t * 2 + h.i) * 3;
          }
        }
      }
      spotOn(A, h.a, a, h.i);
      spotOn(B, h.a, b, h.i);
      const k = clamp(p * 1.4 - h.i * 0.1),
        v = ease(k),
        trip = ease(k / 0.14) * ease((1 - k) / 0.14),
        side = lane + (h.i - 2) * (narrow ? 1 : big ? 2 : 26),
        x = mix(mix(a.x, side, ease(k / 0.16)), b.x, ease((k - 0.84) / 0.16)),
        z = mix(a.z, b.z, v) + trip * 300;
      let y = mix(a.y, b.y, v);
      if (h.hop > 0) {
        h.hop -= dt;
        y -= sin((1 - h.hop / 0.5) * PI) * 26;
      }
      const size = mix(A.S, B.S, k) * (narrow ? 0.3 : 0.25) * (1 - trip * (narrow ? 0.6 : big ? 0.5 : 0.25)),
        step = walk ? sin(t * 11 + h.i) * 0.75 : 0,
        up = k > 0 && k < 1;
      h.x = x;
      h.y = y;
      h.size = size;
      h.g.visible = y - y0 > -80 && y - y0 < Hc + 120;
      h.g.position.set(x, Hc - (y - y0), z);
      h.g.scale.setScalar(size);
      h.g.rotation.set(TILT * 0.55, up ? sin(t * 2 + h.i) * 0.5 : h.face, up ? sin(t * 3 + h.i * 2) * 0.16 : 0);
      u.l.rotation.x = up ? sin(t * 8 + h.i) * 0.5 : step;
      u.r.rotation.x = up ? -sin(t * 8 + h.i) * 0.5 : -step;
      const carry = up || (walk && h.i % 2 === 1);
      u.cube.visible = carry;
      u.a.rotation.x = carry ? PI : -step * 0.8;
      u.b.rotation.x = carry ? PI : hit ? -1.7 - sin(t * 9 + h.i) * 0.8 : step * 0.8;
      u.head.rotation.y = hit || up ? 0 : sin(t * 0.8 + h.i * 2) * 0.35;
      u.head.position.y = 0.9 + abs(step) * 0.03;
    }
    if (talk) {
      say.style.transform = `translate(${round(max(12, min(W - say.offsetWidth - 12, talk.x - say.offsetWidth / 2)))}px,${round(talk.y - talk.size * 2.5 - say.offsetHeight)}px)`;
      if (t > talkEnd || moving) {
        talk = null;
        say.classList.remove("on");
      }
    }
  }
  function wake() {
    if (!raf && !signal.aborted) raf = requestAnimationFrame(frame);
  }
  hook.list.add(wake);
  const robotAt = (e) =>
    team.find(
      (h) => abs(h.x - e.clientX) < max(20, h.size * 0.9) && e.clientY + scrollY < h.y + 8 && e.clientY + scrollY > h.y - h.size * 2.2,
    );
  hook.taken = robotAt;
  let hold = null;
  for (const s of slots)
    s.addEventListener(
      "pointerdown",
      (e) => {
        hold = { x: e.clientX, y: e.clientY };
      },
      { signal },
    );
  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "mouse") {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.want = hold ? 0 : 1;
      }
      wake();
    },
    { passive: true, signal },
  );
  addEventListener(
    "pointerup",
    (e) => {
      if (!hold) return;
      if (hypot(e.clientX - hold.x, e.clientY - hold.y) < 6) {
        const h = robotAt(e);
        if (h) {
          h.hop = 0.5;
          talk = h;
          talkEnd = (calm.matches ? 3 : performance.now() / 1000) + 3.4;
          say.textContent = `${h.name}: ${h.line}`;
          say.classList.add("on");
        } else if (!calm.matches) burst(e.clientX, e.clientY + scrollY, 90);
      }
      hold = null;
      wake();
    },
    { signal },
  );
  addEventListener(
    "pointercancel",
    () => {
      hold = null;
    },
    { signal },
  );
  root.addEventListener(
    "pointerleave",
    () => {
      mouse.want = 0;
    },
    { signal },
  );
  const again = () => {
    if (signal.aborted) return;
    layout();
    wake();
  };
  addEventListener("scroll", wake, { passive: true, signal });
  addEventListener("resize", again, { signal });
  document.addEventListener(
    "visibilitychange",
    () => {
      last = 0;
      wake();
    },
    { signal },
  );
  calm.addEventListener("change", again, { signal });
  cv.addEventListener("webglcontextlost", fail, { signal });
  const size = new ResizeObserver(again);
  size.observe(main);
  document.fonts?.ready.then(again);
  again();
  signal.addEventListener("abort", () => {
    cancelAnimationFrame(raf);
    size.disconnect();
    scene.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
    rounded.dispose();
    plain.dispose();
    sun.shadow.map?.dispose();
    ren.dispose();
    ren.forceContextLoss();
  });
}
