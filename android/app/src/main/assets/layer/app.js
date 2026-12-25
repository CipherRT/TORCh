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
}
