"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createMorph, type MorphHandle } from "@/lib/morph/engine";
import { THEME_CHANGE_EVENT } from "@/lib/morph/events";
import { sampleScene } from "@/lib/morph/sample";
import { loadPortraitDots } from "@/lib/portrait/dots";

const READY_TIMEOUT_MS = 3000; // if the next page is not ready by then, just show it
const SAFETY_MS = 16000; // never leave the page hidden, whatever happens

const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
const frames = (n: number) =>
  new Promise<void>((r) => {
    const step = (left: number) => (left <= 0 ? r() : requestAnimationFrame(() => step(left - 1)));
    step(n);
  });
const stopScroll = (e: Event) => e.preventDefault();

/** Scroll smoothly to the top and resolve once we are there (or after a short timeout, with a jump). */
const goTop = () =>
  new Promise<void>((resolve) => {
    if (window.scrollY <= 2) return resolve();
    window.scrollTo({ top: 0, behavior: "smooth" });
    const started = performance.now();
    const tick = () => {
      if (window.scrollY <= 2) return resolve();
      if (performance.now() - started > 1200) {
        window.scrollTo({ top: 0, behavior: "instant" });
        return resolve();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
const scene = () => [document.querySelector<HTMLElement>("main"), document.querySelector<HTMLElement>("footer")];

interface Run {
  engine: MorphHandle;
  waiting: boolean;
}

/**
 * Page morph: the stars (dark theme) or tiny flowers (light theme) of the page you are leaving come apart
 * and fly into the next page (see src/lib/morph). Works for link clicks and for Back/Forward. Plain navigation
 * for reduced-motion users and while the homepage intro is playing. Switching the theme (the push transition in
 * lib/theme/switchTheme.ts) stops a running morph at once, so it can never play on in the other theme.
 */
export default function PageMorph() {
  const router = useRouter();
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const run = useRef<Run | null>(null);
  const busy = useRef(false); // true from the click until the morph has finished
  const previous = useRef(pathname);
  const timers = useRef<number[]>([]);
  const pendingPush = useRef<string | null>(null); // a link click whose page change has not been requested yet
  const epoch = useRef(0); // bumped when a theme switch cancels everything

  const finish = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    run.current?.engine.destroy();
    run.current = null;
    busy.current = false;
    delete document.documentElement.dataset.morph;
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
      canvas.style.display = "none";
    }
    window.removeEventListener("wheel", stopScroll);
    window.removeEventListener("touchmove", stopScroll);
  }, []);

  /** Is the morph allowed right now? (not for reduced motion, not during the homepage intro) */
  const allowed = useCallback(() => {
    const html = document.documentElement;
    if (!canvasRef.current || busy.current || run.current) return false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    return html.dataset.intro !== "active" && html.dataset.intro !== "reveal";
  }, []);

  // Start the morph from what is on screen right now. `pushTo` is the address to open (link clicks);
  // Back/Forward already change the address themselves, so they pass nothing.
  const begin = useCallback(
    async (pushTo?: string) => {
      const html = document.documentElement;
      const canvas = canvasRef.current;
      if (!canvas) return;
      busy.current = true;
      const mine = epoch.current;
      pendingPush.current = pushTo ?? null;
      if (pushTo) await goTop(); // clicked from further down the page (e.g. the footer): go up first
      if (mine !== epoch.current) return; // a theme switch cancelled this meanwhile (it already opened the page)

      if (!pushTo) html.dataset.morph = "hide"; // Back/Forward: the new page is already in: freeze its entrance animation
      const light = html.dataset.theme === "light"; // light theme: tiny flowers instead of stars
      const before = sampleScene(scene(), window.innerWidth, window.innerHeight); // the page you are leaving
      canvas.style.display = "block";
      const engine = createMorph(
        canvas,
        before,
        {
          onReveal: () => {
            html.dataset.morph = "reveal"; // real page fades in underneath the dots
          },
          onDone: finish,
        },
        light ? "flowers" : "stars",
      );
      // Stars stand in for the old page at once. The flowers are drawn over a bright page, so the old page
      // fades out (0.45s) as the flowers lift off it. (Back/Forward already changed the page: hide at once.)
      const fadeOld = light && !!pushTo;
      html.dataset.morph = fadeOld ? "fade" : "hide";
      const current: Run = { engine, waiting: true };
      run.current = current;
      window.addEventListener("wheel", stopScroll, { passive: false });
      window.addEventListener("touchmove", stopScroll, { passive: false });
      timers.current.push(
        window.setTimeout(() => {
          if (run.current === current && current.waiting) engine.abort(); // next page never arrived
        }, READY_TIMEOUT_MS),
        window.setTimeout(finish, SAFETY_MS),
      );
      if (fadeOld) {
        await sleep(450);
        if (run.current !== current) return; // finished or aborted meanwhile
        html.dataset.morph = "hide";
      }
      if (pushTo) {
        pendingPush.current = null;
        router.push(pushTo);
      }
    },
    [router, finish],
  );

  // A theme switch stops any running morph at once (and still opens a page the visitor had just clicked).
  useEffect(() => {
    const onTheme = () => {
      epoch.current++;
      const open = pendingPush.current;
      pendingPush.current = null;
      if (run.current || busy.current) finish();
      if (open) router.push(open);
    };
    window.addEventListener(THEME_CHANGE_EVENT, onTheme);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, onTheme);
  }, [finish, router]);

  // Intercept internal link clicks, and Back/Forward.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      if (busy.current || run.current) {
        e.preventDefault(); // a morph is already running: ignore extra clicks
        return;
      }
      if (!allowed()) return; // plain navigation
      e.preventDefault();
      void begin(url.pathname + url.search + url.hash);
    };
    const onPop = () => {
      if (window.location.pathname !== previous.current && allowed()) void begin(); // a real page change, not just a #hash
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop, true);
    };
  }, [begin, allowed]);

  // The next page has been rendered (still invisible): read it and let the stars form it.
  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    const current = run.current;
    if (!current || !current.waiting) return;
    current.waiting = false;
    void (async () => {
      window.scrollTo({ top: 0, behavior: "instant" }); // never read the new page while it is still scrolling
      await Promise.race([document.fonts?.ready ?? Promise.resolve(), sleep(1000)]);
      const pending = [...document.querySelectorAll<HTMLImageElement>("main img")].filter((i) => !i.complete);
      await Promise.race([Promise.all(pending.map((i) => i.decode().catch(() => undefined))), sleep(1200)]);
      // the homepage portrait is made of dots that load separately: wait for them (briefly)
      if (document.querySelector("[data-dot-portrait]")) await Promise.race([loadPortraitDots(), sleep(1500)]);
      await frames(2);
      if (run.current !== current) return;
      current.engine.formTo(sampleScene(scene(), window.innerWidth, window.innerHeight));
    })();
  }, [pathname]);

  useEffect(() => finish, [finish]);

  // Fetch the portrait dots while the browser is idle, so a trip back to the homepage can use them at once.
  useEffect(() => {
    const warm = () => void loadPortraitDots();
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(warm, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const t = window.setTimeout(warm, 2000);
    return () => window.clearTimeout(t);
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" style={{ display: "none" }} className="pointer-events-none fixed inset-0 z-[40]" />;
}
