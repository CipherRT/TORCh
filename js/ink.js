/* The Torch · the moving red figures (torch, book, pencil).
   Each .ink layer gets one WebGL canvas. The figure is a few thousand soft dots that melt into one shape; the cursor
   stirs a small fluid that pushes them, and knocks a few loose. Where the figure crosses a headline (data-ink-text),
   the letters show through in the page colour: the headline is drawn once into a texture and looked up in the shader,
   so there are no CSS filters or blend modes to slow the page down.
   Without WebGL the page simply has no figures. Add #fps to the address to see the frame rate. */
{
const layers = [...document.querySelectorAll(".ink")];
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const html = document.documentElement;
const MAX_LOOSE = 10;    // drops out at once, per figure
let level = 0;           // goes up when the device can't keep up: less detail, then fewer frames at rest

/* ---------- the shapes, as dots ---------- */
function shape(name) {
 const [W, H] = { torch: [200, 400], book: [400, 280], pencil: [400, 330] }[name];
 const c = document.createElement("canvas"); c.width = W; c.height = H;
 const g = c.getContext("2d", { willReadFrequently: true });
 const poly = a => { g.beginPath(); a.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); };
 if (name === "torch") {
  g.fill(new Path2D("M100 6C134 66 190 112 178 184C170 228 140 250 100 250C60 250 26 222 24 174C22 134 58 118 64 74C80 92 88 104 90 118C110 86 108 44 100 6Z"));
  g.globalCompositeOperation = "destination-out";
  g.fill(new Path2D("M102 238C76 238 62 220 66 196C70 176 94 164 97 136C120 164 138 180 138 204C138 226 122 238 102 238Z"));
  g.globalCompositeOperation = "source-over";
  poly([[34, 262], [166, 262], [150, 294], [50, 294]]); poly([[66, 304], [134, 304], [113, 398], [87, 398]]);
 } else if (name === "book") {
  g.fill(new Path2D("M194 46C150 14 70 14 8 34V236C70 216 150 220 194 250Z")); g.fill(new Path2D("M206 46C250 14 330 14 392 34V236C330 216 250 220 206 250Z"));
  g.globalCompositeOperation = "destination-out"; g.lineWidth = 9; g.lineCap = "round";
  [80, 112, 144, 176].forEach(y => { g.beginPath(); g.moveTo(40, y - 14); g.quadraticCurveTo(110, y - 24, 166, y); g.stroke(); g.beginPath(); g.moveTo(360, y - 14); g.quadraticCurveTo(290, y - 24, 234, y); g.stroke(); });
 } else {
  g.translate(200, 165); g.rotate(-0.62);
  poly([[-215, 0], [-150, -36], [-150, 36]]); g.fillRect(-140, -36, 240, 20); g.fillRect(-140, -10, 240, 20); g.fillRect(-140, 16, 240, 20);
  g.fillRect(110, -36, 24, 72); g.beginPath(); g.arc(146, 0, 36, -Math.PI / 2, Math.PI / 2); g.fill();
 }
 const d = g.getImageData(0, 0, W, H).data, st = name === "torch" ? 3.1 : 3.4, pts = [];
 let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
 for (let y = st / 2; y < H; y += st) for (let x = st / 2; x < W; x += st) {
  const px = x + (rnd() - 0.5) * st * 0.9, py = y + (rnd() - 0.5) * st * 0.9;
  if (d[((py | 0) * W + (px | 0)) * 4 + 3] > 128) pts.push({ x: px, y: py, s: rnd() * 6.28, k: 0.75 + rnd() * 0.5 });
 }
 return { w: W, h: H, st, pts };
}

