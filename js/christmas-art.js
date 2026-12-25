/* The Torch · the Christmas drawings, all as SVG: pine trees, ornaments, stockings, presents, sweets, Santa and the snowman's things.
   js/christmas.js and js/snow.js put them on the page. Shared colours and textures are in defs(), which is added once. */
if (document.documentElement.dataset.season === "christmas") window.TorchArt = (() => {
const RAMP = { red: ["#ff8560", "#d42a08", "#7a1402"], green: ["#63c795", "#1f7a4d", "#0a3a23"], gold: ["#fff1bd", "#e9b44c", "#8f5f16"], cream: ["#ffffff", "#efe9dd", "#a89f8f"], brown: ["#c08a5c", "#8a5a36", "#4b2d18"], tan: ["#f0c58f", "#c07a3e", "#7c4717"] };
const ball = c => `url(#xa-b-${c})`, cloth = c => `url(#xa-c-${c})`;
const stops = r => r.map((c, i) => `<stop offset="${[0, 0.5, 1][i]}" stop-color="${c}"/>`).join("");
const defs = () => `<svg width="0" height="0" style="position:absolute"><defs>${Object.entries(RAMP).map(([n, r]) => `<radialGradient id="xa-b-${n}" cx=".34" cy=".28" r=".8">${stops(r)}</radialGradient><linearGradient id="xa-c-${n}" x1="0" y1="0" x2="1" y2=".35">${stops([r[1], r[1], r[2]])}</linearGradient>`).join("")}
<linearGradient id="xa-pine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07301d"/><stop offset=".55" stop-color="#135234"/><stop offset="1" stop-color="#1d6d45"/></linearGradient>
<linearGradient id="xa-bark"><stop offset="0" stop-color="#8d6240"/><stop offset=".45" stop-color="#6b4529"/><stop offset="1" stop-color="#3a2213"/></linearGradient>
<linearGradient id="xa-flame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0862a"/><stop offset="1" stop-color="#ffd76a"/></linearGradient>
<radialGradient id="xa-glow"><stop offset="0" stop-color="#ffe7a0" stop-opacity=".75"/><stop offset=".35" stop-color="#ffc95a" stop-opacity=".28"/><stop offset="1" stop-color="#ffc95a" stop-opacity="0"/></radialGradient>
<radialGradient id="xa-nose"><stop offset="0" stop-color="#ff5a38" stop-opacity=".85"/><stop offset="1" stop-color="#ff5a38" stop-opacity="0"/></radialGradient>
<radialGradient id="xa-shade" cx=".36" cy=".3" r=".78"><stop offset=".45" stop-color="#6d93bd" stop-opacity="0"/><stop offset="1" stop-color="#6d93bd" stop-opacity=".5"/></radialGradient>
<radialGradient id="xa-blush"><stop offset="0" stop-color="#ff8f78" stop-opacity=".6"/><stop offset="1" stop-color="#ff8f78" stop-opacity="0"/></radialGradient>
<radialGradient id="xa-heat"><stop offset="0" stop-color="#ff9a3c" stop-opacity=".85"/><stop offset=".5" stop-color="#d4450f" stop-opacity=".35"/><stop offset="1" stop-color="#d4450f" stop-opacity="0"/></radialGradient>
<pattern id="xa-knit" width="6" height="5" patternUnits="userSpaceOnUse"><path d="M0 0l3 3.4 3-3.4" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="1.3"/><path d="M0 1.700l3 3.4 3-3.4" fill="none" stroke="#000" stroke-opacity=".17" stroke-width="1"/></pattern></defs></svg>`;

/* ---------- pine tree, 200 x 300, standing on y = 292 ---------- */
const SKIRTS = [[118, 252, 90], [66, 178, 68], [18, 104, 46]];
const skirt = (top, y, w) => {
 let d = `M100 ${top}Q${100 + w * 0.3} ${y - w * 0.62} ${100 + w} ${y}`; const n = 5, s = w * 2 / n;
 for (let i = 0; i < n; i++) d += `q${-s * 0.42} ${i % 2 ? 13 : 9} ${-s} 0`;
 return d + `Q${100 - w * 0.3} ${y - w * 0.62} 100 ${top}Z`;
};
const PINE = SKIRTS.map(s => skirt(...s));   // the outline: snow.js lets the snow settle on it
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const f1 = n => n.toFixed(1);
// rows of hanging needles, from the top of the skirt down to its fringe
function needles(top, y, w) {
 const out = ["", "", "", ""], rows = Math.round(w / 9) + 2;
 for (let r = 1; r <= rows; r++) {
  const s = 0.16 + 0.84 * r / rows, xe = 2 * s * (1 - s) * w * 0.3 + s * s * w, ye = (1 - s) ** 2 * top + 2 * s * (1 - s) * (y - w * 0.62) + s * s * y, n = Math.round(xe / 1.5) + 3;
  for (let i = 0; i <= n; i++) {
   const u = i / n * 2 - 1, wave = Math.abs(Math.sin(u * (2 + r * 0.55) * Math.PI)), x = 100 + u * xe, Y = ye - 3 + wave * 6 + (1 - u * u) * 3, L = 6 + rnd() * 6, a = u * 1.05 + (rnd() - 0.5) * 0.7;
   out[rnd() < 0.3 ? 0 : rnd() < 0.5 ? 1 : rnd() < 0.72 ? 2 : 3] += `M${f1(x)} ${f1(Y)}l${f1(Math.sin(a) * L)} ${f1(Math.cos(a) * L * 0.8)}`;
  }
 }
 return out.map((d, i) => `<path d="${d}" stroke="${["#082f1c", "#1a6a42", "#2c9160", "#58b888"][i]}"/>`).join("");
}
const swag = ([top, y, w], t, sag) => { const Y = top + (y - top) * t, x = w * (0.16 + t * t * 0.7); return [100 - x, Y - 5, 100, Y + sag * 2, 100 + x, Y - 9]; };
const SWAGS = [[SKIRTS[0], 0.62, 9], [SKIRTS[0], 0.93, 11], [SKIRTS[1], 0.72, 8], [SKIRTS[2], 0.8, 6]].map(a => swag(...a));
const on = ([a, b, c, d, e, f], t) => [(1 - t) ** 2 * a + 2 * t * (1 - t) * c + t * t * e, (1 - t) ** 2 * b + 2 * t * (1 - t) * d + t * t * f];
const BAUBLES = [[60, 240, "red", 7.5], [101, 226, "gold", 7], [143, 239, "cream", 7], [80, 168, "gold", 6.5], [124, 160, "red", 7], [92, 93, "red", 5.5], [113, 76, "gold", 5], [56, 215, "cream", 5.5], [132, 204, "red", 6.5], [78, 199, "red", 6], [104, 134, "cream", 5.5], [122, 246, "red", 6]];
const bead = ([x, y, c, r]) => `<path d="M${x - 1.8} ${y - r - 2.4}h3.600v3h-3.600z" fill="${RAMP.gold[1]}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${ball(c)}"/><path d="M${x - r * 0.93} ${y + r * 0.22}q${r * 0.93} ${r * 0.62} ${r * 1.86} 0" fill="none" stroke="${c === "red" ? RAMP.gold[1] : RAMP.red[1]}" stroke-width="1.3"/><ellipse cx="${x - r * 0.36}" cy="${y - r * 0.42}" rx="${r * 0.2}" ry="${r * 0.3}" fill="#fff" opacity=".85" transform="rotate(35 ${x - r * 0.36} ${y - r * 0.42})"/>`;
const cane = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})" fill="none" stroke-linecap="round"><path d="M0 14V3a4 4 0 018 0v2" stroke="#fff" stroke-width="3.4"/><path d="M0 14V3a4 4 0 018 0v2" stroke="${RAMP.red[1]}" stroke-width="3.4" stroke-dasharray="2.4 3" stroke-linecap="butt"/></g>`;
const FLAME = "M100 -22C108 -6 119 2 116 17C114 27 108 31 100 31C92 31 85 26 84 16C84 7 91 3 92 -7C96 -3 97 0 98 3C102 -4 102 -13 100 -22Z";
function pine(lit) {
 seed = lit ? 7 : 91;
 const body = SKIRTS.map((s, i) => `<path d="${PINE[i]}" fill="url(#xa-pine)"/><g fill="none" stroke-width="1.5" stroke-linecap="round">${needles(...s)}</g>${lit ? SWAGS.filter((_, k) => [0, 0, 1, 2][k] === i).map(q => `<path d="M${q[0]} ${q[1]}Q${q[2]} ${q[3]} ${q[4]} ${q[5]}" fill="none" stroke="#6d4810" stroke-width="4.2" stroke-dasharray="0 4.4" stroke-linecap="round"/><path d="M${q[0]} ${q[1]}Q${q[2]} ${q[3]} ${q[4]} ${q[5]}" fill="none" stroke="#f6cf75" stroke-width="3" stroke-dasharray="0 4.4" stroke-linecap="round"/>`).join("") : ""}`).join("");
 const trunk = `<path d="M88 240h24l3 52H85z" fill="url(#xa-bark)"/><path d="M92 250v14M97 256l-1 30M103 250v20M108 258l1 28M91 272l-1 16" stroke="#2c180c" stroke-width="1.4" stroke-linecap="round" fill="none" opacity=".7"/>`;
 if (!lit) return `<svg viewBox="0 -24 200 316">${trunk}${body}</svg>`;
 const lamps = SWAGS.flatMap((q, k) => [0.08, 0.27, 0.46, 0.65, 0.84].map(t => on(q, t + k * 0.02))), glow = odd => `<svg class="xm-lamps" viewBox="0 -24 200 316">${lamps.filter((_, i) => i % 2 === odd).map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y + 2)}" r="9" fill="url(#xa-glow)"/><circle cx="${f1(x)}" cy="${f1(y + 2)}" r="1.9" fill="#fff6d6"/>`).join("")}</svg>`;
 const star = `<circle cx="100" cy="8" r="36" fill="url(#xa-glow)"/><path d="${FLAME}" fill="url(#xa-flame)"/><path d="M100 -8c4 9 9 13 8 21-1 6-4 9-8 9s-9-3-9-9c0-5 4-8 5-13 2 2 3 4 4 6 1-4 1-9 0-14z" fill="#fff0b0"/><path d="M94 31h12l-2 7h-8z" fill="${ball("gold")}"/>`;
 return `<svg viewBox="0 -24 200 316">${trunk}${body}${cane(70, 134, -12)}${cane(148, 217, 14)}${cane(40, 232, -10)}${cane(116, 104, 10)}${BAUBLES.map(bead).join("")}${star}</svg>${glow(0)}${glow(1)}`;
}

/* ---------- ornament, 40 x 56 ---------- */
const flake = (x, y, r, c) => { let d = ""; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, p = (q, b) => `${f1(x + Math.cos(a + b) * q)} ${f1(y + Math.sin(a + b) * q)}`; d += `M${x} ${y}L${p(r, 0)}M${p(r * 0.55, 0)}L${p(r * 0.86, 0.38)}M${p(r * 0.55, 0)}L${p(r * 0.86, -0.38)}`; } return `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`; };
const dots = (y, c, bend = 2.2) => [-14, -9.4, -4.7, 0, 4.7, 9.4, 14].map(x => `<circle cx="${20 + x}" cy="${f1(y + bend * (1 - x * x / 200))}" r="1.2" fill="${c}"/>`).join("");
let clip = 0;
function bauble(c, k) {
 const id = "xa-o" + clip++, second = c === "gold" || c === "cream" ? RAMP.red[1] : RAMP.gold[1], pale = c === "cream" ? RAMP.gold[1] : "#fff7e6";
 const deco = [`<path d="M0 24q20 7 40 0v4q-20 7-40 0zM0 40q20 7 40 0v3q-20 7-40 0z" fill="${second}"/>${dots(34, pale)}<path d="M0 29.500q20 7 40 0M0 38.500q20 7 40 0" fill="none" stroke="${pale}" stroke-width=".9"/>`,
  `<path d="M0 27q20 6 40 0v14q-20 6-40 0z" fill="${second}"/><path d="M0 34l5-5 5 9 5-7 5 8 5-8 5 7 5-9 5 5" fill="none" stroke="${pale}" stroke-width="2" stroke-linejoin="round"/>${dots(23, pale)}${dots(45, pale)}`,
  `<path d="M0 22q20 6 40 0M0 46q20 6 40 0" fill="none" stroke="${second}" stroke-width="2"/>${flake(20, 35, 9.5, pale)}<circle cx="6" cy="36" r="1.5" fill="${second}"/><circle cx="34" cy="36" r="1.5" fill="${second}"/>`][k];
 return `<svg viewBox="0 0 40 56"><defs><clipPath id="${id}"><circle cx="20" cy="35" r="18.5"/></clipPath></defs><path d="M16.5 7.500a3.5 3.5 0 117 0" fill="none" stroke="#c18c2e" stroke-width="1.8"/><circle cx="20" cy="35" r="18.5" fill="${ball(c)}"/><g clip-path="url(#${id})">${deco}<circle cx="20" cy="35" r="19" fill="${ball(c)}" opacity=".3"/><path d="M34 22a18.5 18.5 0 01-25 28 21 21 0 0025-28z" fill="#000" opacity=".2"/></g>
