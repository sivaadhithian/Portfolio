"""
Adds stars to the coat (blazer) and slightly brightens the stars on the skin.
  python3 scripts/boost-coat-skin.py
Reads the original dot set (scripts/portrait-dots.full.bin, never changed) and writes public/portrait-dots.bin, so running it
again never adds twice. If you rebuild the dots with make-dot-portrait.py, copy the new public/portrait-dots.bin over
scripts/portrait-dots.full.bin first, then run this again. Needs: pip install numpy scipy pillow opencv-python.
Order of the dots stays random, so a prefix of them is still an evenly thinned portrait (phones show a prefix).
"""
import struct
import numpy as np, cv2
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree

SRC, OUT, PHOTO = "scripts/portrait-dots.full.bin", "public/portrait-dots.bin", "public/portrait.webp"
W, H = 1270, 1239
COAT_MORE = 2.3     # coat gets this many times its stars (1 = unchanged)
MIN_DIST = 2.3      # closest two stars may be, in portrait.webp pixels (keeps the coat even, no clumps)
SKIN_GAIN = 20      # how much brighter the skin stars get (0-255 scale; ~12% brighter)
SEED = 37
rng = np.random.default_rng(SEED)

# ---- the photo: coat and skin masks ----
im = np.asarray(Image.open(PHOTO).convert("RGBA"), dtype=np.float64)
A = im[..., 3] / 255.0
L = im[..., :3].mean(-1) / 255.0
Ls = gaussian_filter(L * A, 4) / np.maximum(gaussian_filter(A, 4), 1e-4)
yy = np.arange(H)[:, None] * np.ones((1, W))
coat = (A > 0.5) & (yy > 735) & (Ls < 0.26)
coat = cv2.morphologyEx(coat.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
coat = cv2.morphologyEx(coat, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
# keep the shirt and collar between the lapels out of the coat
k = 1270 / 900
shirt = np.zeros((H, W), np.uint8)
cv2.fillPoly(shirt, [(np.array([(378, 480), (570, 480), (566, 640), (550, 878), (436, 878), (396, 600)]) * k).astype(np.int32)], 1)
coat = (coat > 0) & (cv2.dilate(shirt, np.ones((5, 5), np.uint8)) == 0)
coat = cv2.morphologyEx(coat.astype(np.uint8), cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)) > 0
T = np.clip((Ls - 0.05) / 0.80, 0, 1)

# ---- the original dots ----
buf = open(SRC, "rb").read()
n = struct.unpack("<I", buf[:4])[0]
x = np.frombuffer(buf, "<u2", n, 4); y = np.frombuffer(buf, "<u2", n, 4 + 2 * n)
g = np.frombuffer(buf, "u1", n, 4 + 4 * n).astype(np.float64); s = np.frombuffer(buf, "u1", n, 4 + 5 * n)
px, py = x / 65535 * W, y / 65535 * H
xi, yi = px.astype(int).clip(0, W - 1), py.astype(int).clip(0, H - 1)

# ---- skin: brighter stars where the photo is light and it is not coat ----
skin_w = np.clip((T[yi, xi] - 0.45) / 0.30, 0, 1) * (~coat[yi, xi])
g = np.clip(g + SKIN_GAIN * skin_w, 0, 255)

# ---- coat: new stars by dart throwing (blue-noise spacing), same look as the existing ones ----
m = int(coat[yi, xi].sum() * (COAT_MORE - 1))
cy, cx = np.nonzero(coat)
fade = np.clip(((cx + 0.5) / W - 0.04) / 0.14, 0, 1) ** 1.5          # thinner toward the text side, like the rest
wgt = (0.55 + 0.9 * T[cy, cx]) * (0.25 + 0.75 * fade)                # a little more where the coat catches light
tree = cKDTree(np.column_stack([px, py]))
new = np.empty((0, 2))
for _ in range(40):
    if len(new) >= m: break
    idx = rng.choice(len(cx), size=m * 3, p=wgt / wgt.sum())
    cand = np.column_stack([cx[idx] + rng.random(len(idx)), cy[idx] + rng.random(len(idx))])
    cand = cand[tree.query(cand)[0] >= MIN_DIST]
    if len(new): cand = cand[cKDTree(new).query(cand)[0] >= MIN_DIST]
    keep = []                                                       # candidates must also keep apart from each other
    ct = cKDTree(cand); taken = np.zeros(len(cand), bool)
    for i in range(len(cand)):
        if taken[i]: continue
        keep.append(i)
        for j in ct.query_ball_point(cand[i], MIN_DIST): taken[j] = True
    new = np.vstack([new, cand[keep]])
new = new[:m]
nx, ny = new[:, 0], new[:, 1]
tone = T[ny.astype(int).clip(0, H - 1), nx.astype(int).clip(0, W - 1)]
ng = np.clip(126 + 56 * tone + rng.normal(0, 9, len(new)), 0, 255)
q = rng.random(len(new))
ns = np.where(q < 0.01 + 0.012 * tone, 2, np.where(q < 0.22 + 0.05 * tone, 1, 0)).astype(np.uint8)

# ---- write (order shuffled so any prefix is still an even thinning) ----
AX = np.concatenate([px, nx]); AY = np.concatenate([py, ny]); AG = np.concatenate([g, ng]); AS = np.concatenate([s, ns])
o = rng.permutation(len(AX))
X = np.round(AX[o] / W * 65535).astype("<u2"); Y = np.round(AY[o] / H * 65535).astype("<u2")
with open(OUT, "wb") as f:
    f.write(struct.pack("<I", len(o)))
    for a in (X, Y, np.round(AG[o]).astype(np.uint8), AS[o].astype(np.uint8)): f.write(a.tobytes())
print(f"{n} -> {len(o)} stars: +{len(new)} on the coat, skin brightened by up to {SKIN_GAIN}")
