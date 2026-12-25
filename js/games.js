{
/* games.js · "Fun & games": crossword, sudoku and Torch word (a Wordle-style game).
   Puzzles come from window.TORCH_GAMES (js/games-data.js). Progress is kept per puzzle set in
   localStorage key "torch-games". Everything from data is written with textContent. */
const DATA = window.TORCH_GAMES;
const root = document.getElementById("games");
const SET_ID = DATA && DATA.sets ? (DATA.sets[DATA.current] ? DATA.current : Object.keys(DATA.sets)[0]) : null;
const SET = SET_ID ? DATA.sets[SET_ID] : null;

const el = (tag, cls, text) => {
 const e = document.createElement(tag);
 if (cls) e.className = cls;
 if (text != null) e.textContent = text;
 return e;
};
const btn = (cls, text, label) => {
 const b = el("button", cls, text);
 b.type = "button";
 if (label) b.setAttribute("aria-label", label);
 return b;
};
const SVGNS = "http://www.w3.org/2000/svg";
const icon = (vb, d) => {
 const s = document.createElementNS(SVGNS, "svg");
 s.setAttribute("viewBox", vb);
 s.setAttribute("aria-hidden", "true");
 s.setAttribute("focusable", "false");
 s.innerHTML = d; // static markup only
 return s;
};
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const readerOpen = () => !!(window.TorchReader && typeof window.TorchReader.isOpen === "function" && window.TorchReader.isOpen());

/* ── storage ── */
const KEY = "torch-games";
let store = {};
try { store = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { store = {}; }
if (typeof store !== "object" || Array.isArray(store)) store = {};
const mine = () => {
 if (!store[SET_ID] || typeof store[SET_ID] !== "object") store[SET_ID] = {};
 return store[SET_ID];
};
let saveT = 0;
const save = () => {
 clearTimeout(saveT);
 saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }, 120);
};

/* two-tap confirm for destructive buttons */
const confirmable = (b, idle, ask, run) => {
 let t = 0;
 b.textContent = idle;
 b.addEventListener("click", () => {
  if (b.dataset.ask) { clearTimeout(t); delete b.dataset.ask; b.textContent = idle; run(); return; }
  b.dataset.ask = "1"; b.textContent = ask;
  t = setTimeout(() => { delete b.dataset.ask; b.textContent = idle; }, 3000);
 });
};

const doneNote = () => {
 const p = el("div", "gm-done");
 p.setAttribute("role", "status");
 return p;
};
const showDone = (box, title, text, good) => {
 box.replaceChildren();
 if (!title) { box.classList.remove("show", "good"); return; }
 if (good) box.append(icon("0 0 18 30", '<path d="M9 1c1.5 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 1.5.7 2.5 1.5 3C7 5.5 8 3 9 1z" fill="#ee5a1b"/><path d="M5 15h8l-2.2 14H7.2z" fill="currentColor"/>'));
 const t = el("div");
 t.append(el("b", null, title), el("span", null, text));
 box.append(t);
 box.classList.add("show");
 box.classList.toggle("good", !!good);
};

