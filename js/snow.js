/* The Torch · Christmas snow for the top of the page. Runs only while <html data-season="christmas"> is set (see index.html).
   Flakes fall and pile up on the headline, the line under the masthead and the ground, and melt at the torch;
   fire bits knocked off the torch (js/ink.js) melt holes in it.
   The cursor brushes loose snow away. Press and hold to pack a snowball, let go to throw or place it: packed snow keeps its shape.
   Two balls on top of each other become a snowman, a third makes it taller, a fourth is too heavy and it falls down.
   Lying snow is a grid of small cells (0 empty, 1 loose, 2 packed) that only does work where something moves;
   WebGL rounds the grid into smooth snow. Without WebGL there is no snow, and with reduced motion it lies still. */
if (document.documentElement.dataset.season === "christmas") {
const html = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)");
const rnd = Math.random, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- how hard it snows: the button under the greeting goes through these ---------- */
const FALLS = [{ say: "More snow", n: 1, v: 1, wind: 5, deep: 1 }, { say: "Even more snow", n: 2.6, v: 1.25, wind: 16, deep: 1.7 }, { say: "Less snow", n: 6.5, v: 1.7, wind: 60, deep: 2.6 }];
let fall = FALLS[0]; const fill = [];

/* one section of the page with snow in it: the top (with the flame) and "Write for us" */
function snowfall(host) {
const top = host.id === "top", cv = document.createElement("canvas"), gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
if (!gl) return;
cv.className = "snow"; cv.setAttribute("aria-hidden", "true"); host.querySelector(".ink").after(cv);
/* ---------- drawing ---------- */
const prog = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); }); gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); return p; };
// lying snow: cream like old paper, a little grey-green inside, cream again at the ground where it meets the next section
const LIE = prog("attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}",
 "precision mediump float;uniform sampler2D t;uniform vec2 c;varying vec2 u;void main(){vec2 w=u-vec2(0.,.6*c.y);float d=texture2D(t,w).r,v=smoothstep(.26,.42,d);if(v<=0.)discard;float in_=texture2D(t,w-vec2(0.,2.2*c.y)).r;vec3 k=mix(vec3(.965,.925,.82),vec3(.70,.75,.70),in_*.62*smoothstep(1.,1.-7.*c.y,u.y));gl_FragColor=vec4(k*v,v);}");
// flakes, crumbs and steam are soft dots (w up to 1 is how solid they are), w below 0 is a drop of water, below -1 is slush, w of 2 is a snowball
const DOT = prog("attribute vec4 p;uniform vec3 r;varying float a;void main(){gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);gl_PointSize=max(1.5,p.z*2.*r.z);a=p.w;}",
 "precision mediump float;varying float a;void main(){vec2 d=gl_PointCoord*2.-1.;float q=length(d);if(q>1.)discard;if(a>1.5){float v=smoothstep(1.,.92,q);gl_FragColor=vec4(mix(vec3(.965,.925,.82),vec3(.64,.69,.64),smoothstep(-.3,1.3,d.y+d.x*.3))*v,v);}else if(a<-1.){float v=(-a-1.)*smoothstep(1.,.25,q);gl_FragColor=vec4(vec3(.62,.76,.76)*v,v);}else if(a<0.){float v=-a*smoothstep(1.,.6,q);gl_FragColor=vec4(mix(vec3(.45,.72,.93),vec3(.93,.98,1.),smoothstep(.55,.1,length(d+vec2(.3,.35))))*v,v);}else{float v=a*smoothstep(1.,.35,q);gl_FragColor=vec4(vec3(.965,.925,.82)*v,v);}}");
