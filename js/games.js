/* The Torch · the "Play" section: crossword, sudoku and Torch word, from js/games-data.js.
   Progress is saved in this browser (localStorage "torch-play"). */
{
const root = document.getElementById("puzzles"), DATA = window.TORCH_GAMES || {}, set = (DATA.sets || {})[DATA.current];
if (!root || !set) { if (root) root.hidden = true; } else {
const KEY = "torch-play";
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const btn = (text, fn, label) => { const b = el("button", null, text); b.type = "button"; if (label) b.setAttribute("aria-label", label); b.addEventListener("click", fn); return b; };
let store = {};
try { store = (JSON.parse(localStorage.getItem(KEY) || "{}") || {})[DATA.current] || {}; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ [DATA.current]: store })); } catch (e) {} };
const saved = (k, n, ok) => (Array.isArray(store[k]) && store[k].length === n && store[k].every(v => typeof v === "string" && ok.test(v)) ? store[k] : Array(n).fill(""));
const wrong = (n, thing) => `${n} ${thing}${n === 1 ? " is" : "s are"} wrong. Look for the crossed-out ones.`;
const ARROWS = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] };
const ABC = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const games = {};

/* Each game: name, label, cls, cols, cells (count), rows of keys, press(key) → handled, cell(i) → {text, cls, label, num}, note(), and optionally pick, check, reset, clue. */

/* ---------- crossword ---------- */
if (set.crossword) {
 const G = set.crossword.grid, R = G.length, C = G[0].length, g = G.join(""), num = {}, words = [];
 const open = (r, c) => r >= 0 && c >= 0 && r < R && c < C && g[r * C + c] !== "#";
 const clues = { false: set.crossword.across, true: set.crossword.down };
 let n = 0;
 for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
  if (!open(r, c)) continue;
  const starts = [[0, 1, false], [1, 0, true]].filter(([dr, dc]) => !open(r - dr, c - dc) && open(r + dr, c + dc));
  if (!starts.length) continue;
  num[r * C + c] = ++n;
  starts.forEach(([dr, dc, down]) => {
   const cells = []; for (let i = 0; open(r + dr * i, c + dc * i); i++) cells.push((r + dr * i) * C + c + dc * i);
   const word = cells.map(k => g[k]).join("");
   words.push({ n, down, cells, clue: (clues[down].find(q => q.answer === word) || {}).clue || "" });
  });
 }
 words.sort((p, q) => p.down - q.down || p.n - q.n);
 let v = saved("x", g.length, /^[A-Z]?$/), at = words[0].cells[0], down = false, bad = [], msg = "";
 const wordAt = (k, dn) => words.find(q => q.down === dn && q.cells.includes(k)) || words.find(q => q.cells.includes(k));
 const solved = () => v.every((l, k) => g[k] === "#" || l === g[k]);
 games.cross = {
  name: "Crossword", cls: "is-cross", label: "Crossword. Type letters, use the arrow keys to move, Space to switch direction.", cols: C, cells: g.length, keys: [...ABC.slice(0, 2).map(r => [...r]), [...ABC[2], "Backspace"]],
  press(key) {
   const w = wordAt(at, down), i = w.cells.indexOf(at), L = /^[a-z]$/i.test(key) && key.toUpperCase(), step = ARROWS[key];
   if (step) {
    let r = at / C | 0, c = at % C;
    do { r += step[0]; c += step[1]; } while (r >= 0 && c >= 0 && r < R && c < C && !open(r, c));
    if (open(r, c)) at = r * C + c;
    down = wordAt(at, !!step[0]).down;
   } else if (key === " ") down = wordAt(at, !w.down).down;
   else if (L) { v[at] = L; down = w.down; if (i < w.cells.length - 1) at = w.cells[i + 1]; }
   else if (key === "Backspace" || key === "Delete") { if (v[at]) v[at] = ""; else if (i > 0) { at = w.cells[i - 1]; v[at] = ""; } down = w.down; }
   else return false;
   bad = []; msg = ""; store.x = v; return true;
  },
  pick(k) { if (g[k] === "#") return; down = wordAt(k, k === at ? !wordAt(at, down).down : down).down; at = k; msg = ""; },
  cell: k => g[k] === "#" ? { cls: "off" } : { text: v[k], num: num[k], label: `Row ${(k / C | 0) + 1}, column ${k % C + 1}, ${v[k] || "empty"}`, cls: (k === at ? "at" : wordAt(at, down).cells.includes(k) ? "near" : "") + (bad.includes(k) ? " bad" : "") },
  note() { const w = wordAt(at, down); return solved() ? "Solved. Every word is right." : msg || `${w.n} ${w.down ? "down" : "across"}: ${w.clue} (${w.cells.length})`; },
  clue(s) { const q = words[(words.indexOf(wordAt(at, down)) + s + words.length) % words.length]; at = q.cells.find(k => !v[k]) ?? q.cells[0]; down = q.down; msg = ""; },
  check() { bad = v.flatMap((l, k) => (l && l !== g[k] ? [k] : [])); msg = bad.length ? wrong(bad.length, "letter") : v.some(Boolean) ? "No mistakes so far." : "Nothing to check yet."; },
  reset() { v = Array(g.length).fill(""); at = words[0].cells[0]; down = false; bad = []; msg = ""; store.x = v; }
 };
}