<path d="M13.5 9.500q6.5-3 13 0l1 8.500q-7.5 2.5-15 0z" fill="${ball("gold")}"/><path d="M16 9.500v8.600M20 9v9.500M24 9.500v8.6" stroke="#7d5312" stroke-width=".9"/><path d="M9 24c2-5 6-7 9-7-4 3-6 6-7 11-1 1-3-1-2-4z" fill="#fff" opacity=".75"/><circle cx="9.5" cy="33" r="1.3" fill="#fff" opacity=".7"/><path d="M33 45a16 16 0 01-9 6" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".4"/></svg>`;
}

/* ---------- present, 60 x 62 ---------- */
const gift = (a, b) => {
 let dot = ""; for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const x = 9 + i * 8.6 + (r % 2 ? 4 : 0), y = 37 + r * 7; if (x < 54 && (x < 22 || x > 38)) dot += `<circle cx="${f1(x)}" cy="${y}" r="1.3"/>`; }
 return `<svg viewBox="0 0 60 62"><path d="M5 31h50v31H5z" fill="${cloth(a)}"/><g fill="${a === "cream" ? RAMP.red[1] : "#fff"}" opacity=".55">${dot}</g><path d="M44 31h11v31H40z" opacity=".13"/><path d="M24.5 31h11v31h-11z" fill="${cloth(b)}"/><path d="M26.5 31v31M33.5 31v31" stroke="#fff" stroke-opacity=".45" stroke-width=".9"/>