const uCell = gl.getUniformLocation(LIE, "c"), uSize = gl.getUniformLocation(DOT, "r"), quad = gl.createBuffer(), dotBuf = gl.createBuffer(), tex = gl.createTexture();
gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
[gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
gl.enableVertexAttribArray(0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);

const flakes = [], crumbs = [], steam = [], balls = [], thaw = [], water = [];   // in the air
let hand = null, ptr = null, last = null;                 // the ball being held, and the cursor

/* ---------- the grid ---------- */
let W = 0, H = 0, C = 4, nx = 0, ny = 0, k = 1, g, solid, soft, inList, list = [], fresh = true, ruleY = 0, heat = null, loosePacked = new Set();
const free = i => i < nx * ny && !g[i] && !solid[i];
const wake = i => { if (i < 0 || i >= nx * ny) return; if (g[i] === 1 && !inList[i]) { inList[i] = 1; list.push(i); } else if (g[i] === 2) loosePacked.add(i); };
function put(i, v) {   // also keeps "soft", the blurred copy that is drawn
 const was = g[i] ? 1 : 0, now = v ? 1 : 0, x = i % nx, y = i / nx | 0; g[i] = v;
 if (was !== now) { fresh = true; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const X = x + a, Y = y + b; if (X >= 0 && X < nx && Y >= 0 && Y < ny) soft[Y * nx + X] += (now - was) * 15 * (a ? 1 : 2) * (b ? 1 : 2); } }
 if (now) wake(i); else { const up = i - nx; if (x) wake(up - 1); wake(up); if (x < nx - 1) wake(up + 1); if (x) wake(i - 1); if (x < nx - 1) wake(i + 1); }
}
function settle() {
 const now = list; list = []; now.sort((a, b) => b - a);
 for (const i of now) {
  inList[i] = 0; if (g[i] !== 1) continue;
  const x = i % nx, d = i + nx; let to = -1;
  if (free(d)) to = d;
  else if (d < nx * ny) for (let n = 0, s = rnd() < 0.5 ? -1 : 1; n < 2; n++, s = -s) if (x + s >= 0 && x + s < nx && free(i + s) && free(d + s) && (free(d + nx + s) || rnd() < 0.02)) { to = d + s; break; }   // piles stay fairly steep
  if (to >= 0) { put(i, 0); put(to, 1); }
 }
 // packed snow holds together; a piece with nothing under it or beside it crumbles
 let n = 0;
 for (const i of loosePacked) {
  loosePacked.delete(i); if (g[i] !== 2) continue; if (n++ > 2) { loosePacked.add(i); break; }
  const seen = new Set([i]), todo = [i]; let held = false;
  while (todo.length && !held) {
   const q = todo.pop(), x = q % nx, d = q + nx;
   if (d >= nx * ny || solid[d] || g[d] === 1 || (x && solid[q - 1]) || (x < nx - 1 && solid[q + 1])) held = true;
   for (const z of [q - nx, d, x ? q - 1 : -1, x < nx - 1 ? q + 1 : -1]) if (z >= 0 && z < nx * ny && g[z] === 2 && !seen.has(z)) { seen.add(z); todo.push(z); }
  }
  if (!held) seen.forEach(q => { g[q] = 1; wake(q); });
  else seen.forEach(q => loosePacked.delete(q));
 }
}
const cell = (x, y) => clamp(y / C | 0, 0, ny - 1) * nx + clamp(x / C | 0, 0, nx - 1);
const blocked = (x, y) => y >= H - 1 || (x >= 0 && x < W && y >= 0 && (g[cell(x, y)] || solid[cell(x, y)]));
const hot = (x, y, r) => heat && ((x - heat.x) / heat.rx) ** 2 + ((y - heat.y) / heat.ry) ** 2 < r * r;
const RING = []; for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) RING.push([x, y, x * x + y * y]); RING.sort((a, b) => a[2] - b[2]);

