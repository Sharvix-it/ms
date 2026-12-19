#!/usr/bin/env python3
"""Static checks for the Mangat Singh portfolio. Run: python3 tools/seo/audit.py"""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
from collections import Counter
import json
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[2]
DOMAIN = "ms.primeznews.com"
BASE = "https://" + DOMAIN + "/"

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path, self.title, self.desc, self.canonical = path, "", "", ""
        self.robots, self.h1, self.ids, self.refs, self.images, self.schemas = "", 0, [], [], [], []
        self.in_title, self.in_schema, self.schema_text = False, False, ""
        self.feed(path.read_text(encoding="utf-8"))
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"): self.ids.append(a["id"])
        if tag == "title": self.in_title = True
        if tag == "h1": self.h1 += 1
        if tag == "meta" and a.get("name") == "description": self.desc = a.get("content", "")
        if tag == "meta" and a.get("name") == "robots": self.robots = a.get("content", "")
        if tag == "link" and "canonical" in a.get("rel", "").split(): self.canonical = a.get("href", "")
        if tag == "img": self.images.append(a)
        if tag == "script" and a.get("type") == "application/ld+json":
            self.in_schema = True; self.schema_text = ""
        for key in ("href", "src"):
            if a.get(key): self.refs.append(a[key])
    def handle_data(self, data):
        if self.in_title: self.title += data
        if self.in_schema: self.schema_text += data
    def handle_endtag(self, tag):
        if tag == "title": self.in_title = False
        if tag == "script" and self.in_schema:
            self.schemas.append(self.schema_text); self.in_schema = False

def main():
    pages = {p.name: Page(p) for p in ROOT.glob("*.html")}
    locs = [n.text for n in ET.parse(ROOT / "sitemap.xml").getroot().iter() if n.tag.endswith("}loc")]
    index = {BASE if p == "index.html" else BASE+p for p,a in pages.items() if "noindex" not in a.robots.lower()}
    errors, titles, descriptions = [], [], []
    if len(locs) != len(set(locs)): errors.append("Duplicate sitemap URLs")
    if set(locs) != index: errors.append(f"Sitemap mismatch: missing {index-set(locs)}; unexpected {set(locs)-index}")
    for p,a in sorted(pages.items()):
        if "noindex" not in a.robots.lower():
            expected = BASE if p == "index.html" else BASE+p
            if a.canonical != expected: errors.append(f"{p}: canonical mismatch")
            if a.h1 != 1: errors.append(f"{p}: expected one H1, found {a.h1}")
            if not a.title.strip() or not a.desc.strip(): errors.append(f"{p}: missing title or meta description")
            titles.append(a.title.strip()); descriptions.append(a.desc.strip())
        if len(a.ids) != len(set(a.ids)): errors.append(f"{p}: duplicate IDs")
        for s in a.schemas:
            try: json.loads(s)
            except ValueError as e: errors.append(f"{p}: invalid JSON-LD: {e}")
        for im in a.images:
            if "alt" not in im: errors.append(f"{p}: image missing alt: {im.get('src')}")
            if not im.get("width") or not im.get("height"): errors.append(f"{p}: image missing dimensions: {im.get('src')}")
        for link in a.refs:
            u=urlsplit(link)
            if u.scheme not in ("","https","http") or (u.netloc and u.netloc != DOMAIN): continue
            if u.path: target=(u.path.lstrip("/") or "index.html")
            else: target="index.html" if u.netloc or link.startswith("/") else p
            target=unquote(target)
            if target=="": target="index.html"
            if not (ROOT/target).is_file(): errors.append(f"{p}: missing local target {link}"); continue
            if u.fragment and target in pages and unquote(u.fragment) not in pages[target].ids: errors.append(f"{p}: missing fragment {link}")
    for v,n in Counter(titles).items():
        if n>1: errors.append(f"Duplicate title: {v}")
    for v,n in Counter(descriptions).items():
        if n>1: errors.append(f"Duplicate description: {v}")
    for e in errors: print("ERROR:", e)
    print(f"{len(index)} indexable pages; {len(locs)} sitemap URLs; {len(pages)} total HTML pages; {len(errors)} issues.")
    return int(bool(errors))

if __name__ == "__main__":
    raise SystemExit(main())
