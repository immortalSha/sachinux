#!/usr/bin/env python3
"""Check local HTML asset references, anchors and Vercel redirect targets."""
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import sys
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
errors = []

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.ids = set()
        self.references = []

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if "id" in values:
            value = values["id"]
            if value in self.ids:
                errors.append(f"{self.path}: duplicate id {value!r}")
            self.ids.add(value)
        for attr in ("href", "src", "poster"):
            if values.get(attr):
                self.references.append(values[attr])

    handle_startendtag = handle_starttag

def local_target(url, origin):
    parsed = urlsplit(url)
    if parsed.scheme or parsed.netloc:
        return None
    path = unquote(parsed.path)
    if not path:
        target = origin
    elif path.startswith("/"):
        target = ROOT / path.lstrip("/")
    else:
        target = origin.parent / path
    if target.is_dir():
        target = target / "index.html"
    return target.resolve(), unquote(parsed.fragment)

pages = {}
for path in ROOT.rglob("*.html"):
    if ".git" in path.parts:
        continue
    page = Page(path.relative_to(ROOT))
    page.feed(path.read_text(encoding="utf-8"))
    pages[path.resolve()] = page

def check_reference(url, origin):
    result = local_target(url, origin)
    if result is None:
        return
    target, fragment = result
    if not target.is_relative_to(ROOT) or not target.is_file():
        errors.append(f"{origin.relative_to(ROOT)}: missing local target {url!r}")
    elif fragment and target in pages and fragment not in pages[target].ids:
        errors.append(f"{origin.relative_to(ROOT)}: missing anchor {url!r}")

for origin, page in pages.items():
    for url in page.references:
        check_reference(url, origin)

for css in (ROOT / "assets" / "css").rglob("*.css"):
    for match in re.finditer(r"""url\(\s*(['"]?)(.*?)\1\s*\)""", css.read_text(encoding="utf-8"), re.I):
        check_reference(match.group(2), css)

config = ROOT / "vercel.json"
if config.is_file():
    for rule in json.loads(config.read_text(encoding="utf-8")).get("redirects", []):
        check_reference(rule["destination"], config)

for required in ("index.html", "portfolio.html", "assets/css/styles.css",
                 "assets/js/main.js", "assets/resume/sachin-kumar-m.pdf"):
    if not (ROOT / required).is_file():
        errors.append(f"Missing required file: {required}")

if errors:
    print("\n".join(errors), file=sys.stderr)
    sys.exit(1)
print(f"Checked {len(pages)} HTML page(s), CSS references and redirect destinations: OK")
