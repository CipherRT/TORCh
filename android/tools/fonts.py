"""Saves the website's Google fonts into the app, so they work offline and never pop in late.
Run again when the font links in index.html or js/page-extras.js change: python3 -I tools/fonts.py"""
import hashlib, pathlib, re, subprocess
here = pathlib.Path(__file__).resolve().parent
site, out = here.parent.parent, here.parent / "app/src/main/assets/ext"
UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36"
get = lambda u: subprocess.run(["curl", "-sSf", "-A", UA, u], check=True, capture_output=True).stdout
name = lambda u: hashlib.sha1(u.encode()).hexdigest()
out.mkdir(parents=True, exist_ok=True)
for f in out.iterdir(): f.unlink()
sheets = {u for f in ("index.html", "js/page-extras.js") for u in re.findall(r'https://fonts\.googleapis\.com/css2[^"]*', (site / f).read_text())}
fonts = set()
for u in sheets:
    css = get(u)
    (out / name(u)).write_bytes(css)
    fonts |= set(re.findall(r"https://fonts\.gstatic\.com/[^)]*", css.decode()))
for u in fonts: (out / name(u)).write_bytes(get(u))
print(len(sheets), "style sheets,", len(fonts), "fonts,", sum(f.stat().st_size for f in out.iterdir()) // 1024, "KB")
