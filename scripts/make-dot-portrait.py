"""
Builds public/portrait-dots.bin from public/portrait.webp  (v3: sharper likeness)
  python3 scripts/make-dot-portrait.py [src] [out] [N]
Format (little endian): u32 N | u16 x[N] | u16 y[N] | u8 gray[N] | u8 size[N]
"""
import sys, struct
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree

SRC = sys.argv[1] if len(sys.argv) > 1 else "public/portrait.webp"
OUT = sys.argv[2] if len(sys.argv) > 2 else "public/portrait-dots.bin"
N = int(sys.argv[3]) if len(sys.argv) > 3 else 0      # 0 = automatic: DENSITY x the picture's total density (so thinning the skin removes stars instead of moving them to the hair)
DENSITY = 1.10      # stars per unit of density: fewer stars overall (hair and jacket included) so the portrait is airier; the skin gets fewer still
CONTRAST = 2.1      # >1 = darker darks (hair, brows, moustache, shadows) -> stronger likeness
DETAIL = 0.9         # local sharpening of eyes, brows, glasses, lips
LLOYD_ITERS = 6
SEED = 11
rng = np.random.default_rng(SEED)

im = np.asarray(Image.open(SRC).convert("RGBA"), dtype=np.float64)
H, W = im.shape[:2]
A = im[..., 3] / 255.0
L0 = im[..., :3].mean(-1) / 255.0
def nblur(x, s): return gaussian_filter(x * A, s) / np.maximum(gaussian_filter(A, s), 1e-4)
L0 = np.where(A > 0.05, L0, nblur(L0, 12))
# smooth the skin texture (pores, freckles, stubble) so it does not turn into blotchy noise, but keep the strong edges
_L8 = (np.clip(L0, 0, 1) * 255).astype(np.uint8)
for _ in range(2): _L8 = cv2.bilateralFilter(_L8, 0, 26, 5)
L0_DN = np.where(A > 0.05, _L8 / 255.0, L0)      # smooth copy, used only to sharpen the features (the skin keeps its natural blotchy texture)

# local contrast (CLAHE) so the face keeps its shape instead of going flat
cl = cv2.createCLAHE(clipLimit=2.2, tileGridSize=(6, 6)).apply((L0 * 255).astype(np.uint8)) / 255.0
Lc = 0.45 * cl + 0.55 * L0
_cld = cv2.createCLAHE(clipLimit=2.2, tileGridSize=(6, 6)).apply((L0_DN * 255).astype(np.uint8)) / 255.0
Lc_dn = 0.45 * _cld + 0.55 * L0_DN
Ld = np.clip(Lc + DETAIL * (Lc - nblur(Lc, 5)), 0, 1)          # unsharp mask
_UF = Image.new("L", (W, H), 0); ImageDraw.Draw(_UF).rectangle([492, 398, 805, 552], fill=255)
UPPER = np.asarray(_UF.filter(ImageFilter.GaussianBlur(10)), dtype=np.float64) / 255.0
Ld = np.clip(Ld + UPPER * 0.85 * (Lc_dn - gaussian_filter(Lc_dn, 2.2)), 0, 1)     # sharper eyes, brows, nostrils
T = np.clip((Ld - 0.05) / 0.80, 0, 1)
D = 0.015 + 0.985 * T ** CONTRAST
xs_n = (np.arange(W) + 0.5) / W
D *= np.clip((xs_n - 0.04) / 0.14, 0, 1)[None, :] ** 1.5       # thin toward the text side
D *= np.clip(A, 0, 1) ** 1.2
SKIN_CUT = 0.35     # how much thinner the skin is (0 = as bright tones, 1 = none)
# skin (the brightest tones) gets fewer stars; hair, jacket and detail keep theirs
SKIN = np.clip((D - 0.45) / 0.45, 0, 1)
D *= 1 - SKIN_CUT * SKIN

# even skin: where the photo has no real edge, flatten the density so the stars settle into a neat, even field;
# real edges (eyes, brows, nostrils, lips, glasses, jaw, hair line) keep their full detail
_G = gaussian_filter(Ld, 1.5)
_gy, _gx = np.gradient(_G)
EDGE = gaussian_filter(np.clip(np.hypot(_gx, _gy) / 0.022, 0, 1), 2.0)
FLAT = 0.0          # 0 = keep the natural blotchy skin, 1 = flat even skin
D = np.where(A > 0.05, (1 - FLAT) * D + FLAT * (EDGE * D + (1 - EDGE) * nblur(D, 6)), D)

