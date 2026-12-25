/* The Torch · Christmas things: pine trees, ornaments, stockings, presents and Santa. The snow itself is js/snow.js.
   The pictures are in js/christmas-art.js. Runs only while <html data-season="christmas"> is set (see index.html). All of it is decoration, hidden from screen readers.
   Snow settles on the trees. Click a tree to shake it, click Santa or hit him with a snowball for a present, pull a stocking for a sweet, poke the fire. */
if (document.documentElement.dataset.season === "christmas") {
const html = document.documentElement, hero = document.getElementById("top"), calm = matchMedia("(prefers-reduced-motion: reduce)");
const { TREES: KINDS, pine, bauble, gift, sock, SWEETS, SANTA, CABIN, HEARTH } = window.TorchArt;
const layer = (cls, inner = "") => { const d = document.createElement("div"); d.className = cls; d.setAttribute("aria-hidden", "true"); d.innerHTML = inner; return d; };
const pick = a => a[Math.random() * a.length | 0];

/* ---------- the top of the page: trees, ornaments, Santa ---------- */
const sky = layer("xm-sky"), hang = layer("xm-hang"); sky.append(layer("xm-forest")); hero.prepend(sky); hero.append(hang);
const TREES = [{ at: 0.975, h: 400, kind: "a", dip: 22 }, { at: 0.855, h: 540, kind: "big", dip: 20 }];   // at: across the page; h: height at 1440 wide
const GIFTS = ["red", "green", "cream", "gold"];
let trees = [];
function plant() {
 trees.forEach(t => t.el.remove()); trees = [];
 const W = hero.clientWidth, H = hero.clientHeight; if (W < 900) return;
 TREES.forEach(t => { const h = t.h * Math.min(1.15, W / 1440), w = h * KINDS[t.kind].w / KINDS[t.kind].h, x = W * t.at - w / 2, y = H - 26 - h + t.dip, el = layer("xm-tree", pine(t.kind)); el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; sky.append(el); trees.push({ el, x, y, w, h, kind: t.kind }); });
}
plant(); new ResizeObserver(plant).observe(hero);
const treeAt = (x, y, all) => all.find(t => { const u = (y - t.y) / t.h, v = Math.abs(x - t.x - t.w / 2) / t.w; return u > 0.03 && u < 0.88 && v < 0.04 + u * 0.4; });
const shake = t => { t.el.classList.remove("shake"); void t.el.offsetWidth; t.el.classList.add("shake"); };

// ornaments hang from the line under the masthead and swing when the cursor passes
const HANG = [[0.27, 20, "red"], [0.32, 52, "gold"], [0.37, 26, "green"], [0.43, 44, "cream"], [0.49, 18, "red"], [0.73, 34, "green"], [0.785, 16, "gold"], [0.84, 48, "red"]];
const swing = HANG.map(([x, drop, c]) => { const el = layer("xm-ball", `<i style="height:${drop}px"></i>${bauble(c)}`); el.style.left = x * 100 + "%"; hang.append(el); return { el, x, a: 0, v: 0, drop }; });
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
const falling = [], lying = [];   // at most seven things stay lying around
function toss(box, art, x, y, vx, vy, w, floor, stay) {
 const el = layer("xm-toss", art); el.style.width = w + "px"; box.append(el); const f = { el, x, y, vx, vy, w, a: 0, va: (Math.random() - 0.5) * 300, floor, stay }; falling.push(f); place(f); run();
}
const place = f => { f.el.style.transform = `translate(${f.x - f.w / 2}px,${f.y - f.w * 0.9}px) rotate(${f.a}deg)`; };
function present() {
 const r = santa.getBoundingClientRect(), h = hero.getBoundingClientRect(), x = r.left - h.left + r.width * 0.15; if (x < 20 || x > hero.clientWidth - 20) return;
 toss(sky, gift(pick(GIFTS)), x, r.top - h.top + r.height * 0.7, 40, -120, hero.clientWidth < 900 ? 30 : 42, hero.clientHeight - 30, true);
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

/* ---------- further down: a fireplace with stockings over the list of stories, a small wood by "Write for us" ---------- */
const inside = document.getElementById("inside");
if (inside && !inside.hidden) {
 const room = layer("xm-hearth", HEARTH + `<div class="xm-fire"><i></i></div><div class="xm-warm"></div>`), fire = room.querySelector(".xm-fire");
 ["red", "green", "cream", "gold"].forEach((c, n) => {
  const s = layer("xm-sock", sock(c)); s.style.left = [8.5, 29.5, 57, 78][n] + "%"; room.append(s);
  s.addEventListener("click", () => { s.classList.remove("tug"); void s.offsetWidth; s.classList.add("tug"); if (calm.matches) return; toss(room, pick(SWEETS), s.offsetLeft + s.offsetWidth * 0.5, s.offsetTop + s.offsetHeight * 0.6, (Math.random() - 0.5) * 60, -30, room.offsetWidth * 0.062, room.offsetHeight * 0.955, true); });
 });
 // poke the fire and it flares up with a few sparks
 fire.addEventListener("click", () => {
  fire.classList.remove("poke"); void fire.offsetWidth; fire.classList.add("poke"); if (calm.matches) return;
  for (let j = 0; j < 12; j++) { const k = layer("xm-spark"); k.style.left = 30 + Math.random() * 40 + "%"; fire.append(k); k.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${(Math.random() - 0.5) * 90}px,${-60 - Math.random() * 90}px) scale(.3)`, opacity: 0 }], { duration: 600 + Math.random() * 700, easing: "ease-out" }).onfinish = () => k.remove(); }
 });
 inside.prepend(room);
}
const write = document.getElementById("write"), wood = write && layer("xm-wood", `<div class="t3">${pine("b")}</div><div class="cabin">${CABIN}</div><div class="t1">${pine("a")}</div><div class="t2">${pine("big")}</div><div class="g1">${gift("red")}</div><div class="g2">${gift("green")}</div>`);
if (wood) { const back = layer("xm-sky"); back.append(layer("xm-forest")); write.prepend(back, wood); }
// the cream border, the darker corners and the paper grain of an old postcard
[hero, inside, write].forEach(s => s && !s.hidden && s.append(layer("xm-paper")));
// the trees of a section, with where they stand in it
const grove = host => host === hero ? trees : [...wood.querySelectorAll(".t1,.t2")].filter(el => el.offsetWidth).map(el => ({ el, kind: el.className.startsWith("t1") ? "a" : "big", x: wood.offsetLeft + el.offsetLeft, y: wood.offsetTop + el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }));

window.TorchXmas = {
 // js/snow.js draws the trees and presents into its map so that snow settles on them
 solid(g, host) {
  grove(host).forEach(t => { g.save(); g.translate(t.x, t.y); g.scale(t.w / 100, t.h / 100); g.fill(new Path2D(KINDS[t.kind].outline)); g.restore(); });
  if (host === write) wood.querySelectorAll(".g1,.g2").forEach(b => { if (b.offsetWidth) g.fillRect(wood.offsetLeft + b.offsetLeft, wood.offsetTop + b.offsetTop + b.offsetHeight * 0.32, b.offsetWidth, b.offsetHeight * 0.68); });
 },
 treeAt: (x, y, host) => treeAt(x, y, grove(host)), shake,
 hit(x, y, host) { if (host !== hero || !onSanta(x, y)) return false; present(); return true; }
};
}
