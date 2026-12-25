/* The Torch · issue shelf
   Renders #shelf-root from window.TORCH.issues: info panel, a rack of CSS 3D books,
   the shelf board and the controls. 3D by default, flat 2D on weak devices,
   reduced motion, or when the reader picks it (saved in localStorage "torch-shelf").
   Exposes window.TorchShelf = { flat, select(i), setFlat(bool) }. */
{
const root = document.getElementById("shelf-root");
const issues = (window.TORCH && Array.isArray(window.TORCH.issues)) ? window.TORCH.issues : [];
const html = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const coarse = matchMedia("(pointer: coarse)");

/* ---------- 3D or flat, decided once on load ---------- */
let saved = null;
try { saved = localStorage.getItem("torch-shelf"); } catch (e) {}
const weak = reduce.matches ||
  (navigator.hardwareConcurrency || 8) <= 2 ||
  (navigator.deviceMemory || 8) <= 2;
let flat = saved === "flat" ? true : saved === "3d" ? false : weak;
html.classList.toggle("flat", flat);

/* ---------- small helpers ---------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pad2 = n => String(n).padStart(2, "0");
const readable = b => !!(b && (b.sample || !b.soon));
function el(tag, cls, attrs, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (text != null) n.textContent = text;
  return n;
}
function hash(s) { // tiny stable hash → 0..1, so "soon" books vary but never jump between visits
  let h = 2166136261;
  for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 1000) / 1000;
}
// old: true = an issue from before the numbered ones; it goes by its label, not a number
const tagOf = b => b.sample || b.old ? (b.label || "Sample") : "Nº " + b.no;
const nameOf = b => b.sample || b.old ? (b.label || "Sample issue") : "Issue Nº " + b.no;
const TORCH_SVG = '<svg viewBox="0 0 18 30" aria-hidden="true" focusable="false"><path d="M9 1c1.5 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 1.5.7 2.5 1.5 3C7 5.5 8 3 9 1z" fill="#ee5a1b"/><path d="M5 15h8l-2.2 14H7.2z" fill="currentColor"/></svg>';
const SOON_TONES = [["#ece8e1", "#8a847b"], ["#e1dcd3", "#7f796f"], ["#f2efe9", "#8f897f"], ["#d9d3c9", "#76706a"], ["#e8e3da", "#837d73"]];

if (root) {
  if (!issues.length) {
    root.append(el("p", "sh-empty", null, "No issues on the shelf yet."));
  } else {
    build();
  }
}

function build() {
  const N = issues.length;

  /* per-book proportions (fractions of the shelf height) */
  const books = issues.map((b, i) => {
    const r = hash(b.id || i);
    if (readable(b)) {
      const t = clamp(0.085 + (b.pages || 12) * 0.0036, 0.11, 0.2);
      return { b, i, ok: true, hs: 1, t, tone: [b.spine || "#111010", b.spineInk || "#f2efe9"] };
    }
    return { b, i, ok: false, hs: 0.9 + r * 0.075, t: 0.094 + hash((b.id || i) + "t") * 0.034,
      tone: SOON_TONES[Math.floor(r * SOON_TONES.length) % SOON_TONES.length] };
  });

  /* ---------- markup ---------- */
  const wrap = el("div", "sh");

  // info panel
  const info = el("div", "sh-info");
  const count = el("p", "sh-count", { "aria-hidden": "true" });
  const cNow = el("b"), cTot = el("span", null, null, pad2(N));
  count.append(cNow, el("i"), cTot);
  const live = el("div", "sh-live", { "aria-live": "polite", "aria-atomic": "true" });
  const kicker = el("p", "sh-kicker");
  const title = el("h2", "sh-title", { id: "sh-title" });
  const meta = el("p", "sh-meta");
  live.append(kicker, title, meta);
  const read = el("button", "sh-read", { type: "button" });
  const readLabel = el("span", null, null, "Read the issue");
  read.append(readLabel, el("span", "sh-read-arrow", { "aria-hidden": "true" }, "→"));
  info.append(count, live, read);

  // stage: rack + board
  const stage = el("div", "sh-stage");
  const rack = el("div", "sh-rack", { role: "listbox", "aria-label": "Issues of The Torch", "aria-orientation": "horizontal" });
  const slots = books.map(k => {
    const { b, i, ok, tone } = k;
    const label = ok ? `${nameOf(b)}, ${b.month || ""}`.replace(/, $/, "") : `${nameOf(b)}, coming soon`;
    const slot = el("div", "sh-slot" + (ok ? "" : " is-soon"), {
      role: "option", tabindex: "-1", "aria-selected": "false", "aria-label": label, "data-i": i
    });
    slot.style.setProperty("--i", i);
    slot.style.setProperty("--c", tone[0]);
    slot.style.setProperty("--tc", tone[1]);

    const shade = el("i", "sh-shade", { "aria-hidden": "true" });
    const shadeOn = el("i", "sh-shade sh-shade-on", { "aria-hidden": "true" });
    const lean = el("div", "sh-lean", { "aria-hidden": "true" });
    const pull = el("div", "sh-pull");
    const turn = el("div", "sh-turn");

    // spine (faces the viewer)
    const spine = el("div", "sh-face sh-spine");
    spine.append(b.sample || b.old ? el("span", "sh-dot") : el("span", "sh-no", null, "Nº " + b.no));
    spine.append(el("span", "sh-rule"));
    spine.append(el("span", "sh-t", null, ok ? "The Torch · " + (b.month || "") : "Coming soon"));
    const foot = el("span", "sh-mark");
    if (ok) foot.innerHTML = TORCH_SVG;
    spine.append(foot);

    // front cover (right-hand side of the book)
    const cover = el("div", "sh-face sh-cover");
    if (ok) {
      const img = el("img", null, { alt: "", draggable: "false", decoding: "async" });
      img.src = `${b.folder}/${b.thumbs === false ? "page-01" : "cover"}.${b.ext || "jpg"}`;
      cover.append(img);
    } else {
      cover.classList.add("is-blank");
      const inner = el("div", "sh-blank");
      inner.append(el("b", null, null, "The Torch"), el("span", "sh-blank-no", null, nameOf(b)),
        el("span", "sh-blank-soon", null, "Coming soon"));
      if (b.month) inner.append(el("small", null, null, b.month));
      cover.append(inner);
    }
    cover.append(el("i", "sh-dim"), el("i", "sh-gloss"));

    const back = el("div", "sh-face sh-back");
    const top = el("div", "sh-face sh-top");
    const fore = el("div", "sh-face sh-fore");

    turn.append(spine, cover, back, top, fore);
    pull.append(turn);
    lean.append(pull);
    slot.append(shade, shadeOn, lean);
    rack.append(slot);
    return slot;
  });
  const board = el("div", "sh-board", { "aria-hidden": "true" });
  const yr = (books.find(k => k.ok && k.b.year && !k.b.old) || {}).b;
  board.append(el("span", "sh-plate", null, "The Torch · Archive" + (yr ? " · " + yr.year : "")));
  stage.append(rack, board);

  // nav arrows
  const nav = el("div", "sh-nav");
  const prev = el("button", "sh-arrow", { type: "button", "aria-label": "Previous issue" });
  prev.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const next = el("button", "sh-arrow", { type: "button", "aria-label": "Next issue" });
  next.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  nav.append(prev, next);

  // ticks timeline, hint, mode switch
  const ticks = el("div", "sh-ticks", { role: "group", "aria-label": "Issue timeline" });
  const tickBtns = books.map(({ b, ok, i }) => {
    const t = el("button", "sh-tick" + (ok ? "" : " is-soon"), { type: "button", tabindex: "-1", "data-i": i,
      "aria-label": ok ? `${nameOf(b)}, ${b.month || ""}` : `${nameOf(b)}, coming soon`, title: ok ? `${tagOf(b)} · ${b.month || ""}` : `${nameOf(b)} · coming soon` });
    ticks.append(t);
    return t;
  });
  const foot = el("div", "sh-foot");
  const hint = el("p", "sh-hint");
  const mode = el("div", "sh-mode", { role: "group", "aria-label": "Shelf view" });
  const b3d = el("button", null, { type: "button" }, "3D shelf");
  const bFlat = el("button", null, { type: "button" }, "Flat shelf");
  mode.append(b3d, bFlat);
  foot.append(hint, mode);
  wrap.append(info, stage, nav, ticks, foot);
  root.append(wrap);

  function setHint() {
    hint.textContent = coarse.matches ? "Swipe · Tap a book · Tap again to read" : "Drag · Scroll · Arrow keys";
  }
  setHint();
  coarse.addEventListener?.("change", setHint);

  /* ---------- geometry (JS owns sizes so scroll targets are exact) ---------- */
  let H = 300, PAD = 14;
  const geo = [];
  function layout() {
    const w = stage.clientWidth || 600;
    H = Math.round(clamp(Math.min(w * 0.62, innerHeight * 0.42), 188, 340));
    PAD = Math.round(clamp(H * 0.05, 10, 18));
    rack.style.setProperty("--H", H + "px");
    rack.style.setProperty("--pad", PAD + "px");
    books.forEach((k, i) => {
      const hb = Math.round(H * k.hs);
      const W = Math.max(22, Math.round(hb * k.t));
      const D = Math.round(hb * 0.707);
      geo[i] = { W, D, open: Math.round(D * 1.12) + PAD * 3 };
      const s = slots[i].style;
      s.setProperty("--Hb", hb + "px");
      s.setProperty("--W", W + "px");
      s.setProperty("--D", D + "px");
      s.setProperty("--open", geo[i].open + "px");
    });
  }

  /* ---------- selection ---------- */
  let cur = -1;
  function select(i, opt) {
    opt = opt || {};
    i = clamp(i | 0, 0, N - 1);
    if (i === cur && !opt.force) { if (opt.scroll !== false) center(i, opt.instant); return; }
    const last = cur;
    cur = i;

    // FLIP: remember where every slot is, change widths, then slide them from there
    const animate = !flat && !reduce.matches && last !== -1 && opt.instant !== true;
    const before = animate ? slots.map(s => s.getBoundingClientRect().left) : null;

    slots.forEach((s, k) => {
      const on = k === i;
      s.classList.toggle("is-on", on);
      s.setAttribute("aria-selected", on ? "true" : "false");
      s.tabIndex = on ? 0 : -1;
    });

    if (animate) {
      slots.forEach(s => { s.style.transition = "none"; s.style.transform = "none"; });
      const after = slots.map(s => s.getBoundingClientRect().left);
      slots.forEach((s, k) => {
        const d = before[k] - after[k];
        s.style.transform = Math.abs(d) > 0.5 ? `translateX(${d.toFixed(1)}px)` : "";
      });
      void rack.offsetWidth;
      slots.forEach(s => { s.style.transition = ""; s.style.transform = ""; });
    }

    tickBtns.forEach((t, k) => k === i ? t.setAttribute("aria-current", "true") : t.removeAttribute("aria-current"));
    ticks.style.setProperty("--at", N > 1 ? i / (N - 1) : 0);
    prev.disabled = i === 0;
    next.disabled = i === N - 1;
    paintInfo(books[i], last !== -1);
    if (opt.focus) slots[i].focus({ preventScroll: true });
    if (opt.scroll !== false) center(i, opt.instant);
    kick(900);
  }

  function paintInfo(k, animate) {
    const b = k.b;
    cNow.textContent = pad2(k.i + 1);
    kicker.textContent = "";
    if (k.ok) {
      kicker.append(el("span", null, null, b.sample || b.old ? `${b.label || "Sample issue"} · ${b.month || ""}` : `Issue Nº ${b.no} · ${b.month || ""}`));
      title.textContent = "";   // Cipher asked to drop the issue title here (2026-12-22)
      const bits = [];
      if (b.pages) bits.push(b.pages + " pages");
      if (b.year) bits.push(b.year + " school year");
      meta.textContent = bits.join(" · ");
      readLabel.textContent = "Read the issue";
      read.disabled = false;
      read.removeAttribute("aria-disabled");
    } else {
      kicker.append(el("span", "sh-soon-tag", null, "Coming soon"),
        el("span", null, null, `Issue Nº ${b.no}` + (b.month ? " · " + b.month : "")));
      title.textContent = `Issue Nº ${b.no} is on its way`;
      meta.textContent = b.note || "Still being written. Want to be in it? Talk to the club advisors.";
      readLabel.textContent = "Not out yet";
      read.disabled = true;
    }
    if (animate && !reduce.matches) {
      info.classList.remove("is-swap");
      void info.offsetWidth;
      info.classList.add("is-swap");
    }
  }

  function center(i, instant) {
    const s = slots[i];
    const max = rack.scrollWidth - rack.clientWidth;
    if (max <= 0) return;
    const target = clamp(s.offsetLeft + s.offsetWidth / 2 - rack.clientWidth / 2, 0, max);
    stopMotion();
    rack.scrollTo({ left: target, behavior: instant || flat || reduce.matches ? "auto" : "smooth" });
  }

  function openIssue(k) {
    if (!k || !k.ok) return;
    const R = window.TorchReader;
    if (R && typeof R.open === "function") R.open(k.b, 0);
    else if (k.b.id) location.hash = "#" + k.b.id;
  }

  /* ---------- 3D view: vanishing point per book, stacking, scroll lean ---------- */
  let raf = 0, runUntil = 0, lean = 0, leanTarget = 0, lastLeft = 0, lastT = 0;
  let wheelTarget = null, glideV = 0, gliding = false, dragging = null, moved = false;
  const zs = [], vxs = [], tilts = [];
  const leans = slots.map(s => s.querySelector(".sh-lean"));

  function kick(ms) {
    runUntil = Math.max(runUntil, performance.now() + (ms || 0));
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function frame(t) {
    raf = 0;
    const dt = Math.min(48, t - (frame.t || t) || 16);
    frame.t = t;

    // smooth wheel scrolling
    if (wheelTarget != null) {
      const d = wheelTarget - rack.scrollLeft;
      if (Math.abs(d) < 1) { rack.scrollLeft = wheelTarget; wheelTarget = null; }
      else rack.scrollLeft += Math.sign(d) * Math.max(1, Math.abs(d) * (1 - Math.pow(0.8, dt / 16)));
    }
    // inertial glide after a mouse drag
    if (gliding) {
      const before = rack.scrollLeft;
      rack.scrollLeft += glideV * dt;
      glideV *= Math.pow(0.94, dt / 16);
      if (Math.abs(glideV) < 0.02 || rack.scrollLeft === before) stopMotion();
    }

    if (!flat && !reduce.matches) {
      leanTarget *= Math.pow(0.82, dt / 16);
      lean += (leanTarget - lean) * (1 - Math.pow(0.84, dt / 16));
      if (Math.abs(lean) < 0.02 && Math.abs(leanTarget) < 0.02) lean = 0;
    }
    if (!flat) view();

    if (t < runUntil || wheelTarget != null || gliding || dragging || Math.abs(lean) > 0.02) {
      raf = requestAnimationFrame(frame);
    } else frame.t = 0;
  }

  function view() {
    // read everything first, then write (one layout per frame)
    const rr = rack.getBoundingClientRect();
    const cx = rr.left + rr.width / 2;
    const lim = Math.max(240, rr.width * 0.6);
    const centers = slots.map(s => { const r = s.getBoundingClientRect(); return r.left + r.width / 2; });
    let ci = 0, best = Infinity;
    centers.forEach((c, k) => { const d = Math.abs(c - cx); if (d < best) { best = d; ci = k; } });
    // Only write what changed, and straight to the property: a custom property on the rack
    // would restyle every face of every book on every frame.
    const tilt = reduce.matches ? "" : (Math.round(lean * 20) / 20).toFixed(2);
    centers.forEach((c, k) => {
      const vx = Math.round(clamp(cx - c, -lim, lim) * 2) / 2;
      if (vxs[k] !== vx) { vxs[k] = vx; slots[k].style.perspectiveOrigin = `calc(50% + ${vx}px) -90px`; }
      const z = k === cur ? N + 5 : N - Math.abs(k - ci);
      if (zs[k] !== z) { zs[k] = z; slots[k].style.zIndex = z; }
      const tk = k === cur || tilt === "0.00" ? "" : tilt;   // the pulled-out book stays upright
      if (tilts[k] !== tk) {
        tilts[k] = tk;
        leans[k].style.transform = tk ? `rotateY(${tk}deg) rotateZ(${(-tk * 0.28).toFixed(3)}deg)` : "";
      }
    });
  }

  function edges() {
    const max = rack.scrollWidth - rack.clientWidth;
    stage.classList.toggle("can-left", rack.scrollLeft > 4);
    stage.classList.toggle("can-right", rack.scrollLeft < max - 4);
  }

  rack.addEventListener("scroll", () => {
    const now = performance.now();
    const dt = now - lastT;
    const dx = rack.scrollLeft - lastLeft;
    if (lastT && dt > 0 && dt < 120) {
      const v = dx / dt; // px per ms
      leanTarget = clamp(leanTarget * 0.5 + -v * 6, -10, 10);
    }
    lastLeft = rack.scrollLeft; lastT = now;
    edges();
    kick(160);
  }, { passive: true });

  function stopMotion() { gliding = false; glideV = 0; wheelTarget = null; }

  // wheel: vertical wheel scrolls the shelf sideways, until it hits an end
  rack.addEventListener("wheel", e => {
    if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return; // trackpads swipe natively
    const max = rack.scrollWidth - rack.clientWidth;
    if (max <= 0) return;
    const base = wheelTarget != null ? wheelTarget : rack.scrollLeft;
    const step = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? rack.clientWidth : 1);
    const to = clamp(base + step, 0, max);
    if (Math.abs(to - base) < 0.5) return; // at an end: let the page scroll
    e.preventDefault();
    gliding = false;
    if (flat || reduce.matches) { rack.scrollLeft = to; return; }
    wheelTarget = to;
    kick(0);
  }, { passive: false });

  // mouse drag with inertia (touch uses native scrolling)
  rack.addEventListener("pointerdown", e => {
    moved = false;
    if (e.pointerType !== "mouse" || e.button !== 0) { stopMotion(); return; }
    stopMotion();
    dragging = { x: e.clientX, l: rack.scrollLeft, lx: e.clientX, lt: performance.now(), v: 0, id: e.pointerId };
  });
  addEventListener("pointermove", e => {
    if (!dragging) return;
    const dx = e.clientX - dragging.x;
    if (!moved && Math.abs(dx) > 5) {
      moved = true;
      rack.classList.add("is-drag");
      try { rack.setPointerCapture(dragging.id); } catch (err) {}
    }
    if (!moved) return;
    const now = performance.now();
    const ddt = Math.max(1, now - dragging.lt);
    dragging.v = dragging.v * 0.5 + (-(e.clientX - dragging.lx) / ddt) * 0.5;
    dragging.lx = e.clientX; dragging.lt = now;
    rack.scrollLeft = dragging.l - dx;
    kick(0);
  });
  function endDrag() {
    if (!dragging) return;
    const d = dragging;
    dragging = null;
    rack.classList.remove("is-drag");
    if (moved && performance.now() - d.lt < 90 && Math.abs(d.v) > 0.08 && !flat && !reduce.matches) {
      glideV = clamp(d.v, -4, 4); gliding = true; kick(0);
    }
  }
  addEventListener("pointerup", endDrag);
  addEventListener("pointercancel", endDrag);

  rack.addEventListener("click", e => {
    if (moved) { moved = false; return; }
    const s = e.target.closest(".sh-slot");
    if (!s) return;
    const i = +s.dataset.i;
    if (i === cur) openIssue(books[i]);
    else select(i);
  });
  rack.addEventListener("dragstart", e => e.preventDefault());

  ticks.addEventListener("click", e => {
    const t = e.target.closest(".sh-tick");
    if (t) select(+t.dataset.i);
  });
  prev.addEventListener("click", () => select(cur - 1));
  next.addEventListener("click", () => select(cur + 1));
  read.addEventListener("click", () => openIssue(books[cur]));

  // keyboard: arrows anywhere on the page (unless typing or the reader is open)
  document.addEventListener("keydown", e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const R = window.TorchReader;
    if (R && typeof R.isOpen === "function" && R.isOpen()) return;
    if (document.querySelector("dialog[open]")) return;
    const t = e.target;
    const inShelf = root.contains(t);
    if (!inShelf && t !== document.body && t !== html) return;
    if (t.closest && t.closest("input,textarea,select,[contenteditable]")) return;
    const onBook = t.classList && t.classList.contains("sh-slot");
    const focus = onBook || rack.contains(t);
    switch (e.key) {
      case "ArrowRight": case "ArrowDown":
        if (e.key === "ArrowDown" && !onBook) return;
        e.preventDefault(); select(cur + 1, { focus }); break;
      case "ArrowLeft": case "ArrowUp":
        if (e.key === "ArrowUp" && !onBook) return;
        e.preventDefault(); select(cur - 1, { focus }); break;
      case "Home": if (!onBook) return; e.preventDefault(); select(0, { focus }); break;
      case "End": if (!onBook) return; e.preventDefault(); select(N - 1, { focus }); break;
      case "Enter": if (!onBook) return; e.preventDefault(); openIssue(books[cur]); break;
      case " ": if (!onBook) return; e.preventDefault(); select(+t.dataset.i, { focus }); break;
    }
  });

  /* ---------- mode switch ---------- */
  function paintMode() {
    b3d.setAttribute("aria-pressed", flat ? "false" : "true");
    bFlat.setAttribute("aria-pressed", flat ? "true" : "false");
  }
  function setFlat(v, remember) {
    v = !!v;
    if (remember) { try { localStorage.setItem("torch-shelf", v ? "flat" : "3d"); } catch (e) {} }
    if (v === flat) return;
    flat = v;
    root.classList.add("sh-instant");
    html.classList.toggle("flat", flat);
    slots.forEach((s, k) => { s.style.transform = ""; s.style.perspectiveOrigin = ""; leans[k].style.transform = ""; });
    vxs.length = 0; tilts.length = 0;
    lean = leanTarget = 0;
    stopMotion();
    paintMode();
    if (cur >= 0) center(cur, true);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("sh-instant")));
    kick(100);
    document.dispatchEvent(new CustomEvent("torch:shelfmode", { detail: { flat } }));
  }
  b3d.addEventListener("click", () => setFlat(false, true));
  bFlat.addEventListener("click", () => setFlat(true, true));
  paintMode();
  reduce.addEventListener?.("change", () => {
    let s = null; try { s = localStorage.getItem("torch-shelf"); } catch (e) {}
    if (!s && reduce.matches) setFlat(true, false);
  });

  /* ---------- go ---------- */
  layout();
  let first = -1;   // start on the newest issue: the readable one with the highest number
  books.forEach((k, i) => { if (k.ok && !k.b.old && (first < 0 || (k.b.no || 0) > (books[first].b.no || 0))) first = i; });
  if (first < 0) first = books.findIndex(k => k.ok);
  if (first < 0) first = 0;
  const intro = !flat && !reduce.matches;
  if (intro) {
    root.classList.add("sh-intro");
    // books rise onto the shelf first, then the newest readable one slides out
    select(first, { instant: true, force: true });
    slots[first].classList.add("is-wait");
    setTimeout(() => { slots[first].classList.remove("is-wait"); kick(1200); }, 420 + Math.min(N, 14) * 45);
    setTimeout(() => root.classList.remove("sh-intro"), 1400 + Math.min(N, 14) * 40);
  } else {
    select(first, { instant: true, force: true });
  }
  edges();
  kick(600);

  let rw = stage.clientWidth;
  const onResize = () => {
    if (stage.clientWidth === rw) return;
    rw = stage.clientWidth;
    layout();
    center(cur, true);
    edges();
    kick(200);
  };
  if (window.ResizeObserver) new ResizeObserver(onResize).observe(stage);
  else addEventListener("resize", onResize);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => kick(100));

  window.TorchShelf = {
    get flat() { return flat; },
    select(i) { select(i); },
    setFlat(v) { setFlat(v, true); },
    get current() { return cur; }
  };
}

// keep a minimal API even when the shelf could not render
if (!window.TorchShelf) {
  window.TorchShelf = { get flat() { return flat; }, select() {}, setFlat() {} };
}
}
