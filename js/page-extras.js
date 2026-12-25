{
/* The Torch: playable extras laid on top of newspaper pages in the reader.
   reader.js calls window.TorchPageExtras(issue, pageIndex0, pageEl) for every page it builds.
   On an issue's games page (issue.gamesPage, 1-based) the printed sudoku, word search and quiz
   become playable right on the page: transparent cells sit exactly over the printed squares.

   Everything inside a ".pz-live" element belongs to the puzzles: reader.js does not turn pages
   on taps, swipes or keys that start there. Positions are in the page's own units
   (the PDF page rendered at 300 dpi: 2481.25 x 3509.375), measured from the print.
   To add another issue: add an entry to DATA keyed by its id, with the same shape. */
const PW = 2481.25, PH = 3509.375;
const px = v => (v / PW * 100).toFixed(4) + "%";
const py = v => (v / PH * 100).toFixed(4) + "%";

const DATA = {
 "issue-1": {
  sudoku: {
   // printed grid: outer box and the centre of each grid line (x then y)
   box: [113, 788, 1174, 1849],
   xs: [115.5, 231.5, 348.5, 469.5, 586.5, 702.5, 823.5, 940.5, 1057.5, 1171.5],
   ys: [790.5, 906.5, 1025.5, 1144.5, 1261.5, 1379.5, 1498.5, 1615.5, 1734.5, 1846.5],
   given: "809000310010083000000500020000037258000090000205000943000074000480000030023908460",
   solution: "869742315512683794734519826691437258348295671275861943956374182487126539123958467",
   stamp: [1191, 622]            // right edge / middle of the "СУДОКУ" heading line
  },
  words: {
   box: [1292, 788, 2354, 1868],
   x0: 1344.5, dx: 86.773, y0: 839.5, dy: 88.455,   // centre of the first letter, and the letter pitch
   rows: ["ВИХРПАТТИКУС", "ЗШАТАРАНГЛЕА", "ЭДТБТШССЙИЧШ", "НШГАХЗТКТОРЧ", "ЛЧВРНЯААУВСС", "ЧТИСКНТУЭТЭФ",
          "СНГЕЙЗИТРЦЖУ", "ЫОАЛТПНВЕПЕМ", "НЙУОИБУРТИМА", "ПРДНОЛЙНЦЭЭТ", "ИЖИАОДИССЕЙО", "ХЧЦСОЕЛЫПЙИЙ"],
   // word, [row, col] of its first and last letter, and where it is printed in the list: [x0, x1, y]
   list: [
    ["ОДИССЕЙ",   [10, 4], [10, 10], [1292, 1466, 1918.5]],
    ["АСТАТИН",   [1, 6],  [7, 6],   [1502, 1662, 1918.5]],
    ["НОЙР",      [6, 1],  [9, 1],   [1700, 1799, 1918.5]],
    ["ГАУДИ",     [6, 2],  [10, 2],  [1836, 1940, 1918.5]],
    ["СКАУТ",     [2, 7],  [6, 7],   [1978, 2089, 1918.5]],
    ["БАРСЕЛОНА", [2, 3],  [10, 3],  [2125, 2343, 1918.5]],
    ["ЛУВР",      [9, 5],  [6, 8],   [1291, 1383, 1972.5]],
    ["СФУМАТО",   [4, 11], [10, 11], [1419, 1589, 1972.5]],
    ["ТОРЧ",      [3, 8],  [3, 11],  [1624, 1716, 1972.5]],
    ["ШАТАР",     [1, 1],  [1, 5],   [1754, 1872, 1972.5]],
    ["АТТИКУС",   [0, 5],  [0, 11],  [1907, 2065, 1972.5]],
    ["ЖЕМ",       [6, 10], [8, 10],  [2100, 2183, 1972.5]]
   ],
   stamp: [2368, 616]            // right edge / middle of the "ҮГ ХАЙХ" heading line
  },
  quiz: {
   stamp: [2368, 2138],          // right edge / middle of the quiz heading lines (clear of the rule above)
   // answer line [x0, x1, y], question, page with the answer, the answer as shown, and its checker
   items: [
    { line: [113, 1191, 2469], q: "Астатин үелэх системийн хэддүгээр элемент вэ?", page: 8, a: "85",
      ok: s => same(nums(s), [85]) || /наян\s*тав/.test(s) },
    { line: [113, 1191, 2738], q: "«To Kill a Mockingbird» роман хэдэн онд хэвлэгдсэн бэ?", page: 7, a: "1960",
      ok: s => same(nums(s), [1960]) },
    { line: [113, 1191, 3005], q: "Кристофер Ноланы «The Odyssey» кино хэдэн сарын хэдэнд нээлтээ хийсэн бэ?", page: 9, a: "7-р сарын 17",
      ok: s => same(dateNums(s), [7, 17]) },
    { line: [1292, 2368, 2469], q: "13–18 насныханд хоногт хэдэн цаг унтахыг зөвлөдөг вэ?", page: 10, a: "8–10 цаг",
      ok: s => same(nums(s), [8, 10]) },
    { line: [1292, 2368, 2738], q: "Мона Лизаг Луврын музейгээс хэдэн онд хулгайлсан бэ?", page: 11, a: "1911",
      ok: s => same(nums(s), [1911]) },
    { line: [1292, 2368, 2951], q: "Каса Батльо аль хотод байдаг вэ?", page: 11, a: "Барселона",
      ok: s => /барс[еэ]л|барц[еэ]л|барсл|barcel|barsel|barsl/.test(s.replace(/\s+/g, "")) }
   ]
  },
  bar: [112, 2368, 3222]          // toolbar in the bottom margin: x0, x1, middle y
 }
};

/* ---------- answer checking ---------- */
function norm(s) { return String(s || "").toLowerCase().replace(/ё/g, "е").trim(); }
function nums(s) { return (norm(s).match(/\d+/g) || []).map(Number); }
function same(a, b) { a = a.slice().sort((x, y) => x - y); b = b.slice().sort((x, y) => x - y); return a.length === b.length && a.every((v, i) => v === b[i]); }
function dateNums(s) {
 s = norm(s);
 const n = nums(s).filter(v => v !== 2026 && v !== 26);
 if (/july|jul\b|июл|долоо|vii\b/.test(s) && !n.includes(7)) n.push(7);
 return n;
}

/* ---------- shared bits ---------- */
const D = document;
const mk = (tag, cls, attrs) => {
 const e = D.createElement(tag);
 if (cls) e.className = cls;
 if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
 return e;
};
const SVGNS = "http://www.w3.org/2000/svg";
const svg = (tag, attrs) => { const e = D.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
const place = (el, x0, y0, x1, y1) => { el.style.left = px(x0); el.style.top = py(y0); el.style.width = px(x1 - x0); el.style.height = py(y1 - y0); };
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = () => matchMedia("(pointer: coarse)").matches;
const focusQuiet = el => { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } };

let fontAsked = false;
function askFont() {   // handwriting for pencilled-in answers; Google Fonts, fetched only once a games page is built
 if (fontAsked) return; fontAsked = true;
 const l = D.createElement("link");
 l.rel = "stylesheet";
 l.href = "https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&display=swap";
 D.head.appendChild(l);
}
/* floating helpers (number pad, answer sheet) live in the reader dialog, outside the clipped page */
const host = () => D.getElementById("reader") || D.body;
let current = null;   // the games page the pad / sheet are serving

function build(issue, pageEl, data) {
 askFont();
 const KEY = "torch-pz-" + issue.id;
 const S = data.sudoku, W = data.words, Q = data.quiz;
 const N = W.rows.length, NW = W.list.length;
 const fresh = () => ({ s: "0".repeat(81), sr: [], w: [], wrv: [], q: Q.items.map(() => ""), qr: false, chk: false, qchk: false });
 const okIdx = (a, n) => Array.isArray(a) ? a.filter((i, k) => Number.isInteger(i) && i >= 0 && i < n && a.indexOf(i) === k) : [];

 /* ---------- state, restored from localStorage ---------- */
 let st = fresh();
 try {
  const v = JSON.parse(localStorage.getItem(KEY) || "null");
  if (v && typeof v === "object") {
   if (typeof v.s === "string" && /^[0-9]{81}$/.test(v.s)) st.s = v.s.split("").map((d, i) => S.given[i] === "0" ? d : "0").join("");
   st.sr = okIdx(v.sr, 81); st.w = okIdx(v.w, NW); st.wrv = okIdx(v.wrv, NW).filter(k => st.w.includes(k));
   if (Array.isArray(v.q)) st.q = Q.items.map((_, i) => typeof v.q[i] === "string" ? v.q[i].slice(0, 80) : "");
   st.qr = !!v.qr; st.chk = !!v.chk; st.qchk = !!v.qchk;
  }
 } catch (e) {}
 let saveT = 0;
 const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} syncCopies(); }, 120); };
 // in one-page mode StPageFlip turns a page forward using a hidden deep copy of it, made once and reused:
 // keep that copy's puzzles looking like the live ones
 function syncCopies() {
  const par = pageEl.parentElement;
  if (!par) return;
  for (const p of par.children) {
   if (p === pageEl || !p.classList.contains("has-pz")) continue;
   const o = p.querySelector(".pz-ov");
   if (o) { const c = root.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.inert = true; o.replaceWith(c); }
  }
 }

 /* ---------- overlay ---------- */
 const root = mk("div", "pz-live pz-ov", { role: "group", "aria-label": "Playable puzzles on this page" });
 const ink = svg("svg", { class: "pz-ink", viewBox: `0 0 ${PW} ${PH}`, preserveAspectRatio: "none", "aria-hidden": "true", focusable: "false" });
 const gBands = svg("g", {}), gStrikes = svg("g", {}), gSel = svg("g", {});
 ink.append(gBands, gStrikes, gSel);
 root.appendChild(ink);

 // the page-turn library listens for mousedown on the book: presses that start on a puzzle stay here
 root.addEventListener("mousedown", e => e.stopPropagation());
 // no corner-fold previews while hovering the puzzles (a drag that started elsewhere still gets its moves)
 root.addEventListener("mousemove", e => { if (!e.buttons) e.stopPropagation(); });

 const say = mk("p", "pz-say", { role: "status", "aria-live": "polite" });
 const idle = "Tap a square, a letter or an answer line to play.";
 let sayT = 0;
 const announce = (t, keep) => {
  say.textContent = t;
  clearTimeout(sayT);
  if (!keep) sayT = setTimeout(() => { say.textContent = idle; }, 6000);
 };

 /* ===================== SUDOKU ===================== */
 const sud = mk("div", "pz-hit pz-sud", { role: "grid", "aria-label": "Sudoku. Arrow keys move, digits fill a square, Backspace clears." });
 place(sud, S.box[0], S.box[1], S.box[2] + 1, S.box[3] + 1);
 const bw = S.box[2] + 1 - S.box[0], bh = S.box[3] + 1 - S.box[1];
 const cells = [];
 for (let r = 0; r < 9; r++) {
  const row = mk("div", "pz-row", { role: "row" });
  for (let c = 0; c < 9; c++) {
   const i = r * 9 + c, given = S.given[i] !== "0";
   const cell = mk("div", "pz-cell" + (given ? " is-given" : ""), { role: "gridcell", tabindex: i === 0 ? "0" : "-1" });
   if (given) cell.setAttribute("aria-readonly", "true");
   const x0 = S.xs[c], x1 = S.xs[c + 1], y0 = S.ys[r], y1 = S.ys[r + 1];
   cell.style.left = ((x0 - S.box[0]) / bw * 100) + "%";
   cell.style.top = ((y0 - S.box[1]) / bh * 100) + "%";
   cell.style.width = ((x1 - x0) / bw * 100) + "%";
   cell.style.height = ((y1 - y0) / bh * 100) + "%";
   cell.dataset.i = i;
   row.appendChild(cell);
   cells.push(cell);
  }
  sud.appendChild(row);
 }
 const sudStamp = mk("span", "pz-stamp pz-stamp-sud", { "aria-hidden": "true" });
 sudStamp.style.right = px(PW - S.stamp[0]); sudStamp.style.top = py(S.stamp[1]);
 let sel = -1;

 function paintCell(i) {
  const cell = cells[i], r = Math.floor(i / 9) + 1, c = i % 9 + 1;
  if (S.given[i] !== "0") { cell.setAttribute("aria-label", `Row ${r}, column ${c}: ${S.given[i]}, printed`); return; }
  const v = st.s[i];
  cell.textContent = v === "0" ? "" : v;
  const wrong = st.chk && v !== "0" && v !== S.solution[i];
  cell.classList.toggle("is-wrong", wrong);
  cell.classList.toggle("is-shown", v !== "0" && st.sr.includes(i));
  cell.setAttribute("aria-label", `Row ${r}, column ${c}: ${v === "0" ? "empty" : v}${wrong ? ", wrong" : ""}`);
 }
 const sudSolved = () => { for (let i = 0; i < 81; i++) if (S.given[i] === "0" && st.s[i] !== S.solution[i]) return false; return true; };
 const sudFull = () => { for (let i = 0; i < 81; i++) if (S.given[i] === "0" && st.s[i] === "0") return false; return true; };
 function paintSudStamp() {
  const done = sudSolved();
  sudStamp.textContent = done ? (st.sr.length ? "Revealed" : "Solved") : "";
  sudStamp.hidden = !done;
 }
 function select(i, focus) {
  if (sel >= 0) { const o = cells[sel]; o.classList.remove("is-sel"); o.setAttribute("tabindex", "-1"); o.removeAttribute("aria-selected"); }
  sel = i;
  const c = cells[i];
  c.classList.add("is-sel"); c.setAttribute("tabindex", "0"); c.setAttribute("aria-selected", "true");
  if (focus) focusQuiet(c);
 }
 function setDigit(i, d) {
  if (i < 0 || S.given[i] !== "0") return;
  if (st.s[i] === d) return;
  st.s = st.s.slice(0, i) + d + st.s.slice(i + 1);
  st.sr = st.sr.filter(k => k !== i);
  paintCell(i); paintSudStamp(); save();
  if (d !== "0" && sudFull()) {
   if (sudSolved()) { announce("Sudoku solved. Well done!"); padHide(); }
   else announce("The grid is full, but something is off. Press Check to see where.");
  }
 }
 sud.addEventListener("pointerdown", e => {
  const c = e.target.closest(".pz-cell");
  if (!c || e.button) return;
  e.preventDefault();
  current = inst;
  const i = +c.dataset.i;
  select(i, true);
  if (S.given[i] === "0") padShow(); else padHide();
 });
 sud.addEventListener("keydown", e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const c = e.target.closest(".pz-cell");
  if (!c) return;
  const i = +c.dataset.i, r = Math.floor(i / 9), k = i % 9, key = e.key;
  let n = -1;
  if (key === "ArrowLeft") n = r * 9 + (k + 8) % 9;
  else if (key === "ArrowRight") n = r * 9 + (k + 1) % 9;
  else if (key === "ArrowUp") n = ((r + 8) % 9) * 9 + k;
  else if (key === "ArrowDown") n = ((r + 1) % 9) * 9 + k;
  else if (key === "Home") n = r * 9;
  else if (key === "End") n = r * 9 + 8;
  if (n >= 0) { e.preventDefault(); select(n, true); if (padOpen()) { if (S.given[n] !== "0") padHide(); } return; }
  if (/^[1-9]$/.test(key)) { e.preventDefault(); setDigit(i, key); return; }
  if (key === "Backspace" || key === "Delete" || key === "0" || key === " ") { e.preventDefault(); setDigit(i, "0"); return; }
  if (key === "Enter") { e.preventDefault(); if (S.given[i] === "0") { current = inst; padShow(); } return; }
  if (key === "Escape" && padOpen()) { e.preventDefault(); e.stopPropagation(); padHide(); }
 });
 sud.addEventListener("focusin", e => {
  const c = e.target.closest(".pz-cell");
  if (c && +c.dataset.i !== sel) select(+c.dataset.i, false);
 });

 /* ===================== WORD SEARCH ===================== */
 const wg = mk("div", "pz-hit pz-words", { role: "grid", "aria-label": "Word search. Arrow keys move; press Enter on the first letter, then on the last letter of a word." });
 place(wg, W.box[0], W.box[1], W.box[2] + 1, W.box[3] + 1);
 const wbw = W.box[2] + 1 - W.box[0], wbh = W.box[3] + 1 - W.box[1];
 const cx = c => W.x0 + c * W.dx, cy = r => W.y0 + r * W.dy;
 const lcells = [];
 for (let r = 0; r < N; r++) {
  const row = mk("div", "pz-row", { role: "row" });
  for (let c = 0; c < N; c++) {
   const cell = mk("div", "pz-lcell", { role: "gridcell", tabindex: r + c === 0 ? "0" : "-1", "aria-label": `${W.rows[r][c]}, row ${r + 1}, column ${c + 1}` });
   cell.style.left = ((cx(c) - W.dx / 2 - W.box[0]) / wbw * 100) + "%";
   cell.style.top = ((cy(r) - W.dy / 2 - W.box[1]) / wbh * 100) + "%";
   cell.style.width = (W.dx / wbw * 100) + "%";
   cell.style.height = (W.dy / wbh * 100) + "%";
   cell.dataset.r = r; cell.dataset.c = c;
   row.appendChild(cell);
   lcells.push(cell);
  }
  wg.appendChild(row);
 }
 const wCount = mk("span", "pz-stamp pz-count", { "aria-hidden": "true" });
 wCount.style.right = px(PW - W.stamp[0]); wCount.style.top = py(W.stamp[1]);
 const BAND = 64;   // marker width, page units (a letter cell is ~87)
 function band(g, a, b, cls) {
  const l = svg("line", { x1: cx(a[1]), y1: cy(a[0]), x2: cx(b[1]), y2: cy(b[0]), class: cls, "stroke-width": BAND, "stroke-linecap": "round" });
  g.appendChild(l);
  return l;
 }
 function paintWords() {
  gBands.textContent = ""; gStrikes.textContent = "";
  st.w.forEach(k => {
   const w = W.list[k], shown = st.wrv.includes(k);
   band(gBands, w[1], w[2], "pz-band" + (shown ? " is-shown" : ""));
   const [x0, x1, y] = w[3];
   gStrikes.appendChild(svg("line", { x1: x0 - 8, y1: y + 2, x2: x1 + 8, y2: y - 3, class: "pz-strike" + (shown ? " is-shown" : ""), "stroke-linecap": "round" }));
  });
  wCount.textContent = `${st.w.length} / ${NW}`;
  wCount.classList.toggle("is-done", st.w.length === NW);
 }
 // a straight run of letters from a towards (r, c): along a row, a column or a diagonal
 function snap(a, r, c) {
  let dr = r - a[0], dc = c - a[1];
  if (!dr && !dc) return [a[0], a[1]];
  if (dr && dc && Math.abs(dr) !== Math.abs(dc)) {
   const oct = Math.round(Math.atan2(dr, dc) / (Math.PI / 4)) * (Math.PI / 4);
   const len = Math.max(Math.abs(dr), Math.abs(dc));
   dr = Math.round(Math.sin(oct)) * len; dc = Math.round(Math.cos(oct)) * len;
  }
  const sr = Math.sign(dr), sc = Math.sign(dc);
  let len = Math.max(Math.abs(dr), Math.abs(dc));
  while (len > 0 && (a[0] + sr * len < 0 || a[0] + sr * len >= N || a[1] + sc * len < 0 || a[1] + sc * len >= N)) len--;
  return [a[0] + sr * len, a[1] + sc * len];
 }
 const lettersOf = (a, b) => {
  const sr = Math.sign(b[0] - a[0]), sc = Math.sign(b[1] - a[1]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
  let s = "";
  for (let i = 0; i <= n; i++) s += W.rows[a[0] + sr * i][a[1] + sc * i];
  return s;
 };
 let anchor = null, selLine = null, drag = null;
 function clearSel() {
  gSel.textContent = ""; selLine = null; anchor = null;
  lcells.forEach(c => c.classList.remove("is-anchor"));
 }
 function showSel(a, b) { gSel.textContent = ""; selLine = band(gSel, a, b, "pz-selband"); }
 function tryWord(a, b) {
  const at = (p, q) => p[0] === q[0] && p[1] === q[1];
  const k = W.list.findIndex(w => (at(w[1], a) && at(w[2], b)) || (at(w[2], a) && at(w[1], b)));
  if (k < 0) {
   const s = lettersOf(a, b);
   if (selLine && !reduced()) { const l = selLine; l.classList.add("is-miss"); anchor = null; lcells.forEach(c => c.classList.remove("is-anchor")); setTimeout(() => { if (selLine === l) clearSel(); }, 420); }
   else clearSel();
   announce(`${s} is not one of the words.`);
   return;
  }
  clearSel();
  if (st.w.includes(k)) { announce(`${W.list[k][0]} is already found.`); return; }
  st.w.push(k);
  save(); paintWords();
  announce(st.w.length === NW ? `All ${NW} words found. Brilliant!` : `${W.list[k][0]} found · ${st.w.length} / ${NW}`);
 }
 function cellAt(e) {
  const r = root.getBoundingClientRect();
  const ux = (e.clientX - r.left) / r.width * PW, uy = (e.clientY - r.top) / r.height * PH;
  const cl = v => Math.max(0, Math.min(N - 1, v));
  return [cl(Math.round((uy - W.y0) / W.dy)), cl(Math.round((ux - W.x0) / W.dx))];
 }
 function focusL(r, c) {
  lcells.forEach(x => x.setAttribute("tabindex", "-1"));
  const el = lcells[r * N + c];
  el.setAttribute("tabindex", "0");
  focusQuiet(el);
 }
 function mark(p, how) {
  if (!anchor) {
   anchor = p;
   lcells[p[0] * N + p[1]].classList.add("is-anchor");
   showSel(p, p);
   announce(`First letter ${W.rows[p[0]][p[1]]}. Now ${how} the last letter.`, true);
  } else if (anchor[0] === p[0] && anchor[1] === p[1]) {
   clearSel(); announce("Selection cleared.");
  } else {
   const a = anchor, end = snap(a, p[0], p[1]);
   showSel(a, end);
   tryWord(a, end);
  }
 }
 wg.addEventListener("pointerdown", e => {
  if (e.button) return;
  e.preventDefault();
  padHide();
  const p = cellAt(e);
  focusL(p[0], p[1]);
  drag = { id: e.pointerId, start: p, end: null };
  try { wg.setPointerCapture(e.pointerId); } catch (er) {}
 });
 wg.addEventListener("pointermove", e => {
  if (!drag || e.pointerId !== drag.id) return;
  const p = cellAt(e), end = snap(drag.start, p[0], p[1]);
  if (!drag.end && end[0] === drag.start[0] && end[1] === drag.start[1]) return;
  if (!drag.end && anchor) clearSel();
  drag.end = end;
  showSel(drag.start, end);
 });
 const endDrag = e => {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null;
  if (e.type === "pointercancel") { if (d.end) clearSel(); return; }
  if (d.end && (d.end[0] !== d.start[0] || d.end[1] !== d.start[1])) { tryWord(d.start, d.end); return; }
  if (d.end) { clearSel(); return; }
  mark(d.start, "tap");   // a tap: the first tap marks the first letter, the second the last
 };
 wg.addEventListener("pointerup", endDrag);
 wg.addEventListener("pointercancel", endDrag);
 wg.addEventListener("keydown", e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const c = e.target.closest(".pz-lcell");
  if (!c) return;
  let r = +c.dataset.r, k = +c.dataset.c;
  const mv = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
  if (mv) {
   e.preventDefault();
   r = (r + mv[0] + N) % N; k = (k + mv[1] + N) % N;
   focusL(r, k);
   if (anchor) showSel(anchor, snap(anchor, r, k));
   return;
  }
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); mark([r, k], "go to"); return; }
  if (e.key === "Escape" && anchor) { e.preventDefault(); e.stopPropagation(); clearSel(); announce("Selection cleared."); }
 });

 /* ===================== QUIZ ===================== */
 const qScore = mk("span", "pz-stamp pz-score", { "aria-hidden": "true" });
 qScore.style.right = px(PW - Q.stamp[0]); qScore.style.top = py(Q.stamp[1]);
 const qEls = Q.items.map((it, i) => {
  const [x0, x1, y] = it.line;
  const wrap = mk("div", "pz-hit pz-qa");
  place(wrap, x0, y - 122, x1, y - 2);
  const lbl = `Answer ${i + 1}: ${it.q} (page ${it.page})`;
  const inp = mk("input", "pz-qin", { type: "text", autocomplete: "off", spellcheck: "false", "aria-label": lbl, maxlength: "80", enterkeyhint: "next" });
  const btn = mk("button", "pz-qbtn", { type: "button", "aria-label": lbl + ". Opens the answer sheet." });
  btn.hidden = true;
  const mk2 = mk("span", "pz-mark", { "aria-hidden": "true" });
  wrap.append(inp, btn, mk2);
  inp.addEventListener("input", () => setAnswer(i, inp.value, true));
  inp.addEventListener("focus", () => { current = inst; padHide(); });
  inp.addEventListener("keydown", e => {
   if (e.key === "Enter") { e.preventDefault(); const n = qEls[i + 1]; if (n) focusQuiet(n.inp); else inp.blur(); }
  });
  btn.addEventListener("click", () => { current = inst; padHide(); sheetOpen(i); });
  return { wrap, inp, btn, mark: mk2 };
 });
 function setAnswer(i, v, fromInput) {
  v = String(v).slice(0, 80);
  if (st.qr) { st.qr = false; qEls.forEach(q => q.wrap.classList.remove("is-shown")); }
  st.q[i] = v;
  const q = qEls[i];
  if (!fromInput) q.inp.value = v;
  q.btn.textContent = v;
  if (st.qchk) { st.qchk = false; paintQuiz(); }
  save();
 }
 function paintQuiz() {
  let right = 0;
  Q.items.forEach((it, i) => {
   const q = qEls[i], v = st.q[i], good = !!v.trim() && it.ok(norm(v));
   if (q.inp.value !== v) q.inp.value = v;
   q.btn.textContent = v;
   q.wrap.classList.toggle("is-shown", st.qr);
   if (good) right++;
   q.mark.className = "pz-mark"; q.mark.textContent = "";
   const showMark = st.qchk && !st.qr && v.trim();
   if (showMark) { q.mark.textContent = good ? "✓" : "✗"; q.mark.classList.add(good ? "is-good" : "is-bad"); }
   const desc = showMark ? (good ? "Checked: correct." : "Checked: not right yet.") : "";
   [q.inp, q.btn].forEach(el => desc ? el.setAttribute("aria-description", desc) : el.removeAttribute("aria-description"));
  });
  qScore.textContent = st.qchk && !st.qr ? `${right} / ${Q.items.length}` : "";
  return right;
 }

 /* ===================== TOOLBAR: Check / Reveal / Reset, like a rubber stamp in the margin ===================== */
 const bar = mk("div", "pz-hit pz-bar");
 bar.style.left = px(data.bar[0]); bar.style.right = px(PW - data.bar[1]); bar.style.top = py(data.bar[2]);
 const tools = mk("div", "pz-tools", { role: "toolbar", "aria-label": "Puzzles on this page" });
 const bCheck = mk("button", "pz-btn pz-btn-main", { type: "button" }); bCheck.textContent = "Check";
 const bReveal = mk("button", "pz-btn", { type: "button" }); bReveal.textContent = "Reveal";
 const bReset = mk("button", "pz-btn", { type: "button" }); bReset.textContent = "Reset";
 tools.append(bCheck, bReveal, bReset);
 bar.append(say, tools);
 say.textContent = idle;

 function twoStep(btn, label, ask, act) {   // Reveal and Reset ask once more before acting
  let t = 0;
  btn.addEventListener("click", () => {
   if (btn.dataset.armed) { clearTimeout(t); delete btn.dataset.armed; btn.textContent = label; act(); return; }
   [bReveal, bReset].forEach(b => { if (b.dataset.armed) { delete b.dataset.armed; b.textContent = b === bReveal ? "Reveal" : "Reset"; } });
   btn.dataset.armed = "1"; btn.textContent = ask;
   announce(`${ask} Press again to confirm.`, true);
   t = setTimeout(() => { if (btn.dataset.armed) { delete btn.dataset.armed; btn.textContent = label; say.textContent = idle; } }, 4000);
  });
 }
 bCheck.addEventListener("click", () => {
  st.chk = true; st.qchk = !st.qr;
  let wrong = 0, left = 0;
  for (let i = 0; i < 81; i++) if (S.given[i] === "0") { if (st.s[i] === "0") left++; else if (st.s[i] !== S.solution[i]) wrong++; }
  for (let i = 0; i < 81; i++) paintCell(i);
  const right = paintQuiz();
  save();
  const sTxt = sudSolved() ? "Sudoku solved" : wrong ? `Sudoku: ${wrong} wrong (red)` + (left ? `, ${left} left` : "") : `Sudoku: all right so far, ${left} left`;
  announce(`${sTxt} · Words ${st.w.length}/${NW} · Quiz ${right}/${Q.items.length}`);
 });
 twoStep(bReveal, "Reveal", "Show all?", () => {
  let s = "";
  for (let i = 0; i < 81; i++) {
   if (S.given[i] === "0" && st.s[i] !== S.solution[i] && !st.sr.includes(i)) st.sr.push(i);
   s += S.given[i] === "0" ? S.solution[i] : "0";
  }
  st.s = s;
  const add = W.list.map((_, k) => k).filter(k => !st.w.includes(k));
  st.w = st.w.concat(add); st.wrv = st.wrv.concat(add);
  st.q = Q.items.map(it => it.a); st.qr = true; st.chk = true; st.qchk = false;
  clearSel(); padHide(); sheetClose();
  paintAll(); save();
  announce("All the answers are filled in.");
 });
 twoStep(bReset, "Reset", "Clear all?", () => {
  st = fresh();
  clearSel(); padHide(); sheetClose();
  paintAll(); save();
  announce("The page is clean again.");
 });

 function paintAll() {
  for (let i = 0; i < 81; i++) paintCell(i);
  paintSudStamp(); paintWords(); paintQuiz();
 }

 root.append(sud, sudStamp, wg, wCount, qScore, ...qEls.map(q => q.wrap), bar);
 pageEl.appendChild(root);

 /* ---------- scale with the page: --pzw is the page width, --u one page unit, in CSS px ---------- */
 let small = null;
 function sizeTo(w) {
  if (!w) return;
  root.style.setProperty("--pzw", w.toFixed(2) + "px");
  root.style.setProperty("--u", (w / PW).toFixed(5) + "px");
  // on touch screens where the pencilled answers would be under 16px, a tap opens the answer sheet
  // with a big input (no zoom-on-focus, room for the keyboard); otherwise answers are typed on the page
  const s = coarse() && w / PW * 80 < 16;
  if (s !== small) {
   small = s;
   root.classList.toggle("pz-small", s);
   qEls.forEach(q => { q.inp.hidden = s; q.btn.hidden = !s; });
  }
  if (padOpen() && current === inst) padPlace();
 }
 if ("ResizeObserver" in window) new ResizeObserver(es => sizeTo(es[es.length - 1].contentRect.width)).observe(pageEl);
 requestAnimationFrame(() => sizeTo(pageEl.getBoundingClientRect().width || pageEl.offsetWidth));

 const inst = {
  root, sud,
  digit: d => { if (sel >= 0) setDigit(sel, d); },
  focusSel: () => { if (sel >= 0) focusQuiet(cells[sel]); },
  q: i => Q.items[i], qCount: Q.items.length, answer: i => st.q[i], setAnswer: (i, v) => setAnswer(i, v, false),
  qWrap: i => qEls[i].wrap, focusQ: i => { const q = qEls[i]; focusQuiet(q.btn.hidden ? q.inp : q.btn); },
  state: () => JSON.parse(JSON.stringify(st))
 };
 function padShow() { current = inst; padOpenFor(); }
 root.addEventListener("focusin", () => { current = inst; });
 paintAll();
 return inst;
}

