{
/* page.js · "Inside this issue" band + colour theme switch. All data is set with textContent. */
const pad = n => String(n).padStart(2, "0");
const el = (tag, cls, text) => {
 const e = document.createElement(tag);
 if (cls) e.className = cls;
 if (text != null) e.textContent = text;
 return e;
};
const openAt = (issue, i) => {
 if (window.TorchReader && typeof window.TorchReader.open === "function") window.TorchReader.open(issue, i);
};
const SVGNS = "http://www.w3.org/2000/svg";
const svg = (vb, d) => {
 const s = document.createElementNS(SVGNS, "svg");
 s.setAttribute("viewBox", vb);
 s.setAttribute("aria-hidden", "true");
 s.innerHTML = d; // static markup only
 return s;
};

/* ── inside this issue ── */
const root = document.getElementById("inside");
const list = (window.TORCH && Array.isArray(window.TORCH.issues)) ? window.TORCH.issues : [];
// the newest issue is the readable one with the highest number
const issue = list.filter(i => i && !i.soon && !i.old && i.pages > 0).sort((a, b) => (b.no || 0) - (a.no || 0))[0];
const introNo = document.getElementById("intro-no");
if (introNo && issue && issue.no) introNo.textContent = "Issue Nº " + issue.no;

if (root && !issue) root.hidden = true;
if (root && issue) {
 const ext = issue.ext || "jpg";
 const folder = issue.folder || "";
 const name = issue.sample ? "the sample issue" : "Issue Nº " + issue.no;

 const g = el("div", "wrap in-g");
 const head = el("div", "in-head");
 const kick = el("p", "in-kick");
 kick.append(issue.sample ? "Latest on the shelf · " : "Newest issue · ", issue.month || "");
 const h = el("h2", null, "Inside " + name);
 h.id = "inside-h";
 const toc = Array.isArray(issue.toc) ? issue.toc : [];
 const line = el("p", "in-line",
  issue.sample
   ? `${toc.length} stories and corners across ${issue.pages} pages, laid out the way a real issue reads. The words are placeholders; the pages turn for real.`
   : `${toc.length} stories and corners across ${issue.pages} pages. Pick one to open the issue right there.`);
 const read = el("button", "btn solid");
 read.type = "button";
 read.append("Read from the cover");
 read.append(svg("0 0 16 16", '<path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6"/>'));
 read.addEventListener("click", () => openAt(issue, 0));

 const soon = el("a", "soon");
 soon.href = "#games";
 soon.append(
  svg("0 0 44 44", '<rect x="1" y="1" width="42" height="42" fill="none" stroke="#ee5a1b"/><path d="M1 15h42M1 29h42M15 1v42M29 1v42" stroke="#ee5a1b" stroke-width=".8"/><rect x="15" y="1" width="14" height="14" fill="#ee5a1b"/><rect x="29" y="29" width="14" height="14" fill="#ee5a1b"/>'),
  el("b", null, "Play the puzzles →"),
  el("span", null, "The crossword, sudoku and word game from the back page, playable right here on the site.")
 );
 head.append(kick, h, line, read, soon);

 const ol = el("ol", "toc");
 ol.setAttribute("aria-label", "Contents of " + name);
 toc.forEach(row => {
  if (!Array.isArray(row)) return;
  const [title, page, label] = row;
  const p = Math.max(1, Math.min(issue.pages, parseInt(page, 10) || 1));
  const li = el("li");
  const b = el("button");
  b.type = "button";
  const parts = String(title).split(/:\s+/);
  const sec = parts.length > 1 ? parts.shift() : "";
  let t = parts.join(": ");
  t = t.charAt(0).toUpperCase() + t.slice(1);
  const body = el("span");
  if (sec) body.append(el("span", "sec", sec));
  body.append(el("span", "t", t));
  b.append(el("span", "pg", label ? String(label) : pad(p)), body, el("span", "go", "→"));
  b.setAttribute("aria-label", `${title}, page ${label || p}. Open in the reader`);
  b.addEventListener("click", () => openAt(issue, p - 1));
  li.append(b);
  ol.append(li);
 });
 g.append(head, ol);

 const pages = el("div", "wrap pages");
 const ph = el("p", "pages-h");
 ph.append(el("span", null, "Every page"), el("span", null, issue.pages + " pages · tap one to open it"));
 const ul = el("ul", "thumbs");
 ul.setAttribute("aria-label", "Pages of " + name);
 for (let k = 0; k < issue.pages; k++) {
  const li = el("li");
  const b = el("button");
  b.type = "button";
  b.setAttribute("aria-label", "Open page " + (k + 1));
  const img = el("img");
  img.src = `${folder}/${issue.thumbs === false ? "page" : "thumb"}-${pad(k + 1)}.${ext}`;
  img.alt = "";
  img.loading = "lazy";
  img.decoding = "async";
  img.width = 76;
  img.height = 108;
  b.append(img, el("span", null, k === 0 ? "Cover" : String(k + 1)));
  b.addEventListener("click", () => openAt(issue, k));
  li.append(b);
  ul.append(li);
 }
 pages.append(ph, ul);
 root.replaceChildren(g, pages);
}

/* ── colour theme: follows the device until the reader picks one ── */
const btn = document.getElementById("theme");
const html = document.documentElement;
let saved = null;
try { saved = localStorage.getItem("torch-theme"); } catch (e) {}
if (saved === "light" || saved === "dark") html.dataset.theme = saved;
const isDark = () => html.dataset.theme ? html.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
const sync = () => {
 if (!btn) return;
 const d = isDark();
 btn.textContent = d ? "Light mode" : "Dark mode";
};
if (btn) {
 btn.addEventListener("click", () => {
  const next = isDark() ? "light" : "dark";
  html.dataset.theme = next;
  try { localStorage.setItem("torch-theme", next); } catch (e) {}
  sync();
 });
 matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", sync);
 sync();
}
}