/* ---------- sudoku ---------- */
if (set.sudoku) {
 const p = set.sudoku.puzzle, a = set.sudoku.solution;
 let v = saved("s", 81, /^[1-9]?$/), at = p.indexOf("0"), bad = [], msg = "";
 const val = k => (p[k] !== "0" ? p[k] : v[k]);
 games.sudoku = {
  name: "Sudoku", cls: "is-sudoku", label: "Sudoku. Use the arrow keys to move and the number keys to fill in.", cols: 9, cells: 81, keys: [[..."12345"], [..."6789", "Backspace"]],
  press(key) {
   const step = ARROWS[key];
   if (step) { const r = (at / 9 | 0) + step[0], c = at % 9 + step[1]; if (r >= 0 && c >= 0 && r < 9 && c < 9) at = r * 9 + c; msg = ""; }
   else if (/^[0-9]$/.test(key) || key === "Backspace" || key === "Delete") { msg = ""; if (p[at] !== "0") msg = "That number is part of the puzzle."; else v[at] = /[1-9]/.test(key) ? key : ""; }
   else return false;
   bad = []; store.s = v; return true;
  },
  pick(k) { at = k; msg = ""; },
  cell(k) {
   const r = k / 9 | 0, c = k % 9, x = val(k), given = p[k] !== "0";
   return { text: x, label: `Row ${r + 1}, column ${c + 1}, ${x || "empty"}${given ? ", given" : ""}`,
    cls: [k === at ? "at" : x && x === val(at) ? "same" : r === (at / 9 | 0) || c === at % 9 ? "near" : "", given && "given", (c === 2 || c === 5) && "br", (r === 2 || r === 5) && "bb", bad.includes(k) && "bad"].filter(Boolean).join(" ") };
  },
  note: () => [...a].every((n, k) => val(k) === n) ? "Solved. Well done." : msg || "Fill the grid so every row, column and box has 1 to 9.",
  check() { bad = v.flatMap((n, k) => (n && p[k] === "0" && n !== a[k] ? [k] : [])); msg = bad.length ? wrong(bad.length, "number") : v.some(Boolean) ? "No mistakes so far." : "Nothing to check yet."; },
  reset() { v = Array(81).fill(""); at = p.indexOf("0"); bad = []; msg = ""; store.s = v; }
 };
}

/* ---------- Torch word: a new word every day ---------- */
if (set.word) {
 const five = t => String(t || "").toUpperCase().split(/[^A-Z]+/).filter(w => w.length === 5);
 const answers = five(set.word.answers), known = new Set([...five(DATA.allowed), ...answers]);
 const [y, m, dd] = String(set.word.start || "2026-12-01").split("-").map(Number), d = new Date();
 const day = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(y, m - 1, dd)) / 864e5), today = ((day % answers.length) + answers.length) % answers.length;
 let i = today, rows = [], cur = "", msg = "";
 if (store.w && store.w.day === day && Array.isArray(store.w.rows)) { i = answers[store.w.i] ? store.w.i : today; rows = store.w.rows.filter(w => known.has(w)).slice(0, 6); }
 const keep = () => { store.w = { day, i, rows }; };
 const marks = w => { const a = answers[i], left = {}, m = [...w].map((l, k) => { if (a[k] === l) return 2; left[a[k]] = (left[a[k]] || 0) + 1; return 0; }); return m.map((q, k) => q || (left[w[k]] ? (left[w[k]]--, 1) : 0)); };
 const won = () => rows.includes(answers[i]), over = () => won() || rows.length === 6;
 games.word = {
  name: "Torch word", cls: "is-word", label: "Torch word. Type a five-letter word and press Enter.", cols: 5, cells: 30, keys: [...ABC.slice(0, 2).map(r => [...r]), ["Enter", ...ABC[2], "Backspace"]],
  press(key) {
   const L = /^[a-z]$/i.test(key) && key.toUpperCase(), erase = key === "Backspace" || key === "Delete";
   if (!L && !erase && key !== "Enter") return false;
   if (over()) return true;
   msg = "";
   if (L) { if (cur.length < 5) cur += L; } else if (erase) cur = cur.slice(0, -1);
   else if (cur.length < 5) msg = "You need five letters.";
   else if (!known.has(cur)) msg = "That word isn't in the list.";
   else { rows.push(cur); cur = ""; keep(); }
   return true;
  },
  cell(k) { const r = k / 5 | 0, c = k % 5, done = r < rows.length, l = done ? rows[r][c] : r === rows.length ? cur[c] || "" : "", m = done ? marks(rows[r])[c] : -1; return { text: l, label: l ? l + (done ? [", not in the word", ", wrong place", ", right place"][m] : "") : "Empty", cls: done ? "m" + m : l ? "has" : "" }; },
  tint() { const seen = {}; rows.forEach(w => marks(w).forEach((m, k) => { seen[w[k]] = Math.max(seen[w[k]] ?? 0, m); })); return seen; },
  note() {
   const tail = i === today ? "A new word comes tomorrow." : "";
   return msg || (won() ? `Yes, ${answers[i]}. ${tail}` : over() ? `The word was ${answers[i]}. ${tail}` : rows.length ? "White square: right place. Circle: in the word, wrong place." : i === today ? "Guess today's five-letter word. You have six tries." : "A practice word. You have six tries.");
  },
  reset() { rows = []; cur = msg = ""; keep(); },
  another() { i = (i + 1) % answers.length; rows = []; cur = msg = ""; keep(); }
 };
}

