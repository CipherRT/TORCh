// Checks js/games-data.js and js/words.js: crossword shapes, words and clues, sudoku answers and that each has only one, word lists.
// Run from the site folder:  node docs/check-games.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of ["games-data", "words"]) vm.runInContext(readFileSync(new URL(`../js/${f}.js`, import.meta.url), "utf8"), ctx);
const D = ctx.window.TORCH_GAMES, words = new Set(ctx.window.TORCH_WORDS.toUpperCase().match(/.{5}/g));
let fail = 0; const bad = m => { fail++; console.log("FAIL", m); };

// crosswords
const used = {};
D.crosswords.forEach((line, i) => {
  const g = line.split("/"), R = g.length, C = g[0].length, at = `crossword ${i + 1}`, here = new Set();
  if (!g.every(r => r.length === C && /^[A-Z#]+$/.test(r))) return bad(at + ": rows");
  const W = (r, c) => r >= 0 && c >= 0 && r < R && c < C && g[r][c] !== "#";
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (!W(r, c)) continue;
    if (!W(r, c - 1) && !W(r, c + 1) && !W(r - 1, c) && !W(r + 1, c)) bad(`${at}: lonely square ${r + 1},${c + 1}`);
    for (const [dr, dc] of [[0, 1], [1, 0]]) {
      if (W(r - dr, c - dc) || !W(r + dr, c + dc)) continue;
      let s = "", y = r, x = c; while (W(y, x)) { s += g[y][x]; y += dr; x += dc; }
      if (!D.clues[s]) bad(`${at}: no clue for ${s}`);
      if (here.has(s)) bad(`${at}: ${s} twice`);
      here.add(s); used[s] = (used[s] || 0) + 1;
    }
  }
  // all squares hang together
  const cells = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (W(r, c)) cells.push(r * C + c);
  const seen = new Set([cells[0]]), todo = [cells[0]];
  while (todo.length) { const k = todo.pop(), r = k / C | 0, c = k % C; for (const [y, x] of [[r, c + 1], [r, c - 1], [r + 1, c], [r - 1, c]]) if (W(y, x) && !seen.has(y * C + x)) { seen.add(y * C + x); todo.push(y * C + x); } }
  if (seen.size !== cells.length) bad(at + ": not in one piece");
});
if (new Set(D.crosswords).size !== D.crosswords.length) bad("two crosswords are the same");
console.log("crosswords", D.crosswords.length, "| different words", Object.keys(used).length, "| clues", Object.keys(D.clues).length);

// sudoku
const units = []; for (let i = 0; i < 9; i++) units.push([...Array(9)].map((_, k) => i * 9 + k), [...Array(9)].map((_, k) => k * 9 + i), [...Array(9)].map((_, k) => (i / 3 | 0) * 27 + (i % 3) * 3 + (k / 3 | 0) * 9 + k % 3));
const peers = [...Array(81)].map((_, c) => [...new Set(units.filter(u => u.includes(c)).flat())].filter(x => x !== c));
const count = g => {
  let b = -1, opts = null;
  for (let i = 0; i < 81; i++) if (!g[i]) { const no = new Set(peers[i].map(q => g[q])), c = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => !no.has(d)); if (!opts || c.length < opts.length) { b = i; opts = c; } }
  if (b < 0) return 1;
  let n = 0; for (const d of opts) { g[b] = d; n += count(g); g[b] = 0; if (n > 1) break; } return n;
};
for (const [level, list] of Object.entries(D.sudoku)) {
  list.forEach((s, i) => {
    if (!/^[a-i1-9]{81}$/.test(s)) return bad(`${level} sudoku ${i + 1}: letters`);
    const full = [...s].map(c => c >= "a" ? c.charCodeAt(0) - 96 : +c), given = [...s].map((c, k) => c >= "a" ? full[k] : 0);
    if (!units.every(u => new Set(u.map(k => full[k])).size === 9)) bad(`${level} sudoku ${i + 1}: wrong answer`);
    if (count(given) !== 1) bad(`${level} sudoku ${i + 1}: more than one answer`);
  });
  console.log(level, "sudoku", list.length);
}

// Torch word
const answers = D.word.trim().split(/\s+/);
answers.forEach(w => { if (!/^[A-Z]{5}$/.test(w)) bad("answer " + w); if (!words.has(w)) bad(w + " is not in js/words.js"); });
if (new Set(answers).size !== answers.length) bad("an answer is there twice");
console.log("Torch word answers", answers.length, "| accepted guesses", words.size);
console.log(fail ? fail + " problem(s)" : "all good");
process.exit(fail ? 1 : 0);
