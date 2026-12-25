{
/* The Torch: every issue on the shelf, left to right. The highest "no" that can be read is the newest.
   To publish an issue: put page-01 … page-NN, thumb-01 … and cover in issues/<folder>/,
   then replace its "soon" line below with a full entry like issue-1.
   With thumbs: false, the page pictures are also used as the cover and thumbnails. */
window.TORCH = {
 issues: [
  /* older issues from before the numbered ones: old: true + label; they stand to the left and are never "the newest" */
  { id: "issue-2021", old: true, label: "2021 issue", month: "Nov–Dec 2021", year: "2021–22",
    title: "Volleyball Fest closes first term with a bang",
    pages: 15, folder: "issues/2021-11", ext: "webp",
    spine: "#d3b67f", spineInk: "#2b2a26",
    toc: [
     ["Volleyball Fest closes first term with a bang", 1],
     ["Uplift: a letter from the principal", 2],
     ["Subject on spotlight: what is mathematics?", 3],
     ["Featured article: is it easier to love or to be loved?", 4],
     ["Entertainment: film, book and anime reviews", 5],
     ["Teacher on spotlight: Teacher Espie", 6, "6–7"],
     ["Winners: Chinese, German and maths competitions", 8, "8–9"],
     ["National news: a new type of COVID-19?", 10],
     ["School news: Career Orientation Day", 11],
     ["Musings and memories: photos and a poem", 12],
     ["Artist on spotlight: Uyanga.E", 13],
     ["Sport news: volleyball results", 14],
     ["Celebration: Christmas and New Year", 15]
    ] },
  { id: "issue-1", no: 1, month: "December 2026", year: "2026–27", gamesPage: 12,
    title: "Two teachers, in their own words",
    pages: 13, folder: "issues/2026-12", ext: "webp", html: true,
    spine: "#111010", spineInk: "#f2efe9",
    toc: [
     ["Meet the team · Өмнөх үг", 2],
     ["Interview: Teacher Yanjinlkham", 3, "3–4"],
     ["Interview: Teacher Munkhnasan", 5, "5–6"],
     ["Book corner: To Kill a Mockingbird", 7],
     ["Science corner: the rarest element, and why people sink", 8],
     ["Film corner: The Odyssey", 9],
     ["Health corner: healthy sleep", 10],
     ["Free corner: the Mona Lisa and Casa Batlló", 11],
     ["Fun & games: sudoku, word search, quiz", 12],
     ["Back page: Happy New Year and school news", 13]
    ] },
  { id: "issue-2", no: 2, soon: true },
  { id: "issue-3", no: 3, soon: true },
  { id: "issue-4", no: 4, soon: true },
  { id: "issue-5", no: 5, soon: true },
  { id: "issue-6", no: 6, soon: true }
 ]
};
}