# stars would merge into blobs on the skin at large screen sizes: everything above a mid density (the skin) is thinned,
# darker areas (hair, jacket, shadows, eyes) are untouched
KNEE, SLOPE = 1.0, 1.0      # 1.0 = no extra thinning; e.g. 0.14 / 0.36 gives much airier skin
D = np.where(D > KNEE, KNEE + (D - KNEE) * SLOPE, D)
# with the skin lighter on stars, give the dark features of the upper face (eyes, brows, nostrils, shadows) a clean empty centre
D *= 1 - 0.55 * UPPER * (1 - np.clip(D / 0.22, 0, 1)) ** 0.8

# glasses: thin clear outline; lips: defined mouth line, shadowed upper lip, lit lower lip
def _mask(fn, blur):
    m = Image.new("L", (W, H), 0); fn(ImageDraw.Draw(m))
    return np.asarray(m.filter(ImageFilter.GaussianBlur(blur)), dtype=np.float64) / 255.0
LENS_L = [(535,444),(580,441),(620,445),(631,455),(633,490),(626,515),(612,530),(580,537),(545,536),(527,530),(517,515),(513,490),(512,465),(520,450)]
LENS_R = [(676,447),(720,441),(765,442),(777,452),(780,480),(772,505),(755,522),(725,529),(697,525),(682,512),(670,490),(666,465)]
def _frame(d):
    for P in (LENS_L, LENS_R): d.line(P + [P[0]], fill=255, width=4, joint="curve")
    d.line([(633,463),(668,461)], fill=255, width=4)
    d.line([(483,473),(512,461)], fill=255, width=4)
    d.line([(779,448),(797,451)], fill=255, width=4)
# stars along the frame; the lower rim fades out (and gets a faint gap) so it does not blend into the cheeks
_FM = _mask(_frame, 1.0); _FM2 = _mask(_frame, 1.4)
_LOW = np.clip((np.arange(H) - 498) / 20.0, 0, 1)[:, None]   # 0 on the upper frame -> 1 on the lower rim
_HALO = np.clip(_mask(_frame, 3.2) * 2.0, 0, 1) * (1 - _FM2)
D *= 1 - 0.35 * _HALO * (1 - _LOW)
D = np.maximum(D * (1 - (0.15 + 0.25 * _LOW) * _FM), 0.95 * _FM2 * (1 - _LOW))
# moustache + mouth corners: the photo is very dark here. It is drawn as in the photo (so the dark portrait matches the light flower
# portrait), with a small minimum density so there is no empty black patch.
def _stache(d):
    d.ellipse([560, 560, 745, 606], fill=255)
_SM = _mask(_stache, 9.0) * (A > 0.05)
D = np.maximum(D, 0.10 * _SM)          # keep the real moustache (as in the light portrait), just never a pure black hole
def _mouth(d):
    d.line([(591,587),(600,590),(615,593),(650,596),(685,593),(700,590),(709,587)], fill=255, width=3)
    d.line([(626,612),(650,613),(680,612)], fill=230, width=4)
D *= 1 - 0.88 * _mask(_mouth, 1.1)
D = np.clip(D * (1 + 0.5 * _mask(lambda d: d.ellipse([618,584,684,591], fill=255), 2)), 0, 1)
D = np.clip(D * (1 + 0.7 * _mask(lambda d: d.ellipse([612,596,690,609], fill=255), 2.5)), 0, 1)
# smile lines (nasolabial folds): soft creases that run from the wings of the nose, down and outward around the mouth corners,
# plus a tiny crease at each corner. They are thin, thinner of stars at the middle and fading at both ends, so they read as a smile,
# not as scars. SMILE = strength (0 = off, 1 = very strong).
SMILE = 0.0
_FOLD_L = [(608,541),(599,556),(589,572),(581,589),(578,606)]
_FOLD_R = [(1300-x, y) for x, y in _FOLD_L]          # mirrored around the face centre line (x = 650)
_TICK_L = [(585,579),(580,587),(582,596)]
_TICK_R = [(1300-x, y) for x, y in _TICK_L]
def _smile(width, blur, strength_at):
    m = Image.new("L", (W, H), 0); d = ImageDraw.Draw(m)
    for pts in (_FOLD_L, _FOLD_R):
        for i in range(len(pts) - 1):
            t = (i + 0.5) / (len(pts) - 1)               # 0 at the nose, 1 at the mouth
            d.line([pts[i], pts[i + 1]], fill=int(255 * strength_at(t)), width=width)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(blur)), dtype=np.float64) / 255.0