/* ---------- drawing ---------- */
const order = Object.keys(games);
let tab = games[store.tab] ? store.tab : order[0], view = null;
const head = el("div", "pl-head"), h = el("h2", null, "Play"), tabs = el("div", "pl-tabs"), box = el("div", "pl-game");
h.id = "puzzles-h"; tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "Choose a puzzle"); box.setAttribute("role", "group"); box.tabIndex = 0;
const hold = () => box.focus({ preventScroll: true });
const act = fn => () => { fn(); save(); paint(); hold(); };
const tabBtns = order.map(k => { const b = btn(games[k].name, () => { tab = store.tab = k; save(); build(); }); tabs.append(b); return b; });
head.append(h, tabs); root.append(head, box);

function build() {
 const g = games[tab], board = el("div", "pl-board"), side = el("div", "pl-side"), noteBox = el("div", "pl-note"), note = el("p"), keys = el("div", "pl-keys"), acts = el("div", "pl-acts");
 box.className = "pl-game " + g.cls; box.setAttribute("aria-label", g.label);
 tabBtns.forEach((b, i) => b.setAttribute("aria-pressed", order[i] === tab));
 board.style.setProperty("--n", g.cols);
 const cells = Array.from({ length: g.cells }, (_, k) => {
  const c = el("span", "pl-c"), l = el("span"), n = g.cell(k).num;
  if (n) c.append(el("small", null, n));
  c.append(l); board.append(c);
  if (g.pick) c.addEventListener("click", act(() => g.pick(k))); else c.addEventListener("click", hold);
  return { c, l };
 });
 note.setAttribute("aria-live", "polite"); noteBox.append(note);
 if (g.clue) {
  const s = el("span"), svg = p => `<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="${p}" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`;
  const a = btn("", act(() => g.clue(-1)), "Previous clue"), b = btn("", act(() => g.clue(1)), "Next clue");
  a.innerHTML = svg("M11 3L5 9l6 6"); b.innerHTML = svg("M7 3l6 6-6 6"); s.append(a, b); noteBox.append(s);
 }
 const letters = {};
 g.keys.forEach(r => { const row = el("div"); r.forEach(k => { const b = btn(k === "Backspace" ? "⌫" : k, act(() => g.press(k)), k === "Backspace" ? "Delete" : k); if (k.length > 1) b.className = "big"; else letters[k] = b; row.append(b); }); keys.append(row); });
 keys.setAttribute("role", "group"); keys.setAttribute("aria-label", "Keys");
 if (g.check) acts.append(btn("Check", act(() => g.check())));
 acts.append(btn("Start over", act(() => g.reset())));
 if (g.another) acts.append(btn("Another word", act(() => g.another())));
 side.append(noteBox, keys, acts); box.replaceChildren(board, side);
 view = { cells, note, letters }; paint();
}
function paint() {
 const g = games[tab], seen = g.tint ? g.tint() : null;
 view.cells.forEach(({ c, l }, k) => {
  const q = g.cell(k), cls = "pl-c " + (q.cls || "");
  if (c.className !== cls) c.className = cls;
  if (l.textContent !== (q.text || "")) l.textContent = q.text || "";
  if (q.label) { c.setAttribute("role", g.pick ? "button" : "img"); c.setAttribute("aria-label", q.label); }
 });
 if (seen) for (const k in view.letters) view.letters[k].className = seen[k] === undefined ? "" : "m" + seen[k];
 const t = g.note(); if (view.note.textContent !== t) view.note.textContent = t;
}
box.addEventListener("keydown", e => {
 if (e.altKey || e.ctrlKey || e.metaKey || ((e.key === "Enter" || e.key === " ") && e.target !== box)) return;
 if (games[tab].press(e.key)) { e.preventDefault(); e.stopPropagation(); save(); paint(); }
});
build();
}
}