/* ════════════════ CROSSWORD ════════════════ */
const makeCrossword = (cw) => {
 const grid = cw.grid.map(r => String(r).toUpperCase());
 const R = grid.length, C = Math.max(...grid.map(r => r.length));
 const open = (r, c) => r >= 0 && c >= 0 && r < R && c < C && /[A-Z]/.test(grid[r][c] || "#");
 const cells = [];
 const words = [];
 let n = 0;
 for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
  const cell = { i: r * C + c, r, c, ans: open(r, c) ? grid[r][c] : "", a: -1, d: -1, num: 0 };
  cells.push(cell);
 }
 const used = { across: new Set(), down: new Set() };
 const clueFor = (dir, answer) => {
  const list = Array.isArray(cw[dir]) ? cw[dir] : [];
  const k = list.findIndex((x, j) => x && String(x.answer).toUpperCase() === answer && !used[dir].has(j));
  if (k < 0) return "";
  used[dir].add(k);
  return String(list[k].clue || "");
 };
 for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
  if (!open(r, c)) continue;
  const a = !open(r, c - 1) && open(r, c + 1);
  const d = !open(r - 1, c) && open(r + 1, c);
  if (a || d) cells[r * C + c].num = ++n;
  if (a) {
   const w = { dir: "a", num: n, cells: [] };
   for (let k = c; open(r, k); k++) { w.cells.push(r * C + k); cells[r * C + k].a = words.length; }
   w.answer = w.cells.map(i => cells[i].ans).join("");
   w.clue = clueFor("across", w.answer);
   words.push(w);
  }
  if (d) {
   const w = { dir: "d", num: n, cells: [] };
   for (let k = r; open(k, c); k++) { w.cells.push(k * C + c); cells[k * C + c].d = words.length; }
   w.answer = w.cells.map(i => cells[i].ans).join("");
   w.clue = clueFor("down", w.answer);
   words.push(w);
  }
 }
 const white = cells.filter(x => x.ans);

 /* state */
 const st = mine();
 const saved = st.cw && Array.isArray(st.cw.f) && st.cw.f.length === cells.length ? st.cw.f : null;
 const fill = cells.map((x, i) => (saved && x.ans && /^[A-Z]$/.test(saved[i])) ? saved[i] : "");
 const revealed = new Set(st.cw && Array.isArray(st.cw.rv) ? st.cw.rv.filter(i => cells[i] && cells[i].ans) : []);
 let cur = white.length ? white[0].i : 0;
 let dir = cells[cur] && cells[cur].a >= 0 ? "a" : "d";
 const persist = () => { st.cw = { f: fill, rv: [...revealed] }; save(); };

 /* DOM */
 const wrap = el("div", "cw");
 const main = el("div", "cw-main");
 const bar = el("div", "cw-bar");
 const prev = btn("cw-step", null, "Previous clue");
 prev.append(icon("0 0 16 16", '<path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.8"/>'));
 const next = btn("cw-step", null, "Next clue");
 next.append(icon("0 0 16 16", '<path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8"/>'));
 const barText = el("div", "cw-bar-t");
 barText.setAttribute("aria-live", "polite");
 const barNum = el("b");
 const barClue = el("span");
 barText.append(barNum, barClue);
 bar.append(prev, barText, next);

 const board = el("div", "cw-board");
 const gridEl = el("div", "cw-grid");
 gridEl.style.setProperty("--cols", C);
 gridEl.setAttribute("aria-hidden", "true"); // the input + clue lists carry everything for screen readers
 gridEl.addEventListener("mousedown", e => e.preventDefault()); // keep the phone keyboard up while tapping squares
 const cellEls = cells.map(x => {
  const d = el("div", x.ans ? "cw-cell" : "cw-cell blk");
  if (x.ans) {
   if (x.num) d.append(el("span", "n", String(x.num)));
   d.append(el("span", "l"));
  }
  gridEl.append(d);
  return d;
 });
 const input = el("input", "cw-input");
 input.type = "text";
 Object.entries({ autocomplete: "off", autocorrect: "off", autocapitalize: "characters", spellcheck: "false",
  inputmode: "text", enterkeyhint: "next", maxlength: "4" }).forEach(([k, v]) => input.setAttribute(k, v));
 const SENT = "-";
 input.value = SENT;
 board.append(gridEl, input);

 const acts = el("div", "gm-actions");
 const bCheck = btn("gm-btn", "Check");
 const bReveal = btn("gm-btn", "Reveal letter");
 const bClear = btn("gm-btn ghost");
 acts.append(bCheck, bReveal, bClear);
 const done = doneNote();
 main.append(bar, board, acts, done);

 const clues = el("div", "cw-clues");
 const lis = [];
 [["a", "Across"], ["d", "Down"]].forEach(([dk, name]) => {
  const sec = el("section", "cw-list");
  const h = el("h3", null, name);
  const ol = el("ol");
  words.forEach((w, wi) => {
   if (w.dir !== dk) return;
   const li = el("li");
   const b = btn(null);
   b.append(el("span", "cn", String(w.num)), el("span", "ct", w.clue || "(no clue)"));
   b.setAttribute("aria-label", `${w.num} ${name}: ${w.clue}. ${w.cells.length} letters`);
   b.addEventListener("click", () => { selectWord(wi, true); });
   li.append(b);
   ol.append(li);
   lis[wi] = li;
  });
  sec.append(h, ol);
  clues.append(sec);
 });
 wrap.append(main, clues);

 /* logic */
 const wordOf = (i, d) => cells[i] ? (d === "a" ? cells[i].a : cells[i].d) : -1;
 const curWord = () => wordOf(cur, dir);
 const pos = () => {
  const w = words[curWord()];
  return w ? w.cells.indexOf(cur) : -1;
 };
 const placeInput = () => {
  const ce = cellEls[cur];
  if (!ce) return;
  input.style.left = ce.offsetLeft + "px";
  input.style.top = ce.offsetTop + "px";
  input.style.width = ce.offsetWidth + "px";
  input.style.height = ce.offsetHeight + "px";
 };
 const render = () => {
  const wi = curWord();
  const w = words[wi];
  const xw = wordOf(cur, dir === "a" ? "d" : "a");
  cells.forEach((x, i) => {
   if (!x.ans) return;
   const ce = cellEls[i];
   ce.querySelector(".l").textContent = fill[i];
   ce.classList.toggle("on", !!w && w.cells.includes(i));
   ce.classList.toggle("cur", i === cur);
   ce.classList.toggle("rev", revealed.has(i));
  });
  words.forEach((ww, k) => {
   const li = lis[k];
   if (!li) return;
   li.classList.toggle("on", k === wi);
   li.classList.toggle("x", k === xw);
   li.classList.toggle("full", ww.cells.every(i => fill[i]));
  });
  if (w) {
   const name = w.dir === "a" ? "Across" : "Down";
   barNum.textContent = w.num + (w.dir === "a" ? "A" : "D");
   barClue.textContent = w.clue;
   const p = w.cells.indexOf(cur) + 1;
   input.setAttribute("aria-label", `Crossword. ${w.num} ${name}: ${w.clue}. ${w.cells.length} letters, square ${p} of ${w.cells.length}` +
    (fill[cur] ? `, filled with ${fill[cur]}` : ", empty") + ". Type a letter. Space switches direction.");
  }
  placeInput();
 };
 const select = (i, d) => {
  if (!cells[i] || !cells[i].ans) return;
  cur = i;
  if (d) dir = d;
  if (wordOf(cur, dir) < 0) dir = dir === "a" ? "d" : "a";
  render();
 };
 const selectWord = (wi, focus) => {
  const w = words[wi];
  if (!w) return;
  const first = w.cells.find(i => !fill[i]);
  select(first != null ? first : w.cells[0], w.dir);
  if (focus) focusInput();
 };
 const focusInput = () => {
  placeInput();
  try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
  const r = board.getBoundingClientRect();
  if (r.top < 0 || r.bottom > innerHeight) bar.scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" });
 };
 const step = (delta) => {
  const order = words.map((w, k) => k).filter(k => words[k].dir === "a").concat(words.map((w, k) => k).filter(k => words[k].dir === "d"));
  const at = order.indexOf(curWord());
  selectWord(order[(at + delta + order.length) % order.length]);
 };
 const clearBad = (i) => cellEls[i] && cellEls[i].classList.remove("bad");
 const checkDone = () => {
  const full = white.every(x => fill[x.i]);
  if (!full) { showDone(done, ""); return; }
  if (white.every(x => fill[x.i] === x.ans)) {
   showDone(done, "Solved. Well played!", revealed.size ? `You had ${revealed.size} letter${revealed.size > 1 ? "s" : ""} revealed. Try the sudoku next.` : "Every square is right. Try the sudoku next.", true);
   wrap.classList.add("solved");
  } else {
   showDone(done, "Not quite yet", "Every square is filled but some letters are wrong. Press Check to find them.");
  }
 };
 const put = (ch) => {
  if (!cells[cur] || !cells[cur].ans) return;
  if (revealed.has(cur) && fill[cur] === cells[cur].ans) { /* revealed letters stay */ }
  else { fill[cur] = ch; clearBad(cur); }
  wrap.classList.remove("solved");
  const w = words[curWord()];
  if (w) {
   const p = w.cells.indexOf(cur);
   if (p < w.cells.length - 1) cur = w.cells[p + 1];
  }
  render(); persist(); checkDone();
 };
 const back = () => {
  if (!cells[cur]) return;
  if (fill[cur] && !revealed.has(cur)) { fill[cur] = ""; clearBad(cur); }
  else {
   const w = words[curWord()];
   const p = pos();
   if (w && p > 0) {
    cur = w.cells[p - 1];
    if (!revealed.has(cur)) { fill[cur] = ""; clearBad(cur); }
   }
  }
  wrap.classList.remove("solved");
  render(); persist(); checkDone();
 };
 const move = (dr, dc) => {
  const want = dr ? "d" : "a";
  if (dir !== want && wordOf(cur, want) >= 0) { dir = want; render(); return; }
  let r = cells[cur].r + dr, c = cells[cur].c + dc;
  while (r >= 0 && c >= 0 && r < R && c < C) {
   if (cells[r * C + c].ans) { select(r * C + c, wordOf(r * C + c, want) >= 0 ? want : null); return; }
   r += dr; c += dc;
  }
 };
 const toggleDir = () => {
  const other = dir === "a" ? "d" : "a";
  if (wordOf(cur, other) >= 0) { dir = other; render(); }
 };

 cellEls.forEach((ce, i) => {
  if (!cells[i].ans) return;
  ce.addEventListener("click", () => {
   if (i === cur && document.activeElement === input) toggleDir();
   else select(i);
   focusInput();
  });
 });
 prev.addEventListener("click", () => { step(-1); focusInput(); });
 next.addEventListener("click", () => { step(1); focusInput(); });
 input.addEventListener("keydown", (e) => {
  if (e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  let handled = true;
  if (k === "ArrowLeft") move(0, -1);
  else if (k === "ArrowRight") move(0, 1);
  else if (k === "ArrowUp") move(-1, 0);
  else if (k === "ArrowDown") move(1, 0);
  else if (k === "Backspace") back();
  else if (k === "Delete") { if (!revealed.has(cur)) { fill[cur] = ""; clearBad(cur); } render(); persist(); checkDone(); }
  else if (k === " ") toggleDir();
  else if (k === "Enter") step(e.shiftKey ? -1 : 1);
  else if (/^[a-z]$/i.test(k)) put(k.toUpperCase());
  else handled = false;
  if (handled) e.preventDefault();
 });
 /* phone keyboards (Android Gboard etc.) send "input" events, often with keyCode 229.
    The input always holds one sentinel character so Backspace on it still fires an event. */
 input.addEventListener("input", (e) => {
  const v = input.value;
  const type = e.inputType || "";
  if (type === "insertFromComposition" || type === "insertReplacementText") { /* commit or autocorrect of a letter already taken */ }
  else if (type.startsWith("delete") || v.length < SENT.length) back();
  else {
   const letters = ((e.data || "") + "").replace(/[^a-z]/gi, "") || v.replace(SENT, "").replace(/[^a-z]/gi, "");
   if (letters) put(letters.slice(-1).toUpperCase());
  }
  input.value = SENT;
  try { input.setSelectionRange(1, 1); } catch (err) {}
 });
 input.addEventListener("focus", () => { wrap.classList.add("typing"); try { input.setSelectionRange(1, 1); } catch (err) {} });
 input.addEventListener("blur", () => wrap.classList.remove("typing"));

 bCheck.addEventListener("click", () => {
  let wrong = 0;
  white.forEach(x => {
   const bad = !!fill[x.i] && fill[x.i] !== x.ans;
   cellEls[x.i].classList.toggle("bad", bad);
   if (bad) wrong++;
  });
  const filled = white.filter(x => fill[x.i]).length;
  if (white.every(x => fill[x.i] === x.ans)) checkDone();
  else showDone(done, wrong ? `${wrong} wrong letter${wrong > 1 ? "s" : ""}` : "No mistakes so far",
   wrong ? "They are crossed out in the grid. Fix them and keep going." : `${filled} of ${white.length} squares filled, all correct.`);
 });
 bReveal.addEventListener("click", () => {
  if (!cells[cur] || !cells[cur].ans) return;
  fill[cur] = cells[cur].ans;
  revealed.add(cur);
  clearBad(cur);
  render(); persist(); checkDone();
  focusInput();
 });
 confirmable(bClear, "Clear", "Tap again to clear", () => {
  fill.fill(""); revealed.clear();
  cellEls.forEach(c => c.classList.remove("bad"));
  wrap.classList.remove("solved");
  showDone(done, "");
  selectWord(0);
  persist();
 });
 addEventListener("resize", placeInput);

 render();
 checkDone();
 return { el: wrap, title: cw.title || "Crossword", shown: () => placeInput() };
};

