/**
 * Reads what is currently visible on screen (text, borders, light buttons, images) and turns it into
 * a cloud of target points [x, y, r, g, b]. Works on any page without special markup; the page
 * morph (engine.ts) uses it to make stars form the page you are going to.
 */
import { getPortraitDots, isLowEndDevice, portraitTargets } from "@/lib/portrait/dots";

/**
 * [x, y, r, g, b] and, for the light theme's coloured dots only, an optional own colour [fr, fg, fb] and a "big" flag (1 = part
 * of a picture, so a slightly fuller dot). Without own colour a dot takes a palette colour.
 */
export type Target = [number, number, number, number, number, number?, number?, number?, number?];

const colorCache = new Map<string, [number, number, number, number]>();
let probe: CanvasRenderingContext2D | null = null;

/** Any CSS color string (rgb, hex, color-mix, oklab...) -> [r, g, b, alpha 0..1]. */
function rgba(css: string): [number, number, number, number] {
  const hit = colorCache.get(css);
  if (hit) return hit;
  if (!probe) probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  let out: [number, number, number, number] = [0, 0, 0, 0];
  if (probe) {
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = "#000";
    probe.fillStyle = css;
    probe.fillRect(0, 0, 1, 1);
    const d = probe.getImageData(0, 0, 1, 1).data;
    out = [d[0], d[1], d[2], d[3] / 255];
  }
  colorCache.set(css, out);
  return out;
}

const gray = (v: number) => `rgb(${v},${v},${v})`;
const MAX_WORDS = 1600;