function build() {
 const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
 W = w; H = h; C = w < 700 ? 3 : 4; nx = Math.ceil(W / C); ny = Math.ceil(H / C);
 k = Math.min(1.25, devicePixelRatio || 1); cv.width = Math.round(W * k); cv.height = Math.round(H * k);
 const n = nx * ny; g = new Uint8Array(n); solid = new Uint8Array(n); soft = new Uint8Array(n); inList = new Uint8Array(n); list = []; loosePacked.clear(); [flakes, crumbs, steam, balls, thaw, water, placed].forEach(a => { a.length = 0; }); men.splice(0).forEach(m => m.s.remove()); hand = null;
 gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, nx, ny, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, soft);
 const at = host.getBoundingClientRect(), c = document.createElement("canvas"); c.width = nx; c.height = ny;
 const q = c.getContext("2d", { willReadFrequently: true }); q.scale(1 / C, 1 / C);
 window.TorchInk.letters(q, host.querySelector("[data-ink-text]"), at);
 const line = top && host.querySelector(".dateline").getBoundingClientRect(), y0 = top ? Math.round((line.bottom - 6 - at.top) / C) : -1; ruleY = (y0 + 2) * C;
 const d = q.getImageData(0, 0, nx, ny).data; for (let i = 0; i < n; i++) if (d[i * 4 + 3] > 190) solid[i] = 1;
 if (top) for (let x = Math.round((line.left - at.left) / C); x < (line.right - at.left) / C; x++) solid[y0 * nx + x] = 1;
 // where the flame is, from the same box js/ink.js draws it in
 const s = host.querySelector(".ink-spot"), z = Math.min(s.offsetWidth / 200, s.offsetHeight / 400) * 0.94;
 if (top) heat = { x: s.offsetLeft + s.offsetWidth / 2, y: s.offsetTop + s.offsetHeight / 2 + (150 - 200) * z, rx: 88 * z, ry: 138 * z, z };
 // it has been snowing for a while already
 const bump = x => Math.sin(x * C * 0.011 + 1) * 0.5 + Math.sin(x * C * 0.031) * 0.3 + Math.sin(x * C * 0.083 + 2) * 0.2;
 for (let x = 0; x < nx; x++) {
  let up = y0 + 1; while (up < ny && !solid[up * nx + x]) up++;
  if (up < ny) for (let j = 1; j <= Math.min(up, 3.4 + bump(x) * 1.8); j++) put((up - j) * nx + x, 1);
  for (let j = 1; j <= ((top ? 44 : 30) + bump(x) * 12) / C; j++) if (!solid[(ny - j) * nx + x]) put((ny - j) * nx + x, 1);
  if (top && solid[y0 * nx + x] && bump(x * 1.7) > -0.1) put((y0 - 1) * nx + x, 1);
 }
 // the trees have snow on them already, so only a little more settles there (2 in the map)
 if (window.TorchXmas) { q.clearRect(0, 0, W, H); window.TorchXmas.solid(q, host); const t = q.getImageData(0, 0, nx, ny).data; for (let i = 0; i < n; i++) if (t[i * 4 + 3] > 190 && !solid[i] && !g[i]) solid[i] = 2; }
 for (let j = 0; j < 200; j++) settle();
 for (let j = many(); j > 0; j--) flakes.push(flake(rnd() * H));
}

const many = () => calm.matches ? 0 : clamp(W * H / 9500, 45, 170) * fall.n | 0;
fill.push(() => { for (let j = many() - flakes.length; j > 0; j--) flakes.push(flake(-rnd() * H * 0.7)); });   // the extra ones come in from above; with less snow the spare ones just aren't replaced