/* ---------- a small fluid: a coarse grid of speeds that swirls, spreads and dies down ---------- */
function fluid(W, H, c) {
 const nx = Math.ceil(W / c) + 2, ny = Math.ceil(H / c) + 2, F = () => new Float32Array(nx * ny);
 let u = F(), v = F(), u2 = F(), v2 = F(), p = F(), p2 = F(); const dv = F();
 const at = (a, x, y) => {
  x = Math.max(0, Math.min(nx - 1.001, x)); y = Math.max(0, Math.min(ny - 1.001, y));
  const i = x | 0, j = y | 0, fx = x - i, fy = y - j, k = j * nx + i;
  return (a[k] * (1 - fx) + a[k + 1] * fx) * (1 - fy) + (a[k + nx] * (1 - fx) + a[k + nx + 1] * fx) * fy;
 };
 return {
  get(x, y, o) { o[0] = at(u, x / c, y / c); o[1] = at(v, x / c, y / c); },
  splat(x, y, R, fn) {
   const r = R * 2.2, i0 = Math.max(1, Math.floor((x - r) / c)), i1 = Math.min(nx - 2, Math.ceil((x + r) / c)), j0 = Math.max(1, Math.floor((y - r) / c)), j1 = Math.min(ny - 2, Math.ceil((y + r) / c));
   for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = i * c - x, dy = j * c - y, g = Math.exp(-(dx * dx + dy * dy) / (R * R)), k = j * nx + i, q = fn(dx, dy, u[k], v[k]); u[k] += q[0] * g; v[k] += q[1] * g; }
  },
  step(dt) {
   const fade = Math.exp(-1.9 * dt), s = dt / c;
   for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i, x = i - u[k] * s, y = j - v[k] * s; u2[k] = at(u, x, y) * fade; v2[k] = at(v, x, y) * fade; }
   [u, u2] = [u2, u]; [v, v2] = [v2, v];
   for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; dv[k] = (u[k + 1] - u[k - 1] + v[k + nx] - v[k - nx]) / 2; }
   for (let n = 0; n < 10; n++) { for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; p2[k] = (p[k - 1] + p[k + 1] + p[k - nx] + p[k + nx] - dv[k]) / 4; } [p, p2] = [p2, p]; }
   for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; u[k] -= (p[k + 1] - p[k - 1]) / 2; v[k] -= (p[k + nx] - p[k - nx]) / 2; }
  }
 };
}

/* ---------- WebGL: dots add up in a small texture; a second pass cuts them to a sharp edge and colours them ---------- */
const DOTS_V = "attribute vec4 p;uniform vec2 r;varying float a;void main(){vec2 c=p.xy/r*2.-1.;gl_Position=vec4(c.x,-c.y,0.,1.);gl_PointSize=p.z*2.;a=p.w;}";
const DOTS_F = "precision mediump float;varying float a;void main(){vec2 d=gl_PointCoord*2.-1.;float q=dot(d,d);if(q>1.)discard;gl_FragColor=vec4(a*exp(-4.*q)*(1.-q));}";
const CUT_V = "attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
const CUT_F = "precision mediump float;uniform sampler2D t,m;uniform vec3 ink,over;varying vec2 u;void main(){float v=smoothstep(.43,.49,texture2D(t,u).r);gl_FragColor=vec4(mix(ink,over,texture2D(m,u).a)*v,v);}";
function painter(cv) {
 const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
 if (!gl) return null;
 const prog = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); }); gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); return p; };
 const dots = prog(DOTS_V, DOTS_F), cut = prog(CUT_V, CUT_F), at = (p, n) => gl.getUniformLocation(p, n);
 const uR = at(dots, "r"), uInk = at(cut, "ink"), uOver = at(cut, "over");
 const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); return t; };
 const field = tex(), mask = tex(), fb = gl.createFramebuffer(), pb = gl.createBuffer(), qb = gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
 gl.useProgram(cut); gl.uniform1i(at(cut, "t"), 0); gl.uniform1i(at(cut, "m"), 1);
 gl.enableVertexAttribArray(0); gl.clearColor(0, 0, 0, 0);
 let fw = 1, fh = 1;
 return {
  size(w, h, k) {   // k: texture pixels per page pixel
   fw = Math.max(1, Math.round(w * k)); fh = Math.max(1, Math.round(h * k));
   gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, field); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, fw, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
   gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, field, 0);
  },
  text(c) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, mask); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.ALPHA, gl.ALPHA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); },
  colours(ink, over) { gl.useProgram(cut); gl.uniform3fv(uInk, ink); gl.uniform3fv(uOver, over); },
  draw(data, n, box) {   // box: the part of the canvas that needs colouring, in canvas pixels from the bottom left
   gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, fw, fh); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT);
   gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(dots); gl.uniform2f(uR, fw, fh);
   gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.POINTS, 0, n);
   gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.clear(gl.COLOR_BUFFER_BIT);
   gl.enable(gl.SCISSOR_TEST); gl.scissor(...box); gl.useProgram(cut);
   gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
 };
}

