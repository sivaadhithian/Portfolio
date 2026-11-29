/**
 * Page morph. The stars of the page you are leaving loosen and drift a little, then flow (in
 * neighbourhoods, left to right, with a touch of randomness) into the next page. There is NO galaxy
 * in between: the galaxy is only the very first intro. All timings are here.
 *
 * Same logic in both themes; only the look differs: "stars" are the white-grey dots of the dark
 * theme, "flowers" are many tiny coloured flowers for the light theme. Flowers take their colour from
 * the picture they form (the flower portrait keeps its real colours) or, for text and boxes, from
 * PETALS below. They start small and bloom to full size as they land.
 */
import { isLowEndDevice } from "@/lib/portrait/dots";
import type { Target } from "./sample";

export type MorphStyle = "stars" | "flowers";

/** Seconds (time starts at the click). The old page loosens for at least this long. */
const MIN_DISMANTLE = 0.8;
/** Flights start over this window, sweeping left to right with a little randomness. */
const SPREAD = 0.8;
/** Each flight takes between FLIGHT_MIN and FLIGHT_MIN + FLIGHT_VAR seconds. */
const FLIGHT_MIN = 1.4;
const FLIGHT_VAR = 0.4;
/** Seconds after the flights are scheduled when the real page starts fading in underneath. */
const REVEAL_AT = 1.9;
/** The dots then dissolve over the visible page and are gone. */
const FADE_START = 2.5;
const FADE_LEN = 0.9;

/**
 * Timing of the two looks. The stars' timing is the original one. Flowers get their own: every flower must
 * have LANDED before the real page starts to show through (latest landing = spread + flightMin + flightVar),
 * otherwise flowers are still flying onto text that is already visible and the overlap looks off.
 */
const STAR_TIMING = { spread: SPREAD, flightMin: FLIGHT_MIN, flightVar: FLIGHT_VAR, revealAt: REVEAL_AT, fadeStart: FADE_START };
const FLOWER_TIMING = { spread: 0.7, flightMin: 1.2, flightVar: 0.4, revealAt: 2.35, fadeStart: 2.95 };

/** Petal colours for flowers that form text and boxes (light theme) [r, g, b]. Soft, slightly dusty tones, not neon. */
const PETALS: ReadonlyArray<readonly [number, number, number]> = [
  [214, 122, 142], // dusty rose
  [226, 150, 116], // peach
  [224, 190, 108], // soft gold
  [152, 132, 204], // lavender
  [190, 116, 164], // mauve
  [220, 128, 112], // soft coral
  [238, 214, 168], // cream
  [176, 150, 210], // lilac
];
/** Flower size in px: tiny for text and boxes (so they match the letters), a bit larger for pictures (the portrait). */
const SIZE_SMALL = 3;
const SIZE_BIG = 5;
/**
 * How many stars (particles) carry a page in the dark theme: one per `px` screen pixels, at most `cap`. The portrait alone
 * is up to about 107,900 dots, more than the cap below, so the morph carries an evenly thinned copy of it plus the text; phones and weak computers keep the lighter
 * budget the site had before (see isLowEndDevice).
 */
const STARS_FULL = { cap: 70000, px: 26 };
const STARS_LOW = { cap: 34000, px: 36 };

/** At most this many flowers (each is a sprite, much heavier than a 1px star). */
const MAX_FLOWERS = 20000;

export interface MorphHooks {
  onReveal: () => void;
  onDone: () => void;
}
export interface MorphHandle {
  /** Give the engine the new page's points; the stars start flying into it. */
  formTo: (targets: Target[]) => void;
  /** The new page never became ready: fade everything out and show the page. */
  abort: () => void;
  destroy: () => void;
}

