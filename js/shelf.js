/* The Torch · the shelf. Fills #issues from window.TORCH.issues: a row of 3D books you can drag, swipe,
   click or move along with the arrow keys. Books only ever move straight up, so they never run into each other.
   Flat 2D on weak devices, with reduced motion, or by choice (localStorage "torch-shelf").
   Exposes window.TorchShelf = { flat, select(i), setFlat(bool) }. */
{
const root = document.getElementById("issues");
const issues = (window.TORCH && Array.isArray(window.TORCH.issues)) ? window.TORCH.issues : [];
const html = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const arrow = d => `<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`;

let saved = null;
try { saved = localStorage.getItem("torch-shelf"); } catch (e) {}
const weak = reduce.matches || (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 2;
let flat = saved === "flat" || (saved !== "3d" && weak);
html.classList.toggle("flat", flat);

if (root && !issues.length) root.append(el("p", null, "No issues on the shelf yet."));
if (root && issues.length) {
 const N = issues.length;
 const HEIGHTS = [455, 481, 450, 474, 458, 468, 446], WIDTHS = [50, 50, 48, 54, 46, 52, 48];   // so the row looks like real books
 const books = issues.map((b, i) => {
  const ok = !b.soon && b.pages > 0, no = b.old ? "" : "Nº " + b.no;
  return {
   b, ok, no, h: HEIGHTS[i % 7], w: WIDTHS[i % 7],
   spine: b.old ? b.label : ok ? b.month : "Coming soon",
   big: b.old ? (String(b.label).match(/\d{4}/) || [b.label])[0] : no,
   meta: ok ? b.month : "Coming soon",
   cover: ok ? `${b.folder}/${b.thumbs === false ? "page-01" : "cover"}.${b.ext || "jpg"}` : ""
  };
 });
 // start on the newest issue
 let cur = books.reduce((best, k, i) => (k.ok && !k.b.old && (best < 0 || k.b.no > books[best].b.no) ? i : best), -1);
 if (cur < 0) cur = Math.max(0, books.findIndex(k => k.ok));

 /* ---------- markup ---------- */
 const big = el("p", "sh-big"); big.setAttribute("aria-hidden", "true");
 const info = el("div", "sh-info"), head = el("h2", "head"), title = el("p", "sh-title", "Past, present, future"), meta = el("p"), btns = el("div", "sh-btns");
 head.append("All our ", el("em", null, "issues"));
 const say = el("div"); say.setAttribute("aria-live", "polite"); say.append(title, meta); say.style.cssText = "display:grid;gap:14px";
 const read = el("button", "pill", "Read this issue"), prev = el("button", "round"), next = el("button", "round");
 prev.innerHTML = arrow("M11 3L5 9l6 6"); prev.setAttribute("aria-label", "Previous issue");
 next.innerHTML = arrow("M7 3l6 6-6 6"); next.setAttribute("aria-label", "Next issue");
 [read, prev, next].forEach(b => { b.type = "button"; });
 btns.append(read, prev, next);
 info.append(head, say, btns);

 const rack = el("div", "rack"), row = el("div", "books"), ticks = el("div", "ticks"), hint = el("p"), foot = el("div", "sh-foot"), flatBtn = el("button", "sh-flat", "Flat shelf");
 flatBtn.type = "button"; flatBtn.id = "flat"; foot.append(hint, flatBtn);   // js/page.js makes it work
 rack.style.setProperty("--fit", Math.min(1, 734 / (384 + 50 * (N - 1) + 50)).toFixed(3));   // more books, smaller books
 row.setAttribute("role", "group"); row.setAttribute("aria-label", "Issues of The Torch");
 ticks.setAttribute("role", "group"); ticks.setAttribute("aria-label", "Jump to an issue");
 books.forEach((k, i) => {
  const b = k.el = el("button", "bk" + (k.ok ? " ok" : "")), lean = k.lean = el("span", "lean"), pull = el("span", "pull"), turn = el("span", "turn");
  b.type = "button";
  b.setAttribute("aria-label", (k.no ? k.no + ", " : "") + k.spine);
  b.style.cssText = `--w:${k.w};--h:${k.h}`;
  b.style.setProperty("--bg", k.ok ? k.b.spine || "#111010" : "#e6e1d7");
  b.style.setProperty("--fg", k.ok ? k.b.spineInk || "#f2efe9" : "#4f4a43");
  const face = el("span", "b-face"), spine = el("span", "b-spine");
  if (k.ok) { const im = el("img"); im.src = k.cover; im.alt = ""; im.draggable = false; im.decoding = "async"; face.append(im); } else face.append("Coming soon");
  face.append(el("span", "b-dim"));
  spine.append(el("span", null, k.no), el("span", null, k.spine));
  turn.append(el("span", "b-top"), el("span", "b-side"), face, spine);
  pull.append(turn); lean.append(pull); b.append(lean); row.append(b);
  b.addEventListener("click", () => { if (i !== cur) select(i, true); else open(); });
  const t = k.tick = el("button", "tick" + (k.ok ? " ok" : "")); t.type = "button"; t.append(el("span")); t.setAttribute("aria-label", b.getAttribute("aria-label"));
  t.addEventListener("click", () => select(i, true));
  ticks.append(t);
 });
 rack.append(row, el("div", "board"), el("div", "board-edge"), ticks, foot);
 root.append(big, info, rack);

 const open = () => { if (books[cur].ok && window.TorchReader) window.TorchReader.open(books[cur].b, 0); };
 read.addEventListener("click", open);
 prev.addEventListener("click", () => select((cur - 1 + N) % N, true));
 next.addEventListener("click", () => select((cur + 1) % N, true));

 function paint() {
  const k = books[cur], touch = matchMedia("(pointer: coarse)").matches;
  books.forEach((q, i) => {
   const on = i === cur;
   q.el.classList.toggle("on", on);
   q.el.style.zIndex = N + 2 - Math.abs(i - cur);
   q.el.setAttribute("aria-pressed", on); q.tick.setAttribute("aria-pressed", on);
  });
  big.textContent = k.big; meta.textContent = k.meta; read.hidden = !k.ok;
  hint.textContent = touch ? (k.ok ? "Swipe the shelf. Tap the open cover to read." : "Swipe the shelf or tap a book.")
   : k.ok ? "Drag the shelf or pick a book. Click the open cover to read it." : "Drag the shelf or pick a book.";
 }
 function select(i, push) {
  i = clamp(i, 0, N - 1);
  if (i === cur) return;
  if (push) { S.v += Math.sign(cur - i) * 260; }
  cur = i; paint(); kick();
 }

 /* ---------- motion: a spring for the row, and an idle ripple; one closed book slides up now and then ---------- */
 let d = null, moved = false, raf = 0, wide = 0;
 const S = { x: 0, v: 0, aim: 0, tip: 0, tv: 0, last: 0, px: 0, py: 0, peek: -1, at: 0, next: 0, seen: false, now: books.map(() => [0, 0, 0, 0]) };
 const still = () => flat || reduce.matches || html.classList.contains("reader-open");
 function run(ms) {
  raf = 0;
  if (still() || !S.seen) { rest(); return; }
  const dt = Math.min(0.033, (ms - S.last) / 1000 || 0.016), t = ms / 1000, k = wide / 690; S.last = ms;
  S.v += ((S.aim - S.x) * 190 - S.v * 19) * dt; S.x += S.v * dt;
  const aim = clamp(S.v * 0.014, -11, 11); S.tv += ((aim - S.tip) * 130 - S.tv * 11) * dt; S.tip += S.tv * dt;
  const slide = Math.abs(S.x) < 0.05 ? "" : `translateX(${S.x.toFixed(2)}px)`;
  if (slide !== S.slide) row.style.transform = S.slide = slide;
  if (!S.next) S.next = t + 1.5;
  if (S.peek >= 0 && t - S.at > 1.7) { S.peek = -1; S.next = t + 1.6 + Math.random() * 2.2; }
  if (S.peek < 0 && !d && t > S.next) { S.peek = Math.random() * N | 0; S.at = t; }
  books.forEach((b, i) => {
   const on = i === cur, r = (t - i * 0.12) % 6.5, wave = r > 0 && r < 1 ? Math.sin(Math.PI * r) ** 2 : 0;
   const x = i === S.peek && !on ? Math.min(1, (t - S.at) / 1.6) : 0, p = Math.sin(Math.PI * x) ** 0.8 || 0;
   const to = on ? [-6 - 5 * Math.sin(t * 1.3), S.py * -3, 1.6 * Math.sin(t * 0.8) + S.px * 4, 0] : [-13 * wave - 34 * p, 0, 0, S.tip * 0.16];   // y, then turns
   const q = S.now[i], f = 1 - Math.exp(-(on ? 6 : 15) * dt);
   to.forEach((n, j) => { q[j] += (n - q[j]) * f; });
   const css = Math.abs(q[0]) + Math.abs(q[1]) + Math.abs(q[2]) + Math.abs(q[3]) < 0.02 ? ""
    : `translate3d(0,${(q[0] * k).toFixed(2)}px,0) rotateX(${q[1].toFixed(2)}deg) rotateY(${q[2].toFixed(2)}deg) rotateZ(${q[3].toFixed(2)}deg)`;
   if (css !== b.css) b.lean.style.transform = b.css = css;
  });
  raf = requestAnimationFrame(run);
 }
 function rest() { row.style.transform = S.slide = ""; books.forEach(b => { b.lean.style.transform = b.css = ""; }); }
 function kick() { if (!raf && !still() && S.seen) { S.last = performance.now(); raf = requestAnimationFrame(run); } }
 const size = () => { wide = rack.offsetWidth; };
 new ResizeObserver(size).observe(rack);
 new IntersectionObserver(es => { S.seen = es[es.length - 1].isIntersecting; kick(); }).observe(rack);
 new MutationObserver(kick).observe(html, { attributes: true, attributeFilter: ["class"] });   // back from the reader
 reduce.addEventListener("change", kick);

 /* ---------- pointer, wheel, keys ---------- */
 rack.addEventListener("pointermove", e => {
  if (e.pointerType !== "touch" && !d) { const r = rack.getBoundingClientRect(); S.px = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1); S.py = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1); }
  if (!d || e.pointerId !== d.id) return;
  const dx = e.clientX - d.x;
  if (!moved) { if (Math.abs(dx) < 6) return; moved = true; rack.classList.add("drag"); try { rack.setPointerCapture(d.id); } catch (err) {} }
  const dt = Math.max(1, e.timeStamp - d.lt); d.v = d.v * 0.6 + (e.clientX - d.lx) / dt * 0.4; d.lx = e.clientX; d.lt = e.timeStamp;
  const step = Math.max(58, wide / N * 0.7), to = clamp(Math.round(d.cur - dx / step), 0, N - 1);
  select(to);
  S.aim = clamp((dx + (to - d.cur) * step) * 0.7, -46, 46); kick();
 });
 rack.addEventListener("pointerleave", () => { S.px = S.py = 0; });
 rack.addEventListener("pointerdown", e => { if (e.button || !e.isPrimary) return; moved = false; d = { id: e.pointerId, x: e.clientX, cur, lx: e.clientX, lt: e.timeStamp, v: 0 }; });
 const up = e => {
  if (!d || e.pointerId !== d.id) return;
  if (moved && e.type === "pointerup" && e.timeStamp - d.lt < 90 && Math.abs(d.v) > 0.7) select(cur - Math.sign(d.v));
  d = null; S.aim = 0; rack.classList.remove("drag");
  if (moved) { setTimeout(() => { moved = false; }, 0); kick(); }
 };
 rack.addEventListener("pointerup", up);
 rack.addEventListener("pointercancel", up);
 rack.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
 rack.addEventListener("dragstart", e => e.preventDefault());
 let wheel = 0, wheelAt = 0;
 rack.addEventListener("wheel", e => {
  if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
  e.preventDefault();
  if (e.timeStamp - wheelAt > 250) wheel = 0;
  wheelAt = e.timeStamp; wheel += e.deltaX * (e.deltaMode === 1 ? 32 : 1);
  if (Math.abs(wheel) > 70) { const s = Math.sign(wheel); wheel = 0; select(cur + s, true); }
 }, { passive: false });
 // arrow keys work on the shelf, and anywhere on the page while the shelf is in view
 document.addEventListener("keydown", e => {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || document.querySelector("dialog[open]")) return;
  const inside = root.contains(e.target);
  if (!inside && !(S.seen && (e.target === document.body || e.target === html))) return;
  const to = { ArrowRight: cur + 1, ArrowLeft: cur - 1, ...(inside && { Home: 0, End: N - 1 }) }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  const onBook = row.contains(e.target);
  select(to, true);
  if (onBook) books[cur].el.focus({ preventScroll: true });
 });

 paint();
 window.TorchShelf = {
  get flat() { return flat; },
  select: i => select(i, true),
  setFlat(v) {
   flat = !!v; html.classList.toggle("flat", flat);
   try { localStorage.setItem("torch-shelf", flat ? "flat" : "3d"); } catch (e) {}
   if (flat) rest(); else kick();
  }
 };
}
}
