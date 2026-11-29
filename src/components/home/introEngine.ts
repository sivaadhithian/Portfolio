/**
 * Galaxy intro: a spiral of particles that, on click, morphs into the homepage
 * (text, borders, logo and portrait). Ported from the supplied portfolio_4.html.
 *
 * It samples the live DOM: elements marked
 *   [data-intro-s]        text  -> drawn as glyph particles
 *   [data-intro-b]        box   -> border (or fill with data-intro-fill)
 *   [data-intro-img]      logo  -> opaque pixels become particles
 *   [data-intro-portrait] portrait -> the portrait's own star dots (see lib/portrait/dots.ts);
 *                         these particles stay in place as the portrait instead of fading away
 */

import { getPortraitDots, loadPortraitDots, portraitTargets } from "@/lib/portrait/dots";

/** x, y, r, g, b, then (portrait dots only) big 0|1 and hold 1. */
type Target = [number, number, number, number, number, number?, number?];

interface Particle {
  ox: number; oy: number; a0: number; rad: number; w: number;
  r: number; g: number; b: number; br: number;
  tx: number; ty: number; wx: number; wy: number;
  dl: number; du: number;
  r2: number; g2: number; b2: number;
  has: boolean; big: boolean; big2: boolean; hold: boolean;
}

export interface IntroHooks {
  /** Page should start fading in (about 5s after click). */
  onReveal: () => void;
  /** Animation finished; overlay can be removed. */
  onDone: () => void;
}

/* ---- Timing of the galaxy -> page transition (seconds after the click) ----------------------
   Flight: each particle leaves the spinning galaxy after its own delay and glides to its spot.
   Reveal: the real page (text, portrait) starts fading in underneath. Its CSS fade is 3.2s long
   and starts REAL_DELAY after the reveal (see .intro-fade in globals.css and the --d values).
   Crossfade: the particles that landed on the portrait/text keep full strength until the real
   page is about 40% visible, then fade out, so nothing pops or vanishes in one frame.        */
const REVEAL = 4.6;
const REAL_DELAY = 0.45;
const REAL_FADE = 3.2;
const FADE_AT = REVEAL + REAL_DELAY + REAL_FADE * 0.4; // overlay particles start to fade
const FADE_LEN = 2.0;
const FINISH = FADE_AT + FADE_LEN + 0.4; // overlay removed (everything already invisible)

const rnd = Math.random;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ez = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;