export function sampleScene(roots: ReadonlyArray<HTMLElement | null>, W: number, H: number): Target[] {
  const off = document.createElement("canvas");
  off.width = W;
  off.height = H;
  const c = off.getContext("2d", { willReadFrequently: true });
  if (!c) return [];
  c.textBaseline = "middle";
  // Light theme: the page is dark ink on a bright sky, so "bright" and "dark" swap meaning here.
  const light = document.documentElement.dataset.theme === "light";
  const lumOf = (rgb: ArrayLike<number>) => {
    const v = (rgb[0] + rgb[1] + rgb[2]) / 3;
    return light ? 255 - v : v;
  };

  const inView = (r: { width: number; height: number; left: number; right: number; top: number; bottom: number }) =>
    r.width >= 2 && r.height >= 2 && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W;
  const images: HTMLImageElement[] = [];
  let words = 0;

  for (const root of roots) {
    if (!root) continue;

    // 1) boxes: borders and light fills
    for (const el of root.querySelectorAll<HTMLElement>("*")) {
      if (el instanceof SVGElement) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.2) continue;
      const r = el.getBoundingClientRect();
      if (!inView(r)) continue;
      if (el instanceof HTMLImageElement) {
        images.push(el);
        continue;
      }
      if (el instanceof HTMLCanvasElement || el instanceof HTMLVideoElement) continue;
      if (r.width >= W * 0.98 && r.height >= H * 0.9) continue; // page-sized wrappers

      const radiusRaw = cs.borderTopLeftRadius;
      const radius = Math.min(
        radiusRaw.includes("%") ? Math.min(r.width, r.height) / 2 : parseFloat(radiusRaw) || 0,
        r.width / 2,
        r.height / 2,
      );

      const bg = rgba(cs.backgroundColor);
      if (bg[3] > 0.85 && lumOf(bg) > 190) {
        c.fillStyle = "#fff";
        c.beginPath();
        c.roundRect(r.left, r.top, r.width, r.height, radius);
        c.fill();
      }

      const w = [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth].map(parseFloat);
      const colors = [cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor].map(rgba);
      const level = (a: number) => Math.min(255, Math.round(90 + a * 520)); // fainter border -> dimmer dots
      if (w.every((x) => x >= 1) && colors[0][3] >= 0.08) {
        c.strokeStyle = gray(level(colors[0][3]));
        c.lineWidth = 1.6;
        c.beginPath();
        c.roundRect(r.left + 0.8, r.top + 0.8, r.width - 1.6, r.height - 1.6, Math.max(0, radius - 0.8));
        c.stroke();
      } else {
        const sides: Array<[number, number, number, number]> = [
          [r.left, r.top, r.width, 1.6], // top
          [r.right - 1.6, r.top, 1.6, r.height], // right
          [r.left, r.bottom - 1.6, r.width, 1.6], // bottom
          [r.left, r.top, 1.6, r.height], // left
        ];
        sides.forEach((s, i) => {
          if (w[i] >= 1 && colors[i][3] >= 0.08) {
            c.fillStyle = gray(level(colors[i][3]));
            c.fillRect(s[0], s[1], s[2], s[3]);
          }
        });
      }
    }

    // 2) text, word by word, in the real font, size, colour and position
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (/\S/.test(n.nodeValue ?? "") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
    });
    const range = document.createRange();
    let node: Node | null;
    while ((node = walker.nextNode()) && words < MAX_WORDS) {
      const parent = node.parentElement;
      if (!parent || parent instanceof SVGElement) continue;
      if (["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA"].includes(parent.tagName)) continue;
      const cs = getComputedStyle(parent);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.1) continue;

      c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      c.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
      // Put the baseline where the browser puts it: the word's box starts at the font's ascent above it.
      // (Centring the text with "middle" is only right for small text; big headings came out ~4px too high.)
      const ascent = c.measureText("Hg").fontBoundingBoxAscent;
      const col = rgba(cs.color);
      const lum = lumOf(col);
      if (col[3] > 0.5 && lum < 70) c.fillStyle = "#000"; // dark text on a light button: carve it out
      else if (col[3] < 0.1) c.fillStyle = gray(235); // gradient text (transparent colour)
      else c.fillStyle = gray(Math.max(110, Math.round(lum * Math.max(col[3], 0.6))));
      const upper = cs.textTransform === "uppercase";

      const text = node.nodeValue ?? "";
      for (const m of text.matchAll(/\S+/g)) {
        range.setStart(node, m.index);
        range.setEnd(node, m.index + m[0].length);
        const r = range.getClientRects()[0];
        if (!r || !inView(r)) continue;
        if (typeof ascent === "number" && ascent > 0) {
          c.textBaseline = "alphabetic";
          c.fillText(upper ? m[0].toUpperCase() : m[0], r.left, r.top + ascent);
        } else {
          c.textBaseline = "middle"; // older browsers without font metrics
          c.fillText(upper ? m[0].toUpperCase() : m[0], r.left, r.top + r.height / 2 + 1);
        }
        words++;
      }
    }
  }

  const targets: Target[] = [];
  let d = c.getImageData(0, 0, W, H).data;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const k = (y * W + x) * 4;
      if (d[k + 3] > 110 && d[k] > 40) targets.push([x, y, d[k], d[k], d[k]]);
    }
  }

  // 3) images: brighter areas get more points (like a halftone). Light theme (coloured dots): the picture's
  // own colours, evenly spread; a little sparser than the dark theme's stars (and sparser still on weak computers) so
  // text and boxes keep enough dots to stay readable and the page stays light to animate.
  c.clearRect(0, 0, W, H);
  for (const img of images) {
    if (!img.complete || !img.naturalWidth) continue;
    const r = img.getBoundingClientRect();
    c.clearRect(0, 0, W, H);
    try {
      c.drawImage(img, r.left, r.top, r.width, r.height);
    } catch {
      continue;
    }
    d = c.getImageData(0, 0, W, H).data;
    const x0 = Math.max(0, Math.floor(r.left));
    const x1 = Math.min(W, Math.ceil(r.right));
    const y0 = Math.max(0, Math.floor(r.top));
    const y1 = Math.min(H, Math.ceil(r.bottom));
    const isLogo = (img.currentSrc || img.src).includes("logo-sa"); // the white logo is shown as dark ink in light theme
    if (light && !isLogo) {
      const step = isLowEndDevice() ? 4 : 3;
      for (let y = y0; y < y1; y += step) {
        for (let x = x0; x < x1; x += step) {
          const jx = Math.min(W - 1, Math.max(0, Math.round(x + (Math.random() - 0.5) * step)));
          const jy = Math.min(H - 1, Math.max(0, Math.round(y + (Math.random() - 0.5) * step)));
          const k = (jy * W + jx) * 4;
          if (d[k + 3] < 128 || Math.random() > 0.85) continue;
          targets.push([jx, jy, 255, 255, 255, d[k], d[k + 1], d[k + 2], 1]);
        }
      }
      continue;
    }
    for (let y = y0; y < y1; y += 2) {
      for (let x = x0; x < x1; x += 2) {
        const k = (y * W + x) * 4;
        if (!d[k + 3]) continue;
        const v = d[k];
        if (v > 55 && Math.random() < 0.9 * (v / 255 + 0.4)) {
          if (light) targets.push([x, y, v, v, Math.min(255, v * 1.03), 11, 37, 69]); // logo: navy dots
          else targets.push([x, y, v, v, Math.min(255, v * 1.03)]);
        }
      }
    }
  }

  // 4) the homepage portrait is drawn on canvases, so it brings its own star dots
  // (light theme shows the real photo instead, which step 3 already picked up as an image)
  const dots = light ? null : getPortraitDots();
  if (dots) {
    for (const box of document.querySelectorAll<HTMLElement>("[data-dot-portrait]")) {
      if (!roots.some((root) => root?.contains(box))) continue;
      for (const t of portraitTargets(dots, box.getBoundingClientRect(), W, H)) targets.push([t[0], t[1], t[2], t[3], t[4]]);
    }
  }
  return targets;
}
