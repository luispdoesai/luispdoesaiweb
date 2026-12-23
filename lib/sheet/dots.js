// The plans: each object as a line drawing made of dots. Scroll, and the dots pour down the page and draw the next one.
import { LOOK, SPOT, calm, clamp, hex, hook, picked, root, where } from "./kit";
import { FACE } from "./face";
import { DOT, OBJECT } from "./shaders";

const { sin, cos, min, max, round } = Math;
const MAX = 320; // most dots along one side of a drawing

/** Starts the drawing on `cv`. Everything stops when `signal` aborts. Throws if WebGL2 isn't available. */
export function dots({ cv, main, slots, signal, fail }) {
  const gl = cv.getContext("webgl2", { alpha: true, antialias: false });
  if (!gl) throw new Error("WebGL2 isn't available");
  const strength = {};
  let raf = 0;
  const wake = () => {
    if (!raf && !signal.aborted) raf = requestAnimationFrame(frame);
  };
  hook.list.add(wake);

  const make = (v, f) => {
    const p = gl.createProgram();
    for (const [k, s] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ]) {
      const h = gl.createShader(k);
      gl.shaderSource(h, s);
      gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    }
    gl.linkProgram(p);
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const n = gl.getActiveUniform(p, i).name;
      u[n.replace("[0]", "")] = gl.getUniformLocation(p, n);
    }
    return { p, u };
  };
  const obj = make(
      "#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}",
      OBJECT,
    ),
    dot = make(DOT, "#version 300 es\nprecision mediump float;in vec3 c;out vec4 o;void main(){o=vec4(c,1.);}");
  gl.bindVertexArray(gl.createVertexArray());
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const tex = (f) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, f);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    return t;
  };
  const face = tex(gl.LINEAR);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.R8,
    200,
    200,
    0,
    gl.RED,
    gl.UNSIGNED_BYTE,
    Uint8Array.from(atob(FACE), (c) => c.charCodeAt(0)),
  );
  const grid = [0, 1].map(() => {
    const t = tex(gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, MAX, MAX, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f };
  });
  let st = [],
    W = 0,
    H = 0,
    over = 0,
    dpr = 1,
    narrow = false,
    gut = 0,
    doc = 0;
  const boom = { x: 0, y: 0, v: 0 };
  const turn = {},
    mouse = { x: -999, y: -999, on: 0, want: 0 },
    light = [-0.9, 1.1],
    want = [-0.9, 1.1];
  function layout() {
    W = root.clientWidth;
    H = innerHeight;
    over = round(H * 0.14);
    dpr = min(devicePixelRatio || 1, 2);
    narrow = W <= 820;
    gut = min(84, max(20, W * 0.05));
    cv.width = round(W * dpr);
    cv.height = round((H + over * 2) * dpr);
    cv.style.width = `${W}px`;
    cv.style.height = `${H + over * 2}px`;
    doc = root.scrollHeight;
    st = slots.map((s) => {
      const r = s.getBoundingClientRect(),
        id = s.dataset.pic,
        cell = max(1, round((narrow ? 1.6 : 2) * dpr), Math.ceil((r.width * dpr) / MAX)),
        n = min(MAX, Math.floor((r.width * dpr) / cell)),
        pad = (r.width - (n * cell) / dpr) / 2;
      return {
        id,
        look: LOOK[id],
        ink: LOOK[id].slice(1, 4).flatMap(hex),
        x: r.left + pad,
        y: r.top + scrollY + pad,
        cell,
        n,
        cx: r.left + r.width / 2,
        cy: r.top + scrollY + r.height / 2,
        w: r.width,
      };
    });
  }
  function build(s, g, t) {
    const bot = s.look[0] === 11,
      portrait = s.id === "face", // faces forward and only turns a little
      d = (turn[s.id] ??= { yaw: 0, pitch: 0, v: 0, lx: 0, ly: 0 });
    if (bot || portrait) {
      d.lx = (d.lx || 0) + ((mouse.want ? clamp((mouse.x - s.cx) / W + 0.5) - 0.5 : 0) - (d.lx || 0)) * 0.08;
      d.ly = (d.ly || 0) + ((mouse.want ? clamp((mouse.y + scrollY - s.cy) / H + 0.5) - 0.5 : 0) - (d.ly || 0)) * 0.08;
    }
    const y = portrait
        ? d.yaw + (calm.matches ? -0.16 : sin(t * 0.4) * 0.14 + d.lx * 0.8)
        : d.yaw +
          (bot ? (calm.matches ? -0.3 : -0.3 + sin(t * 0.5) * 0.16) + d.lx * 1.5 : calm.matches ? 0.5 : 0.45 + sin(t * 0.35) * 0.4) +
          (s.cy - scrollY - H / 2) * -0.0016,
      x = -((portrait ? 0.04 + d.ly * 0.4 : bot ? 0.3 + d.ly * 0.7 : 0.36) + d.pitch),
      c = cos(y),
      n = sin(y),
      e = cos(x),
      f = sin(x),
      at = SPOT[s.id]?.(picked[s.id] || 0),
      k = at ? (strength[s.id] = (strength[s.id] || 0) + (1 - (strength[s.id] || 0)) * 0.06) : 0;
    hook.pose[s.id] = [y, x];
    if (!d.hold) {
      d.yaw += d.v;
      d.v *= 0.94;
      d.pitch *= 0.97;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, g.f);
    gl.viewport(0, 0, s.n, s.n);
    gl.useProgram(obj.p);
    gl.bindTexture(gl.TEXTURE_2D, face);
    const u = obj.u;
    gl.uniform1f(u.uG, s.n);
    gl.uniform1f(u.uT, 0);
    gl.uniform1f(u.uBuilt, hook.built[s.id] || 0);
    gl.uniform1i(u.uA, s.look[0]);
    gl.uniform1f(u.uVert, s.look[4]);
    gl.uniform2f(u.uL, ...light);
    gl.uniform1f(u.uSel, calm.matches && at ? 1 : k);
    gl.uniform4f(u.uAt, ...(at || [0, 0, 0, 9]));
    gl.uniformMatrix3fv(u.uM, false, [c, 0, -n, f * n, e, f * c, e * n, -f, e * c]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function pour(s, o, end, p, t, y0, edge, g) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.useProgram(dot.p);
    gl.bindTexture(gl.TEXTURE_2D, g.t);
    const u = dot.u,
      big = edge && !narrow,
      lane = narrow ? W - 14 : big ? gut * 0.42 : W / 2,
      wide = narrow ? 9 : big ? gut * 0.26 : 34;
    gl.uniform1i(u.uN, s.n);
    gl.uniform1i(u.uEnd, end);
    gl.uniform2f(u.uFrom, round(s.x * dpr), round((s.y - y0) * dpr));
    gl.uniform2f(u.uOther, o.cx * dpr, (o.cy - y0) * dpr);
    gl.uniform2f(u.uView, cv.width, cv.height);
    gl.uniform2f(u.uMouse, mouse.x * dpr, (mouse.y + scrollY - y0) * dpr);
    gl.uniform1f(u.uCell, s.cell);
    gl.uniform1f(u.uSpan, o.w * 0.7 * dpr);
    gl.uniform1f(u.uP, p);
    gl.uniform1f(u.uLane, lane * dpr);
    gl.uniform1f(u.uWide, wide * dpr);
    gl.uniform1f(u.uTime, t);
    gl.uniform1f(u.uPush, mouse.on);
    gl.uniform1f(u.uEdge, edge ? 1 : 0);
    gl.uniform1f(u.uDpr, dpr);
    gl.uniform2f(u.uBoom, boom.x * dpr, (boom.y - y0) * dpr);
    gl.uniform1f(u.uBang, boom.v);
    gl.uniform3fv(u.uC, s.ink);
    gl.drawArrays(gl.POINTS, 0, s.n * s.n);
  }
  function frame(ms) {
    raf = 0;
    if (signal.aborted) return;
    const t = calm.matches ? 3 : ms / 1000,
      y0 = max(0, scrollY - over),
      { A, B, edge, p } = where(st, H, narrow, calm.matches, doc);
    cv.style.transform = `translateY(${y0}px)`;
    mouse.on += (mouse.want - mouse.on) * 0.12;
    boom.v *= 0.93;
    for (const i of [0, 1]) light[i] += (want[i] - light[i]) * 0.07;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const show = (s) => s.cy + s.w > y0 && s.cy - s.w < y0 + H + over * 2;
    if (calm.matches) {
      for (const s of st)
        if (show(s)) {
          build(s, grid[0], t);
          pour(s, s, 0, 0, t, y0, false, grid[0]);
        }
      return;
    }
    if (p < 1) {
      build(A, grid[0], t);
      pour(A, B, 0, p, t, y0, edge, grid[0]);
    }
    if (p > 0) {
      build(B, grid[1], t);
      pour(B, A, 1, p, t, y0, edge, grid[1]);
    }
    if (!document.hidden) wake();
  }
  let hold = null;
  for (const s of slots) {
    const id = s.dataset.pic;
    s.addEventListener(
      "pointerdown",
      (e) => {
        const d = (turn[id] ??= { yaw: 0, pitch: 0, v: 0 });
        hold = { s, d, x: e.clientX, y: e.clientY, yaw: d.yaw, pitch: d.pitch };
        d.hold = true;
        s.classList.add("drag");
        try {
          s.setPointerCapture(e.pointerId);
        } catch {
          /* the pointer may already be gone */
        }
      },
      { signal },
    );
  }
  addEventListener(
    "pointermove",
    (e) => {
      if (hold) {
        const n = hold.yaw + (e.clientX - hold.x) * -0.009;
        hold.d.v = (n - hold.d.yaw) * 0.6;
        hold.d.yaw = n;
        hold.d.pitch = max(-0.9, min(0.9, hold.pitch + (e.clientY - hold.y) * 0.006));
        mouse.want = 0;
      } else if (e.pointerType === "mouse") {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.want = e.target.closest?.(".slot") ? 0.55 : 1;
        want[0] = (e.clientX / innerWidth) * 2.6 - 1.4;
        want[1] = 1.3 - (e.clientY / innerHeight) * 1.5;
      }
      wake();
    },
    { signal },
  );
  for (const n of ["pointerup", "pointercancel"])
    addEventListener(
      n,
      (e) => {
        if (hold && n === "pointerup" && !calm.matches && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) < 5 && !hook.taken?.(e))
          Object.assign(boom, { x: e.clientX, y: e.clientY + scrollY, v: 1 });
        if (hold) {
          hold.d.hold = false;
          hold.s.classList.remove("drag");
        }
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
  document.addEventListener("visibilitychange", wake, { signal });
  calm.addEventListener("change", again, { signal });
  cv.addEventListener("webglcontextlost", fail, { signal });
  const size = new ResizeObserver(again);
  size.observe(main);
  document.fonts?.ready.then(again);
  again();
  signal.addEventListener("abort", () => {
    cancelAnimationFrame(raf);
    size.disconnect();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  });
}