/* ---------- things in the air ---------- */
const flake = y => ({ x: rnd() * W, y, r: 1.4 + rnd() * 1.9, v: 34 + rnd() * 46, s: rnd() * 6.28, far: rnd() < 0.35, rule: rnd() < 0.1, vx: 0, a: 1 });   // far flakes fall behind everything and never land
const puff = (x, y, n, r) => { for (; n > 0 && steam.length < 70; n--) steam.push({ x: x + (rnd() - 0.5) * r, y: y + (rnd() - 0.5) * r, l: 0, r: 5 + rnd() * 8 }); };
// melting: a bit of snow sags, shrinks and turns to water; some of it hangs as a drop, then falls
const drip = (x, y, vx, vy, r) => { if (water.length < 170) water.push({ x, y, vx, vy, r, l: 0, hang: vy ? 0 : 0.15 + rnd() * 0.45 }); };
const thawAt = (x, y) => { if (thaw.length < 420) thaw.push({ x: x + (rnd() - 0.5) * C, y: y + (rnd() - 0.5) * C, l: 0, s: 0.45 + rnd() * 0.5 }); if (rnd() < 0.2) drip(x, y + C, 0, 0, 1.6 + rnd() * 1.5); };
const thawCell = i => { put(i, 0); thawAt((i % nx + 0.5) * C, ((i / nx | 0) + 0.5) * C); };
const crumb = (x, y, vx, vy) => { if (crumbs.length < 700) crumbs.push({ x, y, vx, vy, r: C * (0.45 + rnd() * 0.35) }); };
function land(x, y, most) {   // one flake settles, unless the pile is deep enough
 const i = cell(x, y); if (!free(i)) return;
 let d = 0, j = i + nx; while (j < nx * ny && !g[j] && !solid[j] && d < 3) { j += nx; d++; } d = 0; while (j < nx * ny && g[j] && d <= most) { j += nx; d++; }
 if (j < nx * ny && solid[j] === 2) most = Math.min(most, 1);
 if (d < (j >= nx * ny - nx ? 64 * fall.deep / C : most)) { put(i, 1); for (let m = j >= nx * ny - nx && d < 7 ? 7 : rnd() * 2 | 0; m > 0; m--) { const q = i + (rnd() * 7 | 0) - 3; if (free(q)) put(q, 1); } }   // bare ground fills up again sooner
}
const size = n => C * Math.sqrt(n / Math.PI) * 1.08;
function splat(b) {
 const fast = Math.hypot(b.vx, b.vy) > 950, keep = fast ? b.n * 0.55 : b.n; let n = 0;
 const cx = clamp(b.x / C | 0, 0, nx - 1), cy = clamp(b.y / C | 0, 0, ny - 1);
 for (const [x, y] of RING) { if (n >= keep) break; const X = cx + x, Y = cy + y; if (X < 0 || X >= nx || Y < 0 || Y >= ny) continue; const i = Y * nx + X; if (!g[i] && !solid[i]) { put(i, 2); n++; } }
 if (!fast) stack({ x: b.x, y: b.y, r: size(b.n) });
 for (let j = fast ? b.n * 0.45 : 2; j > 0; j--) crumb(b.x, b.y - 2, (rnd() - 0.5) * 380 - b.vx * 0.12, -rnd() * 260 - Math.abs(b.vy) * 0.08);
}
/* a ball on top of another makes a snowman: a face for the top one, a scarf and arms below. Three hold; a fourth is too heavy. */
const placed = [], men = [];
function stack(b) {
 b.on = placed.findLast(q => !gone(q) && Math.abs(q.x - b.x) < q.r * 0.8 && q.y - b.y > (q.r + b.r) * 0.45 && q.y - b.y < (q.r + b.r) * 1.6);
 placed.push(b); if (placed.length > 60) placed.shift();
 const pile = tower(b); if (pile.length > 3) collapse(pile); else dress(b);
}
const tower = b => { const a = []; for (; b && !gone(b) && a.length < 9; b = b.on) a.push(b); return a; };
function collapse(pile) {   // it wobbles for a moment, then comes down as loose snow
 men.forEach(m => { if (pile.includes(m.spots[0])) m.s.classList.add("heavy"); });
 setTimeout(() => {
  pile.forEach((q, n) => {
   for (let y = Math.max(0, (q.y - q.r * 1.15) / C | 0); y <= Math.min(ny - 1, (q.y + q.r * 1.15) / C); y++) for (let x = Math.max(0, (q.x - q.r * 1.25) / C | 0); x <= Math.min(nx - 1, (q.x + q.r * 1.25) / C); x++) {
    const i = y * nx + x; if (!g[i] || solid[i]) continue;
    if (rnd() < 0.62 && crumbs.length < 690) { put(i, 0); crumb(x * C, y * C, (rnd() - 0.5) * 760, -rnd() * (90 + 50 * (pile.length - n))); } else { g[i] = 1; wake(i); }
   }
   const at = placed.indexOf(q); if (at >= 0) placed.splice(at, 1);
  });
  for (let i = men.length - 1; i >= 0; i--) if (men[i].spots.some(q => pile.includes(q))) men.splice(i, 1)[0].s.remove();
 }, 420);
}
function dress(b) {
 const body = b.on; if (!body) return;
 const under = men.findIndex(m => m.spots[0] === body);
 if (under >= 0) men.splice(under, 1)[0].s.remove();   // the old head becomes the body
 else if (men.some(m => tower(body).some(q => m.spots.includes(q)))) return;   // one face for each stack
 const s = document.createElement("div"), u = b.r, by = (body.y - b.y) / u, br = body.r / u; s.className = "snowman"; s.setAttribute("aria-hidden", "true");
 s.style.cssText = `left:${b.x}px;top:${b.y}px;width:${u * 8}px;height:${u * 8}px`;
 s.innerHTML = window.TorchArt.snowman({ x: (body.x - b.x) / u, y: by, r: br });
 cv.after(s); men.push({ s, spots: [b, body] });
}
const gone = q => { let n = 0; for (let a = 0; a < 8; a++) if (g[cell(q.x + Math.cos(a * 0.785) * q.r * 0.6, q.y + Math.sin(a * 0.785) * q.r * 0.6)]) n++; return n < 5; };
function check() {   // a snowman that was knocked down loses its things
 for (let i = men.length - 1; i >= 0; i--) if (men[i].spots.some(gone)) { const { s, spots: [head, body] } = men.splice(i, 1)[0]; s.remove(); if (gone(head) && !gone(body) && body.on && !gone(body.on)) dress(body); }
}
function melt(x, y, n) { puff(x, y, Math.min(14, n), 20 + n * 0.2); const R = size(n); for (let j = Math.min(90, n); j > 0; j--) { const a = rnd() * 6.28, q = Math.sqrt(rnd()) * R; thawAt(x + Math.cos(a) * q, y + Math.sin(a) * q); } for (let j = Math.min(16, n / 8); j > 0; j--) drip(x, y, (rnd() - 0.5) * 260, -60 - rnd() * 190, 1.8 + rnd() * 2); if (window.TorchInk.flare) window.TorchInk.flare(x, y, n); }

