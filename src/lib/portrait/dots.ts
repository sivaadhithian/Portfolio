/**
 * The homepage portrait is a collection of star-like dots (public/portrait-dots.bin, made from
 * portrait.webp by scripts/make-dot-portrait.py). This file loads it and is shared by the
 * portrait component, the galaxy intro and the page morph, so all three use the SAME dots.
 */

export interface PortraitDots {
  count: number;
  x: Uint16Array; // 0..65535 across the picture width
  y: Uint16Array; // 0..65535 across the picture height
  gray: Uint8Array; // dot brightness
  size: Uint8Array; // 0 small, 1 medium, 2 large
}

/** Width / height of portrait.webp. The portrait box keeps this shape. */
export const PORTRAIT_W = 1270;
export const PORTRAIT_H = 1239;

/** Dots are stored in random order, so a prefix of them is an evenly thinned portrait. */
const FULL_AREA = 920 * 900; // on-screen area (px^2) at which every dot is shown
const MIN_SHARE = 0.2;

/**
 * Phones, tablets and weak computers show only this share of the dots (about 107,900 -> 23,700; it was 92,800 -> 20,400 before the portrait got more stars; the old low-end count was 42,000
 * before), so the galaxy intro and the page morph stay smooth there. Desktops show every dot.
 */
const LOW_END_SHARE = 0.22;

let lowEnd: boolean | null = null;
/** A touch device (phone, tablet), or a computer with 4 or fewer cores or 4 GB or less of memory. Decided once. */
export function isLowEndDevice(): boolean {
  if (lowEnd !== null) return lowEnd;
  if (typeof window === "undefined") return false; // never cached on the server
  const nav = navigator as Navigator & { deviceMemory?: number }; // deviceMemory: Chrome only, in GB (max 8)
  lowEnd = window.matchMedia("(pointer: coarse)").matches || (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
  return lowEnd;
}

export function dotCountFor(total: number, cssWidth: number, cssHeight: number): number {
  const share = Math.min(1, Math.max(MIN_SHARE, (cssWidth * cssHeight) / FULL_AREA)) * (isLowEndDevice() ? LOW_END_SHARE : 1);
  return Math.round(total * share);
}

/**
 * How the dots are drawn. Calibrated against portrait-preview-phase38.png (the reference render, 1270 x 1239 px):
 * at that size the radii are DOT_RADIUS * 1.10 px and every dot is drawn at DOT_GAIN of its stored brightness,
 * which reproduces the reference's overall tone (mean brightness 20.1 vs 20.2) and dot size.
 * The radius scales with the portrait's height, so the portrait looks the same at every size.
 */
export const DOT_RADIUS = [0.5, 0.7, 0.95] as const;
export const DOT_GAIN = 0.85;
export const dotScale = (cssHeight: number) => Math.min(1.6, Math.max(0.55, cssHeight / 1126)); // 1126 = 1239 / 1.10

let loaded: PortraitDots | null = null;
let pending: Promise<PortraitDots | null> | null = null;

/** Already-loaded dots, or null while they are still loading. */
export function getPortraitDots(): PortraitDots | null {
  return loaded;
}

/** Loads the dots once (later calls share the result). Resolves to null if the file is missing. */
export function loadPortraitDots(): Promise<PortraitDots | null> {
  if (loaded) return Promise.resolve(loaded);
  pending ??= fetch("/portrait-dots.bin")
    .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error(String(res.status)))))
    .then((buf) => {
      const n = new DataView(buf).getUint32(0, true);
      if (buf.byteLength < 4 + n * 6) throw new Error("portrait-dots.bin is incomplete");
      loaded = {
        count: n,
        x: new Uint16Array(buf, 4, n),
        y: new Uint16Array(buf, 4 + 2 * n, n),
        gray: new Uint8Array(buf, 4 + 4 * n, n),
        size: new Uint8Array(buf, 4 + 5 * n, n),
      };
      return loaded;
    })
    .catch(() => {
      pending = null; // allow a retry next time
      return null;
    });
  return pending;
}

/** [x, y, r, g, b, big (0|1), hold (1)] in screen pixels, used by the intro and the page morph. */
export type DotTarget = [number, number, number, number, number, number, number];

/**
 * The portrait's dots as flight targets for a box on screen. `hold` = 1 tells the intro these
 * particles stay put (they are the portrait) instead of fading away with the rest.
 */
export function portraitTargets(
  dots: PortraitDots,
  box: { left: number; top: number; width: number; height: number },
  viewW: number,
  viewH: number,
): DotTarget[] {
  const out: DotTarget[] = [];
  const n = dotCountFor(dots.count, box.width, box.height);
  for (let i = 0; i < n; i++) {
    const px = box.left + (dots.x[i] / 65535) * box.width;
    const py = box.top + (dots.y[i] / 65535) * box.height;
    if (px < 0 || py < 0 || px >= viewW || py >= viewH) continue;
    const v = Math.round(dots.gray[i] * DOT_GAIN);
    out.push([px | 0, py | 0, v, v, Math.min(255, Math.round(v * 1.03)), dots.size[i] >= 1 ? 1 : 0, 1]);
  }
  return out;
}
