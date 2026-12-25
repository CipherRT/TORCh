# How to edit The Torch website

You can do all of this in your browser. You need a free GitHub account and an accepted invite to this repo.

**Saving changes the public website.** GitHub calls saving "Commit changes". Your change shows up on the site a few minutes later. If you still see the old version, refresh the page.

## Change text in the December issue

1. Open [issues/2026-12/html](issues/2026-12/html) and pick the page, such as `page-03.html` for page 3.
2. Click the pencil icon at the top right of the file.
3. Click inside the text and press Ctrl+F (Cmd+F on a Mac). Search for a few words from the sentence you want to change.
4. Change only the words. Leave everything inside `<` and `>` as it is.
5. Click **Commit changes**, write a short note such as "Fix typo on page 3", and confirm.
6. Open that page on the website and check it.

Pages have a fixed size, so text that gets much longer can be cut off at the bottom.

Three things don't change when you edit a page this way: the small page previews, the cover picture on the shelf, and the playable puzzles on page 12. Ask Cipher to update those.

The 2021 issue is made of pictures, so its text can't be edited. You can only replace a whole page picture.

## Change a photo in the December issue

1. Open [issues/2026-12/img](issues/2026-12/img). Click **Add file**, then **Upload files**.
2. Upload the new photo with a new, simple name, such as `p05-new.jpg`. Use English letters and no spaces. Click **Commit changes**.
3. Open the page's file in [issues/2026-12/html](issues/2026-12/html) and click the pencil.
4. Find the old photo's name, such as `p05-1.webp`, and replace it with the new name. Click **Commit changes**.

## Add a new issue

**1. Get the pages ready.** Export the newspaper as JPG pictures, one per page, in A4 portrait. Name them `page-01.jpg`, `page-02.jpg` and so on. Put them in a folder on your computer named after the year and month, such as `2027-03`.

**2. Upload the folder.** Open [issues](issues), click **Add file**, then **Upload files**, and drag the whole folder in. Each picture must be under 25 MB. Click **Commit changes**.

**3. Put it on the shelf.** Open [js/issues.js](js/issues.js) and click the pencil. Find the issue's "soon" line:

```js
  { id: "issue-2", no: 2, soon: true },
```

Replace that one line with this, using your own details:

```js
  { id: "issue-2", no: 2, month: "March 2027", year: "2026–27",
    title: "Main headline",
    pages: 12, folder: "issues/2027-03", ext: "jpg", thumbs: false,
    spine: "#111010", spineInk: "#f2efe9",
    toc: [
     ["Letter from the editors", 2],
     ["Interview with a teacher", 3, "3–4"],
     ["Book corner", 5]
    ] },
```

- `pages` is the number of pictures you uploaded.
- `folder` is the folder you uploaded, and `ext` is the picture type.
- `spine` is the color of the book, and `spineInk` is the color of the writing on it.
- `toc` is the list of stories. Each line has the title and the page it starts on. Add `"3–4"` if it covers more than one page.

Keep every quote mark, comma and bracket. If one is missing, the shelf comes up empty.

**4. Click Commit changes** and check the website. The site shows the highest-numbered issue as the newest one.

## Change the words on the main page

Open [index.html](index.html) and edit it the same way as an issue page. The "2026-2027 Issue 1" line at the top comes from `year` and `no` in `js/issues.js`, and the "Write for us" text is near the bottom.

## The Christmas look

It comes on by itself from 1 December to 7 January. The dates are near the top of [index.html](index.html), in the small script that starts with "Christmas look". To switch it off, delete that script, from `<script>` to `</script>`.

## If something breaks

Nothing is lost, because GitHub keeps every old version.

1. Open the file you changed and click **History**.
2. Open the version from before your change and copy all of its text.
3. Go back to the current file, click the pencil, replace everything with the old text, and commit.

If that doesn't fix it, tell Cipher which file you changed.