interface P {
  sx: number; sy: number; sc: number; hasSrc: boolean; // start: a point of the old page (or a random spot) + brightness
  vx: number; vy: number; d1: number; u1: number; // how it loosens, and when
  f1: number; f2: number; q1: number; q2: number; ax: number; ay: number; // small wobble
  big: boolean;
  fx: number; fy: number; tx: number; ty: number; tc: number; hasT: boolean; // flight to the new page
  d2: number; u2: number; am: number;
  // flowers only: colour at the start / at the end, size at the start / at the end, petal turn
  sr: number; sg: number; sb: number; tr: number; tg: number; tb: number; ss: number; ts: number; pc: number; v: number;
}

const rnd = Math.random;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ez = (p: number) => p * p * p * (p * (p * 6 - 15) + 10); // smootherstep: slow start, slow end

/** Position along a Hilbert curve: points close together on screen get close numbers. */
function hilbert(px: number, py: number, W: number, H: number): number {
  const n = 1024;
  let x = Math.min(n - 1, Math.max(0, Math.floor((px / W) * (n - 1))));
  let y = Math.min(n - 1, Math.max(0, Math.floor((py / H) * (n - 1))));
  let d = 0;
  for (let s = n >> 1; s > 0; s >>= 1) {
    const rx = (x & s) > 0 ? 1 : 0;
    const ry = (y & s) > 0 ? 1 : 0;
    d += s * s * ((3 * rx) ^ ry);
    if (ry === 0) {
      if (rx === 1) {
        x = n - 1 - x;
        y = n - 1 - y;
      }
      const t = x; // swap (a plain temp, no throwaway array: this runs ~100,000 times)
      x = y;
      y = t;
    }
  }
  return d;
}

/** Room for a point's number in the packed sort key below (more points than this use the plain sort). */
const INDEX_RANGE = 2 ** 22;

/**
 * Sort by Hilbert order, then keep at most `max` points, evenly spread.
 * Runs twice per morph on up to ~100,000 points, so the sort is done on a typed array: each point's Hilbert position and
 * its number are packed into one value (position * INDEX_RANGE + number), which the browser sorts natively and much faster
 * than ~100,000 small arrays with a compare function. Points at the same position stay in their original order, exactly
 * as before, so the result is identical.
 */
function orderAndThin(points: Target[], max: number, W: number, H: number): Target[] {
  const n = points.length;
  let sorted: Target[];
  if (n < INDEX_RANGE) {
    const packed = new Float64Array(n);
    for (let i = 0; i < n; i++) packed[i] = hilbert(points[i][0], points[i][1], W, H) * INDEX_RANGE + i;
    packed.sort();
    sorted = new Array<Target>(n);
    for (let i = 0; i < n; i++) sorted[i] = points[packed[i] % INDEX_RANGE];
  } else {
    const keyed = points.map((p) => [hilbert(p[0], p[1], W, H), p] as const);
    keyed.sort((a, b) => a[0] - b[0]);
    sorted = keyed.map((k) => k[1]);
  }
  if (sorted.length <= max) return sorted;
  return Array.from({ length: max }, (_, i) => sorted[Math.floor((i * sorted.length) / max)]);
}

/** A smooth "wind": nearby stars get nearly the same push, so they move together. */
const wind = (x: number, y: number, k: number): [number, number] => [
  Math.sin(y * 0.012 + k) * 34 + Math.sin(x * 0.006 + k * 1.7) * 22,
  Math.cos(x * 0.01 + k * 0.6) * 34 + Math.sin(y * 0.007 + k * 2.1) * 22,
];