<path d="M5 31h50v3.500H5z" opacity=".3"/><path d="M2 19h56v12.500H2z" fill="${cloth(a)}"/><path d="M2 19h56v2H2z" fill="#fff" opacity=".35"/><path d="M24 19h12v12.500H24z" fill="${cloth(b)}"/>
<path d="M29 18C22 20 17 26 13 25l3-1.5-3-3c6 0 10-3 15-5zM31 18c7 2 12 8 16 7l-3-1.5 3-3c-6 0-10-3-15-5z" fill="${RAMP[b][2]}"/><path d="M30 17C23 1 6 1 9 11c2 6 14 7 21 6z" fill="${ball(b)}"/><path d="M30 17C37 1 54 1 51 11c-2 6-14 7-21 6z" fill="${ball(b)}"/><path d="M27 15C22 8 14 6 13 10c0 4 8 5 14 5zM33 15c5-7 13-9 14-5 0 4-8 5-14 5z" fill="${RAMP[b][2]}" opacity=".75"/><path d="M25.5 13.500q4.5-3 9 0l.8 6.500q-5.3 2.5-10.6 0z" fill="${ball(b)}"/></svg>`;
};

/* ---------- stocking, 80 x 118 ---------- */
const LEG = "M20 22h38v44c0 5 3 8 8 11 9 5 12 12 9 20-3 9-13 12-23 9L27 97C18 94 14 86 16 76c2-9 4-14 4-22z";
function sock(a, b) {
 const id = "xa-s" + clip++, pale = a === "cream" || a === "gold" ? RAMP.red[1] : "#fff";
 return `<svg viewBox="0 0 80 118"><defs><clipPath id="${id}"><path d="${LEG}"/></clipPath></defs><path d="M58 8c8-10 14 0 7 6" fill="none" stroke="${RAMP.gold[1]}" stroke-width="3" stroke-linecap="round"/><path d="${LEG}" fill="${cloth(a)}"/>
