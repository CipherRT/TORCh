/* The Torch · the rest of the page: the "Inside" band for the newest issue, the buttons at the top,
   the dark mode switch in the footer, and the flat shelf switch under the shelf (js/shelf.js makes that button). */
{
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const pad = n => String(n).padStart(2, "0");
const list = (window.TORCH && Array.isArray(window.TORCH.issues)) ? window.TORCH.issues : [];
// the newest issue is the readable one with the highest number
const issue = list.filter(i => i && !i.soon && !i.old && i.pages > 0).sort((a, b) => (b.no || 0) - (a.no || 0))[0];
const openAt = page => { if (window.TorchReader) window.TorchReader.open(issue, page - 1); };

const root = $("inside");
if (!issue) root.hidden = true;
else {
 const name = "Nº " + issue.no;
 // "2026–27" in issues.js shows as "2026-2027"
 $("issue-line").textContent = `${String(issue.year || "").replace(/^(\d\d)(\d\d)\D(\d\d)$/, "$1$2-$1$3")} Issue ${issue.no}`.trim();
 if (issue.gamesPage) { const a = $("puzzle-link"); a.textContent = "Puzzles, page " + issue.gamesPage; a.hidden = false; }

 const fig = el("div", "in-fig"), h = el("h2", "head", "Inside "), count = el("p", "in-count", issue.pages), ink = el("div", "ink");
 h.id = "inside-h"; h.append(el("em", null, name));
 count.dataset.inkText = ""; count.append(el("span", null, "pages"));
 ink.dataset.ink = "book"; ink.setAttribute("aria-hidden", "true"); ink.append(el("div", "ink-spot"));
 fig.append(count, ink, h);

 // "Interview: Teacher Espie" and "Meet the team · Өмнөх үг" both become a title with a small label
 const toc = el("ol", "toc");
 (issue.toc || []).forEach(([text, page, pages]) => {
  let [label, ...rest] = String(text).split(/:\s+/), title = rest.join(": ");
  if (!title) [title, label = ""] = label.split(" · ");
  title = title.charAt(0).toUpperCase() + title.slice(1);
  const li = el("li"), b = el("button"), line = el("span", "row");
  b.type = "button"; b.setAttribute("aria-label", `${text}, page ${pages || page}. Open in the reader`);
  line.append(el("span", "t", title), el("span", "s", label));
  b.append(el("span", "pg", pages || page), line);
  b.addEventListener("click", () => openAt(parseInt(page, 10) || 1));
  li.append(b); toc.append(li);
 });

 const strip = el("ul", "strip"); strip.setAttribute("aria-label", "Every page of issue " + name);
 for (let k = 1; k <= issue.pages; k++) {
  const li = el("li"), b = el("button"), im = el("img");
  b.type = "button"; b.setAttribute("aria-label", "Open page " + k);
  im.src = `${issue.folder}/${issue.thumbs === false ? "page" : "thumb"}-${pad(k)}.${issue.ext || "jpg"}`;
  im.alt = ""; im.loading = "lazy"; im.decoding = "async"; im.width = 260; im.height = 368;
  b.append(im, k === 1 ? "Cover" : String(k));
  b.addEventListener("click", () => openAt(k));
  li.append(b); strip.append(li);
 }
 root.append(fig, toc, strip);
}

/* dark mode follows the device until the reader picks one */
const html = document.documentElement, dark = matchMedia("(prefers-color-scheme: dark)"), theme = $("theme"), flat = $("flat");
try { const t = localStorage.getItem("torch-theme"); if (t === "light" || t === "dark") html.dataset.theme = t; } catch (e) {}
const isDark = () => (html.dataset.theme || (dark.matches ? "dark" : "light")) === "dark";
const sync = () => { theme.textContent = isDark() ? "Light mode" : "Dark mode"; document.dispatchEvent(new Event("torch:theme")); };
theme.addEventListener("click", () => { html.dataset.theme = isDark() ? "light" : "dark"; try { localStorage.setItem("torch-theme", html.dataset.theme); } catch (e) {} sync(); });
dark.addEventListener("change", sync);
sync();

const shelf = window.TorchShelf;
if (shelf && flat) {
 const name = () => { flat.textContent = shelf.flat ? "3D shelf" : "Flat shelf"; };
 flat.addEventListener("click", () => { shelf.setFlat(!shelf.flat); name(); });
 name();
}
}
