/* The Torch · the "Play" section: crossword, sudoku and Torch word, from js/games-data.js and js/words.js.
   Every visit starts a new puzzle of each kind, and none comes back until all of them have had a turn.
   This browser remembers what was played and the last unfinished puzzle (localStorage "torch-games"). */
{
const root = document.getElementById("puzzles"), DATA = window.TORCH_GAMES;
if (!root || !DATA) { if (root) root.hidden = true; } else {
const KEY = "torch-games";
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const btn = (text, fn, label) => { const b = el("button", null, text); b.type = "button"; if (label) b.setAttribute("aria-label", label); b.addEventListener("click", fn); return b; };
let store = {};
try { store = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
const letters = (v, n, ok) => Array.isArray(v) && v.length === n && v.every(q => typeof q === "string" && ok.test(q));
const rand = n => Math.floor(Math.random() * n);
const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// a random number below n that has not been drawn yet; starts again when all have been
function draw(name, n) {
 const all = store.seen = store.seen || {};
 let seen = Array.isArray(all[name]) ? all[name].filter(i => i >= 0 && i < n) : [];
 if (seen.length >= n) seen = seen.slice(-1);
 const left = Array.from({ length: n }, (_, i) => i).filter(i => !seen.includes(i)), i = left[rand(left.length)] ?? 0;
 all[name] = [...seen, i]; return i;
}
const wrong = (n, thing) => `${n} ${thing}${n === 1 ? " is" : "s are"} wrong. Look for the crossed-out ones.`;
const ARROWS = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] };
const ABC = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const games = {};

/* Each game: name, label, cls, cols, cells (count), rows of keys, what() → the small title, press(key) → handled,
   cell(i) → {text, cls, label, num}, note(), reset(), fresh() → a new puzzle, fresh's button text in "more",
   back() → the unfinished puzzle from last time (null when there is none), and optionally pick, check, clue, levels, level. */

/* ---------- crossword ---------- */
{
 const LIST = DATA.crosswords, clues = DATA.clues;
 let id, R, C, g, num, words, v, at, down, bad, msg;
 const open = (r, c) => r >= 0 && c >= 0 && r < R && c < C && g[r * C + c] !== "#";
 function load(i, was) {
  const G = LIST[i].split("/"); id = i; R = G.length; C = G[0].length; g = G.join(""); num = {}; words = [];
  let n = 0;
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
   if (!open(r, c)) continue;
   const starts = [[0, 1, false], [1, 0, true]].filter(([dr, dc]) => !open(r - dr, c - dc) && open(r + dr, c + dc));
   if (!starts.length) continue;
   num[r * C + c] = ++n;
   starts.forEach(([dr, dc, dn]) => {
    const cells = []; for (let k = 0; open(r + dr * k, c + dc * k); k++) cells.push((r + dr * k) * C + c + dc * k);
    words.push({ n, down: dn, cells, clue: clues[cells.map(k => g[k]).join("")] || "" });
   });
  }
  words.sort((p, q) => p.down - q.down || p.n - q.n);
  v = was || Array(g.length).fill(""); at = words[0].cells[0]; down = words[0].down; bad = []; msg = "";
 }
 const wordAt = (k, dn) => words.find(q => q.down === dn && q.cells.includes(k)) || words.find(q => q.cells.includes(k));
 const solved = () => v.every((l, k) => g[k] === "#" || l === g[k]);
 const keep = () => { store.x = { id, v }; };
 let last = store.x && LIST[store.x.id] && letters(store.x.v, LIST[store.x.id].replace(/\//g, "").length, /^[A-Z]?$/) && store.x.v.some(Boolean) ? store.x : null;
 if (last) { load(last.id, [...last.v]); if (solved()) last = null; }
 load(draw("x", LIST.length));
 games.cross = {
  name: "Crossword", cls: "is-cross", label: "Crossword. Type letters, use the arrow keys to move, Space to switch direction.", more: "New crossword",
  get cols() { return C; }, get cells() { return g.length; }, keys: [...ABC.slice(0, 2).map(r => [...r]), [...ABC[2], "Backspace"]],
  what: () => `Crossword ${id + 1} of ${LIST.length}`,
  press(key) {
   const w = wordAt(at, down), i = w.cells.indexOf(at), L = /^[a-z]$/i.test(key) && key.toUpperCase(), step = ARROWS[key];
   if (step) {
    let r = at / C | 0, c = at % C;
    do { r += step[0]; c += step[1]; } while (r >= 0 && c >= 0 && r < R && c < C && !open(r, c));
    if (open(r, c)) at = r * C + c;
    down = wordAt(at, !!step[0]).down;
   } else if (key === " ") down = wordAt(at, !w.down).down;
   else if (L) { v[at] = L; down = w.down; if (i < w.cells.length - 1) at = w.cells[i + 1]; keep(); }
   else if (key === "Backspace" || key === "Delete") { if (v[at]) v[at] = ""; else if (i > 0) { at = w.cells[i - 1]; v[at] = ""; } down = w.down; keep(); }
   else return false;
   bad = []; msg = ""; return true;
  },
  pick(k) { if (g[k] === "#") return; down = wordAt(k, k === at ? !wordAt(at, down).down : down).down; at = k; msg = ""; },
  cell: k => g[k] === "#" ? { cls: "off" } : { text: v[k], num: num[k], label: `Row ${(k / C | 0) + 1}, column ${k % C + 1}, ${v[k] || "empty"}`, cls: (k === at ? "at" : wordAt(at, down).cells.includes(k) ? "near" : "") + (bad.includes(k) ? " bad" : "") },
  note() { const w = wordAt(at, down); return solved() ? "Solved. Every word is right." : msg || `${w.n} ${w.down ? "down" : "across"}: ${w.clue} (${w.cells.length})`; },
  clue(s) { const q = words[(words.indexOf(wordAt(at, down)) + s + words.length) % words.length]; at = q.cells.find(k => !v[k]) ?? q.cells[0]; down = q.down; msg = ""; },
  check() { bad = v.flatMap((l, k) => (l && l !== g[k] ? [k] : [])); msg = bad.length ? wrong(bad.length, "letter") : v.some(Boolean) ? "No mistakes so far." : "Nothing to check yet."; },
  reset() { load(id); keep(); },
  fresh() { load(draw("x", LIST.length)); keep(); },
  get back() { return last && (() => { load(last.id, [...last.v]); last = null; keep(); }); }
 };
}

/* ---------- sudoku: every puzzle is also shuffled, so the same one never looks the same twice ---------- */
{
 const NAMES = { easy: "Easy", medium: "Medium", hard: "Hard" };
 let level = NAMES[store.level] ? store.level : "easy", p, a, v, at, bad, msg;
 const val = k => (p[k] !== "0" ? p[k] : v[k]);
 const solved = () => [...a].every((n, k) => val(k) === n);
 const keep = () => { store.s = { level, p, a, v }; };
 function set(P, A, was) { p = P; a = A; v = was || Array(81).fill(""); at = p.indexOf("0"); bad = []; msg = ""; }
 // swaps the numbers, the rows and columns inside their blocks, the blocks, and sometimes the two directions
 function deal() {
  const src = DATA.sudoku[level][draw(level, DATA.sudoku[level].length)], digit = mix([..."123456789"]), flip = rand(2);
  const lines = () => mix([0, 1, 2]).flatMap(b => mix([0, 1, 2]).map(i => b * 3 + i)), rows = lines(), cols = lines();
  let P = "", A = "";
  for (let k = 0; k < 81; k++) {
   const r = rows[k / 9 | 0], c = cols[k % 9], ch = src[flip ? c * 9 + r : r * 9 + c], given = ch >= "a", d = digit[given ? ch.charCodeAt(0) - 97 : ch - 1];
   A += d; P += given ? d : "0";
  }
  set(P, A);
 }
 let last = null; const was = store.s;
 if (was && NAMES[was.level] && /^[0-9]{81}$/.test(was.p) && was.p.includes("0") && /^[1-9]{81}$/.test(was.a) && letters(was.v, 81, /^[1-9]?$/) && was.v.some(Boolean)) { set(was.p, was.a, was.v); if (!solved()) last = was; }
 deal();
 games.sudoku = {
  name: "Sudoku", cls: "is-sudoku", label: "Sudoku. Use the arrow keys to move and the number keys to fill in.", more: "New sudoku", cols: 9, cells: 81, keys: [[..."12345"], [..."6789", "Backspace"]],
  levels: NAMES, get level() { return level; }, setLevel(l) { level = store.level = l; deal(); keep(); },
  what: () => `${NAMES[level]} sudoku`,
  press(key) {
   const step = ARROWS[key];
   if (step) { const r = (at / 9 | 0) + step[0], c = at % 9 + step[1]; if (r >= 0 && c >= 0 && r < 9 && c < 9) at = r * 9 + c; msg = ""; }
   else if (/^[0-9]$/.test(key) || key === "Backspace" || key === "Delete") { msg = ""; if (p[at] !== "0") msg = "That number is part of the puzzle."; else { v[at] = /[1-9]/.test(key) ? key : ""; keep(); } }
   else return false;
   bad = []; return true;
  },
  pick(k) { at = k; msg = ""; },
  cell(k) {
   const r = k / 9 | 0, c = k % 9, x = val(k), given = p[k] !== "0";
   return { text: x, label: `Row ${r + 1}, column ${c + 1}, ${x || "empty"}${given ? ", given" : ""}`,
    cls: [k === at ? "at" : x && x === val(at) ? "same" : r === (at / 9 | 0) || c === at % 9 ? "near" : "", given && "given", (c === 2 || c === 5) && "br", (r === 2 || r === 5) && "bb", bad.includes(k) && "bad"].filter(Boolean).join(" ") };
  },
  note: () => solved() ? "Solved. Well done." : msg || "Fill the grid so every row, column and box has 1 to 9.",
  check() { bad = v.flatMap((n, k) => (n && p[k] === "0" && n !== a[k] ? [k] : [])); msg = bad.length ? wrong(bad.length, "number") : v.some(Boolean) ? "No mistakes so far." : "Nothing to check yet."; },
  reset() { set(p, a); keep(); },
  fresh() { deal(); keep(); },
  get back() { return last && (() => { level = store.level = last.level; set(last.p, last.a, [...last.v]); last = null; keep(); }); }
 };
}

/* ---------- Torch word ---------- */
{
 const answers = DATA.word.trim().split(/\s+/), known = new Set([...(window.TORCH_WORDS || "").toUpperCase().match(/.{5}/g) || [], ...answers]);
 let ans, rows = [], cur = "", msg = "";
 const keep = () => { store.w = { ans, rows }; };
 const marks = w => { const left = {}, m = [...w].map((l, k) => { if (ans[k] === l) return 2; left[ans[k]] = (left[ans[k]] || 0) + 1; return 0; }); return m.map((q, k) => q || (left[w[k]] ? (left[w[k]]--, 1) : 0)); };
 const won = () => rows.includes(ans), over = () => won() || rows.length === 6;
 const deal = () => { ans = answers[draw("w", answers.length)]; rows = []; cur = msg = ""; };
 const was = store.w;
 let last = was && answers.includes(was.ans) && Array.isArray(was.rows) && was.rows.length && was.rows.length < 6 && was.rows.every(w => known.has(w)) && !was.rows.includes(was.ans) ? was : null;
 deal();
 games.word = {
  name: "Torch word", cls: "is-word", label: "Torch word. Type a five-letter word and press Enter.", more: "New word", cols: 5, cells: 30, keys: [...ABC.slice(0, 2).map(r => [...r]), ["Enter", ...ABC[2], "Backspace"]],
  what: () => "Guess the five-letter word",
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
  note: () => msg || (won() ? `Yes, ${ans}. You got it in ${rows.length}.` : over() ? `The word was ${ans}. Try a new one.` : rows.length ? "White square: right place. Circle: in the word, wrong place." : "Type a word and press Enter. You have six tries."),
  reset() { rows = []; cur = msg = ""; keep(); },
  fresh() { deal(); keep(); },
  get back() { return last && (() => { ans = last.ans; rows = [...last.rows]; cur = msg = ""; last = null; keep(); }); }
 };
}

/* ---------- drawing ---------- */
const order = Object.keys(games);
let tab = games[store.tab] ? store.tab : order[0], view = null;
const head = el("div", "pl-head"), h = el("h2", null, "Play"), tabs = el("div", "pl-tabs"), box = el("div", "pl-game");
h.id = "puzzles-h"; tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "Choose a puzzle"); box.setAttribute("role", "group"); box.tabIndex = 0;
const hold = () => box.focus({ preventScroll: true });
const act = fn => () => { fn(); save(); paint(); hold(); };
const swap = fn => () => { fn(); save(); build(); hold(); };   // another puzzle, so the board is drawn again
const tabBtns = order.map(k => { const b = btn(games[k].name, () => { tab = store.tab = k; save(); build(); }); tabs.append(b); return b; });
head.append(h, tabs); root.append(head, box);

function build() {
 const g = games[tab], board = el("div", "pl-board"), side = el("div", "pl-side"), noteBox = el("div", "pl-note"), note = el("p"), keys = el("div", "pl-keys"), acts = el("div", "pl-acts");
 box.className = "pl-game " + g.cls; box.setAttribute("aria-label", g.label);
 tabBtns.forEach((b, i) => b.setAttribute("aria-pressed", order[i] === tab));
 const top = el("div", "pl-top"); top.append(el("p", "pl-what", g.what()));
 if (g.levels) {
  const lv = el("div", "pl-lv"); lv.setAttribute("role", "group"); lv.setAttribute("aria-label", "Difficulty");
  for (const l in g.levels) { const b = btn(g.levels[l], swap(() => g.setLevel(l))); b.setAttribute("aria-pressed", l === g.level); lv.append(b); }
  top.append(lv);
 }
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
 const keyBtns = {};
 g.keys.forEach(r => { const row = el("div"); r.forEach(k => { const b = btn(k === "Backspace" ? "⌫" : k, act(() => g.press(k)), k === "Backspace" ? "Delete" : k); if (k.length > 1) b.className = "big"; else keyBtns[k] = b; row.append(b); }); keys.append(row); });
 keys.setAttribute("role", "group"); keys.setAttribute("aria-label", "Keys");
 if (g.check) acts.append(btn("Check", act(() => g.check())));
 acts.append(btn("Start over", act(() => g.reset())));
 acts.append(btn(g.more, swap(() => g.fresh())));
 if (g.back) acts.append(btn("Back to my last one", swap(g.back)));
 side.append(top, noteBox, keys, acts); box.replaceChildren(board, side);
 view = { cells, note, keyBtns }; paint();
}
function paint() {
 const g = games[tab], seen = g.tint ? g.tint() : null;
 view.cells.forEach(({ c, l }, k) => {
  const q = g.cell(k), cls = "pl-c " + (q.cls || "");
  if (c.className !== cls) c.className = cls;
  if (l.textContent !== (q.text || "")) l.textContent = q.text || "";
  if (q.label) { c.setAttribute("role", g.pick ? "button" : "img"); c.setAttribute("aria-label", q.label); }
 });
 if (seen) for (const k in view.keyBtns) view.keyBtns[k].className = seen[k] === undefined ? "" : "m" + seen[k];
 const t = g.note(); if (view.note.textContent !== t) view.note.textContent = t;
}
box.addEventListener("keydown", e => {
 if (e.altKey || e.ctrlKey || e.metaKey || ((e.key === "Enter" || e.key === " ") && e.target !== box)) return;
 if (games[tab].press(e.key)) { e.preventDefault(); e.stopPropagation(); save(); paint(); }
});
save(); build();
}
}
