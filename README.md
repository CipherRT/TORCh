# The Torch

Website of The Torch, the student newspaper of Orkhon KhaSu International School in Ulaanbaatar. Issues stand on a shelf of 3D books and open in a flip-book reader.

It is a plain static site with no build step.

**Editing the site in the browser? Read the [editing guide](GUIDE.md).**

## Run it locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` straight from the folder won't work fully, because the reader loads pages over HTTP.

To see how fast the page runs on a device, add `#fps` to the address. A small counter shows frames per second.

## What's where

| Path | What it is |
|---|---|
| `index.html` | The page itself |
| `js/issues.js` | The list of issues on the shelf |
| `issues/<folder>/` | Each issue's pages, thumbnails and cover |
| `js/shelf.js`, `css/shelf.css` | The bookshelf |
| `js/reader.js`, `css/reader.css` | The flip-book reader |
| `js/page-extras.js` | The playable puzzles on an issue's puzzle page |
| `js/games.js`, `js/games-data.js`, `js/words.js`, `css/games.css` | The Puzzles section: 100 crosswords, 300 sudokus and Torch word |
| `js/ink.js` | The red flame, book and pencil that move with the cursor (WebGL) |
| `js/snow.js`, `js/christmas.js`, `js/christmas-art.js`, `css/christmas.css` | The Christmas look, 1 December to 7 January: snow, trees, Santa, stockings (add `#christmas` to the address to see it at any time) |
| `img/icon/`, `site.webmanifest` | The icon and name for the browser tab and for "Add to Home Screen" |
| `img/christmas/` | The Christmas pictures. How they were made: `docs/christmas-pictures/` |
| `js/page.js`, `css/base.css` | The rest of the page: colours, type, the Inside list, dark mode |
| `fonts/` | The numerals in the big "Nº 1" (part of Playfair Display, OFL, see `fonts/torch-numerals.LICENSE.txt`) |
| `js/page-flip.browser.js` | The StPageFlip 2.0.7 library, not to be edited (MIT, see `js/page-flip.LICENSE.txt`) |

## After changing the CSS or JavaScript

Browsers keep old files for about ten minutes. In `index.html`, raise the number in every `?v=10` by one, so visitors get the new page and its new files together. Changes to issues or text don't need this.

## Add an issue

1. Make a folder in `issues/`, such as `issues/2027-03/`.
2. Put in `page-01.webp`, `page-02.webp` and so on, matching `thumb-01.webp` files, and `cover.webp`. With `thumbs: false` in its entry, an issue needs only the page pictures. Pages are A4 portrait.
3. In `js/issues.js`, replace that issue's `soon: true` line with a full entry like the ones already there.

An issue with `html: true` also has `html/page-01.html` and so on, which show its pages as real text. Its `.webp` pages are then only placeholders while the text loads.

After changing puzzles, run `node docs/check-games.mjs`.
