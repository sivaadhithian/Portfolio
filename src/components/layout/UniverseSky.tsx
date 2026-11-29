"use client";

import { useEffect, useRef } from "react";

/**
 * Homepage background drawn in code (no image): a near-black sky, a faint diagonal
 * Milky Way band with denser tiny stars along it, and a few brighter stars.
 * Drawn once per resize; the twinkling stars live in StarField on top.
 */
export default function UniverseSky() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    function draw() {
      const W = window.innerWidth;
      const H = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.floor(W * dpr);
      canvas!.height = Math.floor(H * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx!.fillStyle = "#020203";
      ctx!.fillRect(0, 0, W, H);

      // Milky Way band: a diagonal strip, faint and soft
      const ang = (-26 * Math.PI) / 180;
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);
      const nx = -dy; // unit normal to the band
      const ny = dx;
      const cx = W * 0.58;
      const cy = H * 0.42;
      const bw = Math.max(W, H) * 0.34;
      const g = ctx!.createLinearGradient(cx - nx * bw, cy - ny * bw, cx + nx * bw, cy + ny * bw);
      g.addColorStop(0, "rgba(190,196,215,0)");
      g.addColorStop(0.5, "rgba(190,196,215,0.055)");
      g.addColorStop(1, "rgba(190,196,215,0)");
      ctx!.fillStyle = g;
      ctx!.fillRect(0, 0, W, H);

      // dust of tiny stars, denser inside the band
      const count = Math.floor((W * H) / 420);
      for (let i = 0; i < count; i++) {
        const x = Math.random() * W;
        const y = Math.random() * H;
        const d = Math.abs((x - cx) * nx + (y - cy) * ny);
        const inBand = Math.exp(-Math.pow(d / (bw * 0.45), 2));
        if (Math.random() > 0.45 + 0.55 * inBand) continue;
        const r = 0.3 + Math.pow(Math.random(), 3) * 0.9;
        const a = 0.12 + Math.pow(Math.random(), 2) * 0.55 + inBand * 0.1;
        ctx!.fillStyle = `rgba(225,230,255,${Math.min(a, 0.8).toFixed(3)})`;
        ctx!.beginPath();
        ctx!.arc(x, y, r, 0, 6.283);
        ctx!.fill();
      }

      // a handful of brighter stars with a soft halo
      for (let i = 0; i < 14; i++) {
        const x = Math.random() * W;
        const y = Math.random() * H;
        const r = 0.8 + Math.random() * 0.6;
        const h = ctx!.createRadialGradient(x, y, 0, x, y, r * 3.5);
        h.addColorStop(0, "rgba(235,240,255,0.35)");
        h.addColorStop(1, "rgba(235,240,255,0)");
        ctx!.fillStyle = h;
        ctx!.fillRect(x - r * 3.5, y - r * 3.5, r * 7, r * 7);
        ctx!.fillStyle = "rgba(245,248,255,0.95)";
        ctx!.beginPath();
        ctx!.arc(x, y, r * 0.7, 0, 6.283);
        ctx!.fill();
      }
    }

    draw();
    let timer = 0;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(draw, 150);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div aria-hidden="true" className="night-layer pointer-events-none fixed inset-0 -z-10 bg-[#020203]">
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.45),transparent_58%)]" />
    </div>
  );
}