// the page-turn library previews a corner fold on any mouse move near a page corner (taps send one too):
// not while the pointer is over the pad or the sheet floating above the page
const noHover = el => el.addEventListener("mousemove", e => { if (!e.buttons) e.stopPropagation(); });

/* ---------- the number pad: one floating card next to the grid, in the reader dialog ---------- */
let pad = null;
function makePad() {
 if (pad) return;
 pad = mk("div", "pz-live pz-pad", { role: "group", "aria-label": "Number pad" });
 pad.hidden = true;
 ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].forEach(k => {
  const b = mk("button", "pz-key" + (k === "0" ? " pz-key-del" : ""), { type: "button", "aria-label": k === "0" ? "Clear square" : "Write " + k, tabindex: "-1" });
  b.textContent = k === "0" ? "⌫" : k;
  b.dataset.k = k;
  pad.appendChild(b);
 });
 pad.addEventListener("mousedown", e => e.preventDefault());   // the square keeps the focus
 noHover(pad);
 pad.addEventListener("pointerdown", e => e.preventDefault());
 pad.addEventListener("click", e => {
  const b = e.target.closest(".pz-key");
  if (!b || !current) return;
  current.digit(b.dataset.k);
  current.focusSel();
 });
 // close on a press anywhere else, and when keys are used outside the puzzles (page turns)
 D.addEventListener("pointerdown", e => {
  if (!pad || pad.hidden) return;
  if (pad.contains(e.target) || (current && current.sud.contains(e.target))) return;
  padHide();
 }, true);
 D.addEventListener("keydown", e => {
  if (!pad || pad.hidden) return;
  if (!(e.target.closest && e.target.closest(".pz-live"))) padHide();
 }, true);
 addEventListener("resize", () => { if (padOpen()) padPlace(); });
}
const padOpen = () => !!(pad && !pad.hidden);
function padOpenFor() {
 makePad();
 if (pad.parentNode !== host()) host().appendChild(pad);
 pad.hidden = false;
 padPlace();
}
function padHide() { if (pad) pad.hidden = true; }
function padPlace() {
 if (!padOpen() || !current) return;
 const g = current.sud.getBoundingClientRect();
 if (!g.width) { padHide(); return; }
 pad.classList.toggle("is-touch", coarse());
 const vw = innerWidth, vh = innerHeight, m = 8, pw = pad.offsetWidth, ph = pad.offsetHeight;
 // under the grid when it fits, else above it, else beside it
 let x = g.left + g.width / 2 - pw / 2, y = g.bottom + 8;
 if (y + ph > vh - m) {
  y = g.top - ph - 8;
  if (y < m) { y = g.top + g.height / 2 - ph / 2; x = g.right + 8; if (x + pw > vw - m) x = g.left - pw - 8; }
 }
 pad.style.left = Math.round(Math.max(m, Math.min(vw - pw - m, x))) + "px";
 pad.style.top = Math.round(Math.max(m, Math.min(vh - ph - m, y))) + "px";
}

