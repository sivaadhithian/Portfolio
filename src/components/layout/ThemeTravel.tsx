import type { CSSProperties } from "react";

/**
 * The scenery that flies past while the theme switches (see "Theme switch" in globals.css).
 *   dark -> light : soft white clouds sweep across from the right
 *   light -> dark : stars stream past as streaks
 * In both directions the sun climbs (to light) or sinks (to dark). Clouds thin out around the portrait: see the mask on
 * .travel-clouds in globals.css and where switchTheme.ts measures the portrait box.
 * It is hidden (display: none) except while a switch runs (html[data-vt]), so it costs nothing the rest of the time.
 * Everything is generated from a fixed seed (integer maths only), so the server and the browser draw the same thing.
 */

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface CloudSpec {
  top: number; // % of the screen height
  width: number; // vw
  dur: number; // share of the journey this cloud takes to cross (smaller = faster)
  delay: number; // share of the journey before it starts
  opacity: number;
  background: string;
}

/** One soft cumulus: a row of round puffs (taller in the middle) over a faint blue-grey underside. */
function cloudBackground(r: () => number, alpha: number): string {
  const n = 7;
  const layers: string[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const bump = Math.sin(Math.PI * t);
    const sx = 30 + bump * 14 + r() * 4; // puff width, % of the cloud's width
    const sy = sx * 2; // the cloud box is twice as wide as tall, so this keeps the puff round
    const y = 85 - bump * 55 - r() * 8;
    layers.push(
      `radial-gradient(closest-side,rgba(255,255,255,${alpha.toFixed(2)}) 0%,rgba(255,255,255,${(alpha * 0.72).toFixed(2)}) 55%,rgba(255,255,255,0) 100%) ${(t * 100).toFixed(1)}% ${y.toFixed(1)}% / ${sx.toFixed(1)}% ${sy.toFixed(1)}% no-repeat`,
    );
  }
  layers.push("radial-gradient(closest-side,rgba(150,185,225,0.35),rgba(150,185,225,0)) 50% 100% / 80% 40% no-repeat");
  return layers.join(",");
}

function makeClouds(): CloudSpec[] {
  const r = rng(20261125);
  const out: CloudSpec[] = [];
  // far clouds: small, slower, a little see-through
  for (let i = 0; i < 8; i++) {
    out.push({ top: 3 + ((i + r() * 0.8) / 8) * 80, width: 18 + r() * 10, dur: 0.74 + r() * 0.08, delay: r() * 0.16, opacity: 0.55, background: cloudBackground(r, 0.8) });
  }
  // near clouds: big and quicker, so the journey has depth
  for (let i = 0; i < 6; i++) {
    out.push({ top: 0 + ((i + r() * 0.8) / 6) * 78, width: 36 + r() * 18, dur: 0.62 + r() * 0.1, delay: r() * 0.18, opacity: 0.75, background: cloudBackground(r, 0.9) });
  }
  return out;
}

/** A field of tiny dots as one element's box-shadows. `spread` is the width (vw) the stars are scattered over. */
function starField(seed: number, count: number, spread: number, stretch: number): string {
  const r = rng(seed);
  const shadows: string[] = [];
  for (let i = 0; i < count; i++) {
    const x = (r() * spread) / stretch; // the element is stretched sideways by `stretch`, so squeeze the positions
    const y = r() * 100;
    const a = 0.35 + r() * 0.6;
    shadows.push(`${x.toFixed(2)}vw ${y.toFixed(1)}vh 0 0 rgba(235,240,255,${a.toFixed(2)})`);
  }
  return shadows.join(",");
}

const CLOUDS = makeClouds();
const STARS_FAR = starField(777, 150, 200, 4);
const STARS_NEAR = starField(4242, 70, 260, 8);

export default function ThemeTravel() {
  return (
    <div aria-hidden="true" className="theme-travel pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* sunrise / dusk colours that ride along the front edge of the new sky */}
      <div className="travel-glow" />
      {/* a warm (or violet) haze on the horizon */}
      <div className="travel-haze" />
      {/* the sun rises on the way to light and sets on the way to dark */}
      <span className="travel-sun" />
      <div className="travel-clouds">
        {CLOUDS.map((c, i) => (
          <span
            key={i}
            className="travel-cloud"
            style={
              {
                top: `${c.top.toFixed(1)}%`,
                width: `${c.width.toFixed(1)}vw`,
                height: `${(c.width / 2).toFixed(1)}vw`,
                opacity: c.opacity,
                background: c.background,
                "--w": `${c.width.toFixed(1)}vw`,
                "--dur": c.dur.toFixed(2),
                "--delay": c.delay.toFixed(2),
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="travel-stars">
        <div className="travel-stars-far">
          <span style={{ boxShadow: STARS_FAR }} />
        </div>
        <div className="travel-stars-near">
          <span style={{ boxShadow: STARS_NEAR }} />
        </div>
      </div>
      {/* the same glow again, in front, so the clouds and stars that cross it are tinted by it */}
      <div className="travel-glow travel-glow-tint" />
    </div>
  );
}
