/* The Torch · Christmas things: pine trees, ornaments, stockings, presents and Santa. The snow itself is js/snow.js.
   Runs only while <html data-season="christmas"> is set (see index.html). All of it is decoration, hidden from screen readers.
   Snow settles on the trees. Click a tree to shake it, click Santa or hit him with a snowball for a present, pull a stocking for a sweet. */
if (document.documentElement.dataset.season === "christmas") {
const html = document.documentElement, hero = document.getElementById("top"), calm = matchMedia("(prefers-reduced-motion: reduce)");
const RED = "#d42a08", DEEP = "#b52305", GOLD = "#e9b44c", CREAM = "#f2efe9", GREEN = "#1f7a4d", PINE = "#155c3a";
const layer = (cls, inner = "") => { const d = document.createElement("div"); d.className = cls; d.setAttribute("aria-hidden", "true"); d.innerHTML = inner; return d; };
const pick = a => a[Math.random() * a.length | 0];

/* ---------- drawings ---------- */
// a pine is three skirts of branches, 200 x 300, standing on y = 292
const skirt = (top, y, w) => {
 let d = `M100 ${top}Q${100 + w * 0.3} ${y - w * 0.62} ${100 + w} ${y}`; const n = 5, s = w * 2 / n;
 for (let i = 0; i < n; i++) d += `q${-s * 0.42} ${i % 2 ? 13 : 9} ${-s} 0`;
 return d + `Q${100 - w * 0.3} ${y - w * 0.62} 100 ${top}Z`;
};
const PINE_D = [skirt(118, 252, 90), skirt(66, 178, 68), skirt(18, 104, 46)];
const FLAME = "M100 -22C108 -6 119 2 116 17C114 27 108 31 100 31C92 31 85 26 84 16C84 7 91 3 92 -7C96 -3 97 0 98 3C102 -4 102 -13 100 -22Z";
const BALLS = [[62, 238, RED], [104, 222, GOLD], [142, 240, CREAM], [82, 166, GOLD], [124, 158, RED], [92, 92, CREAM], [113, 78, GOLD], [58, 182, CREAM], [130, 200, RED], [76, 206, RED]];
const pine = lit => `<svg viewBox="0 -24 200 316"><path d="M88 246h24v46H88z" fill="#6b4a30"/><path d="${PINE_D[0]}" fill="${PINE}"/><path d="${PINE_D[1]}" fill="${GREEN}"/><path d="${PINE_D[2]}" fill="${PINE}"/>${lit ? BALLS.map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="${c}"/><circle cx="${x - 2}" cy="${y - 2}" r="1.8" fill="#fff" opacity=".7"/>`).join("") + `<path d="${FLAME}" fill="${GOLD}"/>` : ""}</svg>`;
const gift = (a, b) => `<svg viewBox="0 0 60 56"><path d="M30 14C22 -2 8 2 14 12zM30 14C38 -2 52 2 46 12z" fill="none" stroke="${b}" stroke-width="5" stroke-linejoin="round"/><path d="M5 26h50v30H5z" fill="${a}"/><path d="M2 14h56v14H2z" fill="${a}"/><path d="M2 26h56v3H2z" opacity=".22"/><path d="M25 14h10v42H25z" fill="${b}"/></svg>`;
const GIFTS = [[RED, CREAM], [GREEN, GOLD], [CREAM, RED], [GOLD, DEEP]];
const bauble = (c, k) => `<svg viewBox="0 0 40 50"><path d="M15 3h10v9H15z" fill="${GOLD}"/><circle cx="20" cy="30" r="18.5" fill="${c}"/>${k === 1 ? `<path d="M3 34l7-8 7 8 6-8 7 8 7-8" fill="none" stroke="${CREAM}" stroke-width="4" stroke-linejoin="round"/>` : k === 2 ? `<path d="M20 18l3.4 8 8.6.7-6.5 5.7 2 8.4L20 36.3l-7.5 4.5 2-8.4L8 26.7l8.6-.7z" fill="${GOLD}"/>` : ""}<ellipse cx="13" cy="22" rx="4" ry="6" fill="#fff" opacity=".4" transform="rotate(28 13 22)"/></svg>`;
const sock = (c, t) => `<svg viewBox="0 0 80 112"><path d="M20 22h38v44c0 5 3 8 8 11 9 5 12 12 9 20-3 9-13 12-23 9L27 97C18 94 14 86 16 76c2-9 4-14 4-22z" fill="${c}"/><path d="M52 106c10 3 20 0 23-9 3-8 0-15-9-20-10 5-16 15-14 29z" fill="${t}"/><path d="M27 97C18 94 14 86 16 76c8 1 14 8 11 21z" fill="${t}"/><path d="M14 6h50a5 5 0 015 5v11a5 5 0 01-5 5H14a5 5 0 01-5-5V11a5 5 0 015-5z" fill="${CREAM}"/></svg>`;
const SWEETS = [`<svg viewBox="0 0 34 56"><path d="M9 52V18a8.5 8.5 0 0117 0v5" fill="none" stroke="${CREAM}" stroke-width="8" stroke-linecap="round"/><path d="M9 52V18a8.5 8.5 0 0117 0v5" fill="none" stroke="${RED}" stroke-width="8" stroke-dasharray="6 7"/></svg>`,
 `<svg viewBox="0 0 44 50"><circle cx="22" cy="12" r="10" fill="#c07a3e"/><path d="M4 21h36v9H30l4 18H25l-3-9-3 9h-9l4-18H4z" fill="#c07a3e" stroke="#c07a3e" stroke-width="4" stroke-linejoin="round"/><path d="M18 11h.1M26 11h.1M22 26h.1M22 33h.1" stroke="${CREAM}" stroke-width="3.5" stroke-linecap="round"/></svg>`, gift(RED, CREAM), gift(GREEN, GOLD)];
const deer = x => `<g transform="translate(${x} 0)" fill="#8a5a36"><path d="M6 58C6 48 14 45 24 45H46C50 45 53 40 56 33L64 35C62 46 60 58 50 61H16C10 62 6 62 6 58Z"/><path d="M54 36C54 27 60 23 68 25L79 30C81 32 80 36 77 36L66 38Z"/><g fill="none" stroke="#8a5a36" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 58L6 70L-3 74M20 59L16 73L8 80M46 58L55 68L64 67M50 56L62 62L71 58"/><path d="M61 25L56 13M58 18L50 13M64 24L68 12M67 17L74 13" stroke="#c9a16f" stroke-width="3"/></g><circle cx="79" cy="32" r="3.2" fill="${RED}"/><circle cx="68" cy="30" r="1.5" fill="#111"/><path d="M5 50l-5-3 2 8z" fill="${CREAM}"/></g>`;
const SANTA = `<svg viewBox="0 0 330 112"><path d="M118 62Q160 66 196 55T290 52" fill="none" stroke="${GOLD}" stroke-width="2.5"/>${deer(240)}${deer(160)}
<path d="M30 56C22 30 44 22 56 34C62 40 62 50 60 60Z" fill="#a8713f"/><path d="M38 28l10 7 6-10z" fill="#a8713f"/>
<path d="M66 60C62 40 72 30 84 31C98 32 102 46 101 62Z" fill="${RED}"/><path d="M88 41L110 48L108 56L86 53Z" fill="${DEEP}"/><circle cx="112" cy="52" r="5" fill="#111"/>
<circle cx="88" cy="22" r="10.5" fill="#f1c7a4"/><path d="M78 23C77 38 86 44 95 38C100 35 100 28 98 24C92 28 86 27 78 23Z" fill="#fff"/><path d="M76 17C78 4 90 -1 99 13L99 17Z" fill="${RED}"/><path d="M78 6C70 4 66 8 64 14" fill="none" stroke="${RED}" stroke-width="6" stroke-linecap="round"/><circle cx="63" cy="17" r="5" fill="#fff"/><path d="M76 13.5h24a3.5 3.5 0 010 7H76a3.5 3.5 0 010-7z" fill="#fff"/><circle cx="94" cy="23.5" r="1.4" fill="#111"/>
<path d="M12 44C10 54 14 60 24 60H118C124 60 128 54 126 46C136 60 128 88 108 88H40C20 88 8 66 12 44Z" fill="${RED}"/><path d="M16 62H129" stroke="${GOLD}" stroke-width="4"/><path d="M42 88v9M104 88v9M22 99H118Q136 99 138 84" fill="none" stroke="${GOLD}" stroke-width="4.5" stroke-linecap="round"/></svg>`;

