"""Site check: every local href/src exists, every <img> has alt, no em-dashes. Exit 1 on failure.
Also rebuilds assets/search.json (the site search index) from all pages."""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse, unquote

ROOT = Path(__file__).parent
errors = []


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "img" and "alt" not in a:
            errors.append(f"{self.path.relative_to(ROOT)}: <img src={a.get('src')}> missing alt")
        ref = a.get("href") if tag in ("a", "link") else a.get("src")
        if not ref or ref.startswith(("#", "mailto:", "tel:")) or urlparse(ref).scheme:
            return
        target = (self.path.parent / unquote(ref.split("#")[0].split("?")[0])).resolve()
        if target.is_dir():
            target = target / "index.html"
        if not target.exists():
            errors.append(f"{self.path.relative_to(ROOT)}: broken link {ref}")


class Text(HTMLParser):
    """Collects the h1 and the visible text inside <main>, skipping breadcrumbs. Comments are ignored by HTMLParser."""
    SKIP = {"script", "style", "nav"}

    def __init__(self):
        super().__init__()
        self.depth = self.skip = 0
        self.skip_tag = None
        self.in_h1 = False
        self.title, self.parts = "", []

    def handle_starttag(self, tag, attrs):
        if tag == "main": self.depth += 1
        elif self.depth and (tag in self.SKIP or (tag == "p" and "asof" in (dict(attrs).get("class") or ""))):
            self.skip += 1
            self.skip_tag = self.skip_tag or tag
        elif tag == "h1": self.in_h1 = True
        elif tag in ("p", "li", "tr", "h2", "h3", "div", "br", "td", "th"): self.parts.append(" ")
        if tag == "img" and self.depth and dict(attrs).get("alt"): self.parts.append(" " + dict(attrs)["alt"] + " ")

    def handle_endtag(self, tag):
        if tag == "main": self.depth -= 1
        elif self.skip and (tag in self.SKIP or tag == self.skip_tag):
            self.skip -= 1
            if not self.skip: self.skip_tag = None
        elif tag == "h1": self.in_h1 = False

    def handle_data(self, data):
        if self.in_h1: self.title += data
        if self.depth and not self.skip: self.parts.append(data)


index = []
for f in sorted(ROOT.rglob("*.html")):
    if f.name == "_template.html":
        continue
    text = f.read_text(encoding="utf-8")
    if "—" in text:
        errors.append(f"{f.relative_to(ROOT)}: contains em-dash")
    Page(f).feed(text)
    rel = f.relative_to(ROOT).as_posix()
    if rel in ("index.html", "search.html"):
        continue
    t = Text()
    t.feed(text)
    index.append({"u": rel.removesuffix("index.html"), "t": t.title.strip(),
                  "x": re.sub(r"\s+", " ", "".join(t.parts)).strip()})

out = ROOT / "assets" / "search.json"
data = json.dumps(index, ensure_ascii=False, separators=(",", ":"))
if not out.exists() or out.read_text(encoding="utf-8") != data:
    out.write_text(data, encoding="utf-8")
    print(f"search index rebuilt: {len(index)} pages")

print("\n".join(errors) or "OK: all pages pass")
sys.exit(1 if errors else 0)
