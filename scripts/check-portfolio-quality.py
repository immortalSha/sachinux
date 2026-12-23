#!/usr/bin/env python3
"""Dependency-free regression checks for discoverability, core accessibility and image weight."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET
import json
import re

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://sachinuxportfolio.vercel.app"
VOID = {"area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"}

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.tags = []
        self.stack = []
        self.json_ld = []
        self.capture = None
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attributes):
        a = dict(attributes)
        self.tags.append((tag, a, tuple(self.stack)))
        if tag not in VOID:
            self.stack.append(tag)
        if tag == "script" and a.get("type") == "application/ld+json":
            self.capture = []

    def handle_startendtag(self, tag, attributes):
        self.handle_starttag(tag, attributes)
        if tag not in VOID: self.handle_endtag(tag)

    def handle_data(self, data):
        if self.capture is not None: self.capture.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self.capture is not None:
            self.json_ld.append(json.loads("".join(self.capture)))
            self.capture = None
        if tag in self.stack:
            while self.stack.pop() != tag: pass

    def attrs(self, tag):
        return [a for t,a,_ in self.tags if t == tag]

def require(condition, message):
    if not condition: raise AssertionError(message)

pages = [Page(path) for path in sorted(ROOT.rglob("*.html")) if path.name != "portfolio.html"]
urls = set()
titles = set()
descriptions = set()
controls = 0
idrefs = 0
for page in pages:
    name = str(page.path.relative_to(ROOT))
    meta = {a.get("name") or a.get("property"): a.get("content","") for a in page.attrs("meta")}
    links = {a.get("rel"): a.get("href") for a in page.attrs("link") if a.get("rel") in {"canonical","icon"}}
    expected = ORIGIN + ("/" if name == "index.html" else "/design-system/" if name == "design-system/index.html" else "/" + name)
    require(links.get("canonical") == expected and meta.get("og:url") == expected, f"{name}: canonical/OG URL mismatch")
    require(expected not in urls, f"{name}: duplicate canonical")
    urls.add(expected)
    require(meta.get("og:title") and meta["og:title"] not in titles, f"{name}: missing or duplicate title")
    titles.add(meta["og:title"])
    desc = meta.get("description","")
    require(50 <= len(desc) <= 180 and desc not in descriptions and meta.get("og:description") == desc, f"{name}: description mismatch")
    descriptions.add(desc)
    require(meta.get("twitter:card") and meta.get("twitter:image") == meta.get("og:image") and meta.get("og:image:alt"), f"{name}: missing social metadata")
    image = ROOT / urlsplit(meta["og:image"]).path.lstrip("/")
    require(image.is_file() and image.stat().st_size > 0, f"{name}: share image missing")
    require(links.get("icon") and (page.path.parent / links["icon"]).is_file(), f"{name}: missing favicon")
    require(page.json_ld and all(x.get("@context") == "https://schema.org" for x in page.json_ld), f"{name}: structured data missing")
    require(len(page.attrs("h1")) == len(page.attrs("main")) == 1, f"{name}: requires one h1 and main")
    main = page.attrs("main")[0]
    require(main.get("tabindex") == "-1", f"{name}: skip destination not focusable")
    require(any("skip-link" in a.get("class","").split() and a.get("href") == "#" + main.get("id","") for a in page.attrs("a")), f"{name}: missing skip link")
    ids = {a["id"] for _,a,_ in page.tags if "id" in a}
    labels = {a.get("for") for a in page.attrs("label")}
    for tag,a,ancestors in page.tags:
        for att in ("aria-labelledby","aria-describedby","aria-controls","for"):
            for ref in a.get(att,"").split():
                require(ref in ids, f"{name}: invalid {att} {ref}")
                idrefs += 1
        if tag == "img": require("alt" in a, f"{name}: missing image alt")
        if tag == "button": require(a.get("type") in {"button","submit","reset"}, f"{name}: button type missing")
        if tag in {"input","select","textarea"} and a.get("type") != "hidden":
            require(a.get("aria-label") or a.get("aria-labelledby") or "label" in ancestors or a.get("id") in labels, f"{name}: unlabelled control {a}")
            controls += 1
        if a.get("target") == "_blank":
            require("noopener" in a.get("rel","").split(), f"{name}: unsafe target blank")
        if a.get("srcset"):
            for item in a["srcset"].split(","):
                path = page.path.parent / item.strip().split()[0]
                require(path.is_file(), f"{name}: srcset file missing: {path}")
    require(re.search(r'<title>.+?</title>',page.path.read_text(),re.S), f"{name}: missing document title")

sitemap = ET.parse(ROOT / "sitemap.xml")
sitemap_urls = [x.text for x in sitemap.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
require(len(sitemap_urls) == len(set(sitemap_urls)) and set(sitemap_urls) == urls, "Sitemap must match canonical pages")
require("Sitemap: " + ORIGIN + "/sitemap.xml" in (ROOT / "robots.txt").read_text(), "robots.txt missing sitemap")
alias = Page(ROOT / "portfolio.html")
require(any(a.get("rel") == "canonical" and a.get("href") == ORIGIN + "/" for a in alias.attrs("link")), "Compatibility alias has wrong canonical")

images = ROOT / "assets/images"
original = (images / "profile-photo.png").stat().st_size
for fname, limit in (("profile-photo-480.webp",60000),("profile-photo-768.webp",110000)):
    f = images / fname
    size = f.stat().st_size
    require(0 < size <= limit and size < original, f"{fname}: exceeds image budget")
    require(f.read_bytes()[:4] == b"RIFF" and f.read_bytes()[8:12] == b"WEBP", f"{fname}: invalid WebP")
# Key portfolio text pairs, sourced from shared CSS tokens (not a full rendered contrast audit).
css = (ROOT / "assets/css/styles.css").read_text()
def css_token(name):
    m = re.search(r"--" + re.escape(name) + r":\s*(#[0-9a-fA-F]{6})\s*;", css)
    require(m is not None, f"Missing CSS color token {name}")
    return m.group(1)
def luminance(hex_color):
    channels = [int(hex_color[i:i+2],16)/255 for i in (1,3,5)]
    linear = [v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in channels]
    return sum(a*b for a,b in zip(linear,(.2126,.7152,.0722)))
pairs = [("text","bg"),("text-dim","bg2"),("text-muted","bg"),("text-muted","bg2"),("lime","bg"),("lime","bg2"),("cs-copy","bg"),("cs-heading","cs-panel")]
for fg,bg in pairs:
    a,b = sorted((luminance(css_token(fg)),luminance(css_token(bg))))
    require((b+.05)/(a+.05)>=4.5, f"Insufficient contrast: {fg}/{bg}")
print(f"PASS: {len(pages)} canonical pages, {len(sitemap_urls)} sitemap URLs, {idrefs} valid ID references, {controls} labelled controls, {len(pairs)} portfolio contrast pairs, metadata and image budgets.")