_FOLD = _smile(3, 1.5, lambda t: 0.35 + 0.65 * np.sin(np.pi * min(1, t * 0.85 + 0.1)))
D *= 1 - SMILE * np.clip(_FOLD * 1.6, 0, 1)
def _ticks(d):
    for pts in (_TICK_L, _TICK_R): d.line(pts, fill=200, width=2, joint="curve")
D *= 1 - 0.8 * SMILE * _mask(_ticks, 1.0)
# lips: a slightly darker rim around the lips, a very slight shadow just under the lower lip, and a very slight one in the
# dip above the chin. All three are gentle (strength = how many stars are taken away along them: 0 = none, 1 = all).
LIP_EDGE, LIP_UNDER, CHIN_DIP = 0.30, 0.20, 0.14
def _lip_rim(d):
    d.line([(590,586),(606,582),(626,578),(650,577),(674,578),(694,582),(710,586)], fill=255, width=3, joint="curve")   # top edge
    d.line([(590,586),(600,597),(616,606),(634,611),(650,612),(666,611),(684,606),(700,597),(710,586)], fill=255, width=3, joint="curve")   # bottom edge
D *= 1 - LIP_EDGE * np.clip(_mask(_lip_rim, 1.4) * 1.5, 0, 1)
D *= 1 - LIP_UNDER * _mask(lambda d: d.ellipse([614,613,686,623], fill=255), 3.0)
D *= 1 - CHIN_DIP * _mask(lambda d: d.ellipse([618,624,682,640], fill=255), 5.0)
D *= A > 0.05

yy, xx = np.nonzero(D > 0.004)
w = D[yy, xx]
pix = np.column_stack([xx + 0.5, yy + 0.5])
if N == 0: N = int(DENSITY * w.sum())
idx = rng.choice(len(w), size=N, p=w / w.sum())
pts = pix[idx] + rng.uniform(-0.5, 0.5, size=(N, 2))
wl = w ** 2
for it in range(LLOYD_ITERS):
    owner = cKDTree(pts).query(pix, workers=-1)[1]
    sw = np.bincount(owner, wl, minlength=N)
    sx = np.bincount(owner, wl * pix[:, 0], minlength=N)
    sy = np.bincount(owner, wl * pix[:, 1], minlength=N)
    ok = sw > 0
    pts[ok, 0] = sx[ok] / sw[ok]; pts[ok, 1] = sy[ok] / sw[ok]
pts[:, 0] = np.clip(pts[:, 0], 0, W - 1e-3); pts[:, 1] = np.clip(pts[:, 1], 0, H - 1e-3)

xi = pts[:, 0].astype(int); yi = pts[:, 1].astype(int)
tone = T[yi, xi]
# steady brightness (density carries the picture); a little jitter keeps it starry
gray = np.clip(126 + 56 * tone + rng.normal(0, 9, N), 0, 255).astype(np.uint8)
q = rng.random(N)
size = np.where(q < 0.01 + 0.012 * tone, 2, np.where(q < 0.22 + 0.05 * tone, 1, 0)).astype(np.uint8)

order = rng.permutation(N)
pts, gray, size = pts[order], gray[order], size[order]
X = np.round(pts[:, 0] / W * 65535).astype("<u2"); Y = np.round(pts[:, 1] / H * 65535).astype("<u2")
with open(OUT, "wb") as f:
    f.write(struct.pack("<I", N)); f.write(X.tobytes()); f.write(Y.tobytes()); f.write(gray.tobytes()); f.write(size.tobytes())
print("wrote", OUT, N, "dots", 4 + N * 6, "bytes")
