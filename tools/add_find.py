#!/usr/bin/env python3
"""Add a product card (or a profile picture) to Found in the Feed.

  python3 tools/add_find.py find celia "Teal Puffer Jacket" "https://www.amazon.com/dp/B0ABC12345" ~/clip.mp4
  python3 tools/add_find.py avatar sloane ~/sloane.jpg

A find gets a 4:5 photo (from a picture, or the frame 1 second into a video),
its Amazon link reduced to the ASIN (the page's tracking ID is added by the site),
and a slug for its card link. The card link is printed at the end, ready for a pin.
Needs Pillow (pip install pillow); videos also need ffmpeg.
"""
import os, re, subprocess, sys, tempfile, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://ekoshelev.github.io/found-in-the-feed"
VIDEO = (".mp4", ".mov", ".m4v", ".webm")


def die(msg):
    sys.exit("error: " + msg)


def parse_link(link):
    link = link.strip()
    m = re.match(r"https?://(www\.)?amazon\.com/.*?/?(?:dp|gp/product|gp/aw/d)/([A-Z0-9]{10})", link)
    if m:
        return {"asin": m.group(2)}
    if re.match(r"https://amzn\.to/[A-Za-z0-9]+$", link):
        return {"link": link}
    die("use an amazon.com product link or an amzn.to short link (no other shorteners)")


def slugify(name, taken):
    s = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode().lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")[:48].strip("-") or "find"
    base, n = s, 2
    while s in taken:
        s, n = f"{base}-{n}", n + 1
    return s


def save_photo(src, dest, ratio):
    from PIL import Image, ImageOps
    tmp = None
    if src.lower().endswith(VIDEO):
        tmp = tempfile.NamedTemporaryFile(suffix=".jpg", delete=False).name
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", "1", "-i", src, "-frames:v", "1", tmp], check=True)
        src = tmp
    im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    w, h = im.size
    if w / h > ratio:
        nw = int(h * ratio); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = int(w / ratio); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    size = (720, 900) if ratio < 1 else (400, 400)
    im = im.resize(size, Image.LANCZOS)
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    im.save(dest, "JPEG", quality=85, optimize=True)  # saved fresh, so no metadata is kept
    if tmp:
        os.unlink(tmp)


def personas():
    txt = open(os.path.join(ROOT, "_data/personas.yml")).read()
    return re.findall(r"(?m)^\s*-?\s*slug:\s*(\S+)", txt)


def yq(s):
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'


def add_find(slug, name, link, photo):
    path = os.path.join(ROOT, f"_data/finds/{slug}.yml")
    txt = open(path).read()
    taken = set(re.findall(r"^\s*slug:\s*(\S+)", txt, re.M))
    card = slugify(name, taken)
    fields = parse_link(link)
    rel = f"images/{slug}/{card}.jpg"
    save_photo(photo, os.path.join(ROOT, rel), 4 / 5)
    entry = f"- name: {yq(name)}\n  slug: {card}\n"
    entry += f"  asin: {fields['asin']}\n" if "asin" in fields else f"  link: {yq(fields['link'])}\n"
    entry += f"  photo: {rel}\n"
    head = "".join(l for l in txt.splitlines(True) if l.startswith("#"))
    body = "".join(l for l in txt.splitlines(True) if not l.startswith("#")).strip()
    body = "" if body == "[]" else body + "\n"
    open(path, "w").write(head + entry + body)  # newest first
    print(f"added {name} to {slug}")
    print(f"card link: {SITE}/{slug}/#{card}")


def set_avatar(slug, photo):
    rel = f"images/{slug}/avatar.jpg"
    save_photo(photo, os.path.join(ROOT, rel), 1.0)
    p = os.path.join(ROOT, "_data/personas.yml")
    txt = open(p).read()
    blocks = re.split(r"(?m)^(?=- )", txt)
    for i, b in enumerate(blocks):
        if re.search(rf"slug:\s*{re.escape(slug)}\s*$", b, re.M):
            blocks[i] = re.sub(r'avatar:.*', f'avatar: "{rel}"', b, count=1)
    open(p, "w").write("".join(blocks))
    print(f"set {slug}'s profile picture")


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) == 5 and a[0] == "find" and a[1] in personas():
        add_find(*a[1:])
    elif len(a) == 3 and a[0] == "avatar" and a[1] in personas():
        set_avatar(*a[1:])
    else:
        die(__doc__ if not a or a[1:2] and a[1] in personas() else f"page must be one of {personas()}\n{__doc__}")
