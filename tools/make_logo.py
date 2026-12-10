# Builds assets/logo.svg: emblem + "כרמילון הקבע" as outlined paths (no font needed in the browser).
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

FONT = "C:/Windows/Fonts/gishabd.ttf"
f = TTFont(FONT); gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f["head"].unitsPerEm
H = 100.0                       # cap-ish height target in SVG units
s = H / (upm * 0.70)            # scale font units -> svg units

def word(text, x_right, baseline):
    """Lay out Hebrew text right-to-left ending at x_right. Returns (path d, left x)."""
    pen = SVGPathPen(gs); x = x_right
    for ch in text:
        g = cmap[ord(ch)]; adv = f["hmtx"][g][0] * s
        x -= adv
        gs[g].draw(TransformPen(pen, (s, 0, 0, -s, x, baseline)))
    return pen.getCommands(), x

def bounds(text):
    bp = BoundsPen(gs); x = 0
    for ch in reversed(text):
        g = cmap[ord(ch)]
        gs[g].draw(TransformPen(bp, (1, 0, 0, 1, x, 0))); x += f["hmtx"][g][0]
    return bp.bounds

base = 120
emb_r = 62; emb_cx = 0; gap = 34; space = 30
# words, from right: emblem, then כרמילון, then הקבע
right = -emb_r - gap
d1, left1 = word("כרמילון", right, base)
d2, left2 = word("הקבע", left1 - space, base)
minx = left2 - 6; maxx = emb_r + 4
import math
pts = []
for i in range(10):
    r = 40 if i % 2 == 0 else 16.5
    a = -math.pi / 2 + i * math.pi / 5
    pts.append(f"{emb_cx + r*math.cos(a):.1f},{base - 47 + r*math.sin(a):.1f}")
cy = base - 47
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{minx:.0f} {cy-emb_r-4:.0f} {maxx-minx:.0f} {2*emb_r+8+ (base+30-(cy+emb_r+4)) if base+30>cy+emb_r+4 else 2*emb_r+8:.0f}" role="img">
  <title>כרמילון הקבע</title>
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e39f"/><stop offset="1" stop-color="#c99a24"/></linearGradient></defs>
  <circle cx="{emb_cx}" cy="{cy}" r="{emb_r-5}" fill="#11264a" stroke="url(#g)" stroke-width="7"/>
  <circle cx="{emb_cx}" cy="{cy}" r="{emb_r-16}" fill="none" stroke="#d4af37" stroke-width="1.5" stroke-opacity=".6"/>
  <polygon points="{' '.join(pts)}" fill="url(#g)"/>
  <path d="{d1}" fill="url(#g)"/>
  <path d="{d2}" fill="#eef2f8"/>
</svg>
'''
open(sys.argv[1], "w", encoding="utf-8").write(svg)
print(minx, maxx, cy)