<g clip-path="url(#${id})"><path d="M52 108c-2-14 4-25 14-31 14 4 16 20 11 32z" fill="${cloth(b)}"/><path d="M10 70c10 0 20 10 18 30H8z" fill="${cloth(b)}"/><path d="M15 34h48v18H15z" fill="${RAMP[b][1]}"/><path d="M15 37h48M15 49h48" stroke="${pale}" stroke-width="1.5" stroke-dasharray="3 2.5"/>${[27, 39, 51].map(x => flake(x, 43, 4.6, a === "cream" ? "#fff" : pale)).join("")}<path d="M0 0h80v118H0z" fill="url(#xa-knit)"/><path d="M50 22v44c0 8 5 11 9 14 8 5 8 16 2 28h20V22z" opacity=".12"/></g>
<path d="M51 106c-1-14 5-24 14-29M15 71c9 1 15 11 13 26" fill="none" stroke="#fff" stroke-width="1.3" stroke-dasharray="2.5 2.5" opacity=".8"/>
<path d="M12 7c4-4 8-3 10-1 3-3 8-3 10 0 3-3 8-3 10 0 3-3 8-3 10 0 4-3 10-1 12 3 4 2 4 7 1 9 1 5-4 8-8 6-3 3-8 3-10 0-3 3-8 3-10 0-3 3-8 3-10 0-4 3-10 1-11-3-5-1-7-5-4-8-3-3-2-6 0-6z" fill="${ball("cream")}"/><path d="M17 11q3-2 5 0M29 9q3-2 5 0M41 11q3-2 5 0M53 10q3-2 5 0M22 18q3 2 6 0M35 19q3 2 6 0M48 18q3 2 6 0" fill="none" stroke="#b9b0a0" stroke-width="1.2" stroke-linecap="round"/>
<path d="M36 27c-5-6-11-4-14-1 2 1 2 2 1 4 5 1 9 1 13-3zM38 27c5-6 11-4 14-1-2 1-2 2-1 4-5 1-9 1-13-3z" fill="${ball("green")}" stroke="#0a3a23" stroke-width=".6"/><circle cx="35" cy="28" r="2.8" fill="${ball("red")}"/><circle cx="39.5" cy="28.5" r="2.8" fill="${ball("red")}"/><circle cx="37" cy="24.5" r="2.8" fill="${ball("red")}"/></svg>`;
}
const SWEETS = [`<svg viewBox="0 0 34 56"><g fill="none" stroke-linecap="round"><path d="M9 51V18a8.5 8.5 0 0117 0v5" stroke="#cfc6b6" stroke-width="9"/><path d="M9 51V18a8.5 8.5 0 0117 0v5" stroke="#fff" stroke-width="7.6"/><path d="M9 51V18a8.5 8.5 0 0117 0v5" stroke="${RAMP.red[1]}" stroke-width="7.6" stroke-dasharray="5 6.5" stroke-linecap="butt"/><path d="M7 49V18a10.5 10.5 0 014-8" stroke="#fff" stroke-width="1.5" opacity=".75"/></g><path d="M9 36c-7-5-9 1-7 5 2 2 5 0 7-3 2 3 6 5 8 3 1-5-1-10-8-5z" fill="${ball("green")}"/><circle cx="9" cy="37.5" r="2.2" fill="${ball("red")}"/></svg>`,
 `<svg viewBox="0 0 44 52"><g fill="${ball("tan")}" stroke="#7c4717" stroke-width="1.2"><path d="M15 20C4 16 1 20 2 24s6 5 11 5c0 6-6 12-5 17 2 5 9 4 14-6 5 10 12 11 14 6 1-5-5-11-5-17 5 0 10-1 11-5s-2-8-13-4z"/><circle cx="22" cy="12" r="10.5"/></g><g fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20l1.5 2.500L5 25l2 2.500M39 20l-1.5 2.500L39 25l-2 2.500M10 43l2.5-1.5 1.5 3 2.5-1M34 43l-2.5-1.5-1.5 3-2.5-1M17.5 15q4.5 4 9 0"/></g><circle cx="18" cy="10.5" r="1.5" fill="#2b1608"/><circle cx="26" cy="10.5" r="1.5" fill="#2b1608"/><circle cx="22" cy="25" r="1.9" fill="${ball("red")}"/><circle cx="22" cy="31" r="1.9" fill="${ball("green")}"/><path d="M18 20l4 2 4-2v4l-4-2-4 2z" fill="${RAMP.red[1]}"/></svg>`, gift("red", "cream"), gift("green", "gold")];

