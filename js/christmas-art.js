/* The Torch · the Christmas pictures, in the look of a 1950s printed postcard: trees, ornaments, stockings, presents, sweets, Santa, the cabin, the fireplace.
   They were made for this site as 3D models (the scripts are in docs/christmas-pictures) and are in img/christmas/. js/christmas.js and js/snow.js put them on the page. */
if (document.documentElement.dataset.season === "christmas") window.TorchArt = (() => {
const pic = (name, w, h) => `<img src="img/christmas/${name}.webp" width="${w}" height="${h}" alt="" draggable="false" decoding="async">`;
const COLOURS = { red: 1, green: 2, cream: 3, gold: 4 };

/* the outline is what snow settles on, in percent of the picture */
const TREES = {
 big: { w: 720, h: 1140, outline: "M47.8 14.9L45.7 17.3L45.9 19.6L42 22L43 24.4L37.1 26.7L35.7 29.1L36.8 31.5L38.9 33.8L33.7 36.2L31.3 38.6L35.3 40.9L28.9 43.3L30.6 45.7L32.7 48L29.3 50.4L25.2 52.8L26.9 55.1L25.8 57.5L30.2 59.9L26.6 62.2L24 64.6L18 67L20.9 69.3L20.4 71.7L18.1 74.1L18.6 76.4L15.6 78.8L17.8 81.2L16.4 83.5L16.8 85.9L11.5 88.3L8.4 90.6L12.4 93L90.8 93L90.4 90.6L85 88.3L82.2 85.9L81.4 83.5L85.4 81.2L80.9 78.8L77.9 76.4L77.6 74.1L79.3 71.7L82.9 69.3L77.1 67L75.7 64.6L79.4 62.2L78.5 59.9L78.2 57.5L73.1 55.1L70.2 52.8L70.7 50.4L69.1 48L66.3 45.7L69.9 43.3L61.8 40.9L67.7 38.6L66 36.2L66.8 33.8L60.2 31.5L61.8 29.1L59.2 26.7L57.6 24.4L57.5 22L53.1 19.6L55 17.3L52.1 14.9Z" },
 a: { w: 520, h: 840, outline: "M48.4 10.1L43.7 12.6L42 15.1L44.8 17.7L40.3 20.2L38.4 22.7L40 25.2L40.3 27.7L37.7 30.2L35 32.7L29.6 35.2L31.6 37.7L33.7 40.3L31.8 42.8L32.3 45.3L33.5 47.8L25.1 50.3L33.4 52.8L30.5 55.3L27.3 57.8L23.2 60.3L20.1 62.9L24.2 65.4L20.5 67.9L19.1 70.4L17.8 72.9L16.6 75.4L19.6 77.9L15.5 80.4L14.2 83L10.8 85.5L12.1 88L11.7 90.5L9.8 93L86.8 93L86.1 90.5L82.6 88L83.1 85.5L83.3 83L83.1 80.4L80.2 77.9L79 75.4L75 72.9L75 70.4L72 67.9L72 65.4L70.2 62.9L75 60.3L73.2 57.8L71.6 55.3L73.2 52.8L73.1 50.3L71.5 47.8L66.5 45.3L66.8 42.8L71.8 40.3L69 37.7L64.8 35.2L68.8 32.7L63.8 30.2L67.9 27.7L65.4 25.2L60.9 22.7L57.9 20.2L58.6 17.7L53.4 15.1L53.2 12.6L55.2 10.1Z" },
 b: { w: 420, h: 780, outline: "M46.7 10.1L43.1 12.6L40.3 15.2L49.3 17.7L35.6 20.2L41.6 22.7L40.5 25.2L40.5 27.7L33.8 30.2L30.7 32.7L27.2 35.2L34.9 37.8L36.7 40.3L28.5 42.8L24.5 45.3L29.4 47.8L29.2 50.3L29 52.8L32.5 55.3L21.4 57.8L22.1 60.4L21.9 62.9L16.6 65.4L22.8 67.9L18.6 70.4L20.3 72.9L15.2 75.4L13 77.9L10.4 80.4L21 83L19.7 85.5L14.8 88L12.6 90.5L17.7 93L86.3 93L86.5 90.5L82.8 88L81 85.5L78.1 83L76.1 80.4L80.8 77.9L78.8 75.4L73.9 72.9L76.4 70.4L79 67.9L72.6 65.4L71.9 62.9L67.3 60.4L78.1 57.8L73.9 55.3L69.9 52.8L68.8 50.3L75.2 47.8L72.1 45.3L71.7 42.8L67 40.3L64.4 37.8L66.8 35.2L62.8 32.7L62 30.2L63.3 27.7L65.1 25.2L62.6 22.7L58.6 20.2L56.6 17.7L56.2 15.2L53.5 12.6L51.1 10.1Z" }
};
const pine = kind => pic("tree-" + kind, TREES[kind].w, TREES[kind].h);
const bauble = c => pic("bauble-" + { red: 1, gold: 2, green: 3, cream: 4 }[c], 200, 280);
const gift = c => pic("gift-" + COLOURS[c], 240, 248);
const sock = c => pic("sock-" + COLOURS[c], 240, 354);
const SWEETS = [pic("sweet-1", 136, 272), pic("sweet-2", 200, 236), pic("sweet-3", 236, 140), pic("sweet-4", 200, 210)];
const SANTA = pic("santa", 1080, 460), CABIN = pic("cabin", 640, 720), HEARTH = pic("hearth", 1120, 860);

/* what a snowman wears, in a box of 8 x 8 head radiuses with the head in the middle; body = {x, y, r} is the ball below it, in the same unit */
const snowman = b => {
 const put = (x, y, w, inner, cls = "") => `<div class="${cls}" style="left:${50 + x * 12.5}%;top:${50 + y * 12.5}%;width:${w * 12.5}%">${inner}</div>`;
 return `<div class="wear">${put(0, 0, 2, "", "round")}${put(b.x, b.y, b.r * 2, "", "round")}${put(b.x, b.y, b.r * 4.4, pic("snow-body", 440, 220))}${put(b.x * 0.4, (b.y - b.r + 1) / 2 + 0.05, 5, pic("snow-scarf", 400, 400))}${put(0, 0, 5, pic("snow-head", 400, 400))}</div>`;
};
return { TREES, pine, bauble, gift, sock, SWEETS, SANTA, CABIN, HEARTH, snowman };
})();