function burn(x, y, r) {
 const R = r + C * 1.6, L = Math.ceil(R / C); let n = 0;
 for (let b = -L; b <= L; b++) for (let a = -L; a <= L; a++) { const X = x + a * C, Y = y + b * C; if ((a * a + b * b) * C * C > R * R || X < 0 || X >= W || Y < 0 || Y >= H) continue; const i = cell(X, Y); if (g[i]) { n++; if (rnd() < 0.3) thawCell(i); } }
 if (n && rnd() < 0.7) puff(x, y - r, 1, r * 2);
 return n > 0;
}

function step(dt, t) {
 let vx = 0, vy = 0;
 if (ptr) { const L = last || ptr; vx = clamp((ptr.x - L.x) / dt, -2400, 2400); vy = clamp((ptr.y - L.y) / dt, -2400, 2400); last = { ...ptr }; }
 const speed = Math.hypot(vx, vy);
 for (let i = flakes.length - 1; i >= 0; i--) {
  const f = flakes[i]; let gone = false;
  if (ptr && speed > 60) { const d = Math.exp(-((f.x - ptr.x) ** 2 + (f.y - ptr.y) ** 2) / 9000); f.vx += vx * d * dt * 2.4; f.y += clamp(vy * d * dt * 0.25, -4, 4); }
  f.vx *= Math.exp(-1.4 * dt); f.x += (f.vx + Math.sin(t * 0.8 + f.s) * 14 + fall.wind) * dt; f.y += f.v * fall.v * dt;
  if (f.x < -8) f.x = W + 6; if (f.x > W + 8) f.x = -6;
  if (hot(f.x, f.y, 1.05)) { f.a -= dt * 3.2; f.y += f.v * dt * 0.6; if (f.a <= 0) { puff(f.x, f.y, 1, 2); gone = true; } }
  else if (!f.far && (f.y > ruleY || f.rule) && blocked(f.x, f.y + 2)) { land(f.x, f.y - C * 0.5, f.y < ruleY ? 2 : 6 * fall.deep); gone = true; }
  if (gone || f.y > H + 4) { if (flakes.length > many()) flakes.splice(i, 1); else flakes[i] = flake(-6 - rnd() * 30); }
 }
 // brushing: moving fast through loose snow kicks some of it up
 if (ptr && !hand && speed > 130) {
  const R = 15, L = Math.ceil(R / C); let n = 12;
  for (let y = -L; y <= L && n; y++) for (let x = -L; x <= L && n; x++) { const X = ptr.x + x * C, Y = ptr.y + y * C; if (x * x + y * y > L * L || X < 0 || X >= W || Y < 0 || Y >= H) continue; const i = cell(X, Y); if (g[i] === 1 && rnd() < 0.45) { put(i, 0); crumb(X, Y, vx * (0.12 + rnd() * 0.2), vy * 0.16 - 50 - rnd() * 130); n--; } }
 }
 // holding: snow within reach packs into a ball, and a little is caught from the air
 if (hand && ptr) {
  hand.x += (ptr.x - hand.x) * Math.min(1, dt * 26); hand.y += (ptr.y - hand.y) * Math.min(1, dt * 26);
  hand.vx += (vx - hand.vx) * Math.min(1, dt * 14); hand.vy += (vy - hand.vy) * Math.min(1, dt * 14);
  if (hand.n < hand.max) {
   hand.n += dt * 9; const R = size(hand.n) + 13, L = Math.ceil(R / C); let n = 9;
   for (let j = 0; j < 120 && n && hand.n < hand.max; j++) { const a = rnd() * 6.28, q = Math.sqrt(rnd()) * R, X = hand.x + Math.cos(a) * q, Y = hand.y + Math.sin(a) * q; if (X < 0 || X >= W || Y < 0 || Y >= H) continue; const i = cell(X, Y); if (g[i]) { put(i, 0); hand.n++; n--; } }
  }
  if (hot(hand.x, hand.y, 0.85)) { hand.n -= dt * 90; if (rnd() < 0.3) melt(hand.x, hand.y, 3); if (hand.n < 1) hand = null; }
 }
 for (let i = balls.length - 1; i >= 0; i--) {
  const b = balls[i], r = size(b.n) * 0.8; b.vy += 1150 * dt; const n = Math.ceil(Math.hypot(b.vx, b.vy) * dt / (C * 1.5)) || 1; let done = false;
  for (let j = 0; j < n && !done; j++) {
   b.x += b.vx * dt / n; b.y += b.vy * dt / n;
   if (hot(b.x, b.y, 0.8)) { melt(b.x, b.y, b.n); done = true; }
   else if (window.TorchXmas && window.TorchXmas.hit(b.x, b.y, host)) { for (let a = b.n / 3; a > 0; a--) crumb(b.x, b.y, (rnd() - 0.5) * 420, -rnd() * 300); done = true; }
   else for (let a = 0; a < 8 && !done; a++) if (blocked(b.x + Math.cos(a * 0.785) * r, b.y + Math.sin(a * 0.785) * r)) { splat(b); done = true; }
  }
  if (done || b.x < -60 || b.x > W + 60) balls.splice(i, 1);
 }
 for (let i = crumbs.length - 1; i >= 0; i--) {
  const c = crumbs[i], px = c.x, py = c.y; c.vy += 820 * dt; c.vx *= Math.exp(-0.9 * dt); const n = Math.ceil(Math.hypot(c.vx, c.vy) * dt / C) || 1; let done = false;
  for (let j = 0; j < n && !done; j++) {
   const ox = c.x, oy = c.y; c.x += c.vx * dt / n; c.y += c.vy * dt / n;
   if (hot(c.x, c.y, 0.9)) { thawAt(c.x, c.y); if (rnd() < 0.3) puff(c.x, c.y, 1, 3); done = true; }
   else if (blocked(c.x, c.y)) { const q = cell(ox, oy); if (free(q)) put(q, 1); done = true; }
  }
  if (done || c.x < -9 || c.x > W + 9) crumbs.splice(i, 1);
 }
 for (let i = thaw.length - 1; i >= 0; i--) { const q = thaw[i]; q.l += dt / q.s; q.y += (6 + 26 * q.l) * dt; if (q.l >= 1) thaw.splice(i, 1); }
 for (let i = water.length - 1; i >= 0; i--) {
  const w = water[i]; if (w.hang > 0) { w.hang -= dt; w.y += 5 * dt; continue; }
  w.l += dt; w.vy += 760 * dt; const oy = w.y; w.x += w.vx * dt; w.y += w.vy * dt;
  if (hot(w.x, w.y, 0.7) && w.l > 0.25) { puff(w.x, w.y, 1, 2); water.splice(i, 1); }
  else if (w.y >= H - 1 || (w.l > 0.06 && blocked(w.x, w.y))) { if (w.r > 1.5) for (let j = 0; j < 3; j++) drip(w.x, oy - 2, (rnd() - 0.5) * 150, -50 - rnd() * 90, 0.9 + rnd() * 0.5); water.splice(i, 1); }
  else if (w.l > 3) water.splice(i, 1);
 }
 for (let i = steam.length - 1; i >= 0; i--) { const s = steam[i]; s.l += dt / 1.6; s.y -= (58 - 24 * s.l) * dt; s.x += Math.sin(t * 3 + s.r) * 10 * dt; if (s.l >= 1) steam.splice(i, 1); }
 // fire bits that fall off the torch melt their way down through the snow
 if (top && window.TorchInk.embers) window.TorchInk.embers(burn);
 // lying snow close to the flame melts away
 if (heat) for (let j = 0; j < 40; j++) { const x = heat.x + (rnd() - 0.5) * heat.rx * 3, y = heat.y + (rnd() - 0.5) * heat.ry * 2.6; if (x < 0 || x >= W || y < 0 || y >= H || !hot(x, y, 1.3)) continue; const i = cell(x, y); if (g[i]) { thawCell(i); if (rnd() < 0.15) puff(x, y, 1, 2); } }
 settle(); settle(); if (men.length) check();
}