/* ---------- Santa with the sleigh and two reindeer, 360 x 124 ---------- */
const deer = (x, red) => `<g transform="translate(${x} 8)"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M20 56L13 69L1 72M52 55L63 65L71 60" stroke="#5a3820" stroke-width="4.6"/><path d="M1 72l-4 2M71 60l3-3" stroke="#22140a" stroke-width="4.6"/>
<path d="M63 23C62 15 55 13 53 4M60 14C55 14 51 12 48 8M56 9l3-7M67 23C68 14 75 13 76 4M69 14c4 0 7-2 9-6M73 9l-2-7" stroke="#e0bd8c" stroke-width="2.6"/><path d="M63 23C62 15 55 13 53 4" stroke="#fff" stroke-width=".7" opacity=".6"/></g>
<path d="M8 55C5 46 14 41 26 42C36 43 43 43 49 38C53 34 54 28 58 24L69 31C66 41 66 53 56 59C46 64 26 60 18 62C12 62 9 60 8 55Z" fill="${ball("brown")}"/><path d="M50 39c4-3 6-8 8-13l8 6c-1 8-2 17-8 23-5-3-9-9-8-16z" fill="#d9b48a"/><path d="M52 41l2 5 2-4 1 6 3-5 0 6" fill="none" stroke="#fff3df" stroke-width="1.3" stroke-linecap="round"/><path d="M22 60c10-2 22 2 32-1" fill="none" stroke="#d9b48a" stroke-width="3" stroke-linecap="round"/>
<g fill="#e3c39c"><circle cx="21" cy="47" r="1.3"/><circle cx="27" cy="46" r="1"/><circle cx="17" cy="51" r="1"/><circle cx="25" cy="51" r="1.2"/><circle cx="32" cy="47" r="1"/></g><path d="M9 51c-6-3-7-8-3-10 3 1 5 4 6 7z" fill="#fff3df"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M14 58L6 67L9 78M54 57L60 72L71 74" stroke="#8a5a36" stroke-width="5"/><path d="M9 78l1 3M71 74l4 1" stroke="#22140a" stroke-width="5"/></g>
<path d="M57 26C56 18 63 14 71 18C77 21 84 24 86 28C87 33 83 36 78 35C72 36 65 38 60 34Z" fill="${ball("brown")}"/><path d="M76 24c5 1 9 3 10 5 0 5-4 7-8 6-4-1-5-7-2-11z" fill="#e3c39c"/><path d="M80 33q3 0 4-2" fill="none" stroke="#5a3820" stroke-width="1" stroke-linecap="round"/><path d="M60 21C55 15 49 16 47 19C49 24 55 26 60 25Z" fill="#8a5a36"/><path d="M58 22c-3-3-6-3-8-2 2 2 5 3 8 2z" fill="#e8b49a"/>
<ellipse cx="71" cy="23.5" rx="1.9" ry="2.3" fill="#1a0e06"/><circle cx="71.6" cy="22.7" r=".7" fill="#fff"/>${red ? `<circle cx="86" cy="27" r="11" fill="url(#xa-nose)"/><circle cx="86" cy="27" r="3.7" fill="${ball("red")}"/>` : `<ellipse cx="86" cy="27" rx="2.9" ry="2.4" fill="#22140a"/><circle cx="85.3" cy="26.3" r=".7" fill="#fff"/>`}
<path d="M50 35c5 5 10 6 16 5M27 42c-2 7-1 13 2 19" fill="none" stroke="${RAMP.red[1]}" stroke-width="3.6"/><path d="M57 27c5 0 8 3 9 9M66 19c2 5 2 10 1 15" fill="none" stroke="${RAMP.red[1]}" stroke-width="1.8"/><g fill="${ball("gold")}"><circle cx="53" cy="39" r="2"/><circle cx="58" cy="41.5" r="2.2"/><circle cx="64" cy="42" r="2"/><circle cx="27" cy="52" r="1.7"/></g></g>`;
const SANTA = `<svg viewBox="0 0 360 124"><g fill="none" stroke-linecap="round"><path d="M126 60Q165 74 204 56M126 60Q210 86 290 54" stroke="#8f5f16" stroke-width="2.6"/><path d="M126 60Q165 74 204 56M126 60Q210 86 290 54" stroke="#f0c768" stroke-width="1.3"/></g>${deer(258, true)}${deer(170, false)}
<g transform="translate(44 5) rotate(-14) scale(.42)">${gift("green", "gold").replace(/<\/?svg[^>]*>/g, "")}</g><path d="M30 34V18a5 5 0 0110 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M30 34V18a5 5 0 0110 0" fill="none" stroke="${RAMP.red[1]}" stroke-width="5" stroke-dasharray="3 4"/>
<path d="M22 66C12 44 22 32 38 30c3-3 9-3 12 0 14 4 20 18 14 36z" fill="${ball("tan")}"/><path d="M36 31q8 5 16 0M30 40c-4 8-4 16-2 24M44 36c-1 10-1 18 0 28M56 40c3 8 3 16 1 24" fill="none" stroke="#6d3d12" stroke-width="1.3" stroke-linecap="round" opacity=".7"/><path d="M35 31q9 5 18 0" fill="none" stroke="${RAMP.gold[1]}" stroke-width="2.6" stroke-linecap="round"/><path d="M27 48l8-1 1 8-8 1z" fill="#d99a56" stroke="#6d3d12" stroke-width=".9" stroke-dasharray="2 1.5"/>
<path d="M72 68C67 50 75 38 90 38C106 38 112 52 110 68Z" fill="${ball("red")}"/><path d="M97 40c4 8 5 18 4 28" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M71 59q20 6 40 1v6q-20 4-40 0z" fill="#1c1310"/><path d="M89 60.500h10v7H89z" fill="none" stroke="${RAMP.gold[1]}" stroke-width="2"/>
<path d="M88 47C96 45 106 50 117 54L114 63C104 62 92 60 86 56Z" fill="${cloth("red")}"/><path d="M112.5 52.500l6 2.5-3 9.5-6-2z" fill="#fff" stroke="#d8d0c2" stroke-width=".7"/><path d="M117 55c6-1 11 2 10 6s-6 5-11 3z" fill="#22301f"/><path d="M119 56c0-3 4-4 5-1" fill="none" stroke="#22301f" stroke-width="2.8" stroke-linecap="round"/>
<circle cx="94" cy="28" r="12.5" fill="#f3c9a6"/><path d="M81 29C79 48 90 56 100 50C108 46 109 37 106 31C102 34 98 34 95 34C89 34 84 33 81 29Z" fill="#fff"/><path d="M84 37c1 7 5 11 9 12M90 38c1 5 4 9 8 9M98 38c0 4 2 6 4 7M103 36c0 3 1 5 1 6" fill="none" stroke="#cfc8bd" stroke-width="1.2" stroke-linecap="round"/><path d="M99 33c-5-3-10-1-12 2 4 2 9 2 12-1 2 3 6 3 9 0-2-3-6-4-9-1z" fill="#fff" stroke="#d8d0c2" stroke-width=".7"/><circle cx="91" cy="30" r="3.2" fill="url(#xa-blush)"/><circle cx="104" cy="29.5" r="2.6" fill="url(#xa-blush)"/><ellipse cx="101.5" cy="29.5" rx="2.7" ry="2.3" fill="#ec9f80"/><circle cx="96" cy="25.5" r="1.4" fill="#1a0e06"/><circle cx="96.5" cy="25" r=".5" fill="#fff"/><circle cx="103" cy="25.5" r="1.2" fill="#1a0e06"/><path d="M93.5 22.500q2-1.5 4 0M101.5 22.500q2-1 3.5.4" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
<path d="M81 21C80 6 92-2 101 6C106 11 107 16 107 21Z" fill="${ball("red")}"/><path d="M90 3C78-1 69 4 65 14C70 13 76 14 82 13Z" fill="${cloth("red")}"/><path d="M74 6q6 1 9 5" fill="none" stroke="#7a1402" stroke-width="1" opacity=".6"/><circle cx="64.5" cy="17" r="6" fill="${ball("cream")}"/><path d="M61 15q2-2 4 0M64 20q2 1 4-1" fill="none" stroke="#b9b0a0" stroke-width=".9"/><path d="M80 17c2-3 6-3 8-1 2-2 6-2 8 0 2-2 6-1 7 1 4-1 7 2 5 5 0 3-4 4-6 3-2 2-6 2-8 0-2 2-6 1-7 0-4 2-8 0-8-3-2-1-1-4 1-5z" fill="${ball("cream")}"/>
<path d="M8 40C1 42 1 52 8 52C12 52 13 47 9 47M12 50C10 60 14 66 24 66H122C130 66 134 58 131 48C130 42 137 38 141 43C144 47 141 51 138 50C147 72 134 97 112 97H42C20 97 6 72 12 50Z" fill="${ball("red")}" stroke="${RAMP.gold[1]}" stroke-width="2.6" stroke-linejoin="round"/>
<path d="M14 69q60 6 125-1" fill="none" stroke="${RAMP.gold[1]}" stroke-width="3.4"/><path d="M15 73q60 6 122-1" fill="none" stroke="#fff1bd" stroke-width="1" stroke-dasharray="1.5 3"/><path d="M34 86c6-9 16-9 18-3 1 5-6 6-7 2M70 86c-6-9-16-9-18-3M70 86c6-9 16-9 18-3 1 5-6 6-7 2M106 86c-6-9-16-9-18-3M106 86c5-7 13-8 17-4" fill="none" stroke="${RAMP.gold[1]}" stroke-width="1.9" stroke-linecap="round"/><circle cx="52" cy="80" r="2.2" fill="#fff1bd"/><circle cx="88" cy="80" r="2.2" fill="#fff1bd"/>
<g fill="none" stroke-linecap="round"><path d="M44 97l-3 13M76 97v13M108 97l3 13" stroke="#8f5f16" stroke-width="4"/><path d="M14 104q2 7 14 7H128Q150 111 150 94Q149 86 142 89" stroke="#8f5f16" stroke-width="5.6"/><path d="M14 104q2 7 14 7H128Q150 111 150 94Q149 86 142 89" stroke="#f0c768" stroke-width="3"/></g></svg>`;