export function createIntro(
  canvas: HTMLCanvasElement,
  hint: HTMLElement | null,
  hooks: IntroHooks,
): { destroy: () => void } {
  const px = canvas.getContext("2d");
  if (!px) {
    hooks.onReveal();
    hooks.onDone();
    return { destroy: () => undefined };
  }

  let W = 0;
  let H = 0;
  let img = new ImageData(1, 1);
  let u32 = new Uint32Array(img.data.buffer);
  let P: Particle[] = [];
  let bg: { x: number; y: number; ph: number; sp: number; f: number; b: boolean }[] = [];
  let mx = -999;
  let my = -999;
  let state: "intro" | "form" | "done" = "intro";
  let T0 = performance.now();
  let Tc = 0;
  let targets: Target[] | null = null;
  let raf = 0;
  let prepTimer = 0;
  let revealTimer = 0;
  let destroyed = false;
  const tmp: [number, number] = [0, 0];

  function size() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    img = px!.createImageData(W, H);
    u32 = new Uint32Array(img.data.buffer);
  }

  function init() {
    const N = Math.min(48000, Math.floor((W * H) / 30));
    // dense field of small twinkling stars behind the galaxy
    bg = Array.from({ length: Math.floor((W * H) / 650) }, () => ({
      x: (rnd() * W) | 0,
      y: (rnd() * H) | 0,
      ph: rnd() * 6.28,
      sp: 0.5 + rnd() * 1.8,
      f: 0.2 + rnd() * 0.55,
      b: rnd() < 0.12,
    }));
    P = [];
    for (let i = 0; i < N; i++) P.push(makeParticle(i));
  }

  function makeParticle(i: number): Particle {
    const R = Math.min(W, H) * 0.5;
    const far = rnd() < 0.14;
    const rad = far ? R * (0.6 + rnd() * 1.2) : Math.pow(rnd(), 1.7) * R;
    const arm = i % 3;
    const core = 1 - cl((rad / R) * 2.5);
    const m = rnd();
    const big = rnd() < 0.015 + core * 0.04;
    return {
      ox: gauss() * (6 + rad * 0.14),
      oy: gauss() * (6 + rad * 0.14),
      a0: arm * 2.094 + (rad / R) * 5.2 + gauss() * (0.15 + (rad / R) * 0.5),
      rad,
      w: 0.7 / (1 + rad / (R * 0.22)),
      r: 255 - (1 - core) * 90 * m,
      g: 215 - (1 - core) * 40 + core * 20,
      b: 170 + (1 - core) * 85 * m + core * 40,
      br: (0.3 + 0.7 * rnd()) * (0.55 + core * 0.6),
      big,
      big2: big,
      tx: 0, ty: 0, wx: 0, wy: 0, dl: 0, du: 0, r2: 0, g2: 0, b2: 0, has: false, hold: false,
    };
  }

  function gpos(o: Particle, t: number, out: [number, number]) {
    const k = 0.8 + 0.2 * ez(cl(t / 3.5));
    const a = o.a0 + o.w * t;
    const x = Math.cos(a) * o.rad * k;
    const y = Math.sin(a) * o.rad * 0.58 * k;
    const c = Math.cos(-0.45);
    const s = Math.sin(-0.45);
    out[0] = W / 2 + (mx > 0 ? (mx - W / 2) * 0.03 : 0) + x * c - y * s + o.ox;
    out[1] = H / 2 + (my > 0 ? (my - H / 2) * 0.03 : 0) + x * s + y * c + o.oy;
  }

  function put(x: number, y: number, r: number, g: number, b: number, a: number) {
    x |= 0;
    y |= 0;
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    a = a > 255 ? 255 : a;
    u32[y * W + x] = (a << 24) | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0);
  }

  /** Writes a pixel only if it is brighter than what is already there (overlaps never dim a star). */
  function putMax(x: number, y: number, r: number, g: number, b: number, a: number) {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const ai = (a > 255 ? 255 : a) | 0;
    const k = y * W + x;
    if (ai <= u32[k] >>> 24) return;
    u32[k] = (ai << 24) | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0);
  }

  /** Sub-pixel star: a particle between two pixels is shared between them, so motion is smooth, not steppy. */
  function plot(x: number, y: number, r: number, g: number, b: number, a: number) {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    if (fx < 0.02 && fy < 0.02) {
      putMax(x0, y0, r, g, b, a);
      return;
    }
    const k = 1.6; // keeps the star about as bright as it is at rest
    putMax(x0, y0, r, g, b, a * Math.min(1, (1 - fx) * (1 - fy) * k));
    putMax(x0 + 1, y0, r, g, b, a * Math.min(1, fx * (1 - fy) * k));
    putMax(x0, y0 + 1, r, g, b, a * Math.min(1, (1 - fx) * fy * k));
    putMax(x0 + 1, y0 + 1, r, g, b, a * Math.min(1, fx * fy * k));
  }

  function draw(now: number) {
    u32.fill(0);
    const t = (now - T0) / 1000;
    const gl = state === "intro" ? cl(t / 2.2) : 1;
    const T = (now - Tc) / 1000;
    const sf = state === "intro" ? cl(t / 1.4) : 1 - cl((T - REVEAL) / 3.4);
    const to = (Tc - T0) / 1000; // galaxy time at the moment of the click
    const fade = 1 - ez(cl((T - FADE_AT) / FADE_LEN)); // overlay particles give way to the real page
    if (sf > 0) {
      for (const s of bg) {
        const tw = 0.5 + 0.5 * Math.sin((now / 1000) * s.sp + s.ph);
        const a = s.f * (0.35 + 0.65 * tw) * sf * 230;
        put(s.x, s.y, 215, 225, 255, a);
        if (s.b) {
          put(s.x + 1, s.y, 215, 225, 255, a * 0.6);
          put(s.x, s.y + 1, 215, 225, 255, a * 0.6);
        }
      }
    }
    for (let i = 0; i < P.length; i++) {
      const o = P[i];
      let x: number;
      let y: number;
      let al = gl;
      let r = o.r;
      let g = o.g;
      let b = o.b;
      let br = o.br;
      let bw = o.big ? 1 : 0; // weight of the extra pixels that make a star "big"
      if (state === "intro") {
        gpos(o, t, tmp);
        x = tmp[0];
        y = tmp[1];
        br *= 0.85 + 0.15 * Math.sin(t * 2 + i);
      } else {
        const p = cl((T - o.dl) / o.du);
        if (p >= 1) {
          if (!o.has) continue; // flew away and faded out
          // landed: part of the page now. Text stars shimmer a little, portrait stars stay still.
          const rest = cl((T - o.dl - o.du) * 1.5);
          x = o.tx;
          y = o.ty;
          r = o.r2; g = o.g2; b = o.b2; br = 1;
          bw = o.big2 ? 1 : 0;
          if (!o.hold) {
            x += Math.sin(now / 400 + i) * 0.5 * rest;
            y += Math.cos(now / 430 + i * 2) * 0.5 * rest;
            br *= 1 - rest * 0.25 * (0.5 + 0.5 * Math.sin(now / 300 + i * 7));
          }
          al *= fade;
        } else {
          // Still on its way: it keeps orbiting with the galaxy and is gently drawn toward its spot.
          // Position AND speed are continuous from the first frame, so nothing jumps or stalls.
          gpos(o, to + T, tmp);
          x = tmp[0];
          y = tmp[1];
          if (p > 0) {
            const e = p * p * p * (p * (p * 6 - 15) + 10);
            const sw = Math.sin(Math.PI * e);
            x = x * (1 - e) + o.tx * e + o.wx * sw;
            y = y * (1 - e) + o.ty * e + o.wy * sw;
            if (o.has) {
              r += (o.r2 - r) * e;
              g += (o.g2 - g) * e;
              b += (o.b2 - b) * e;
              br += (1 - br) * e;
              bw += ((o.big2 ? 1 : 0) - bw) * e;
              al *= fade;
            } else {
              al = 1 - e;
            }
          }
        }
      }
      const a = al * br * 255;
      if (a < 2) continue;
      plot(x, y, r, g, b, a);
      if (bw > 0.02) {
        plot(x + 1, y, r, g, b, a * 0.7 * bw);
        plot(x, y + 1, r, g, b, a * 0.7 * bw);
        plot(x + 1, y + 1, r, g, b, a * 0.5 * bw);
      }
    }
    px!.putImageData(img, 0, 0);

    // glowing "sun" that follows the cursor
    const oa = state === "intro" ? gl : 1 - cl(T / 2.2);
    if (oa > 0) {
      const cx = W / 2 + (mx > 0 ? (mx - W / 2) * 0.03 : 0);
      const cy = H / 2 + (my > 0 ? (my - H / 2) * 0.03 : 0);
      const pu = 1 + 0.12 * Math.sin(now / 700);
      const R = Math.min(W, H) * 0.1 * pu;
      px!.save();
      px!.globalCompositeOperation = "lighter";
      px!.globalAlpha = oa;
      const gr = px!.createRadialGradient(cx, cy, 0, cx, cy, R);
      gr.addColorStop(0, "rgba(255,250,235,1)");
      gr.addColorStop(0.1, "rgba(255,225,170,.85)");
      gr.addColorStop(0.3, "rgba(255,170,100,.28)");
      gr.addColorStop(1, "rgba(255,130,70,0)");
      px!.fillStyle = gr;
      px!.fillRect(cx - R, cy - R, R * 2, R * 2);
      px!.fillStyle = "#fffaf0";
      px!.beginPath();
      px!.arc(cx, cy, 4.5 * pu, 0, 6.283);
      px!.fill();
      px!.restore();
    }
  }

  function sample(): Target[] {
    const off = document.createElement("canvas");
    off.width = W;
    off.height = H;
    const c = off.getContext("2d", { willReadFrequently: true });
    const tg: Target[] = [];
    if (!c) return tg;
    c.fillStyle = "#fff";
    c.strokeStyle = "#fff";
    c.textBaseline = "middle";

    document.querySelectorAll<HTMLElement>("[data-intro-b]").forEach((e) => {
      const r = e.getBoundingClientRect();
      const bs = getComputedStyle(e).borderRadius;
      const rad = bs.includes("%") ? Math.min(r.width, r.height) / 2 : parseFloat(bs) || 0;
      c.lineWidth = 2.2;
      c.beginPath();
      c.roundRect(r.left, r.top, r.width, r.height, rad);
      if (e.hasAttribute("data-intro-fill")) c.fill();
      else c.stroke();
    });

    document.querySelectorAll<HTMLElement>("[data-intro-s]").forEach((e) => {
      const cs = getComputedStyle(e);
      c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      c.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
      c.fillStyle = cs.color === "rgb(0, 0, 0)" ? "#000" : "#fff";
      // Word by word, so text that wraps onto several lines (phones) is placed correctly.
      const walker = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const text = node.textContent ?? "";
        const re = /\S+/g;
        let m: RegExpExecArray | null;
        while ((m = re.exec(text))) {
          range.setStart(node, m.index);
          range.setEnd(node, m.index + m[0].length);
          const r = range.getClientRects()[0];
          if (r) c.fillText(m[0], r.left, r.top + r.height / 2 + 1);
        }
      }
    });

    document.querySelectorAll<HTMLImageElement>("[data-intro-img]").forEach((e) => {
      if (!e.complete || !e.naturalWidth) return;
      const r = e.getBoundingClientRect();
      c.drawImage(e, r.left, r.top, r.width, r.height);
    });

    const d = c.getImageData(0, 0, W, H).data;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const k = (y * W + x) * 4;
        if (d[k + 3] > 110 && d[k] > 40) tg.push([x, y, 255, 255, 255]);
      }
    }

    return tg;
  }

  /** The portrait's star dots, flown to the box where the portrait sits on screen. */
  function portraitDots(): Target[] {
    const dots = getPortraitDots();
    const box = document.querySelector<HTMLElement>("[data-intro-portrait]");
    if (!dots || !box) return [];
    const r = box.getBoundingClientRect();
    return portraitTargets(dots, r, W, H);
  }

  function prep(): Target[] {
    const tg = [...sample(), ...portraitDots()];
    for (let i = tg.length - 1; i > 0; i--) {
      const j = (rnd() * (i + 1)) | 0;
      [tg[i], tg[j]] = [tg[j], tg[i]];
    }
    return tg;
  }

  function pre() {
    targets = null;
    window.clearTimeout(prepTimer);
    void Promise.resolve(document.fonts?.ready)
      .then(() => loadPortraitDots())
      .then(() => {
        prepTimer = window.setTimeout(() => {
          if (!destroyed && state === "intro") targets = prep();
        }, 300);
      });
  }

  function finish() {
    state = "done";
    px!.clearRect(0, 0, W, H);
    cancelAnimationFrame(raf);
    hooks.onDone();
  }

  function loop(now: number) {
    if (destroyed) return;
    draw(now);
    if (state === "form" && (now - Tc) / 1000 > FINISH) {
      finish();
      return;
    }
    raf = requestAnimationFrame(loop);
  }

  function go() {
    if (state !== "intro") return;
    window.removeEventListener("pointerdown", go);
    window.removeEventListener("keydown", onKey);
    const now = performance.now();
    Tc = now;
    const T = (now - T0) / 1000;
    const tg = targets ?? prep();
    const R = Math.min(W, H) * 0.5;
    // more targets than galaxy stars (big window, long text)? add stars so no part of the portrait is dropped
    while (P.length < tg.length) P.push(makeParticle(P.length));
    P.forEach((o, i) => {
      gpos(o, T, tmp);
      const dist = Math.hypot(tmp[0] - W / 2, tmp[1] - H / 2) / R;
      const t = tg[i];
      if (t) {
        o.has = true;
        o.tx = t[0]; o.ty = t[1]; o.r2 = t[2]; o.g2 = t[3]; o.b2 = t[4];
        o.hold = t[6] === 1; // portrait dot: stays as the portrait
        o.big2 = o.hold ? t[5] === 1 : o.big;
      } else {
        o.has = false;
        o.hold = false;
        o.big2 = o.big;
        const a = rnd() * 6.28;
        const dd = R * (1 + rnd());
        o.tx = W / 2 + Math.cos(a) * dd * 1.4;
        o.ty = H / 2 + Math.sin(a) * dd;
      }
      o.dl = rnd() * 1.2 + Math.min(1.6, dist) * 0.5;
      o.du = 3.4 + rnd() * 0.9;
      // sideways bend of the flight path, aimed from where the star will leave the galaxy
      gpos(o, T + o.dl, tmp);
      const dx = o.tx - tmp[0];
      const dy = o.ty - tmp[1];
      const L = Math.hypot(dx, dy) || 1;
      const bend = (rnd() - 0.5) * 160;
      o.wx = (-dy / L) * bend;
      o.wy = (dx / L) * bend;
    });
    state = "form";
    if (hint) {
      hint.style.animation = "none"; // the pulse animation would otherwise override the fade-out
      hint.style.opacity = "0";
    }
    revealTimer = window.setTimeout(hooks.onReveal, REVEAL * 1000);
  }

  function onKey(e: KeyboardEvent) {
    if ((e.key === "Enter" || e.key === " ") && document.activeElement?.tagName !== "INPUT") {
      e.preventDefault();
      go();
    }
  }
  // The cursor nudges the galaxy only before the click; afterwards it is frozen so the flight stays smooth.
  const onMove = (e: PointerEvent) => { if (state === "intro") { mx = e.clientX; my = e.clientY; } };
  const onLeave = () => { if (state === "intro") mx = my = -999; };
  const onResize = () => {
    size();
    if (state === "intro") {
      init();
      pre();
    }
  };

  size();
  init();
  pre();
  T0 = performance.now();
  raf = requestAnimationFrame(loop);
  window.addEventListener("pointerdown", go);
  window.addEventListener("keydown", onKey);
  window.addEventListener("pointermove", onMove);
  document.addEventListener("pointerleave", onLeave);
  window.addEventListener("resize", onResize);

  return {
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(prepTimer);
      window.clearTimeout(revealTimer);
      window.removeEventListener("pointerdown", go);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
    },
  };
}
