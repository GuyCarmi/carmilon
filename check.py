"""Site check: every local href/src exists, every <img> has alt, no em-dashes. Exit 1 on failure."""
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


for f in sorted(ROOT.rglob("*.html")):
    if f.name == "_template.html":
        continue
    text = f.read_text(encoding="utf-8")
    if "—" in text:
        errors.append(f"{f.relative_to(ROOT)}: contains em-dash")
    Page(f).feed(text)

print("\n".join(errors) or "OK: all pages pass")
sys.exit(1 if errors else 0)