/* ---------- the answer sheet: a card above the page with a big input, for small screens ---------- */
let sheet = null, sheetI = 0;
function makeSheet() {
 if (sheet) return;
 sheet = mk("div", "pz-live pz-sheet", { role: "dialog", "aria-labelledby": "pz-sheet-q" });
 sheet.hidden = true;
 sheet.innerHTML = `
  <p class="pz-sheet-k" id="pz-sheet-k"></p>
  <p class="pz-sheet-q" id="pz-sheet-q"></p>
  <input class="pz-sheet-in" type="text" autocomplete="off" spellcheck="false" maxlength="80" enterkeyhint="next" aria-labelledby="pz-sheet-q" aria-describedby="pz-sheet-k">
  <div class="pz-sheet-row">
   <button type="button" class="pz-sbtn" data-go="-1" aria-label="Previous question">‹ Prev</button>
   <button type="button" class="pz-sbtn" data-go="1" aria-label="Next question">Next ›</button>
   <button type="button" class="pz-sbtn pz-sbtn-done" data-go="0">Done</button>
  </div>`;
 noHover(sheet);
 const inp = sheet.querySelector("input");
 inp.addEventListener("input", () => { if (current) current.setAnswer(sheetI, inp.value); });
 inp.addEventListener("keydown", e => {
  if (e.key === "Enter") { e.preventDefault(); if (current && sheetI < current.qCount - 1) sheetShow(sheetI + 1); else sheetClose(true); }
  else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); sheetClose(true); }
 });
 sheet.addEventListener("keydown", e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); sheetClose(true); } });
 sheet.addEventListener("click", e => {
  const b = e.target.closest("[data-go]");
  if (!b || !current) return;
  const d = +b.dataset.go;
  if (!d) { sheetClose(true); return; }
  sheetShow(Math.max(0, Math.min(current.qCount - 1, sheetI + d)));
 });
 D.addEventListener("pointerdown", e => {
  if (!sheet || sheet.hidden) return;
  if (sheet.contains(e.target) || (e.target.closest && e.target.closest(".pz-qa"))) return;
  sheetClose(false);
 }, true);
}
function sheetShow(i) {
 sheetI = i;
 const it = current.q(i);
 sheet.querySelector(".pz-sheet-k").textContent = `Question ${i + 1} of ${current.qCount} · answer on page ${it.page}`;
 sheet.querySelector(".pz-sheet-q").textContent = it.q;
 const inp = sheet.querySelector("input");
 inp.value = current.answer(i);
 sheet.querySelector('[data-go="-1"]').disabled = i === 0;
 sheet.querySelector('[data-go="1"]').disabled = i === current.qCount - 1;
 inp.setAttribute("enterkeyhint", i === current.qCount - 1 ? "done" : "next");
 D.querySelectorAll(".pz-qa.is-editing").forEach(x => x.classList.remove("is-editing"));
 current.qWrap(i).classList.add("is-editing");
 focusQuiet(inp);
}
function sheetOpen(i) {
 makeSheet();
 if (sheet.parentNode !== host()) host().appendChild(sheet);
 sheet.hidden = false;
 sheetShow(i);
}
function sheetClose(refocus) {
 if (!sheet || sheet.hidden) return;
 sheet.hidden = true;
 D.querySelectorAll(".pz-qa.is-editing").forEach(x => x.classList.remove("is-editing"));
 if (refocus && current) current.focusQ(sheetI);
}

window.TorchPageExtras = function (issue, pageIndex0, pageEl) {
 if (!issue || !pageEl || !issue.gamesPage || pageIndex0 !== issue.gamesPage - 1) return;
 const data = DATA[issue.id];
 if (!data) return;
 build(issue, pageEl, data);
 pageEl.classList.add("has-pz");
};
}