/* ---------- the top of the page: trees, ornaments, Santa ---------- */
const sky = layer("xm-sky"), hang = layer("xm-hang"); hero.prepend(sky); hero.append(hang);
const TREES = [{ at: 0.965, h: 300, dip: 6 }, { at: 0.855, h: 455, lit: true, dip: 0 }];   // at: across the page; h: height at 1440 wide
let trees = [];
function plant() {
 trees.forEach(t => t.el.remove()); trees = [];
 const W = hero.clientWidth, H = hero.clientHeight; if (W < 900) return;
 TREES.forEach(t => { const h = t.h * Math.min(1.15, W / 1440), w = h * 200 / 316, x = W * t.at - w / 2, y = H - 26 - h + t.dip, el = layer("xm-tree", pine(t.lit)); el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; sky.append(el); trees.push({ el, x, y, w, h, k: h / 316 }); });
}
plant(); new ResizeObserver(plant).observe(hero);
const treeAt = (x, y) => trees.find(t => { const u = (y - t.y) / t.h, v = Math.abs(x - t.x - t.w / 2) / t.w; return u > 0.03 && u < 0.88 && v < 0.08 + u * 0.4; });
const shake = t => { t.el.classList.remove("shake"); void t.el.offsetWidth; t.el.classList.add("shake"); };