let pts = new Float32Array(4 * 2400);
function draw() {
 gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT);
 let n = 0; const dot = (x, y, r, a) => { if (n < 2400) { pts[n * 4] = x; pts[n * 4 + 1] = y; pts[n * 4 + 2] = r; pts[n * 4 + 3] = a; n++; } };
 steam.forEach(s => dot(s.x, s.y, s.r * (0.6 + s.l * 1.9), 0.3 * Math.min(1, s.l * 6) * (1 - s.l)));
 thaw.forEach(q => { const r = C * (1.7 - q.l * 0.9); dot(q.x, q.y, r, -1.001 - 0.8 * Math.min(1, (1 - q.l) * 2.5)); if (q.l < 0.6) dot(q.x, q.y, r, 1 - q.l / 0.6); });
 water.forEach(w => { const r = w.r * (w.hang > 0 ? 1.1 - w.hang : 1); dot(w.x, w.y, r * 1.35, -0.95); if (w.vy > 130) dot(w.x - w.vx * 0.008, w.y - w.vy * 0.012, r * 0.9, -0.6); });
 flakes.forEach(f => f.a < 1 && dot(f.x, f.y, f.r * 1.3, -0.8 * f.a));
 flakes.forEach(f => dot(f.x, f.y, f.r * (f.far ? 0.75 : 1) * (0.4 + 0.6 * f.a), (f.far ? 0.42 : 0.95) * f.a));
 crumbs.forEach(c => dot(c.x, c.y, c.r * 1.3, 1));
 balls.forEach(b => dot(b.x, b.y, size(b.n), 2)); if (hand) dot(hand.x, hand.y, size(hand.n), 2);
 gl.useProgram(LIE); gl.uniform2f(uCell, 1 / nx, 1 / ny); if (fresh) { gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, nx, ny, gl.LUMINANCE, gl.UNSIGNED_BYTE, soft); fresh = false; }
 gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
 if (!n) return;
 gl.useProgram(DOT); gl.uniform3f(uSize, W, H, k); gl.bindBuffer(gl.ARRAY_BUFFER, dotBuf); gl.bufferData(gl.ARRAY_BUFFER, pts.subarray(0, n * 4), gl.DYNAMIC_DRAW); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.POINTS, 0, n);
}

