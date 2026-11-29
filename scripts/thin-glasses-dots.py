"""
NOTE: not applied to the current portrait. Rebuild with make-dot-portrait.py first, copy the result to scripts/portrait-dots.full.bin, then run this only if you want the glasses thinned again.
Thins the stars inside the spectacles frame of the portrait.
  python3 scripts/thin-glasses-dots.py
Reads the full dot set (scripts/portrait-dots.full.bin, a copy of the original) and writes public/portrait-dots.bin.
It always starts from the full set, so running it again never thins twice. Change REMOVE to remove more or fewer
stars (0.25 = 25% of the stars inside the frame). If you ever rebuild the dots with make-dot-portrait.py, copy the new
public/portrait-dots.bin over scripts/portrait-dots.full.bin first, then run this again.
Coordinates are in portrait.webp pixels (1270 x 1239). Order of the remaining dots is kept (a prefix is still an even thinning).
"""
import struct
import numpy as np

SRC, OUT = "scripts/portrait-dots.full.bin", "public/portrait-dots.bin"
W, H = 1270, 1239
REMOVE = 0.25     # share of stars removed in the middle of each lens
FEATHER = 12      # px over which the removal fades out around the frame, so no visible hole appears
SEED = 28
# rounded rectangles around each lens, including its rim: (x0, y0, x1, y1, corner radius)
LENSES = [(512, 444, 636, 540, 26), (664, 434, 800, 532, 26)]

buf = open(SRC, "rb").read()
n = struct.unpack("<I", buf[:4])[0]
x = np.frombuffer(buf, "<u2", n, 4)
y = np.frombuffer(buf, "<u2", n, 4 + 2 * n)
g = np.frombuffer(buf, "u1", n, 4 + 4 * n)
s = np.frombuffer(buf, "u1", n, 4 + 5 * n)
px, py = x / 65535 * W, y / 65535 * H

def dist_outside(x0, y0, x1, y1, r):
    """Distance outside a rounded rectangle (0 or less = inside)."""
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    qx = np.abs(px - cx) - ((x1 - x0) / 2 - r)
    qy = np.abs(py - cy) - ((y1 - y0) / 2 - r)
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r

d = np.min([dist_outside(*l) for l in LENSES], axis=0)
p = REMOVE * np.clip(1 - np.maximum(d, 0) / FEATHER, 0, 1)
keep = np.random.default_rng(SEED).random(n) >= p
m = int(keep.sum())
with open(OUT, "wb") as f:
    f.write(struct.pack("<I", m))
    for a in (x[keep], y[keep], g[keep], s[keep]):
        f.write(a.tobytes())
print(f"{n} -> {m} stars ({n - m} removed inside the spectacles frame)")