// ornaments hang from the line under the masthead and swing when the cursor passes
const HANG = [[0.27, 20, RED, 1], [0.32, 52, GOLD, 0], [0.37, 26, GREEN, 2], [0.43, 44, CREAM, 0], [0.49, 18, RED, 2], [0.73, 34, GREEN, 1], [0.785, 16, GOLD, 0], [0.84, 48, RED, 0]];
const swing = HANG.map(([x, drop, c, k]) => { const el = layer("xm-ball", `<i style="height:${drop}px"></i>${bauble(c, k)}`); el.style.left = x * 100 + "%"; hang.append(el); return { el, x, a: 0, v: 0, drop }; });
const hook = () => { const l = hero.querySelector(".dateline"); hang.style.top = l.offsetTop + l.offsetHeight - 1 + "px"; };
hook(); new ResizeObserver(hook).observe(hero.querySelector(".dateline"));

// Santa flies by behind the headline
let santa = null, timer = 0, seen = false;
function fly() {
 clearTimeout(timer); if (calm.matches || santa || !seen || html.classList.contains("reader-open")) { timer = setTimeout(fly, 4000); return; }
 santa = layer("xm-santa", SANTA); santa.style.setProperty("--go", hero.clientWidth + "px"); santa.style.top = (hero.clientWidth < 900 ? 285 + Math.random() * 40 : 165 + Math.random() * 90) + "px"; sky.append(santa);
 const W = hero.clientWidth; setTimeout(() => { if (santa) present(); }, (W * (0.69 + Math.random() * 0.04) + 275) / (W + 360) * 15000);   // over the open ground beside the torch
 santa.addEventListener("animationend", e => { if (e.target === santa) { santa.remove(); santa = null; timer = setTimeout(fly, 22000 + Math.random() * 14000); } });
}
new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; }).observe(hero);
timer = setTimeout(fly, 3500);
const onSanta = (x, y) => { if (!santa) return false; const r = santa.getBoundingClientRect(), h = hero.getBoundingClientRect(); return x > r.left - h.left && x < r.right - h.left && y > r.top - h.top && y < r.bottom - h.top; };