/* ════════════════ SUDOKU ════════════════ */
const makeSudoku = (sd) => {
 const P = String(sd.puzzle || "").replace(/[^0-9.]/g, "").replace(/\./g, "0");
 const S = String(sd.solution || "").replace(/[^0-9]/g, "");
 if (P.length !== 81 || S.length !== 81) return null;
 const given = [...P].map(ch => ch !== "0");
 const sol = [...S].map(Number);
 const st = mine();
 const sv = st.sd && typeof st.sd.v === "string" && st.sd.v.length === 81 ? st.sd.v : null;
 const v = [...P].map((ch, i) => given[i] ? +ch : (sv ? +sv[i] || 0 : 0));
 const notes = Array.from({ length: 81 }, (x, i) => st.sd && Array.isArray(st.sd.n) ? (st.sd.n[i] | 0) & 0x3fe : 0);
 let sel = given.indexOf(false);
 let noteMode = false;
 const persist = () => { st.sd = { v: v.join(""), n: notes }; save(); };

 const wrap = el("div", "sd");
 const board = el("div", "sd-board");
 const gridEl = el("div", "sd-grid");
 gridEl.setAttribute("role", "grid");
 gridEl.setAttribute("aria-label", "Sudoku, 9 by 9. Arrow keys move, 1 to 9 fill a square, Backspace erases, N toggles notes.");
 const cellEls = [];
 for (let r = 0; r < 9; r++) {
  const row = el("div", "sd-row");
  row.setAttribute("role", "row");
  for (let c = 0; c < 9; c++) {
   const i = r * 9 + c;
   const d = el("div", "sd-cell" + (given[i] ? " given" : "") + (c === 2 || c === 5 ? " br" : "") + (r === 2 || r === 5 ? " bb" : ""));
   d.setAttribute("role", "gridcell");
   d.tabIndex = -1;
   d.addEventListener("click", () => { selectCell(i, true); });
   row.append(d);
   cellEls.push(d);
  }
  gridEl.append(row);
 }
 board.append(gridEl);

 const side = el("div", "sd-side");
 const pad = el("div", "sd-pad");
 pad.setAttribute("aria-label", "Number pad");
 pad.setAttribute("role", "group");
 const padBtns = [];
 for (let d = 1; d <= 9; d++) {
  const b = btn("sd-num", null, "Enter " + d);
  b.append(el("span", null, String(d)), el("small"));
  b.addEventListener("click", () => enter(d));
  pad.append(b);
  padBtns.push(b);
 }
 const bErase = btn("sd-tool", null, "Erase square");
 bErase.append(icon("0 0 20 20", '<path d="M7 4h10v12H7l-5-6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="m10 7.5 5 5m0-5-5 5" stroke="currentColor" stroke-width="1.6"/>'), el("span", null, "Erase"));
 bErase.addEventListener("click", () => enter(0));
 const bNotes = btn("sd-tool");
 bNotes.setAttribute("aria-pressed", "false");
 bNotes.append(icon("0 0 20 20", '<path d="M4 16l1-4 8.5-8.5 3 3L8 15z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 5l3 3" stroke="currentColor" stroke-width="1.6"/>'), el("span", null, "Notes"), el("i", "sd-sw", "Off"));
 bNotes.addEventListener("click", () => setNotes(!noteMode));
 pad.append(bErase, bNotes);

 const acts = el("div", "gm-actions");
 const bCheck = btn("gm-btn", "Check");
 const bClear = btn("gm-btn ghost");
 acts.append(bCheck, bClear);
 const tip = el("p", "gm-tip", "Tap a square, then a number. Turn on Notes to pencil in candidates.");
 const done = doneNote();
 side.append(pad, acts, done, tip);
 wrap.append(board, side);

 const setNotes = (on) => {
  noteMode = on;
  bNotes.setAttribute("aria-pressed", String(on));
  bNotes.querySelector(".sd-sw").textContent = on ? "On" : "Off";
  wrap.classList.toggle("noting", on);
 };
 const peers = (i) => {
  const r = i / 9 | 0, c = i % 9, br = r - r % 3, bc = c - c % 3;
  const out = new Set();
  for (let k = 0; k < 9; k++) { out.add(r * 9 + k); out.add(k * 9 + c); out.add((br + (k / 3 | 0)) * 9 + bc + k % 3); }
  out.delete(i);
  return out;
 };
 const render = () => {
  const pe = sel >= 0 ? peers(sel) : new Set();
  const sv = sel >= 0 ? v[sel] : 0;
  cellEls.forEach((d, i) => {
   d.classList.toggle("sel", i === sel);
   d.classList.toggle("zone", pe.has(i));
   d.classList.toggle("same", !!sv && v[i] === sv && i !== sel);
   d.tabIndex = i === sel ? 0 : -1;
   d.replaceChildren();
   const r = (i / 9 | 0) + 1, c = i % 9 + 1;
   if (v[i]) {
    d.append(el("span", "v", String(v[i])));
    d.setAttribute("aria-label", `Row ${r}, column ${c}: ${v[i]}${given[i] ? ", given" : ""}`);
   } else if (notes[i]) {
    const g = el("span", "nt");
    const list = [];
    for (let k = 1; k <= 9; k++) { const s = el("span", null, notes[i] & (1 << k) ? String(k) : ""); g.append(s); if (notes[i] & (1 << k)) list.push(k); }
    d.append(g);
    d.setAttribute("aria-label", `Row ${r}, column ${c}: empty, notes ${list.join(" ")}`);
   } else d.setAttribute("aria-label", `Row ${r}, column ${c}: empty`);
  });
  const counts = Array(10).fill(0);
  v.forEach(x => counts[x]++);
  padBtns.forEach((b, k) => {
   const left = 9 - counts[k + 1];
   b.querySelector("small").textContent = left > 0 ? String(left) : "";
   b.classList.toggle("used", left <= 0);
  });
 };
 const selectCell = (i, focus) => {
  sel = Math.max(0, Math.min(80, i));
  render();
  if (focus) { try { cellEls[sel].focus({ preventScroll: true }); } catch (e) { cellEls[sel].focus(); } }
 };
 const checkDone = () => {
  if (v.every((x, i) => x === sol[i])) { showDone(done, "Solved. Nicely done!", "Every row, column and box adds up. Fancy a word game?", true); wrap.classList.add("solved"); }
  else if (v.every(x => x)) showDone(done, "Not quite yet", "The grid is full but something is off. Press Check to see where.");
  else showDone(done, "");
 };
 const enter = (d) => {
  if (sel < 0 || given[sel]) { render(); return; }
  cellEls[sel].classList.remove("bad");
  wrap.classList.remove("solved");
  if (d === 0) { if (v[sel]) v[sel] = 0; else notes[sel] = 0; }
  else if (noteMode && !v[sel]) notes[sel] ^= (1 << d);
  else {
   v[sel] = v[sel] === d ? 0 : d;
   if (v[sel]) { notes[sel] = 0; peers(sel).forEach(p => { notes[p] &= ~(1 << d); }); }
  }
  render(); persist(); checkDone();
 };
 gridEl.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  const r = sel / 9 | 0, c = sel % 9;
  let handled = true;
  if (k === "ArrowLeft") selectCell(r * 9 + (c + 8) % 9, true);
  else if (k === "ArrowRight") selectCell(r * 9 + (c + 1) % 9, true);
  else if (k === "ArrowUp") selectCell(((r + 8) % 9) * 9 + c, true);
  else if (k === "ArrowDown") selectCell(((r + 1) % 9) * 9 + c, true);
  else if (/^[1-9]$/.test(k)) enter(+k);
  else if (k === "Backspace" || k === "Delete" || k === "0") enter(0);
  else if (k === "n" || k === "N") setNotes(!noteMode);
  else handled = false;
  if (handled) e.preventDefault();
 });
 bCheck.addEventListener("click", () => {
  let wrong = 0, empty = 0;
  v.forEach((x, i) => {
   const bad = !!x && !given[i] && x !== sol[i];
   cellEls[i].classList.toggle("bad", bad);
   if (bad) wrong++;
   if (!x) empty++;
  });
  if (!wrong && !empty) checkDone();
  else showDone(done, wrong ? `${wrong} mistake${wrong > 1 ? "s" : ""}` : "No mistakes so far",
   wrong ? "They are marked in the grid. Erase them and try again." : `${empty} square${empty > 1 ? "s" : ""} still to fill.`);
 });
 confirmable(bClear, "Restart", "Tap again to restart", () => {
  v.forEach((x, i) => { if (!given[i]) v[i] = 0; notes[i] = 0; });
  cellEls.forEach(c => c.classList.remove("bad"));
  wrap.classList.remove("solved");
  showDone(done, "");
  render(); persist();
 });
 render();
 checkDone();
 return { el: wrap, title: sd.title ? "Sudoku · " + sd.title : "Sudoku" };
};

