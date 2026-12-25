// Checks js/games-data.js: crossword words/crossings/clues, sudoku uniqueness, word lists.
// Run from the site folder:  node docs/check-games.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";
const src = readFileSync(new URL("../js/games-data.js", import.meta.url), "utf8");
const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(src, ctx);
const G = ctx.window.TORCH_GAMES;
let fail = 0; const bad = (m) => { fail++; console.log("FAIL", m); };
const allowed = new Set(G.allowed.trim().split(/\s+/).map(w => w.toUpperCase()));
for (const [id, set] of Object.entries(G.sets)) {
  console.log("set", id);
  // crossword
  const cw = set.crossword; if (cw) {
    const g = cw.grid, R = g.length, C = g[0].length;
    if (!g.every(r => r.length === C && /^[A-Z#]+$/.test(r))) bad("grid rows");
    const runs = { across: [], down: [] }; let n = 0;
    const W = (r, c) => r >= 0 && c >= 0 && r < R && c < C && g[r][c] !== "#";
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      if (!W(r, c)) continue;
      const a = !W(r, c - 1) && W(r, c + 1), d = !W(r - 1, c) && W(r + 1, c);
      if (a || d) n++;
      if (a) { let s = "", k = c; while (W(r, k)) s += g[r][k++]; runs.across.push([n, s]); }
      if (d) { let s = "", k = r; while (W(k, c)) s += g[k++][c]; runs.down.push([n, s]); }
      if (!a && !d && !(W(r, c - 1) || W(r - 1, c))) bad(`lonely cell ${r},${c}`);
    }
    for (const dir of ["across", "down"]) {
      const want = runs[dir].map(x => x[1]).sort().join(), have = cw[dir].map(x => x.answer).sort().join();
      if (want !== have) bad(`${dir}: grid has ${want} but clues have ${have}`);
      console.log(" ", dir, runs[dir].map(([k, s]) => k + " " + s + " — " + (cw[dir].find(x => x.answer === s) || {}).clue).join("\n    "));
    }
    // every white cell belongs to at least one word
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (W(r, c) && !(W(r, c - 1) || W(r, c + 1) || W(r - 1, c) || W(r + 1, c))) bad("orphan " + r + "," + c);
  }
  // sudoku
  const sd = set.sudoku; if (sd) {
    const p = [...sd.puzzle].map(Number), s = [...sd.solution].map(Number);
    if (p.length !== 81 || s.length !== 81) bad("sudoku length");
    p.forEach((v, i) => { if (v && v !== s[i]) bad("given differs from solution at " + i); });
    const ok = (g, i, d) => { const r = i / 9 | 0, c = i % 9, br = r - r % 3, bc = c - c % 3;
      for (let k = 0; k < 9; k++) if (g[r * 9 + k] === d || g[k * 9 + c] === d || g[(br + (k / 3 | 0)) * 9 + bc + k % 3] === d) return false; return true; };
    for (let i = 0; i < 81; i++) { const d = s[i]; s[i] = 0; if (!ok(s, i, d)) bad("solution invalid at " + i); s[i] = d; }
    let count = 0; const g = p.slice();
    const solve = () => { let bi = -1, bc = null;
      for (let i = 0; i < 81; i++) if (!g[i]) { const c = []; for (let d = 1; d <= 9; d++) if (ok(g, i, d)) c.push(d); if (!c.length) return; if (!bc || c.length < bc.length) { bi = i; bc = c; } }
      if (bi < 0) { count++; return; }
      for (const d of bc) { g[bi] = d; solve(); g[bi] = 0; if (count > 1) return; } };
    solve();
    console.log("  sudoku givens", p.filter(Boolean).length, "solutions", count);
    if (count !== 1) bad("sudoku not unique");
  }
  const wd = set.word; if (wd) {
    const a = wd.answers.trim().split(/\s+/);
    a.forEach(w => { if (!/^[A-Z]{5}$/.test(w)) bad("answer " + w); if (!allowed.has(w)) console.log("  note: answer not in allowed list (added at run time):", w); });
    console.log("  word answers", a.length, "allowed", allowed.size);
  }
}
console.log(fail ? fail + " problem(s)" : "all good");
process.exit(fail ? 1 : 0);