/* ---------- what a snowman wears; one unit is the radius of its head, body = {x, y, r} below it ---------- */
const coal = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#17130f"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.28}" fill="#fff" opacity=".85"/>`;
const snowman = b => {
 const L = b.x - b.r * 0.8, R = b.x + b.r * 0.8, arm = (x, s) => `M${x} ${b.y}q${s * 0.55} -.18 ${s * 1.1} -.78`, twig = (x, s) => `M${x + s * 0.62} ${b.y - 0.34}l${s * 0.5} -.02M${x + s * 0.85} ${b.y - 0.54}l${s * 0.02} -.42`;
 const mitt = (x, s) => `<g transform="translate(${x + s * 1.12} ${b.y - 0.84}) scale(${s} 1) rotate(38)"><path d="M-.2 .1C-.28 -.3 -.16 -.52 .04 -.52S.32 -.3 .22 .1Z" fill="${ball("green")}"/><path d="M.18 -.1C.3 -.34 .5 -.3 .44 -.12 .38 .02 .28 .06 .2 .08Z" fill="${ball("green")}"/><path d="M-.25 .06h.52v.17h-.52z" fill="#fff"/><path d="M-.12 .06v.17M0 .06v.17M.12 .06v.17" stroke="#c9c0b0" stroke-width=".03"/></g>`;
 let knit = ""; for (let i = -8; i <= 8; i++) { const x = i * 0.11; knit += `M${f1(x * 10) / 10} ${(0.84 + (1 - x * x) * 0.2).toFixed(2)}l.05 .3`; }
 return `<svg viewBox="-4 -4 8 8"><circle cx="0" cy="0" r="1" fill="url(#xa-shade)"/><circle cx="${b.x}" cy="${b.y}" r="${b.r}" fill="url(#xa-shade)"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${arm(L, -1)}${twig(L, -1)}${arm(R, 1)}${twig(R, 1)}" stroke="#5b3b22" stroke-width=".15"/><path d="${arm(L, -1)}${arm(R, 1)}" stroke="#b98a5d" stroke-width=".05"/></g>${mitt(L, -1)}${mitt(R, 1)}
${coal(b.x + 0.02, b.y - b.r * 0.12, 0.1)}${coal(b.x, b.y + b.r * 0.24, 0.1)}${coal(b.x - 0.02, b.y + b.r * 0.58, 0.1)}
<circle cx="-.56" cy=".2" r=".25" fill="url(#xa-blush)"/><circle cx=".56" cy=".2" r=".25" fill="url(#xa-blush)"/>${coal(-0.33, -0.2, 0.125)}${coal(0.31, -0.2, 0.125)}<path d="M-.48 -.42q.13 -.1 .27 -.03M.2 -.45q.14 -.07 .27 .03" fill="none" stroke="#17130f" stroke-width=".05" stroke-linecap="round"/>${[[-0.4, 0.36], [-0.23, 0.48], [-0.03, 0.53], [0.18, 0.49], [0.35, 0.37]].map(([x, y]) => coal(x, y, 0.052)).join("")}
<path d="M.02 -.08C-.3 -.06 -.62 .06 -.9 .2C-.62 .24 -.26 .26 .04 .2C.14 .12 .12 -.04 .02 -.08Z" fill="#f0862a"/><path d="M.04 .2C-.26 .26 -.62 .24 -.9 .2C-.6 .16 -.3 .14 .1 .08Z" fill="#c25a10"/><path d="M-.18 -.03q.05 .06 .02 .12M-.4 .03q.05 .05 .02 .1M-.58 .1q.04 .03 .02 .07" fill="none" stroke="#a8480a" stroke-width=".03" stroke-linecap="round"/>
<path d="M.3 1L.74 .92L.92 1.95L.46 2.04Z" fill="${cloth("red")}"/><path d="M.36 1.38l.46 -.08M.39 1.56l.46 -.08M.42 1.74l.46 -.08" stroke="#fff4e4" stroke-width=".075"/><path d="M.48 2.02l.03 .17M.58 2l.03 .17M.68 1.98l.03 .17M.78 1.96l.03 .17M.88 1.94l.03 .17" stroke="${RAMP.red[1]}" stroke-width=".05" stroke-linecap="round"/>
<path d="M-.94 .64Q0 1.1 .94 .6L1.02 1Q0 1.52 -1.02 1.05Z" fill="${ball("red")}"/><path d="M-.6 .8l-.06 .38M-.42 .85l-.05 .4M.42 .83l.07 .4M.62 .77l.08 .38" stroke="#fff4e4" stroke-width=".08"/><path d="${knit}" stroke="#7a1402" stroke-width=".03" opacity=".5"/><path d="M.3 .88q.24 -.1 .42 .02l.02 .3q-.2 .12 -.42 .02z" fill="${ball("red")}"/>
<g transform="rotate(-7) translate(0 .04)"><path d="M-.62 -.86L-.56 -1.78Q0 -1.95 .56 -1.78L.62 -.86Z" fill="#1d1a19"/><path d="M-.5 -1.7L-.54 -.92" stroke="#6b6460" stroke-width=".07" stroke-linecap="round"/><ellipse cx="0" cy="-1.78" rx=".56" ry=".12" fill="#3a3533"/><path d="M-.64 -1.16Q0 -1 .6 -1.16L.62 -.88Q0 -.72 -.66 -.88Z" fill="${cloth("red")}"/><path d="M-1 -.86Q0 -.56 1 -.86Q1 -.98 .8 -.94Q0 -.74 -.8 -.94Q-1 -.98 -1 -.86Z" fill="#2a2624"/><path d="M-.9 -.88Q0 -.64 .9 -.88" fill="none" stroke="#6b6460" stroke-width=".03"/>
<path d="M.3 -.98C.12 -1.24 -.06 -1.16 -.12 -1.06C-.04 -1.02 -.04 -.96 -.08 -.9C.08 -.86 .2 -.88 .3 -.98ZM.32 -.98C.5 -1.24 .68 -1.18 .74 -1.08C.66 -1.04 .66 -.98 .7 -.92C.54 -.86 .42 -.88 .32 -.98Z" fill="${ball("green")}" stroke="#0a3a23" stroke-width=".02"/><circle cx=".26" cy="-.95" r=".075" fill="${ball("red")}"/><circle cx=".38" cy="-.94" r=".075" fill="${ball("red")}"/><circle cx=".32" cy="-1.05" r=".075" fill="${ball("red")}"/></g></svg>`;
};
/* ---------- brick fireplace, 560 x 430: chimney, mantel, arch, hearth stone; the flames are separate so they can move ---------- */
const BRICK = ["#8f3d27", "#a34a30", "#7c3220", "#b05a3c", "#96432b", "#6d2a1b"];
function bricks(x0, x1, y0, y1) {   // running bond, each brick a little different, with a lit top edge and a dark lower one
 let d = `<path d="M${x0} ${y0}H${x1}V${y1}H${x0}z" fill="#2d1c16"/>`;
 for (let y = y0, r = 0; y < y1 - 1; y += 17, r++) for (let x = x0 - (r % 2 ? 21 : 0); x < x1; x += 42) {
  const a = Math.max(x + 1, x0), b = Math.min(x + 41, x1), h = Math.min(15.5, y1 - y - 0.5); if (b - a < 4) continue;
  d += `<rect x="${a}" y="${y + 1}" width="${f1(b - a)}" height="${f1(h)}" rx="1.6" fill="${BRICK[rnd() * 6 | 0]}"/><path d="M${a + 1.5} ${y + 2}H${f1(b - 1.5)}" stroke="#e39a78" stroke-width="1" opacity="${f1(0.2 + rnd() * 0.35)}"/><path d="M${a + 1.5} ${f1(y + h)}H${f1(b - 1)}" stroke="#3a140b" stroke-width="1.4" opacity=".55"/>`;
  for (let i = 0; i < 3; i++) d += `<circle cx="${f1(a + rnd() * (b - a))}" cy="${f1(y + 4 + rnd() * 9)}" r="${f1(0.5 + rnd() * 0.7)}" fill="#3a140b" opacity=".45"/>`;
 }
 return d;
}
const candle = (x, h) => `<circle cx="${x}" cy="${60 - h}" r="24" fill="url(#xa-glow)"/><path d="M${x - 7} ${68 - h}h14v${h}h-14z" fill="${cloth("cream")}"/><path d="M${x - 7} ${68 - h}q7 4 14 0v6q-1 6-3 2-2-3-4 2-2 5-4-2-2-3-3 1z" fill="#fff"/><path d="M${x} ${68 - h}v-5" stroke="#2b1608" stroke-width="1.4"/><path d="M${x} ${48 - h}c6 7 5 15 0 15s-6-7 0-15z" fill="url(#xa-flame)"/><path d="M${x - 11} 66h22l-3 6h-16z" fill="${ball("gold")}"/>`;
function hearth() {
 seed = 23;
 let arch = "", sprig = ["", "", ""], extra = "";
 for (let i = 0; i <= 14; i++) {   // the bricks standing around the arch
  const a = Math.PI + Math.PI * i / 14, c = Math.cos(a), q = Math.sin(a), key = i === 7, R = key ? 34 : 27;
  arch += `<rect x="-8.5" y="${-R}" width="17" height="${R}" rx="1.5" transform="translate(${f1(280 + c * 112)} ${f1(290 + q * 78)}) rotate(${f1(Math.atan2(c * 78, -q * 112) * 57.3)})" fill="${key ? "#d8cdbb" : BRICK[rnd() * 6 | 0]}" stroke="#2d1c16" stroke-width="1.8"/>`;
 }
 for (let x = 14; x <= 546; x += 2.2) {   // the green garland along the mantel
  const t = (x - 14) / 133, y = 86 + Math.abs(Math.sin(t * Math.PI)) * 17;
  for (let j = 0; j < 3; j++) { const a = rnd() * 6.28, L = 6 + rnd() * 7; sprig[j] += `M${f1(x)} ${f1(y)}l${f1(Math.cos(a) * L)} ${f1(Math.sin(a) * L * 0.8)}`; }
 }
 for (let i = 0; i < 25; i++) { const x = 24 + i * 21.3, y = 86 + Math.abs(Math.sin((x - 14) / 133 * Math.PI)) * 17; extra += i % 3 === 1 ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="4.6" fill="${ball(i % 2 ? "red" : "gold")}"/>` : `<circle cx="${f1(x)}" cy="${f1(y + 1)}" r="9" fill="url(#xa-glow)"/><circle cx="${f1(x)}" cy="${f1(y + 1)}" r="1.9" fill="#fff6d6"/>`; }
 const bow = x => `<g transform="translate(${x} 86)"><path d="M-2 2l-9 22 7-3 4 6 3-24zM2 2l9 22-7-3-4 6-3-24z" fill="${RAMP.red[2]}"/><path d="M0 0C-8-13-23-10-20 0c2 8 13 6 20 0zM0 0c8-13 23-10 20 0-2 8-13 6-20 0z" fill="${ball("red")}"/><circle r="4.5" fill="${ball("red")}"/></g>`;
 const log = (x, y, a, w) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="${-w / 2}" y="-9" width="${w}" height="18" rx="8" fill="url(#xa-bark)"/><path d="M${-w / 2 + 12} -4h${w - 34}M${-w / 2 + 20} 2h${w - 48}M${-w / 2 + 10} 6h${w - 40}" stroke="#24120a" stroke-width="1.4" stroke-linecap="round" opacity=".7"/><ellipse cx="${w / 2 - 5}" cy="0" rx="6" ry="8.6" fill="#c99762"/><ellipse cx="${w / 2 - 5}" cy="0" rx="3.4" ry="5.2" fill="none" stroke="#7c4a22" stroke-width="1"/><circle cx="${w / 2 - 5}" cy="0" r="1.2" fill="#7c4a22"/></g>`;
 const hole = "M168 400V290A112 78 0 01392 290V400z";
 return `<svg viewBox="0 0 560 430"><defs><clipPath id="xa-hole"><path d="${hole}"/></clipPath><linearGradient id="xa-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a87446"/><stop offset=".3" stop-color="#7d4f2b"/><stop offset="1" stop-color="#42260f"/></linearGradient><linearGradient id="xa-soot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050303"/><stop offset="1" stop-color="#2a120a"/></linearGradient><linearGradient id="xa-stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfc6b7"/><stop offset="1" stop-color="#847a6c"/></linearGradient><linearGradient id="xa-side"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".12" stop-color="#000" stop-opacity="0"/><stop offset=".88" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient></defs>
${bricks(70, 490, 0, 68)}<path d="M70 0h420v68H70z" fill="url(#xa-side)"/>${bricks(34, 526, 98, 400)}<path d="M34 98h492v302H34z" fill="url(#xa-side)"/><path d="M34 98h492v16H34z" opacity=".4"/>
<path d="${hole}" fill="url(#xa-soot)" stroke="#2d1c16" stroke-width="4"/><g clip-path="url(#xa-hole)" opacity=".28">${bricks(168, 392, 212, 400)}</g><g clip-path="url(#xa-hole)"><ellipse cx="280" cy="392" rx="128" ry="104" fill="url(#xa-heat)"/></g>${arch}
<g clip-path="url(#xa-hole)">${log(262, 388, 3, 130)}${log(305, 386, -5, 118)}${log(282, 370, 9, 104)}</g>
<g fill="none" stroke="#17120f" stroke-width="4" stroke-linecap="round"><path d="M196 400v-24M364 400v-24M196 392H364M222 392v8M338 392v8"/></g><circle cx="196" cy="372" r="5" fill="${ball("gold")}"/><circle cx="364" cy="372" r="5" fill="${ball("gold")}"/>
<path d="M8 402h544l8 12H0z" fill="#ddd5c7"/><path d="M0 414h560v16H0z" fill="url(#xa-stone)"/><path d="M112 402l-6 12v16M226 402l-2 12v16M334 402l2 12v16M448 402l6 12v16" fill="none" stroke="#6a6154" stroke-width="1.5"/>
${candle(118, 34)}${candle(146, 22)}${candle(442, 34)}${candle(414, 22)}<g transform="translate(214 29) scale(.7)">${gift("red", "cream").replace(/<\/?svg[^>]*>/g, "")}</g><g transform="translate(262 21) scale(.8)">${gift("green", "gold").replace(/<\/?svg[^>]*>/g, "")}</g><g transform="translate(316 35) scale(.6)">${gift("gold", "red").replace(/<\/?svg[^>]*>/g, "")}</g>
<path d="M10 70h540v14H10z" fill="url(#xa-wood)"/><path d="M22 84h516l-6 14H28z" fill="#5a3519"/><path d="M10 71.500h540" stroke="#d9a873" stroke-width="1.5" opacity=".7"/><path d="M30 77h90M150 79h120M300 76h70M400 79h120" stroke="#3c210d" stroke-width="1.2" stroke-linecap="round" opacity=".6"/>
<g fill="none" stroke-width="1.7" stroke-linecap="round">${sprig.map((d, i) => `<path d="${d}" stroke="${["#0c3b24", "#1f7a4d", "#4fb380"][i]}"/>`).join("")}</g>${extra}${[14, 147, 280, 413, 546].map(bow).join("")}</svg>`;
}
// three flames that move on their own, 200 x 150, standing on the logs
const FIRE = [["#e2430f", "M20 148C-8 104 30 88 34 46C52 62 54 74 56 84C66 56 60 26 92 2C90 40 120 46 124 80C130 70 132 60 130 46C158 66 196 108 176 148Z"], ["#f58a1f", "M40 148C18 116 48 100 52 72C64 82 66 92 68 100C78 78 74 54 98 34C98 66 118 74 122 100C128 92 130 86 130 78C150 96 172 122 156 148Z"], ["#ffd867", "M64 148C48 128 68 116 72 98C80 106 80 112 82 118C92 104 90 88 102 74C104 98 118 104 118 120C122 116 124 112 124 108C138 120 146 136 134 148Z"]]
 .map(([c, d]) => `<svg viewBox="0 0 200 150"><path d="${d}" fill="${c}"/></svg>`).join("");
return { hearth, FIRE, defs, PINE, pine, bauble, gift, sock, SWEETS, SANTA, snowman };
})();