/* ---------- run only while the section is on screen ---------- */
let raf = 0, then = 0, seen = false;
function tick(ms) {
 raf = 0; if (!seen || !W || html.classList.contains("reader-open")) { then = 0; return; }
 if (calm.matches) { draw(); return; }
 const dt = clamp((ms - (then || ms - 16)) / 1000, 0.004, 0.04); then = ms;
 step(dt, ms / 1000); draw(); raf = requestAnimationFrame(tick);
}
const go = () => { if (!raf) raf = requestAnimationFrame(tick); };
new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; go(); }).observe(host);
new MutationObserver(go).observe(html, { attributes: true, attributeFilter: ["class"] });
calm.addEventListener("change", () => { build(); go(); });
const fonts = Promise.all(['800 90px "Playfair Display"', 'italic 600 90px "Playfair Display"'].map(x => document.fonts.load(x, "Torch").catch(() => {})));
fonts.then(() => new ResizeObserver(() => { if (host.clientWidth !== W || Math.abs(host.clientHeight - H) > 2) { build(); go(); } }).observe(host));

/* ---------- cursor and touch ---------- */
const spot = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
const near = p => { for (const [x, y, d] of RING) { if (d > 36) return false; const X = p.x + x * C, Y = p.y + y * C; if (X >= 0 && X < W && Y >= 0 && Y < H && g[cell(X, Y)]) return true; } return false; };
const grab = p => { ptr = p; last = { ...p }; hand = { x: p.x, y: p.y, n: 1, vx: 0, vy: 0, max: W < 700 ? 190 : 260 }; host.classList.add("holding"); };
const drop = () => { host.classList.remove("holding"); if (!hand) return; if (hand.n >= 4) balls.push({ x: hand.x, y: hand.y, n: hand.n | 0, vx: clamp(hand.vx, -1700, 1700), vy: clamp(hand.vy, -1700, 1700) }); hand = null; };
// a tree that is clicked drops its snow
const rustle = p => {
 const X = window.TorchXmas, t = X && X.treeAt(p.x, p.y, host); if (!t) return; X.shake(t);
 for (let y = Math.max(0, t.y / C | 0); y < Math.min(ny - 12, (t.y + t.h) / C); y++) for (let x = Math.max(0, t.x / C | 0); x < Math.min(nx, (t.x + t.w) / C); x++) { const i = y * nx + x; if (g[i] && rnd() < 0.75) { put(i, 0); crumb(x * C, y * C, (rnd() - 0.5) * 160, -rnd() * 90); } }
};
let look = 0;
document.addEventListener("pointermove", e => {
 if (!W || !seen || calm.matches || e.pointerType === "touch") return;
 ptr = spot(e); if (!hand && e.timeStamp - look > 90) { look = e.timeStamp; host.classList.toggle("snowy", ptr.y > 0 && ptr.y < H && near(ptr)); }
}, { passive: true });
host.addEventListener("pointerdown", e => { if (!W || calm.matches || e.button || e.pointerType === "touch" || e.target.closest("a,button,p")) return; e.preventDefault(); const p = spot(e); rustle(p); grab(p); });
["pointerup", "pointercancel", "blur"].forEach(n => window.addEventListener(n, e => { if (e.pointerType !== "touch") drop(); }));
html.addEventListener("pointerleave", () => { if (!hand) ptr = last = null; });
// on a phone a swipe still scrolls: hold a finger still for a moment to pick up snow
let wait = 0, from = null;
host.addEventListener("touchstart", e => { clearTimeout(wait); if (!W || calm.matches || e.touches.length > 1 || e.target.closest("a,button,p")) return; from = spot(e.touches[0]); wait = setTimeout(() => grab(from), 170); }, { passive: true });
host.addEventListener("touchmove", e => { const p = spot(e.touches[0]); if (hand) { if (e.cancelable) e.preventDefault(); ptr = p; } else if (from && Math.hypot(p.x - from.x, p.y - from.y) > 8) clearTimeout(wait); }, { passive: false });
["touchend", "touchcancel"].forEach(n => host.addEventListener(n, () => { clearTimeout(wait); drop(); ptr = last = from = null; }));
host.addEventListener("contextmenu", e => { if (hand) e.preventDefault(); });
}

["top", "write"].forEach(id => { const host = document.getElementById(id); if (host) snowfall(host); });
if (fill.length) {
 const more = document.createElement("button"); more.type = "button"; more.className = "xmas-more"; more.textContent = fall.say;
 more.addEventListener("click", () => { fall = FALLS[(FALLS.indexOf(fall) + 1) % FALLS.length]; more.textContent = fall.say; fill.forEach(f => f()); });
 document.querySelector("#top .lede").append(more);
}
}
