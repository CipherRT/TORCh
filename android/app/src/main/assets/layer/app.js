/* The Torch app: runs after the website's own scripts, only inside the Android app (see MainActivity.fromPhone).
   Everything here checks that the thing it changes is there, so a changed website never breaks. */
{
/* ---------- page turns start and stop softly instead of moving at one speed ---------- */
const St = window.St;
if (St && St.PageFlip) {
 const Book = St.PageFlip, ease = p => 0.5 * (0.5 - Math.cos(Math.PI * p) / 2) + 0.5 * (1 - (1 - p) ** 2);
 St.PageFlip = class extends Book {
  loadFromHTML(pages) {
   super.loadFromHTML(pages);
   const r = this.getRender(), render = r.render;
   r.render = function (t) {
    const a = this.animation, p = a && a.duration > 0 ? (t - a.startedAt) / a.duration : -1;
    render.call(this, p > 0 && p < 1 ? a.startedAt + ease(p) * a.duration : t);
    this.timer = t;   // the next turn starts from the real time
   };
  }
 };
}

/* ---------- the reader's fonts are ready before the first issue is opened ---------- */
const idle = window.requestIdleCallback || (f => setTimeout(f, 800));
setTimeout(() => idle(() => {
 const faces = ['400 16px "Source Serif 4"', '700 16px "Source Serif 4"', 'italic 400 16px "Source Serif 4"', '700 16px "Playfair Display"', '400 16px "Playfair"', '400 16px "Arimo"', '700 16px "Arimo"', '400 16px "Inter"'];
 faces.forEach(f => { document.fonts.load(f, "Aa").catch(() => {}); document.fonts.load(f, "Аөү").catch(() => {}); });
}), 2500);

/* ---------- "Check for updates" in the footer ---------- */
const set = document.querySelector(".foot-set"), app = window.TorchApp;
if (set && app) {
 const b = document.createElement("button"), say = { idle: "Check for updates", checking: "Checking…", same: "You have the newest version", new: "Something new is ready", failed: "Can't check now, try again later" };
 b.type = "button"; b.textContent = say.idle; b.title = "The Torch app " + app.version(); b.setAttribute("aria-live", "polite");
 b.addEventListener("click", () => app.check());
 set.prepend(b);
 let back = 0;
 window.TorchAppSays = s => { b.textContent = say[s] || say.idle; clearTimeout(back); if (s !== "checking") back = setTimeout(() => { b.textContent = say.idle; }, 5000); };
}

/* ---------- four screens with a bar at the bottom, instead of one long page ---------- */
const html = document.documentElement, home = document.getElementById("top");
const SCREENS = {
 top: ["Home", "M12 2.5c3 4.5 6 6.5 6 11a6 6 0 0 1-12 0c0-2.5 1.5-4 2.5-5.5.3 1.5 1 2.3 1.900 2.800C10 7.5 10.5 5 12 2.5zM8.5 22h7"],
 issues: ["Issues", "M4 4h5v16H4zM9 6.5h4.5V20H9zM14 7.3l4-1.100 3.3 13-4 1z"],
 puzzles: ["Play", "M4 4h16v16H4zM4 9.3h16M4 14.700h16M9.3 4v16M14.700 4v16"],
 write: ["Write", "M4 20l1.200-4.800L16 4.400l3.600 3.600L8.800 18.800zM13.5 7l3.5 3.5"]
};
const names = Object.keys(SCREENS).filter(id => { const s = document.getElementById(id); return s && !s.hidden; });
if (home && names.length > 1 && names.includes("top")) {
 // every part of the page belongs to the screen that starts at or before it, so new parts on the website find a place too
 const parts = [...document.querySelectorAll("main > *, body > footer")], where = new Map(), scrolled = {};
 let of = "top"; parts.forEach(p => { if (names.includes(p.id)) of = p.id; where.set(p, of); });
 const foot = document.querySelector("body > footer"), bar = document.createElement("nav"), tabs = {};
 let now = "";
 bar.className = "tab-bar"; bar.setAttribute("aria-label", "Screens");
 // nothing to scroll: the finger is free for the snow (js/snow.js asks for this class, see MainActivity.fromPhone)
 const fit = () => {
  if (foot && foot.offsetHeight) html.style.setProperty("--foot", foot.offsetHeight + "px");
  html.classList.toggle("still", (now === "top" || now === "write") && html.scrollHeight <= innerHeight + 1);
 };
 const show = id => {
  if (id === now) { scrollTo({ top: 0, behavior: "smooth" }); return; }
  scrolled[now] = scrollY; now = id;
  parts.forEach(p => { const on = where.get(p) === id; p.classList.toggle("tab-off", !on); p.classList.toggle("tab-in", on); });
  names.forEach(n => { if (n === id) tabs[n].setAttribute("aria-current", "page"); else tabs[n].removeAttribute("aria-current"); });
  fit(); scrollTo(0, scrolled[id] || 0);
 };
 names.forEach(id => {
  const b = tabs[id] = document.createElement("button"); b.type = "button";
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SCREENS[id][1]}"/></svg>`; b.append(SCREENS[id][0]);
  b.addEventListener("click", () => show(id)); bar.append(b);
 });
 html.classList.add("tabs"); document.body.append(bar); show("top");
 addEventListener("resize", fit); document.fonts.ready.then(fit);
 // links inside the page go to the right screen
 document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]'), to = a && document.getElementById(a.getAttribute("href").slice(1)), part = to && parts.find(p => p.contains(to));
  if (part) { e.preventDefault(); show(where.get(part)); }
 });
 // the phone's Back button: from any other screen to Home first
 window.TorchAppBack = () => { if (now === "top") return false; show("top"); return true; };
}
}
