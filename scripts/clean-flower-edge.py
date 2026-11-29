"""
Gives the flower portrait a perfect outline.

The flower picture (public/portrait-flowers.webp) is a mosaic of flowers, so its edge is bumpy (flowers stick out
past the real outline by up to ~20px) and hard-edged (no smoothing). Your clean cut-out (public/portrait.webp) already
has the exact, smooth outline. This script takes the flower colours and puts them inside THAT outline:

  - everything outside the clean outline is cut away (the bumps),
  - the edge gets a thin soft (anti-aliased) fall-off, so no stair-steps,
  - where the clean outline reaches a little past the flowers, the colour is filled in from the nearest flowers.

Run it after you replace public/portrait-flowers.webp with a new render (needs: pip install pillow numpy):

    python scripts/clean-flower-edge.py

It overwrites public/portrait-flowers.webp. (Running it twice is harmless.) The flower picture and portrait.webp must
have the same framing, as before (the flower one may be larger, e.g. 2x).
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

PUBLIC = Path(__file__).resolve().parent.parent / "public"
FLOWERS = PUBLIC / "portrait-flowers.webp"
CLEAN = PUBLIC / "portrait.webp"

EDGE_SMOOTH = 1.4   # blur (px, at the flower picture's size) that removes the little steps of the outline
EDGE_SHARP = 3.0    # how crisp the edge becomes afterwards (higher = thinner soft edge)
FILL_RADIUS = 10    # px: how far colour is borrowed from the nearest flowers where the outline goes past them
QUALITY = 92        # webp quality of the result


def box_blur(a: np.ndarray, r: int) -> np.ndarray:
    """Average over a (2r+1) box, along both axes (three passes of this look like a gaussian). Needs only numpy."""
    for axis in (0, 1):
        pad = [(0, 0)] * a.ndim
        pad[axis] = (r + 1, r)
        c = np.cumsum(np.pad(a, pad, mode="edge"), axis=axis, dtype=np.float64)
        hi = np.take(c, range(2 * r + 1, c.shape[axis]), axis=axis)
        lo = np.take(c, range(0, c.shape[axis] - 2 * r - 1), axis=axis)
        a = (hi - lo) / (2 * r + 1)
    return a


def main() -> None:
    fl = Image.open(FLOWERS).convert("RGBA")
    w, h = fl.size
    clean = Image.open(CLEAN).convert("RGBA").getchannel("A").resize((w, h), Image.LANCZOS)

    # 1) the smooth outline: the clean silhouette, steps removed, then made crisp again with a ~1px soft edge
    soft = np.asarray(clean.filter(ImageFilter.GaussianBlur(EDGE_SMOOTH)), dtype=np.float32)
    alpha = np.clip((soft - 127.5) * EDGE_SHARP + 127.5, 0, 255)

    # 2) the colours: the flowers' own colours, and for pixels the flowers do not cover, the average of the nearest flowers
    rgba = np.asarray(fl, dtype=np.float32)
    covered = (rgba[..., 3] > 127).astype(np.float32)
    premult = rgba[..., :3] * covered[..., None]
    blur = lambda a: box_blur(box_blur(box_blur(a, FILL_RADIUS // 2), FILL_RADIUS // 2), FILL_RADIUS // 2)
    weight = np.maximum(blur(covered), 1e-4)
    fill = np.stack([blur(premult[..., c]) for c in range(3)], axis=-1) / weight[..., None]
    rgb = np.where(covered[..., None] > 0, rgba[..., :3], fill)

    out = np.dstack([np.clip(rgb, 0, 255), alpha]).astype(np.uint8)
    Image.fromarray(out, "RGBA").save(FLOWERS, "WEBP", quality=QUALITY, method=6, alpha_quality=100)
    print(f"wrote {FLOWERS.name}: {w}x{h}, {FLOWERS.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