/* ════════════════ TORCH WORD ════════════════ */
const makeWord = (wd) => {
 const answers = String(wd.answers || "").toUpperCase().split(/[^A-Z]+/).filter(w => w.length === 5);
 if (!answers.length) return null;
 const allowed = new Set(String(DATA.allowed || "").toUpperCase().split(/[^A-Z]+/).filter(w => w.length === 5));
 answers.forEach(a => allowed.add(a));
 const start = Date.parse((wd.start || "2026-12-01") + "T00:00:00");
 const now = new Date();
 const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
 const day = Math.max(0, Math.round((todayMid - (isNaN(start) ? todayMid : start)) / 864e5));
 const daily = day % answers.length;

 const st = mine();
 if (!st.wd || typeof st.wd !== "object") st.wd = {};
 const W = st.wd;
 if (!W.g || typeof W.g !== "object") W.g = {};
 if (W.day !== day) { W.day = day; W.cur = daily; }
 let idx = Number.isInteger(W.cur) && W.cur >= 0 && W.cur < answers.length ? W.cur : daily;

 const ROWS = 6, LEN = 5;
 const result = el("div", "wd-result");
 result.setAttribute("role", "status");
 let guesses = [], typed = "", busy = false;

 const wrap = el("div", "wd");
 const left = el("div", "wd-play");
 const head = el("div", "wd-head");
 const label = el("p", "wd-label");
 head.append(label);
 const boardEl = el("div", "wd-board");
 boardEl.setAttribute("role", "group");
 const rows = [];
 for (let r = 0; r < ROWS; r++) {
  const row = el("div", "wd-row");
  row.setAttribute("role", "group");
  const tiles = [];
  for (let k = 0; k < LEN; k++) { const t = el("div", "wd-tile"); t.append(el("span")); row.append(t); tiles.push(t); }
  boardEl.append(row);
  rows.push({ row, tiles });
 }
 const toast = el("div", "wd-toast");
 toast.setAttribute("role", "status");
 toast.setAttribute("aria-live", "assertive");
 const boardWrap = el("div", "wd-boardwrap");
 boardWrap.append(boardEl, toast);

 const kb = el("div", "wd-kb");
 kb.setAttribute("role", "group");
 kb.setAttribute("aria-label", "Letter keyboard");
 const keyEls = {};
 ["QWERTYUIOP", "ASDFGHJKL", "+ZXCVBNM-"].forEach(line => {
  const row = el("div", "wd-kr");
  [...line].forEach(ch => {
   let b;
   if (ch === "+") { b = btn("wd-key wide", "Enter", "Enter guess"); b.dataset.k = "Enter"; }
   else if (ch === "-") {
    b = btn("wd-key wide", null, "Delete letter"); b.dataset.k = "Backspace";
    b.append(icon("0 0 24 24", '<path d="M8 5h12v14H8l-6-7z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="m11 9 6 6m0-6-6 6" stroke="currentColor" stroke-width="1.7"/>'));
   } else { b = btn("wd-key", ch); b.dataset.k = ch; keyEls[ch] = b; }
   b.addEventListener("mousedown", e => e.preventDefault()); // keep focus where it was, so Enter on a physical keyboard submits
   b.addEventListener("click", () => key(b.dataset.k));
   row.append(b);
  });
  kb.append(row);
 });
 left.append(head, boardWrap, result, kb);

 const side = el("div", "wd-side");
 const how = el("div", "wd-how");
 how.append(el("h3", null, "How to play"),
  el("p", null, "Guess the five-letter word in six tries. Type a word and press Enter. Each tile then shows how close you were."));
 const legend = el("ul", "wd-legend");
 [["c", "T", "Right letter, right spot"], ["p", "O", "In the word, wrong spot"], ["a", "R", "Not in the word"]].forEach(([s, ch, t]) => {
  const li = el("li");
  const tile = el("span", "wd-tile mini " + s);
  tile.append(el("span", null, ch));
  li.append(tile, el("span", null, t));
  legend.append(li);
 });
 how.append(legend, el("p", "gm-tip", "A new word every day. Finished? Play the next one for practice."));
 side.append(how);
 wrap.append(left, side);

 const answer = () => answers[idx];
 const score = (g, a) => {
  const res = Array(LEN).fill("a");
  const left2 = {};
  for (let k = 0; k < LEN; k++) { if (g[k] === a[k]) res[k] = "c"; else left2[a[k]] = (left2[a[k]] || 0) + 1; }
  for (let k = 0; k < LEN; k++) if (res[k] !== "c" && left2[g[k]]) { res[k] = "p"; left2[g[k]]--; }
  return res;
 };
 const NAMES = { c: "right spot", p: "in the word", a: "not in the word" };
 const finished = () => guesses.length && (guesses[guesses.length - 1] === answer() || guesses.length >= ROWS);
 const won = () => guesses.includes(answer());
 const persist = () => { W.cur = idx; W.g[idx] = guesses.slice(); save(); };

 const paintRow = (r, word, res, animate) => {
  const { tiles, row } = rows[r];
  const parts = [];
  tiles.forEach((t, k) => {
   t.querySelector("span").textContent = word[k] || "";
   t.classList.toggle("filled", !!word[k]);
   t.classList.remove("c", "p", "a", "flip", "pop");
   if (res) {
    parts.push(`${word[k]} ${NAMES[res[k]]}`);
    if (animate && !reduced()) {
     t.style.animationDelay = (k * 0.22) + "s";
     t.classList.add("flip");
     setTimeout(() => t.classList.add(res[k]), k * 220 + 230);
    } else t.classList.add(res[k]);
   }
  });
  row.setAttribute("aria-label", res ? `Guess ${r + 1}: ${parts.join(", ")}` : word ? `Row ${r + 1}: ${word.split("").join(" ")}` : `Row ${r + 1}: empty`);
 };
 const paintKeys = () => {
  const best = {};
  const rank = { a: 1, p: 2, c: 3 };
  guesses.forEach(g => score(g, answer()).forEach((s, k) => { if (!best[g[k]] || rank[s] > rank[best[g[k]]]) best[g[k]] = s; }));
  Object.entries(keyEls).forEach(([ch, b]) => {
   b.classList.remove("c", "p", "a");
   if (best[ch]) b.classList.add(best[ch]);
   b.setAttribute("aria-label", best[ch] ? `${ch}, ${NAMES[best[ch]]}` : ch);
  });
 };
 let toastT = 0;
 const say = (msg, ms) => {
  clearTimeout(toastT);
  toast.textContent = msg;
  toast.classList.add("show");
  toastT = setTimeout(() => toast.classList.remove("show"), ms || 1600);
 };
 const shareText = () => {
  const E = { c: "🟧", p: "🟦", a: "⬛" };
  const lines = guesses.map(g => score(g, answer()).map(s => E[s]).join(""));
  return `The Torch · Torch word Nº ${idx + 1} ${won() ? guesses.length : "X"}/${ROWS}\n\n${lines.join("\n")}`;
 };
 const showResult = () => {
  result.replaceChildren();
  if (!finished()) { result.classList.remove("show"); return; }
  const n = guesses.length;
  const praise = ["Genius!", "Magnificent!", "Impressive!", "Splendid!", "Great!", "Phew, close one!"];
  const h = el("p", "wd-r-h", won() ? praise[n - 1] : "Out of tries");
  const p = el("p", "wd-r-p");
  p.append(won() ? `You found it in ${n} ${n === 1 ? "try" : "tries"}. The word was ` : "The word was ", el("b", null, answer()), ".");
  const row = el("div", "gm-actions");
  const bShare = btn("gm-btn solid");
  bShare.append(icon("0 0 20 20", '<rect x="6" y="6" width="10" height="11" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4 13V4.5A1.5 1.5 0 0 1 5.5 3H12" fill="none" stroke="currentColor" stroke-width="1.6"/>'), el("span", null, "Copy result"));
  const fallback = el("textarea", "wd-copy");
  fallback.readOnly = true;
  fallback.rows = 8;
  fallback.hidden = true;
  fallback.setAttribute("aria-label", "Your result, ready to copy");
  bShare.addEventListener("click", () => {
   const text = shareText();
   const fail = () => {
    fallback.value = text; fallback.hidden = false;
    fallback.focus(); fallback.select();
    say("Copy was blocked. Select the text below and copy it.", 2600);
   };
   try {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => say("Copied. Paste it anywhere!"), fail);
    else fail();
   } catch (e) { fail(); }
  });
  const bNext = btn("gm-btn", "Next word");
  bNext.addEventListener("click", () => { load((idx + 1) % answers.length); });
  row.append(bShare, bNext);
  result.append(h, p, row, fallback);
  result.classList.add("show");
 };
 const renderAll = () => {
  for (let r = 0; r < ROWS; r++) {
   if (r < guesses.length) paintRow(r, guesses[r], score(guesses[r], answer()), false);
   else paintRow(r, r === guesses.length ? typed : "", null, false);
  }
  paintKeys();
  showResult();
  label.replaceChildren(el("b", null, `Nº ${idx + 1}`), idx === daily ? " · Today's word" : " · Practice word");
  boardEl.setAttribute("aria-label", `Torch word number ${idx + 1}. ${guesses.length} of ${ROWS} guesses used.`);
  wrap.classList.toggle("over", !!finished());
 };
 const load = (i) => {
  idx = i;
  const g = Array.isArray(W.g[idx]) ? W.g[idx].filter(x => typeof x === "string" && /^[A-Z]{5}$/.test(x)).slice(0, ROWS) : [];
  guesses = g; typed = ""; busy = false;
  W.cur = idx; save();
  renderAll();
 };
 const submit = () => {
  const r = guesses.length;
  if (typed.length < LEN) { shake(r); say("Not enough letters"); return; }
  if (!allowed.has(typed)) { shake(r); say("Not in word list"); return; }
  const g = typed;
  const res = score(g, answer());
  guesses.push(g); typed = "";
  persist();
  busy = true;
  paintRow(r, g, res, true);
  const wait = reduced() ? 0 : LEN * 220 + 320;
  setTimeout(() => {
   busy = false;
   paintKeys();
   if (g === answer()) {
    if (!reduced()) rows[r].tiles.forEach((t, k) => { t.style.animationDelay = (k * 0.08) + "s"; t.classList.remove("flip"); void t.offsetWidth; t.classList.add("pop"); });
    say(["Genius!", "Magnificent!", "Impressive!", "Splendid!", "Great!", "Phew!"][r], 1400);
   } else if (guesses.length >= ROWS) say(answer(), 2400);
   renderAll();
  }, wait);
 };
 const shake = (r) => {
  if (reduced()) return;
  const row = rows[r].row;
  row.classList.remove("shake"); void row.offsetWidth; row.classList.add("shake");
 };
 const key = (k) => {
  if (busy || finished()) return;
  const r = guesses.length;
  if (k === "Enter") submit();
  else if (k === "Backspace") { typed = typed.slice(0, -1); paintRow(r, typed, null, false); }
  else if (/^[A-Z]$/.test(k) && typed.length < LEN) {
   typed += k;
   paintRow(r, typed, null, false);
   const t = rows[r].tiles[typed.length - 1];
   if (!reduced()) { t.classList.remove("pop"); void t.offsetWidth; t.style.animationDelay = "0s"; t.classList.add("pop"); }
  }
 };
 /* physical keyboard: only while this game is on screen and nothing else wants the keys */
 let visible = false;
 if ("IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(x => { visible = x.isIntersecting; }), { threshold: 0.35 }).observe(boardEl);
 else visible = true;
 document.addEventListener("keydown", (e) => {
  if (!visible || wrap.offsetParent === null || readerOpen() || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
  const t = e.target;
  if (t && t.closest && t.closest("input, textarea, select, [contenteditable=true], dialog, .cw, .sd")) return;
  if (t && t.closest && t.closest("button, a, [role=tab]") && (e.key === "Enter" || e.key === " ")) return;
  const k = e.key;
  if (k === "Enter" || k === "Backspace") { key(k); e.preventDefault(); }
  else if (/^[a-z]$/i.test(k)) { key(k.toUpperCase()); e.preventDefault(); }
 });

 load(idx);
 return { el: wrap, title: wd.title || "Torch word" };
};

/* ════════════════ SECTION ════════════════ */
if (root && !SET) root.hidden = true;
if (root && SET) {
 const head = el("div", "wrap gm-head");
 const titleBox = el("div");
 const kick = el("p", "gm-kick");
 kick.append("Fun & games");
 if (SET.label && !(SET.sample || SET.note)) kick.append(el("span", null, " · " + SET.label));
 const h = el("h2", null, "Puzzles from ");
 h.id = "games-h";
 h.append(el("em", null, "the back page"));
 titleBox.append(kick, h);
 const lede = el("div", "gm-lede");
 lede.append(el("p", null, "Every issue ends with a crossword, a sudoku and a word game. Solve them right here; your progress stays on this device."));
 head.append(titleBox, lede);

 const body = el("div", "wrap gm-body");
 const tabs = el("div", "gm-tabs");
 tabs.setAttribute("role", "tablist");
 tabs.setAttribute("aria-label", "Puzzles");
 const ICONS = {
  crossword: '<rect x="2.5" y="2.5" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M2.5 9h19M2.5 15h19M9 2.5v19M15 2.5v19" stroke="currentColor" stroke-width="1"/><rect x="9" y="2.5" width="6" height="6.5" fill="currentColor"/><rect x="15" y="15" width="6.5" height="6.5" fill="currentColor"/>',
  sudoku: '<rect x="2.5" y="2.5" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8.8 2.5v19M15.2 2.5v19M2.5 8.8h19M2.5 15.2h19" stroke="currentColor" stroke-width="1"/><text x="5.6" y="7.6" font-size="5.4" font-family="Inter,sans-serif" font-weight="700" text-anchor="middle" fill="currentColor">7</text><text x="12" y="14" font-size="5.4" font-family="Inter,sans-serif" font-weight="700" text-anchor="middle" fill="currentColor">3</text><text x="18.4" y="20.4" font-size="5.4" font-family="Inter,sans-serif" font-weight="700" text-anchor="middle" fill="currentColor">9</text>',
  word: '<rect x="1.5" y="7" width="6" height="6" fill="currentColor"/><rect x="9" y="7" width="6" height="6" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="16.5" y="7" width="6" height="6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M1.5 17h21" stroke="currentColor" stroke-width="1.4"/>'
 };
 const games = [];
 const add = (id, label, make, data) => {
  if (!data) return;
  let g = null;
  try { g = make(data); } catch (e) { g = null; if (window.console) console.warn("games:", id, e); }
  if (!g) return;
  const tab = el("button", "gm-tab");
  tab.type = "button";
  tab.id = "gm-tab-" + id;
  tab.setAttribute("role", "tab");
  tab.setAttribute("aria-controls", "gm-panel-" + id);
  tab.append(icon("0 0 24 24", ICONS[id]), el("span", null, label));
  const panel = el("div", "gm-panel");
  panel.id = "gm-panel-" + id;
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", tab.id);
  const ph = el("div", "gm-ph");
  ph.append(el("h3", null, g.title));
  panel.append(ph, g.el);
  tabs.append(tab);
  games.push({ id, tab, panel, g });
 };
 add("crossword", "Crossword", makeCrossword, SET.crossword);
 add("sudoku", "Sudoku", makeSudoku, SET.sudoku);
 add("word", "Torch word", makeWord, SET.word);

 if (!games.length) root.hidden = true;
 else {
  const show = (id, focus) => {
   const pick = games.find(x => x.id === id) || games[0];
   games.forEach(x => {
    const on = x === pick;
    x.tab.setAttribute("aria-selected", String(on));
    x.tab.tabIndex = on ? 0 : -1;
    x.panel.hidden = !on;
   });
   if (focus) pick.tab.focus();
   if (pick.g.shown) requestAnimationFrame(pick.g.shown);
   store.tab = pick.id; save();
  };
  games.forEach((x, k) => {
   x.tab.addEventListener("click", () => show(x.id));
   x.tab.addEventListener("keydown", (e) => {
    let j = -1;
    if (e.key === "ArrowRight") j = (k + 1) % games.length;
    else if (e.key === "ArrowLeft") j = (k - 1 + games.length) % games.length;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = games.length - 1;
    if (j >= 0) { e.preventDefault(); show(games[j].id, true); }
   });
  });
  body.append(tabs, ...games.map(x => x.panel));
  root.replaceChildren(head, body);
  show(typeof store.tab === "string" ? store.tab : games[0].id);

  /* #games, #crossword, #sudoku, #word open the section (and that game) */
  const fromHash = () => {
   const h = decodeURIComponent(location.hash.slice(1)).toLowerCase();
   const map = { games: null, puzzles: null, crossword: "crossword", sudoku: "sudoku", word: "word", "torch-word": "word" };
   if (!(h in map)) return;
   if (map[h]) show(map[h]);
   if (h !== "games") root.scrollIntoView({ block: "start", behavior: "auto" });
  };
  fromHash();
  addEventListener("hashchange", fromHash);
 }
}
}