/** Pre-drawn flowers: one small canvas per (size, colour, turn), made when first needed and reused. */
function makeSprites() {
  const cache = new Map<number, HTMLCanvasElement>();
  return {
    get(size: number, r: number, g: number, b: number, v: number): HTMLCanvasElement {
      const qr = r >> 4;
      const qg = g >> 4;
      const qb = b >> 4;
      const key = (((size * 16 + qr) * 16 + qg) * 16 + qb) * 2 + v;
      const hit = cache.get(key);
      if (hit) return hit;
      const d = size + 2;
      const cv = document.createElement("canvas");
      cv.width = cv.height = d;
      const g2 = cv.getContext("2d");
      if (g2) {
        const c = d / 2;
        const cr = Math.min(255, qr * 16 + 8);
        const cg = Math.min(255, qg * 16 + 8);
        const cb = Math.min(255, qb * 16 + 8);
        g2.fillStyle = `rgb(${cr},${cg},${cb})`;
        const pr = size * 0.28;
        const dist = size * 0.27;
        for (let k = 0; k < 5; k++) {
          const a = v * 0.63 + (k * Math.PI * 2) / 5;
          g2.beginPath();
          g2.arc(c + Math.cos(a) * dist, c + Math.sin(a) * dist, pr, 0, Math.PI * 2);
          g2.fill();
        }
        // a small, soft centre (a paler tint of the petal colour); too tiny to draw on the smallest flowers
        if (size >= 4) {
          g2.fillStyle = `rgb(${Math.round(cr + (255 - cr) * 0.55)},${Math.round(cg + (255 - cg) * 0.5)},${Math.round(cb + (255 - cb) * 0.3)})`;
          g2.beginPath();
          g2.arc(c, c, size * 0.15, 0, Math.PI * 2);
          g2.fill();
        }
      }
      cache.set(key, cv);
      return cv;
    },
    clear: () => cache.clear(),
  };
}

