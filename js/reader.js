/* The Torch: issue reader.
   Builds a full-screen flip book inside <dialog id="reader"> and exposes
   window.TorchReader = { open(issue, pageIndex0), close(), isOpen() }.
   Page turns use StPageFlip (global St) in HTML mode, so empty halves stay transparent. */
{
const R = document.getElementById("reader");
if (R) {
const D = document, root = D.documentElement;
const RATIO = 595 / 842;                       // A4 portrait, width / height
const TPW = 794;                               // width of an HTML page fragment (A4 at 96 dpi: 794 x 1123 CSS px)
const ZOOMS = [1.5, 2, 3];
const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
const reduced = () => mqReduce.matches;
const isFlat = () => root.classList.contains("flat");
const pad = n => String(n).padStart(2, "0");
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ico = d => `<svg class="rd-i" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
const P = {
 prev: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
 next: '<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
 zoomIn: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5M10.5 8v5M8 10.5h5"/>',
 zoomOut: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5M8 10.5h5"/>',
 fs: '<path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15"/>',
 fsExit: '<path d="M9 4.5V9H4.5M19.5 9H15V4.5M15 19.5V15h4.5M4.5 15H9v4.5"/>',
 close: '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
 plus: '<path d="M12 6v12M6 12h12"/>',
 one: '<rect x="7" y="4.5" width="10" height="15" rx="1"/>',
 two: '<rect x="3" y="5" width="8.5" height="14" rx="1"/><rect x="12.5" y="5" width="8.5" height="14" rx="1"/>',
 minus: '<path d="M6 12h12"/>'
};
const MARK = '<svg class="rd-mark" viewBox="0 0 18 30" aria-hidden="true" focusable="false"><path d="M9 1c1.5 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 1.5.7 2.5 1.5 3C7 5.5 8 3 9 1z" fill="#ee5a1b"/><path d="M5 15h8l-2.2 14H7.2z" fill="currentColor"/></svg>';

/* ---------- static UI ---------- */
R.classList.add("rd-dialog");
R.innerHTML = `
<div class="rd" id="rd">
 <div class="rd-id">${MARK}<h2 class="rd-title" id="rd-title"><span class="rd-mast">The Torch</span> <span class="rd-dot">·</span> <span class="rd-label" id="rd-label"></span></h2><span class="rd-sub" id="rd-sub"></span></div>
 <div class="rd-nav">
  <button type="button" class="rd-btn" id="rd-prev" aria-label="Previous page" title="Previous page (←)">${ico(P.prev)}</button>
  <span class="rd-count" id="rd-count" aria-live="polite"></span>
  <button type="button" class="rd-btn" id="rd-next" aria-label="Next page" title="Next page (→)">${ico(P.next)}</button>
 </div>
 <div class="rd-tools">
  <button type="button" class="rd-btn rd-pages" id="rd-pages" aria-pressed="false" aria-label="Show one page at a time" title="One page / two pages">${ico(P.one)}</button>
  <button type="button" class="rd-btn" id="rd-zoom" aria-pressed="false" aria-label="Zoom in" title="Zoom in (double-click a page)">${ico(P.zoomIn)}</button>
  <button type="button" class="rd-btn" id="rd-fs" aria-label="Full screen" title="Full screen">${ico(P.fs)}</button>
  <button type="button" class="rd-btn rd-close" id="rd-close" aria-label="Close reader" title="Close (Esc)">${ico(P.close)}<span>Close</span></button>
 </div>
 <div class="rd-progress" aria-hidden="true"><i id="rd-prog"></i></div>
 <div class="rd-stage is-loading" id="rd-stage">
  <button type="button" class="rd-side rd-side-prev" id="rd-sprev" tabindex="-1" aria-hidden="true">${ico(P.prev)}</button>
  <div class="rd-book" id="rd-book" tabindex="0" role="group" aria-roledescription="book" aria-label="Pages. Use the arrow keys to turn.">
   <div class="rd-edge rd-edge-l" aria-hidden="true"></div>
   <div class="rd-edge rd-edge-r" aria-hidden="true"></div>
  </div>
  <button type="button" class="rd-side rd-side-next" id="rd-snext" tabindex="-1" aria-hidden="true">${ico(P.next)}</button>
  <div class="rd-loading" id="rd-loading" role="status">${MARK}<span id="rd-load-text">Loading pages</span><span class="rd-load-bar"><i id="rd-load-bar"></i></span></div>
 </div>
 <div class="rd-zoom" id="rd-zoomview" hidden>
  <div class="rd-zpane" id="rd-zpane" tabindex="0" role="region" aria-label="Zoomed pages. Scroll or drag to move around."><div class="rd-zpages" id="rd-zpages"></div></div>
  <div class="rd-zbar">
   <button type="button" class="rd-btn" id="rd-zout" aria-label="Zoom out">${ico(P.minus)}</button>
   <span class="rd-zlevel" id="rd-zlevel" aria-live="polite">200%</span>
   <button type="button" class="rd-btn" id="rd-zin" aria-label="Zoom in more">${ico(P.plus)}</button>
   <button type="button" class="rd-done" id="rd-zdone">Done</button>
  </div>
 </div>
 <nav class="rd-strip" id="rd-strip" aria-label="All pages"></nav>
</div>`;

const $ = id => D.getElementById(id);
const stage = $("rd-stage"), bookEl = $("rd-book"), strip = $("rd-strip");
const btnPrev = $("rd-prev"), btnNext = $("rd-next"), btnZoom = $("rd-zoom"), btnFs = $("rd-fs"), btnClose = $("rd-close");
const countEl = $("rd-count"), progEl = $("rd-prog");
const loadingEl = $("rd-loading"), loadText = $("rd-load-text"), loadBar = $("rd-load-bar");
const zoomView = $("rd-zoomview"), zpane = $("rd-zpane"), zpages = $("rd-zpages"), zlevelEl = $("rd-zlevel");

/* show the book's focus ring only to keyboard users */
let viaKeys = false;
D.addEventListener("keydown", () => { viaKeys = true; bookEl.classList.remove("quiet"); zpane.classList.remove("quiet"); }, true);
D.addEventListener("pointerdown", () => { viaKeys = false; }, true);

/* ---------- state ---------- */
let issue = null;        // the open issue object
let N = 0;               // page count
let mode = null;         // "spread" (two pages, cover alone) or "single"
let pageW = 0, pageH = 0;
let cur = 0;             // first page of the visible spread (0-based)
let flip = null, host = null, fallback = false;
let pageEls = [], imgs = [], thumbs = [];
let loadState = [], queue = [], active = 0, loadedCount = 0, loadToken = 0;
let zoom = 0;            // 0 = off, else scale factor
let htmlMode = false;    // pages are real HTML text (issue.html): <folder>/html/page-NN.html, scaled into each page
let returnFocus = null, weEnteredFs = false, dirty = 0;
let holdUntil = 0;       // while the reader opens, only the pages in view load, so the opening stays smooth

const readable = it => !!(it && !it.soon && it.pages > 0 && it.folder);
const ext = () => issue.ext || "jpg";
const pageSrc = k => `${issue.folder}/page-${pad(k + 1)}.${ext()}`;
// extra-sharp copies for the zoom view, when an issue has them (issue.hd: true → <folder>/hd/page-NN)
const zoomSrc = k => issue.hd ? `${issue.folder}/hd/page-${pad(k + 1)}.${ext()}` : pageSrc(k);
const thumbSrc = k => issue.thumbs === false ? pageSrc(k) : `${issue.folder}/thumb-${pad(k + 1)}.${ext()}`;
const htmlSrc = k => `${issue.folder}/html/page-${pad(k + 1)}.html`;

/* pages visible together for page index i (mirrors StPageFlip's showCover spreads) */
function spreadOf(i) {
 i = clamp(i, 0, N - 1);
 if (mode !== "spread" || i === 0) return [i];
 const a = i % 2 ? i : i - 1;
 return a + 1 < N ? [a, a + 1] : [a];
}
/* a lone page in a two-page book sits on one half: slide the book so it is centred */
function shiftFor(i) {
 if (mode !== "spread") return 0;
 const s = spreadOf(i);
 if (s.length === 2) return 0;
 return s[0] === N - 1 ? pageW / 2 : -pageW / 2;   // back page sits left, cover sits right
}
function setShift(px, ms) {
 bookEl.style.setProperty("--shift-t", (reduced() ? 0 : ms) + "ms");
 bookEl.style.setProperty("--shift", Math.round(px) + "px");
}

/* ---------- one page / two pages: the reader's choice, remembered ---------- */
let pagePref = null; // "one", "two" or null (automatic)
try { pagePref = localStorage.getItem("torch-pages"); } catch (e) {}
const canSpread = () => innerWidth >= 700;
function syncPagesBtn() {
 const b = $("rd-pages"); if (!b) return;
 b.hidden = !canSpread();
 const one = mode === "single";
 b.innerHTML = ico(one ? P.two : P.one);
 b.setAttribute("aria-pressed", String(one));
 b.setAttribute("aria-label", one ? "Show two pages side by side" : "Show one page at a time");
 b.title = one ? "Two pages" : "One page";
}

/* ---------- size ---------- */
function measure() {
 const W = innerWidth, H = innerHeight;
 const single = W < 700 || (pagePref === "one") || (pagePref !== "two" && H > W);
 const r = stage.getBoundingClientRect();
 const m = single ? 12 : 28, side = single ? 0 : 60;
 const aw = Math.max(120, r.width - 2 * m - 2 * side), ah = Math.max(160, r.height - 2 * m);
 const pw = Math.floor(single ? Math.min(aw, ah * RATIO) : Math.min(aw / 2, ah * RATIO));
 return { mode: single ? "single" : "spread", pw, ph: Math.floor(pw / RATIO) };
}
function applySize(s) {
 pageW = s.pw; pageH = s.ph;
 bookEl.style.setProperty("--pw", pageW + "px");
 bookEl.style.setProperty("--ph", pageH + "px");
 bookEl.style.setProperty("--tps", (pageW / TPW).toFixed(5));   // HTML pages: 794px wide fragment -> page width
 bookEl.classList.toggle("is-single", mode === "single");
 stage.classList.toggle("is-single", mode === "single");
 syncPagesBtn();
}
let layoutQueued = false;
function queueLayout() {
 if (layoutQueued) return;
 layoutQueued = true;
 requestAnimationFrame(() => { layoutQueued = false; layout(); });
}
function layout() {
 if (!issue || !R.open || fallback) return;
 const s = measure();
 if (s.mode !== mode) { mode = s.mode; applySize(s); build(cur); return; }
 if (s.pw !== pageW || s.ph !== pageH) {
  applySize(s);
  if (flip) { dirty = 6; flip.update(); }
  setShift(shiftFor(cur), 0);
  if (zoom) renderZoom();
 }
}

/* ---------- book ---------- */
function destroyFlip() {
 if (flip) {
  const r = flip.getRender();
  try { flip.destroy(); } catch (e) {}
  // StPageFlip keeps its animation loop running after destroy: make it a no-op.
  if (r) { r.drawFrame = () => {}; r.render = () => {}; }
 }
 flip = null;
 if (host) host.remove();
 host = null;
}

function build(start) {
 destroyFlip();
 if (!window.St || !St.PageFlip) { buildFallback(start); return; }
 host = D.createElement("div");
 host.className = "rd-host";
 bookEl.appendChild(host);
 // keep each page's load state (and page extras) when the book is rebuilt, e.g. on the one-page / two-pages toggle
 pageEls.forEach(el => { const keep = ["is-loaded", "is-broken", "is-html", "is-ph", "has-pz"].filter(c => el.classList.contains(c)); el.className = "rd-page"; el.classList.add(...keep); el.style.cssText = ""; });
 const still = reduced(), fast = isFlat(), single = mode === "single";
 const f = new St.PageFlip(host, {
  width: 595, height: 842, size: "stretch",
  minWidth: single ? 5000 : 50, maxWidth: single ? 6000 : 5000,  // forces portrait / landscape ourselves
  minHeight: 50, maxHeight: 8000,
  usePortrait: single, autoSize: false, showCover: true,
  drawShadow: !still && !fast, maxShadowOpacity: 0.55,
  flippingTime: still ? 1 : fast ? 380 : 760,
  showPageCorners: !still && !fast, disableFlipByClick: true,
  mobileScrollSupport: false, swipeDistance: 100000, startPage: clamp(start, 0, N - 1)
 });
 flip = f;
 f.on("flip", e => { if (f !== flip) return; dirty = 6; cur = e.data; sync(); });
 f.on("changeState", () => { if (f === flip) dirty = 6; });
 f.on("changeOrientation", () => { if (f === flip) { dirty = 6; sync(); } });
 f.loadFromHTML(pageEls);
 // Only repaint while something moves: StPageFlip otherwise rewrites page styles every frame.
 const r = f.getRender(), draw = r.drawFrame;
 r.drawFrame = function () {
  if (!R.open) return;
  if (dirty > 0 || this.animation || f.getState() !== "read") { if (dirty > 0) dirty--; draw.call(this); }
 };
 dirty = 6;
 cur = spreadOf(start)[0];
 bookEl.classList.add("no-anim");
 setShift(shiftFor(cur), 0);
 requestAnimationFrame(() => requestAnimationFrame(() => bookEl.classList.remove("no-anim")));
 sync();
}

/* no page-turn library: pages one under another */
function buildFallback(start) {
 fallback = true; mode = "single";
 stage.classList.add("is-scroll");
 host = D.createElement("div");
 host.className = "rd-list";
 const note = D.createElement("p");
 note.className = "rd-note";
 note.textContent = "The page-turn effect did not load, so the pages are shown one under another.";
 host.appendChild(note);
 pageEls.forEach(el => { el.className = "rd-page rd-flatpage"; el.style.cssText = ""; host.appendChild(el); });
 bookEl.appendChild(host);
 if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(es => {
   es.forEach(e => { if (e.isIntersecting) { cur = pageEls.indexOf(e.target); sync(); } });
  }, { root: bookEl, rootMargin: "-45% 0px -45% 0px" });
  pageEls.forEach(el => io.observe(el));
 }
 cur = clamp(start, 0, N - 1);
 if (cur) requestAnimationFrame(() => pageEls[cur].scrollIntoView({ block: "start" }));
 sync();
}

/* ---------- navigation ---------- */
function settle() {
 if (flip && flip.getState() !== "read") { try { flip.getRender().finishAnimation(); } catch (e) {} }
}
function go(i) {
 if (!issue) return;
 i = clamp(i, 0, N - 1);
 if (fallback) { pageEls[i].scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" }); cur = i; sync(); return; }
 if (!flip) return;
 settle();
 const target = spreadOf(i)[0];
 if (target === spreadOf(cur)[0]) return;
 dirty = 6;
 setShift(shiftFor(target), reduced() ? 0 : isFlat() ? 380 : 760);
 if (reduced()) { flip.turnToPage(target); return; }
 // StPageFlip routes flipPrev through its click check, which refuses in one-page mode: lift it for our own turns
 const st = flip.getSettings(), keep = st.disableFlipByClick;
 st.disableFlipByClick = false;
 try { flip.flip(target); } finally { st.disableFlipByClick = keep; }
}
function next() { settle(); const s = spreadOf(cur); go(s[s.length - 1] + 1); }
function prev() { settle(); go(spreadOf(cur)[0] - 1); }

/* ---------- sync UI with current page ---------- */
function label() {
 const s = spreadOf(cur);
 return (s.length === 2 ? `Pages ${s[0] + 1}–${s[1] + 1}` : `Page ${s[0] + 1}`) + ` of ${N}`;
}
function sync() {
 if (!issue) return;
 const s = spreadOf(cur), first = s[0], last = s[s.length - 1];
 countEl.textContent = label();
 btnPrev.disabled = first <= 0;
 btnNext.disabled = last >= N - 1;
 $("rd-sprev").disabled = btnPrev.disabled;
 $("rd-snext").disabled = btnNext.disabled;
 progEl.style.width = ((last + 1) / N * 100).toFixed(2) + "%";
 thumbs.forEach((b, k) => {
  if (s.includes(k)) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  b.classList.toggle("is-pair", mode === "spread" && k > 0 && k % 2 === 1);
 });
 const t = thumbs[first];
 if (t) {
  const end = thumbs[last], mid = (t.offsetLeft + end.offsetLeft + end.offsetWidth) / 2;
  strip.scrollTo({ left: Math.max(0, mid - strip.clientWidth / 2), behavior: reduced() || !R.open ? "auto" : "smooth" });
 }
 if (!fallback) {
  setShift(shiftFor(cur), 450);
  // page-edge stacks either side of the open book
  const max = Math.min(9, Math.max(3, N * 0.55));
  const before = first, after = N - 1 - last;
  const loneCover = mode === "spread" && s.length === 1 && first !== N - 1;
  const loneBack = mode === "spread" && s.length === 1 && first === N - 1;
  const el = mode === "single" || loneCover ? 0 : before ? Math.max(1.5, max * before / N) : 0;
  const er = loneBack ? 0 : after ? Math.max(1.5, max * after / N) : 0;
  bookEl.style.setProperty("--el", el.toFixed(1) + "px");
  bookEl.style.setProperty("--er", er.toFixed(1) + "px");
  bookEl.dataset.vis = s.length === 2 ? "both" : mode === "single" ? "one" : loneBack ? "left" : "right";
 }
 if (zoom) renderZoom();
 prioritise();
 checkReady();
}

/* ---------- loading with real progress, nearest pages first ---------- */
function startLoading() {
 loadToken++;
 loadState = new Array(N).fill(0);  // 0 waiting, 1 requested, 2 done
 queue = []; active = 0; loadedCount = 0;
 stage.classList.add("is-loading");
 loadingEl.removeAttribute("aria-hidden");
 progress();
}
function prioritise() {
 if (!issue) return;
 const s = spreadOf(cur), c = (s[0] + s[s.length - 1]) / 2 + 0.4;   // lean forward
 queue = [];
 for (let k = 0; k < N; k++) if (!loadState[k]) queue.push(k);
 queue.sort((a, b) => Math.abs(a - c) - Math.abs(b - c));
 pump();
}
/* the pages in view, plus the one under the next turn */
function inView() {
 const s = spreadOf(cur), need = s.slice();
 if (s[s.length - 1] + 1 < N) need.push(s[s.length - 1] + 1);
 return need;
}
let pumpLater = 0;
function pump() {
 const tok = loadToken;
 const wait = holdUntil - performance.now();
 const need = wait > 0 ? inView() : null;
 while (active < 4 && queue.length) {
  const k = queue[0];
  if (loadState[k]) { queue.shift(); continue; }
  if (need && !need.includes(k)) {
   clearTimeout(pumpLater);
   pumpLater = setTimeout(pump, wait + 20);
   break;
  }
  queue.shift();
  loadState[k] = 1; active++;
  const img = imgs[k];
  const done = ok => {
   if (tok !== loadToken || loadState[k] === 2) return;
   img.onload = img.onerror = null;
   active--; loadState[k] = 2; loadedCount++;
   pageEls[k].classList.add(ok ? "is-loaded" : "is-broken");
   dirty = 6;
   progress(); checkReady(); pump();
  };
  const viaImage = () => {
   img.onload = () => done(true);
   img.onerror = () => done(false);
   if (img.getAttribute("src") !== pageSrc(k)) img.src = pageSrc(k);
   if (img.complete && img.naturalWidth) done(true);
  };
  if (htmlMode) loadHtml(k, tok, done, viaImage); else viaImage();
 }
}
/* an HTML page: fetch the fragment, wait for its pictures and fonts, then show it over the picture of the page.
   The picture (page-NN.webp) is only fetched if the HTML is slow (a placeholder) or fails (the fallback). */
const wait = ms => new Promise(r => setTimeout(r, ms));
/* Putting a page of text into the book costs a layout. Do one page per frame, and pages out of view
   only when the browser is idle, so turning and opening never wait behind it. */
let slotChain = Promise.resolve();
function insertSlot(k) {
 if (inView().includes(k)) return new Promise(r => requestAnimationFrame(() => r()));
 const calm = () => performance.now() >= holdUntil && (!flip || flip.getState() === "read");
 slotChain = slotChain.then(() => new Promise(r => {
  const tryNow = () => {
   if (!calm()) { setTimeout(tryNow, 150); return; }   // never in the middle of a page turn
   if (window.requestIdleCallback) requestIdleCallback(() => calm() ? r() : tryNow(), { timeout: 600 });
   else requestAnimationFrame(() => r());
  };
  tryNow();
 }));
 return slotChain;
}
function loadHtml(k, tok, done, viaImage) {
 const el = pageEls[k], img = imgs[k], tp = el.querySelector(".tp");
 let over = false;
 const ph = setTimeout(() => {
  if (over || tok !== loadToken) return;
  img.onload = () => { img.onload = null; if (!over) el.classList.add("is-ph"); };
  img.src = pageSrc(k);
 }, 900);
 fetch(htmlSrc(k)).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
  .then(t => tok === loadToken && insertSlot(k).then(() => t))
  .then(t => {
   if (!t || tok !== loadToken) return;
   const tpl = D.createElement("template");
   tpl.innerHTML = t;   // our own files (issues/<folder>/html), not user input
   tp.replaceChildren(tpl.content);
   return Promise.race([pageReady(tp), wait(8000)]).then(() => {
    if (tok !== loadToken) return;
    over = true; clearTimeout(ph);
    el.classList.add("is-html");
    img.removeAttribute("src"); img.onload = null;
    done(true);
   });
  }).catch(() => {
   if (tok !== loadToken) return;
   over = true; clearTimeout(ph);
   tp.textContent = "";
   el.classList.remove("is-ph");
   viaImage();
  });
}
/* pictures decoded and every font face the page uses loaded (only the scripts its text needs) */
function pageReady(tp) {
 const pics = [...tp.querySelectorAll("img")].map(im => {
  im.decoding = "async"; im.draggable = false;
  return im.decode ? im.decode().catch(() => {}) : Promise.resolve();
 });
 const want = new Map();
 if (D.fonts && D.fonts.load) {
  const w = D.createTreeWalker(tp, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
   const t = n.nodeValue.trim();
   if (!t || !n.parentElement) continue;
   const cs = getComputedStyle(n.parentElement);
   if (!cs.fontFamily) continue;
   const f = `${cs.fontStyle} ${cs.fontWeight} 16px ${cs.fontFamily}`;
   want.set(f, (want.get(f) || "") + t);
  }
 }
 const fonts = [...want].map(([f, t]) => D.fonts.load(f, [...new Set(t)].join("")).catch(() => {}));
 return Promise.all(pics.concat(fonts)).then(() => D.fonts && D.fonts.ready);
}
function progress() {
 loadText.textContent = `Loading pages ${loadedCount} of ${N}`;
 loadBar.style.width = (N ? loadedCount / N * 100 : 0) + "%";
}
function checkReady() {
 if (!stage.classList.contains("is-loading") || !issue) return;
 const s = spreadOf(cur), need = s.slice();
 if (s[s.length - 1] + 1 < N) need.push(s[s.length - 1] + 1);   // the page under the next turn
 if (need.every(k => loadState[k] === 2) || loadedCount === N) {
  stage.classList.remove("is-loading");
  // the book now rises into view (CSS); let that finish before the other pages load
  if (!reduced()) holdUntil = Math.max(holdUntil, performance.now() + 600);
  loadingEl.setAttribute("aria-hidden", "true");
  dirty = 6;
  strip.querySelectorAll("img[data-src]").forEach(im => { im.src = im.dataset.src; im.removeAttribute("data-src"); });
 }
}

/* ---------- issue setup ---------- */
function setupIssue(it) {
 issue = it; N = it.pages | 0; mode = null; fallback = false; zoom = 0;
 // HTML pages need the page-turn library (the no-library fallback lists the pictures) and fetch + <template>
 htmlMode = !!(it.html && window.St && St.PageFlip && window.fetch && "content" in D.createElement("template"));
 stage.classList.remove("is-scroll");
 destroyFlip();
 bookEl.querySelectorAll(".rd-list").forEach(n => n.remove());
 const lbl = it.label || `Issue Nº ${it.no}`;
 $("rd-label").textContent = lbl;
 $("rd-sub").textContent = [it.month, it.year].filter(Boolean).join(" · ");
 R.setAttribute("aria-label", `The Torch, ${lbl}`);
 const sections = {};
 (it.toc || []).forEach(t => { if (Array.isArray(t) && t[1]) sections[t[1] - 1] = String(t[0]); });

 pageEls = []; imgs = [];
 for (let k = 0; k < N; k++) {
  const el = D.createElement("div");
  el.className = "rd-page";
  el.dataset.density = "soft";
  const img = D.createElement("img");
  img.alt = `Page ${k + 1}`;
  img.decoding = "async";
  img.draggable = false;
  const miss = D.createElement("span");
  miss.className = "rd-miss";
  miss.textContent = `Page ${k + 1} could not load`;
  el.append(img, miss);
  if (htmlMode) { const tp = D.createElement("div"); tp.className = "tp"; el.insertBefore(tp, miss); }
  // extras that live on a page (e.g. playable puzzles): js/page-extras.js
  if (typeof window.TorchPageExtras === "function") {
   try { window.TorchPageExtras(it, k, el); } catch (err) { console.error(err); }
  }
  pageEls.push(el); imgs.push(img);
 }

 strip.textContent = "";
 thumbs = [];
 for (let k = 0; k < N; k++) {
  const b = D.createElement("button");
  b.type = "button";
  b.className = "rd-thumb";
  b.dataset.p = k;
  b.setAttribute("aria-label", `Page ${k + 1}` + (sections[k] ? `: ${sections[k]}` : ""));
  if (sections[k]) b.title = sections[k];
  const im = D.createElement("img");
  im.alt = "";
  im.loading = "lazy";
  im.decoding = "async";
  im.draggable = false;
  im.onerror = () => { im.onerror = null; im.src = pageSrc(k); };
  im.dataset.src = thumbSrc(k);   // set once the open spread is ready, so pages load first
  const n = D.createElement("span");
  n.textContent = k + 1;
  b.append(im, n);
  strip.appendChild(b);
  thumbs.push(b);
 }
 startLoading();
}

/* ---------- open / close ---------- */
function findIssue(x) {
 if (x && typeof x === "object") return x;
 const list = (window.TORCH && window.TORCH.issues) || [];
 return list.find(i => i.id === x) || null;
}
function open(x, page) {
 const it = findIssue(x);
 if (!readable(it)) return false;
 if (!R.open) {
  const a = D.activeElement;
  returnFocus = a && a !== D.body && !R.contains(a) ? a : null;
  try { R.showModal(); } catch (e) { R.setAttribute("open", ""); }
  holdUntil = reduced() ? 0 : performance.now() + 500;   // the opening animation takes .45s
  root.classList.add("reader-open");
  R.classList.remove("rd-in"); void R.offsetWidth; R.classList.add("rd-in");
 }
 const fresh = !issue || issue.id !== it.id || issue !== it;
 if (fresh) setupIssue(it);
 const want = clamp(Math.floor(+page || 0), 0, N - 1);
 if (location.hash !== "#" + it.id) {
  try { history.replaceState(history.state, "", location.pathname + location.search + "#" + it.id); } catch (e) {}
 }
 if (zoom) closeZoom(false);
 if (fallback) { go(want); }
 else {
  const s = measure();
  if (fresh || !flip || s.mode !== mode) { mode = s.mode; applySize(s); build(want); }
  else {
   applySize(s); dirty = 6; flip.update();
   bookEl.classList.add("no-anim");
   cur = spreadOf(want)[0]; setShift(shiftFor(cur), 0);
   flip.turnToPage(cur);
   requestAnimationFrame(() => requestAnimationFrame(() => bookEl.classList.remove("no-anim")));
  }
 }
 sync();
 updateFsButton();
 bookEl.classList.toggle("quiet", !viaKeys);
 try { bookEl.focus({ preventScroll: true }); } catch (e) { bookEl.focus(); }
 return true;
}
function close() { if (R.open) R.close(); }

R.addEventListener("close", () => {
 root.classList.remove("reader-open");
 if (zoom) closeZoom(false);
 if (weEnteredFs && fsElement()) { try { const p = (D.exitFullscreen || D.webkitExitFullscreen).call(D); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
 weEnteredFs = false;
 if (issue && location.hash === "#" + issue.id) {
  try { history.replaceState(history.state, "", location.pathname + location.search); } catch (e) {}
 }
 const f = returnFocus; returnFocus = null;
 if (f && f.isConnected) { try { f.focus({ preventScroll: true }); } catch (e) {} }
});
R.addEventListener("cancel", e => { if (zoom) { e.preventDefault(); closeZoom(true); } });

/* ---------- zoom ---------- */
function visibleRect() {
 const r = (host || bookEl).getBoundingClientRect();
 let L = r.left, W = r.width;
 if (mode === "spread" && spreadOf(cur).length === 1) { W /= 2; if (shiftFor(cur) < 0) L += W; }
 return { left: L, top: r.top, width: W, height: r.height };
}
function renderZoom(fx, fy) {
 const s = spreadOf(cur);
 const keep = fx == null;
 if (keep) { // keep the current view centre when re-rendering
  const sw = zpane.scrollWidth, sh = zpane.scrollHeight;
  fx = sw > zpane.clientWidth ? (zpane.scrollLeft + zpane.clientWidth / 2) / sw : 0.5;
  fy = sh > zpane.clientHeight ? (zpane.scrollTop + zpane.clientHeight / 2) / sh : 0;
 }
 const key = s.join(",");
 if (zpages.dataset.key !== key) {
  zpages.dataset.key = key;
  zpages.textContent = "";
  s.forEach(k => {
   // HTML pages: a copy of the page's own text, laid out at 794px and scaled to the zoom width, sharp at any level
   const tp = htmlMode && pageEls[k].classList.contains("is-html") && pageEls[k].querySelector(".tp");
   if (tp) {
    const box = D.createElement("div");
    box.className = "rd-zpage";
    box.setAttribute("role", "document");
    box.setAttribute("aria-label", `Page ${k + 1}`);
    const c = tp.cloneNode(true);
    c.querySelectorAll("[id]").forEach(n => n.removeAttribute("id"));
    box.appendChild(c);
    zpages.appendChild(box);
    return;
   }
   const im = D.createElement("img");
   im.alt = `Page ${k + 1}`;
   im.draggable = false;
   im.src = pageSrc(k);   // shown at once (already loaded), then swapped for the extra-sharp copy
   if (issue.hd) { const hi = new Image(); hi.onload = () => { if (im.isConnected) im.src = hi.src; }; hi.src = zoomSrc(k); }
   zpages.appendChild(im);
  });
  if (keep) fy = 0;
 }
 zpages.style.setProperty("--zw", Math.round(pageW * zoom) + "px");
 zpages.style.setProperty("--zh", Math.round(pageW * zoom / RATIO) + "px");
 zpages.style.setProperty("--tps", (Math.round(pageW * zoom) / TPW).toFixed(5));
 zlevelEl.textContent = Math.round(zoom * 100) + "%";
 $("rd-zout").disabled = zoom <= ZOOMS[0];
 $("rd-zin").disabled = zoom >= ZOOMS[ZOOMS.length - 1];
 const sw = zpane.scrollWidth, sh = zpane.scrollHeight;
 zpane.scrollLeft = fx * sw - zpane.clientWidth / 2;
 zpane.scrollTop = fy * sh - (fy ? zpane.clientHeight / 2 : 0);
}
function openZoom(fx, fy) {
 if (!issue) return;
 zoom = 2;
 zoomView.hidden = false;
 stage.classList.add("is-zoomed");
 btnZoom.setAttribute("aria-pressed", "true");
 btnZoom.setAttribute("aria-label", "Exit zoom");
 btnZoom.title = "Exit zoom (Esc)";
 btnZoom.innerHTML = ico(P.zoomOut);
 renderZoom(fx == null ? 0 : fx, fy == null ? 0 : fy);
 zpane.classList.toggle("quiet", !viaKeys);
 try { zpane.focus({ preventScroll: true }); } catch (e) {}
}
function closeZoom(refocus) {
 zoom = 0;
 zoomView.hidden = true;
 stage.classList.remove("is-zoomed");
 btnZoom.setAttribute("aria-pressed", "false");
 btnZoom.setAttribute("aria-label", "Zoom in");
 btnZoom.title = "Zoom in (double-click a page)";
 btnZoom.innerHTML = ico(P.zoomIn);
 zpages.textContent = ""; zpages.dataset.key = "";
 dirty = 6;
 if (refocus) { try { bookEl.focus({ preventScroll: true }); } catch (e) {} }
}
function stepZoom(d) {
 const i = clamp(ZOOMS.indexOf(zoom) + d, 0, ZOOMS.length - 1);
 if (ZOOMS[i] === zoom) return;
 zoom = ZOOMS[i];
 renderZoom();
}
function zoomAt(x, y) {
 const r = visibleRect();
 openZoom(clamp((x - r.left) / r.width, 0, 1), clamp((y - r.top) / r.height, 0, 1));
}
btnZoom.addEventListener("click", () => zoom ? closeZoom(true) : openZoom());
$("rd-pages").addEventListener("click", () => {
 pagePref = mode === "single" ? "two" : "one";
 try { localStorage.setItem("torch-pages", pagePref); } catch (e) {}
 if (zoom) closeZoom(false);
 layout();
});
$("rd-zdone").addEventListener("click", () => closeZoom(true));
$("rd-zin").addEventListener("click", () => stepZoom(1));
$("rd-zout").addEventListener("click", () => stepZoom(-1));
zpane.addEventListener("dblclick", () => closeZoom(true));
/* drag to pan with a mouse (touch scrolls natively) */
let pan = null;
zpane.addEventListener("pointerdown", e => {
 if (e.pointerType !== "mouse" || e.button) return;
 pan = { x: e.clientX, y: e.clientY, l: zpane.scrollLeft, t: zpane.scrollTop };
 zpane.setPointerCapture(e.pointerId);
 zpane.classList.add("is-panning");
});
zpane.addEventListener("pointermove", e => {
 if (!pan) return;
 zpane.scrollLeft = pan.l - (e.clientX - pan.x);
 zpane.scrollTop = pan.t - (e.clientY - pan.y);
});
const endPan = () => { pan = null; zpane.classList.remove("is-panning"); };
zpane.addEventListener("pointerup", endPan);
zpane.addEventListener("pointercancel", endPan);

/* ---------- taps on the book: edges turn, double tap zooms ---------- */
function zoneAt(x) {
 const r = visibleRect(), f = (x - r.left) / r.width;
 const edge = spreadOf(cur).length === 2 ? 0.2 : 0.3;
 return f < edge ? -1 : f > 1 - edge ? 1 : 0;
}
let tap = null, lastTap = null, tapTimer = 0;
bookEl.addEventListener("pointerdown", e => {
 if (fallback || e.button) return;
 if (e.target.closest && e.target.closest(".pz-live")) { tap = null; return; }
 tap = { x: e.clientX, y: e.clientY, t: Date.now(), idx: cur };
});
bookEl.addEventListener("pointerup", e => {
 if (!tap || fallback) return;
 const t = tap; tap = null;
 if (Math.hypot(e.clientX - t.x, e.clientY - t.y) > 10 || Date.now() - t.t > 450) return;
 const now = Date.now();
 if (lastTap && now - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 40) {
  clearTimeout(tapTimer); lastTap = null;
  zoomAt(e.clientX, e.clientY);
  return;
 }
 lastTap = { x: e.clientX, y: e.clientY, t: now };
 const z = zoneAt(e.clientX);
 clearTimeout(tapTimer);
 tapTimer = setTimeout(() => {
  lastTap = null;
  // a corner click is already turned by StPageFlip itself
  if (!z || !flip || zoom || flip.getState() !== "read" || cur !== t.idx) return;
  z < 0 ? prev() : next();
 }, 300);
});
bookEl.addEventListener("pointermove", e => {
 if (e.pointerType !== "mouse" || fallback) return;
 const z = zoneAt(e.clientX);
 bookEl.dataset.zone = z < 0 ? "prev" : z > 0 ? "next" : "mid";
});

/* ---------- touch swipes: left = next page, right = previous page ----------
   StPageFlip's own touch handling can't turn back in one-page mode, so touches
   never reach it: we stop them at the stage and turn the pages ourselves. */
let sw = null;
stage.addEventListener("touchstart", e => {
 if (fallback) return;
 e.stopPropagation();
 if (e.target.closest && e.target.closest(".pz-live")) { sw = null; return; }
 const p = e.touches[0];
 sw = e.touches.length === 1 ? { x: p.clientX, y: p.clientY, t: Date.now() } : null;
}, { capture: true, passive: true });
stage.addEventListener("touchmove", e => { if (!fallback) e.stopPropagation(); }, { capture: true, passive: true });
stage.addEventListener("touchend", e => {
 if (!sw || fallback) return;
 const p = e.changedTouches[0], dx = p.clientX - sw.x, dy = p.clientY - sw.y, dt = Date.now() - sw.t;
 sw = null;
 if (zoom || !flip) return;
 if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3 && dt < 900) {
  tap = null; lastTap = null; clearTimeout(tapTimer);
  dx > 0 ? prev() : next();
 }
}, { passive: true });

/* ---------- buttons, strip, keys ---------- */
btnPrev.addEventListener("click", prev);
btnNext.addEventListener("click", next);
$("rd-sprev").addEventListener("click", prev);
$("rd-snext").addEventListener("click", next);
btnClose.addEventListener("click", close);
strip.addEventListener("click", e => {
 const b = e.target.closest(".rd-thumb");
 if (b) go(+b.dataset.p);
});
R.addEventListener("keydown", e => {
 if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
 if (e.key === "Escape" && zoom) { e.preventDefault(); e.stopPropagation(); closeZoom(true); return; }
 if (zoom) return;   // arrows pan the zoomed pages
 if (e.target.closest && e.target.closest(".pz-live")) return;   // keys inside a playable page belong to it
 const k = e.key;
 if (k === "ArrowRight" || k === "PageDown") { next(); e.preventDefault(); }
 else if (k === "ArrowLeft" || k === "PageUp") { prev(); e.preventDefault(); }
 else if (k === "Home") { go(0); e.preventDefault(); }
 else if (k === "End") { go(N - 1); e.preventDefault(); }
});

/* ---------- full screen ---------- */
const fsElement = () => D.fullscreenElement || D.webkitFullscreenElement || null;
const canFs = !!((D.fullscreenEnabled || D.webkitFullscreenEnabled) && (root.requestFullscreen || root.webkitRequestFullscreen));
btnFs.hidden = !canFs;
function updateFsButton() {
 const on = !!fsElement();
 btnFs.innerHTML = ico(on ? P.fsExit : P.fs);
 btnFs.setAttribute("aria-label", on ? "Exit full screen" : "Full screen");
 btnFs.title = on ? "Exit full screen" : "Full screen";
}
btnFs.addEventListener("click", () => {
 try {
  if (fsElement()) {
   const p = (D.exitFullscreen || D.webkitExitFullscreen).call(D);
   if (p && p.catch) p.catch(() => {});
  } else {
   const p = (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
   weEnteredFs = true;
   if (p && p.catch) p.catch(() => { weEnteredFs = false; });
  }
 } catch (e) { weEnteredFs = false; }
});
D.addEventListener("fullscreenchange", () => { updateFsButton(); queueLayout(); });
D.addEventListener("webkitfullscreenchange", () => { updateFsButton(); queueLayout(); });

/* ---------- resize ---------- */
addEventListener("resize", queueLayout);
addEventListener("orientationchange", queueLayout);
if ("ResizeObserver" in window) new ResizeObserver(queueLayout).observe(stage);

/* ---------- deep links: #issue-1, #sample ---------- */
function fromHash() {
 const h = location.hash.slice(1);
 if (!/^[\w-]+$/.test(h)) return;
 const it = findIssue(h);
 if (!readable(it)) return;
 if (R.open && issue && issue.id === it.id) return;
 open(it, 0);
}
addEventListener("hashchange", fromHash);
if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", fromHash); else setTimeout(fromHash, 0);

window.TorchReader = { open, close, isOpen: () => R.open };
}
}