/* ---------- a headline drawn on a canvas, letter by letter where the browser put each one ---------- */
function letters(g, el, at) {
 const range = document.createRange(), walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
 nodes.forEach(n => {
  if (!n.data.trim()) return;
  const probe = document.createElement("span"); probe.style.cssText = "display:inline-block;width:0;height:0;margin:0"; n.parentNode.insertBefore(probe, n);
  const base = probe.getBoundingClientRect().bottom - at.top; probe.remove();
  const cs = getComputedStyle(n.parentNode); g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  [...n.data].forEach((ch, i) => { if (!ch.trim()) return; range.setStart(n, i); range.setEnd(n, i + 1); g.fillText(ch, range.getBoundingClientRect().left - at.left, base); });
 });
}

/* ---------- one figure ---------- */
function figure(box) {
 const cv = document.createElement("canvas"), gl = painter(cv);
 if (!gl) return null;
 const name = box.dataset.ink, spot = box.querySelector(".ink-spot"), sh = shape(name), { pts, st } = sh, torch = name === "torch", N = pts.length;
 const words = [...box.parentElement.querySelectorAll("[data-ink-text]")];
 const off = new Float32Array(N * 2), mode = new Uint8Array(N), ball = new Float32Array(N * 6), buf = new Float32Array(N * 4);   // mode: 0 in place, 1 loose, 2 growing back
 const fl = fluid(sh.w + 140, sh.h + 140, 11), EDGE = -70, o = [0, 0];
 let geo = null, ptr = null, last = null, puff = null, loose = 0, lean = 0, lv = 0, then = 0, shed = 0, floor = 0;
 box.append(cv);

 const rgb = c => (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(n => n / 255);
 const f = {
  box, on: false, busy: -9,
  size() {
   const W = box.clientWidth, H = box.clientHeight;
   if (!W || !H || !spot.offsetWidth) { geo = null; return; }
   const k = Math.min(level ? 1 : 1.5, devicePixelRatio || 1), t = level ? 0.45 : 0.6;
   cv.width = Math.round(W * k); cv.height = Math.round(H * k);
   const z = Math.min(spot.offsetWidth / sh.w, spot.offsetHeight / sh.h) * 0.94;
   geo = { W, H, k, t, z, ox: spot.offsetLeft + (spot.offsetWidth - sh.w * z) / 2, oy: spot.offsetTop + (spot.offsetHeight - sh.h * z) / 2 };
   floor = (H - geo.oy) / z - 6; ptr = last = null;
   gl.size(W, H, t); f.words(); f.theme();
  },
  words() {
   if (!geo) return;
   const c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height;
   const g = c.getContext("2d"), at = cv.getBoundingClientRect(); g.scale(geo.k, geo.k);
   words.forEach(el => letters(g, el, at));
   gl.text(c);
  },
  theme() { const cs = getComputedStyle(spot); gl.colours(rgb(cs.color), rgb(cs.backgroundColor)); },
  point(e) {
   if (!geo) return;
   const r = cv.getBoundingClientRect(); ptr = { x: (e.clientX - r.left - geo.ox) / geo.z, y: (e.clientY - r.top - geo.oy) / geo.z };
   if (e.type === "pointerdown") puff = { ...ptr };
  },
  leave() { ptr = last = null; },
  // something cold hit the fire (js/snow.js): the flame jumps. x and y are in the section's own pixels
  flare(x, y, n) { if (geo && !calm.matches) { f.busy = then; const p = Math.min(420, 90 + n * 3); fl.splat((x - geo.ox) / geo.z - EDGE, (y - geo.oy) / geo.z - EDGE, 30, dx => [dx * p / 60, -p]); } },
  // the loose fire bits, in the section's own pixels; where touch() says one is in snow it slows down and burns out sooner
  embers(touch) {
   if (geo && loose) for (let i = 0; i < N; i++) if (mode[i] === 1) {
    const j = i * 6, left = 1 - ball[j + 4] / ball[j + 5];
    if (touch(geo.ox + ball[j] * geo.z, geo.oy + ball[j + 1] * geo.z, (6.5 + (i % 7) * 1.3) * geo.z * 0.6 * Math.min(1, left * 3.2))) { ball[j + 2] *= 0.8; ball[j + 3] *= 0.72; ball[j + 4] += 0.012; }
   }
  },
  frame(t) {
   if (!geo) return;
   let dt = Math.min(0.06, Math.max(0.001, t - then)); then = t;
   if (!calm.matches) {
    const n = Math.ceil(dt / 0.02), a = last, b = ptr;
    for (let i = 1; i <= n; i++) { if (a && b) ptr = { x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n }; sim(dt / n, t); }
   }
   paint(t);
  }
 };

 // one dot breaks off, falls, bounces on the floor, and later grows back in its place
 function knock(i, vx, vy) {
  if (mode[i] || loose >= MAX_LOOSE) return;
  const p = pts[i], j = i * 6, r = Math.random; mode[i] = 1; loose++;
  ball[j] = p.x + off[i * 2]; ball[j + 1] = p.y + off[i * 2 + 1]; ball[j + 2] = vx + (r() - 0.5) * 150; ball[j + 3] = vy - 40 - r() * 110; ball[j + 4] = 0; ball[j + 5] = 1.5 + r() * 1.9;
 }
 function drop(at, R, n, push) {
  for (let k = 0; n && k < 400; k++) { const i = Math.random() * N | 0, p = pts[i]; if (!mode[i] && Math.hypot(p.x + off[i * 2] - at.x, p.y + off[i * 2 + 1] - at.y) < R) { knock(i, ...push(p)); n--; } }
 }
 // lengths are in the drawing's own units (the torch is 200 x 400)
 function sim(dt, t) {
  let hit = null; const P = ptr;
  if (P) {
   const L = last || P, dx = P.x - L.x, dy = P.y - L.y, len = Math.hypot(dx, dy);
   let vx = dx / dt, vy = dy / dt; const sp = Math.hypot(vx, vy), cap = Math.min(1, 1100 / (sp || 1)); vx *= cap; vy *= cap;
   if (len > 0.05 && P.x > -90 && P.y > -90 && P.x < sh.w + 90 && P.y < sh.h + 90) {
    f.busy = t;
    const R = torch ? 25 : 30, n = Math.min(24, Math.max(1, Math.ceil(len / (R * 0.6)))), a = 0.8 / Math.sqrt(n);
    if (sp > 140) hit = { x: P.x, y: P.y };
    for (let i = 1; i <= n; i++) fl.splat(L.x + dx * i / n - EDGE, L.y + dy * i / n - EDGE, R, (_x, _y, u, v) => [(vx - u) * a, (vy - v) * a]);
    if (hit && t - shed > 0.09) { shed = t; drop(hit, R, 1, () => [vx * (0.1 + Math.random() * 0.28), vy * (0.1 + Math.random() * 0.28)]); }
   }
   last = { x: P.x, y: P.y };
  }
  if (puff) { const b = puff; puff = null; f.busy = t; fl.splat(b.x - EDGE, b.y - EDGE, 34, (dx, dy) => [dx * 26, dy * 26]); drop(b, 46, 4, p => [(p.x - b.x) * 6, (p.y - b.y) * 6]); }
  const stirred = t - f.busy < 3;
  if (stirred) fl.step(dt);
  if (torch) {   // the flame leans toward the cursor
   const near = P ? Math.exp(-(((P.x - 100) / 130) ** 2) - (((P.y - 110) / 170) ** 2)) : 0, aim = P ? Math.max(-34, Math.min(34, (P.x - 100) * 0.42)) * near : 0;
   lv += ((aim - lean) * 34 - lv * 5.2) * dt; lean += lv * dt;
  }
  if (!stirred && !loose && t - f.busy > 6) return;
  for (let i = 0; i < N; i++) {
   if (mode[i] === 1) {
    const j = i * 6, b = ball; b[j + 4] += dt;
    if (b[j + 4] >= b[j + 5]) { mode[i] = 2; loose--; b[j + 4] = 0; off[i * 2] = off[i * 2 + 1] = 0; continue; }
    fl.get(b[j] - EDGE, b[j + 1] - EDGE, o); b[j + 2] += o[0] * 2.2 * dt; b[j + 3] += (430 + o[1] * 2.2) * dt; b[j] += b[j + 2] * dt; b[j + 1] += b[j + 3] * dt;
    if (b[j + 1] > floor) { b[j + 1] = floor; b[j + 3] *= -0.48; b[j + 2] *= 0.78; if (b[j + 3] > -22) b[j + 3] = 0; }
    continue;
   }
   if (mode[i] === 2 && (ball[i * 6 + 4] += dt) > 0.7) mode[i] = 0;
   const p = pts[i], j = i * 2, fire = torch && p.y < 256, grip = fire ? 0.55 + 0.6 * (256 - p.y) / 256 : torch ? 0.1 : 0.75;
   fl.get(p.x + off[j] - EDGE, p.y + off[j + 1] - EDGE, o);
   const m = Math.hypot(off[j], off[j + 1]), back = 1 - Math.exp(-(fire ? 2.6 : 4.4) * (1 + (m / 60) ** 2) * dt);
   off[j] += o[0] * grip * p.k * dt - off[j] * back; off[j + 1] += o[1] * grip * p.k * dt - off[j + 1] * back;
  }
 }
 function paint(t) {
  const { W, H, k, t: q, z, ox, oy } = geo; let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let i = 0; i < N; i++) {
   const p = pts[i], j = i * 4; let x = p.x, y = p.y, r, a;
   if (mode[i] === 1) {
    const l = ball[i * 6 + 4] / ball[i * 6 + 5];
    x = ball[i * 6]; y = ball[i * 6 + 1]; r = (6.5 + (i % 7) * 1.3) * z * Math.min(1, (1 - l) * 3.2); a = 1.6;
   } else {
    const grow = mode[i] === 2 ? Math.min(1, ball[i * 6 + 4] / 0.7) : 1, dx = off[i * 2], dy = off[i * 2 + 1];
    if (torch && y < 256) {
     const u = (256 - y) / 256, b = u * u;
     x += Math.sin(y * 0.034 + t * 3.1) * 15 * b + Math.sin(y * 0.075 + t * 5.3 + 1) * 6 * u + lean * b;
     y += Math.sin(t * 2.3 + x * 0.05) * 9 * b + Math.sin(t * 4 + p.s) * 2.4 * u;
    } else { x += Math.sin(t * 0.9 + p.s) * 1.1; y += Math.cos(t * 0.8 + p.s) * 1.1 + (name === "book" ? Math.sin(t * 1.1 + Math.abs(p.x - 200) * 0.013) * 5 : 0); }
    x += dx; y += dy; r = st * z * (2.35 + Math.min(1, Math.hypot(dx, dy) / 34) * 1.15) * grow; a = 0.31 * p.k;
   }
   x = ox + x * z; y = oy + y * z;
   buf[j] = x * q; buf[j + 1] = y * q; buf[j + 2] = Math.max(0.5, r * q); buf[j + 3] = a;
   if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const m = 24, L = Math.max(0, x0 - m), T = Math.max(0, y0 - m), Rr = Math.min(W, x1 + m), B = Math.min(H, y1 + m);
  gl.draw(buf, N, [Math.floor(L * k), Math.floor((H - B) * k), Math.max(0, Math.ceil((Rr - L) * k)), Math.max(0, Math.ceil((B - T) * k))]);
 }
 return f;
}

/* ---------- run only what is on screen ---------- */
const figs = layers.map(figure).filter(Boolean), fire = figs.find(f => f.box.dataset.ink === "torch");
window.TorchInk = { letters, flare: fire && fire.flare, embers: fire && fire.embers };
if (figs.length) {
 let raf = 0, n = 0, prev = 0, slow = 0;
 const asleep = () => html.classList.contains("reader-open") || !figs.some(f => f.on);
 function tick(ms) {
  raf = 0;
  if (asleep()) { prev = 0; return; }
  const t = ms / 1000, gap = prev ? ms - prev : 16; prev = ms; n++;
  // many slow frames in a row: draw less
  slow = gap > 24 && gap < 400 ? slow + 1 : Math.max(0, slow - 0.5);
  if (slow > 45 && level < 2) { level++; slow = 0; figs.forEach(f => f.size()); }
  const every = level > 1 ? 3 : 2;   // at rest the figures move slowly enough for half the frames
  figs.forEach(f => { if (f.on && (t - f.busy < 4 || n % every === 0)) f.frame(t); });
  if (!calm.matches) raf = requestAnimationFrame(tick);
 }
 const wake = () => { if (calm.matches) figs.forEach(f => f.frame(1.2)); else if (!raf) raf = requestAnimationFrame(tick); };
 const eye = new IntersectionObserver(es => { es.forEach(e => { const f = figs.find(q => q.box === e.target); f.on = e.isIntersecting; }); wake(); });
 const ro = new ResizeObserver(es => { es.forEach(e => figs.find(q => q.box === e.target).size()); wake(); });
 figs.forEach(f => { eye.observe(f.box); ro.observe(f.box); });
 const move = e => { if (!calm.matches) figs.forEach(f => { if (f.on) f.point(e); }); }, leave = () => figs.forEach(f => f.leave());
 document.addEventListener("pointermove", move, { passive: true });
 document.addEventListener("pointerdown", move, { passive: true });
 html.addEventListener("pointerleave", leave);
 ["pointerup", "pointercancel"].forEach(k => document.addEventListener(k, e => { if (e.pointerType !== "mouse") leave(); }));
 document.addEventListener("torch:theme", () => { figs.forEach(f => f.theme()); wake(); });
 calm.addEventListener("change", wake);
 new MutationObserver(wake).observe(html, { attributes: true, attributeFilter: ["class"] });
 // letters are measured again once the headline fonts are in
 Promise.all(['800 90px "Playfair Display"', 'italic 600 90px "Playfair Display"', '800 90px "Torch Numerals"'].map(x => document.fonts.load(x, "Torch 13").catch(() => {}))).then(() => { figs.forEach(f => f.words()); wake(); });
}

/* ---------- #fps: a small frame counter for testing ---------- */
if (/\bfps\b/.test(location.hash + location.search)) {
 const b = document.createElement("div"); b.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:99;background:#111;color:#fff;font:600 14px/1 monospace;padding:8px 10px;pointer-events:none"; document.body.append(b);
 let c = 0, worst = 0, at = performance.now(), before = at;
 const count = t => { c++; worst = Math.max(worst, t - before); before = t; if (t - at > 1000) { b.textContent = `${Math.round(c * 1000 / (t - at))} fps, slowest frame ${Math.round(worst)} ms, detail ${["full", "less", "least"][level]}`; c = worst = 0; at = t; } requestAnimationFrame(count); };
 requestAnimationFrame(count);
}
}