export function createMorph(
  canvas: HTMLCanvasElement,
  oldTargets: Target[],
  hooks: MorphHooks,
  style: MorphStyle = "stars",
): MorphHandle {
  const flowers = style === "flowers";
  const T = flowers ? FLOWER_TIMING : STAR_TIMING;
  const px = canvas.getContext("2d");
  const W = (canvas.width = window.innerWidth);
  const H = (canvas.height = window.innerHeight);
  if (!px) {
    hooks.onReveal();
    hooks.onDone();
    return { formTo: () => undefined, abort: () => undefined, destroy: () => undefined };
  }
  // stars are written pixel by pixel; flowers are drawn as little pictures
  const img = flowers ? null : px.createImageData(W, H);
  const u32 = img ? new Uint32Array(img.data.buffer) : new Uint32Array(0);
  const sprites = makeSprites();

  // ---- one particle per point of the old page (kept in Hilbert order so neighbours stay neighbours)
  const stars = isLowEndDevice() ? STARS_LOW : STARS_FULL;
  const N = flowers ? Math.min(MAX_FLOWERS, Math.floor((W * H) / 50)) : Math.min(stars.cap, Math.floor((W * H) / stars.px));
  const src = orderAndThin(oldTargets, N, W, H);
  const A = src.length; // particles that start as part of the old page
  const cx = W / 2;
  const cy = H / 2;
  const P: P[] = Array.from({ length: N }, (_, i) => {
    const s = i < A ? src[i] : undefined;
    // An extra star (the old page has fewer points than the new one) never starts at a random spot on the page: it
    // waits, invisible, on top of an existing star and only shows once it is flying (see the frame loop below).
    const host = !s && A > 0 ? src[(rnd() * A) | 0] : undefined;
    const sx = s ? s[0] : host ? host[0] : rnd() * W;
    const sy = s ? s[1] : host ? host[1] : rnd() * H;
    const dx = sx - cx;
    const dy = sy - cy;
    const L = Math.hypot(dx, dy) || 1;
    const w = wind(sx, sy, 0);
    const push = 8 + rnd() * 26;
    const pc = (rnd() * PETALS.length) | 0; // this flower's own petal colour
    const own = PETALS[pc];
    const sc3 = s && s[5] !== undefined ? [s[5], s[6] ?? 0, s[7] ?? 0] : own; // colour of the old page's picture, else a petal colour
    return {
      sx, sy, sc: s ? s[2] : 190, hasSrc: !!s,
      sr: sc3[0], sg: sc3[1], sb: sc3[2], tr: 0, tg: 0, tb: 0, ss: s && s[8] ? SIZE_BIG : SIZE_SMALL, ts: SIZE_SMALL, pc, v: rnd() < 0.5 ? 0 : 1,
      vx: w[0] + (dx / L) * push + (rnd() - 0.5) * 10, vy: w[1] + (dy / L) * push + (rnd() - 0.5) * 10,
      d1: rnd() * 0.3, u1: 0.6 + rnd() * 0.4,
      f1: 0.6 + rnd() * 1.0, f2: 0.6 + rnd() * 1.0, q1: rnd() * 6.28, q2: rnd() * 6.28, ax: 2 + rnd() * 5, ay: 2 + rnd() * 5,
      big: rnd() < 0.03,
      fx: 0, fy: 0, tx: 0, ty: 0, tc: 255, hasT: false, d2: Infinity, u2: 1.6, am: 0,
    };
  });

  // ---- state
  let formed = false;
  let pending: Target[] | null = null;
  let aborted = false;
  let revealed = false;
  let Tf = 0; // time (s) when the flights were scheduled
  const T0 = performance.now();
  let raf = 0;
  let destroyed = false;

  /** Where a star hovers while it loosens (before it starts its flight). */
  function drift(p: P, t: number, out: [number, number]) {
    const e = ez(cl((t - p.d1) / p.u1));
    out[0] = p.sx + p.vx * e + Math.sin(t * p.f1 + p.q1) * p.ax * e;
    out[1] = p.sy + p.vy * e + Math.cos(t * p.f2 + p.q2) * p.ay * e;
  }

  function schedule(t: number) {
    const tg = aborted ? [] : orderAndThin(pending ?? [], N, W, H);
    const Mn = tg.length;
    // Rank-matching: the i-th star of the old page (in curve order) flies to the matching spot of the
    // new page, so neighbouring stars travel together instead of crossing.
    const assigned: Array<Target | undefined> = new Array(N).fill(undefined);
    if (Mn >= A) {
      const used = new Set<number>();
      for (let k = 0; k < A; k++) {
        const j = Math.floor((k * Mn) / Math.max(A, 1));
        assigned[k] = tg[j];
        used.add(j);
      }
      let q = A;
      for (let j = 0; j < Mn && q < N; j++) if (!used.has(j)) assigned[q++] = tg[j]; // extra stars for the rest
    } else {
      for (let j = 0; j < Mn; j++) assigned[Math.floor((j * A) / Mn)] = tg[j];
    }

    const o: [number, number] = [0, 0];
    P.forEach((p, i) => {
      const wave = cl(p.sx / W); // flights start sweeping from left to right...
      p.d2 = t + (aborted ? rnd() * 0.2 : (wave * 0.7 + rnd() * 0.3) * T.spread); // ...with some randomness
      p.u2 = aborted ? 0.8 : T.flightMin + rnd() * T.flightVar;
      drift(p, p.d2, o);
      p.fx = o[0];
      p.fy = o[1];
      p.am = Math.sin(p.fx * 0.008 + p.fy * 0.006) * 70; // neighbours curve the same way
      const target = assigned[i];
      p.hasT = !!target;
      if (target) {
        p.tx = target[0];
        p.ty = target[1];
        p.tc = target[2];
        if (target[5] !== undefined) {
          p.tr = target[5];
          p.tg = target[6] ?? 0;
          p.tb = target[7] ?? 0;
        } else {
          const own = PETALS[(p.pc + 3) % PETALS.length]; // text and boxes: a petal colour
          p.tr = own[0];
          p.tg = own[1];
          p.tb = own[2];
        }
        p.ts = target[8] ? SIZE_BIG : SIZE_SMALL;
      }
    });
    formed = true;
    Tf = t;
    pending = null;
  }

  function put(x: number, y: number, r: number, g: number, b: number, a: number) {
    x |= 0;
    y |= 0;
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    u32[y * W + x] = ((a > 255 ? 255 : a) << 24) | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0);
  }

  function frame(now: number) {
    if (destroyed) return;
    const t = (now - T0) / 1000;
    if (!formed && (pending || aborted) && (aborted || t >= MIN_DISMANTLE)) schedule(t);
    if (flowers) px!.clearRect(0, 0, W, H);
    else u32.fill(0);
    const o: [number, number] = [0, 0];
    const since = formed ? t - Tf : 0;

    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      let x: number;
      let y: number;
      let c: number;
      let al = 1;
      let br = 1;
      let fr = p.sr; // flowers: colour and size right now
      let fg = p.sg;
      let fb = p.sb;
      let fs = p.ss;

      const flying = formed && t >= p.d2;
      if (!flying) {
        drift(p, t, o);
        x = o[0];
        y = o[1];
        const e = ez(cl((t - p.d1) / p.u1));
        c = p.sc;
        al = p.hasSrc ? 1 : 0; // extra stars stay invisible until their flight starts: nothing pops up out of nowhere
        br = 1 - 0.15 * e;
      } else if (!p.hasT) {
        drift(p, t, o); // no place in the new page: keep drifting and fade away
        x = o[0];
        y = o[1];
        c = p.sc;
        al = p.hasSrc ? 1 - cl((t - p.d2) / (p.u2 * 0.9)) : 0;
        br = 0.85;
      } else {
        const e = ez(cl((t - p.d2) / p.u2));
        const dx = p.tx - p.fx;
        const dy = p.ty - p.fy;
        const L = Math.hypot(dx, dy) || 1;
        const sw = Math.sin(Math.PI * e) * p.am; // gentle shared curve
        const mid = Math.sin(Math.PI * e);
        const wob = mid * 5;
        x = p.fx + dx * e - (dy / L) * sw + Math.sin(t * p.f1 + p.q1) * wob;
        y = p.fy + dy * e + (dx / L) * sw + Math.cos(t * p.f2 + p.q2) * wob;
        c = p.sc + (p.tc - p.sc) * e;
        fr = p.sr + (p.tr - p.sr) * e;
        fg = p.sg + (p.tg - p.sg) * e;
        fb = p.sb + (p.tb - p.sb) * e;
        fs = (p.ss + (p.ts - p.ss) * e) * (0.78 + 0.22 * e); // small in flight, blooming as it lands
        br = 0.9 + 0.25 * Math.sin(Math.PI * e);
        if (e >= 1) {
          x += Math.sin(t * 2.2 + i) * 0.3;
          y += Math.cos(t * 2.4 + i * 2) * 0.3;
          br = 1;
        }
        al = 1 - cl((since - T.fadeStart) / FADE_LEN);
        if (!p.hasSrc) al *= ez(cl(e / 0.5)); // an extra star fades in while it travels, never switching on in place
      }

      const a = al * br * 255;
      if (a < 2) continue;
      if (flowers) {
        const spr = sprites.get(Math.max(2, Math.min(9, Math.round(fs))), fr, fg, fb, p.v);
        px!.globalAlpha = cl(al * br);
        px!.drawImage(spr, Math.round(x - spr.width / 2), Math.round(y - spr.height / 2));
        continue;
      }
      const r = c;
      const g = c;
      const b = Math.min(255, c * 1.04);
      put(x, y, r, g, b, a);
      if (p.big) {
        put(x + 1, y, r, g, b, a * 0.7);
        put(x, y + 1, r, g, b, a * 0.7);
      }
    }
    if (flowers) px!.globalAlpha = 1;
    if (img) px!.putImageData(img, 0, 0);

    if (formed) {
      if (!revealed && since >= (aborted ? 0 : T.revealAt)) {
        revealed = true;
        hooks.onReveal();
      }
      if (since >= (aborted ? 1.1 : T.fadeStart + FADE_LEN)) {
        px!.clearRect(0, 0, W, H);
        hooks.onDone();
        return;
      }
    }
    raf = requestAnimationFrame(frame);
  }
  frame(performance.now()); // draw the first frame right away so there is no blank flash

  return {
    formTo(targets) {
      if (!formed && !aborted) pending = targets;
    },
    abort() {
      if (!formed) aborted = true;
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      sprites.clear();
    },
  };
}