/* ---------- things that fall: presents from Santa, sweets from the stockings ---------- */
const falling = [], lying = [];
function toss(box, art, x, y, vx, vy, w, floor, stay) {
 const el = layer("xm-toss", art); el.style.width = w + "px"; box.append(el); const f = { el, x, y, vx, vy, w, a: 0, va: (Math.random() - 0.5) * 300, floor, stay }; falling.push(f); place(f); run();
}
const place = f => { f.el.style.transform = `translate(${f.x - f.w / 2}px,${f.y - f.w * 0.9}px) rotate(${f.a}deg)`; };
function present() {
 const r = santa.getBoundingClientRect(), h = hero.getBoundingClientRect(), x = r.left - h.left + r.width * 0.15; if (x < 20 || x > hero.clientWidth - 20) return;
 toss(sky, gift(...pick(GIFTS)), x, r.top - h.top + r.height * 0.7, 40, -120, hero.clientWidth < 900 ? 30 : 42, hero.clientHeight - 30, true);
}
let raf = 0, then = 0;
function run() { if (!raf) { then = 0; raf = requestAnimationFrame(tick); } }
function tick(ms) {
 raf = 0; const dt = Math.min(0.04, (ms - (then || ms - 16)) / 1000); then = ms; let busy = false;
 for (let i = falling.length - 1; i >= 0; i--) {
  const f = falling[i]; f.vy += 900 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.va * dt;
  if (f.y > f.floor) { f.y = f.floor; f.vy *= -0.32; f.vx *= 0.5; f.va *= 0.3; if (Math.abs(f.vy) < 70) { f.a = Math.max(-9, Math.min(9, ((f.a + 180) % 360 + 360) % 360 - 180)); place(f); falling.splice(i, 1); if (f.stay) { lying.push(f.el); if (lying.length > 7) lying.shift().remove(); } else { f.el.classList.add("gone"); setTimeout(() => f.el.remove(), 900); } continue; } }
  place(f); busy = true;
 }
 swing.forEach(s => { if (!s.a && !s.v) return; s.v += (-s.a * 46 - s.v * 1.5) * dt; s.a += s.v * dt; if (Math.abs(s.a) < 0.05 && Math.abs(s.v) < 0.4) s.a = s.v = 0; else busy = true; s.el.style.transform = `rotate(${s.a.toFixed(2)}deg)`; });
 if (busy) raf = requestAnimationFrame(tick);
}
let px = 0, pt = 0;
document.addEventListener("pointermove", e => {
 if (!seen || calm.matches) return;
 const h = hero.getBoundingClientRect(), x = e.clientX - h.left, y = e.clientY - h.top - hang.offsetTop, v = (e.clientX - px) / Math.max(4, e.timeStamp - pt) * 1000; px = e.clientX; pt = e.timeStamp;
 if (y < -20 || y > 130) return;
 swing.forEach(s => { if (Math.abs(x - s.x * h.width) < 30 && y < s.drop + 60 && Math.abs(v) > 30) { s.v = Math.max(-260, Math.min(260, s.v - v * 0.16)); run(); } });
}, { passive: true });
hero.addEventListener("pointerdown", e => {
 if (e.target.closest("a,button")) return;
 const h = hero.getBoundingClientRect(); if (onSanta(e.clientX - h.left, e.clientY - h.top)) present();
});

/* ---------- further down: stockings over the list of stories, a small wood by "Write for us" ---------- */
const inside = document.getElementById("inside");
if (inside && !inside.hidden) {
 const row = layer("xm-socks"); [[RED, GREEN], [GREEN, RED], [CREAM, RED], [GOLD, DEEP]].forEach(([a, b]) => {
  const s = layer("xm-sock", sock(a, b)); row.append(s);
  s.addEventListener("click", () => { s.classList.remove("tug"); void s.offsetWidth; s.classList.add("tug"); if (calm.matches) return; toss(row, pick(SWEETS), s.offsetLeft + s.offsetWidth * 0.5, 60, (Math.random() - 0.5) * 150, -40, 32, 205, false); });
 });
 inside.append(row);
}
const write = document.getElementById("write");
if (write) write.append(layer("xm-wood", `<div class="t1">${pine()}</div><div class="t2">${pine(true)}</div><div class="g1">${gift(RED, CREAM)}</div><div class="g2">${gift(GREEN, GOLD)}</div>`));

window.TorchXmas = {
 // js/snow.js draws the trees into its map so that snow settles on them
 solid(g) { trees.forEach(t => { g.save(); g.translate(t.x, t.y + 24 * t.k); g.scale(t.k, t.k); PINE_D.forEach(d => g.fill(new Path2D(d))); g.restore(); }); },
 treeAt, shake,
 hit(x, y) { if (!onSanta(x, y)) return false; present(); return true; }
};
}
