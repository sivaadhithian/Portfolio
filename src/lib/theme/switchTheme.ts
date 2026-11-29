import { THEME_CHANGE_EVENT } from "@/lib/morph/events";

export type Theme = "dark" | "light";

/** Where the choice is remembered. The inline script in app/layout.tsx reads the same key before first paint. */
export const THEME_KEY = "sa-theme";
const META_COLOR: Record<Theme, string> = { dark: "#050505", light: "#4a9ae6" };

// <html data-theme="..."> is the single source of truth.
export const currentTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

/** The theme a click should switch to. While a switch is still starting up this already counts as the new theme,
 *  so two quick clicks always end up back where they started. */
let heading: Theme | null = null;
export const nextTheme = (): Theme => ((heading ?? currentTheme()) === "light" ? "dark" : "light");

const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
const loaded = (img: HTMLImageElement) =>
  new Promise<void>((r) => {
    if (img.complete) return r();
    img.addEventListener("load", () => r(), { once: true });
    img.addEventListener("error", () => r(), { once: true });
  });

function applyTheme(next: Theme, glide: boolean) {
  const html = document.documentElement;
  if (glide) html.classList.add("theme-switching"); // colours glide instead of snapping (see globals.css)
  html.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    /* storage unavailable: the choice just won't be remembered */
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", META_COLOR[next]);
  if (glide) window.setTimeout(() => html.classList.remove("theme-switching"), 900);
}

/**
 * The flower photo is only downloaded once light mode shows it (it is a lazy image that stays hidden in dark mode).
 * Make that real <img> load right away, as soon as the visitor reaches for the switch, so the first switch to light
 * does not have to wait for it.
 */
export function warmFlowerPortrait() {
  const el = document.querySelector<HTMLImageElement>("img.portrait-photo");
  if (el && el.loading !== "eager") el.loading = "eager";
}

interface ViewTransitionLike {
  finished: Promise<void>;
}
type ViewTransitionDocument = { startViewTransition?: (update: () => void | Promise<void>) => ViewTransitionLike };

/**
 * Switch the theme. The old theme is pushed off to the left while the new one travels in from the right,
 * with a soft black-to-blue (or blue-to-black) edge, like a fast-forwarded journey from night to day (or back).
 * The page itself does not change: same boxes, same text, only the theme travels. The look of the push is
 * CSS: "Theme switch" in globals.css (speed, distance, softness are variables there).
 *
 * Uses the browser's View Transitions API. Without it, or with reduced motion, the colours just glide.
 */
export async function switchTheme(next: Theme) {
  const html = document.documentElement;
  heading = next;
  // stop any page morph (coloured dots / stars) first: it must not keep playing in the other theme
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));

  const doc = document as unknown as ViewTransitionDocument;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cleanUp = () => {
    if (heading !== next) return; // a newer switch took over: it cleans up
    heading = null;
    delete html.dataset.vt;
    delete html.dataset.pt;
  };

  // Everything slow happens BEFORE the transition starts: while it runs the browser holds rendering back, so the
  // update step below must be instant (waiting for frames or images in there would freeze it until a timeout).
  if (next === "light") {
    warmFlowerPortrait();
    const photo = document.querySelector<HTMLImageElement>("img.portrait-photo");
    if (photo && !photo.complete) await Promise.race([loaded(photo), sleep(1200)]);
  }
  if (heading !== next) return; // clicked again while waiting: that newer click decides
  if (currentTheme() === next) return cleanUp(); // two quick clicks cancelled each other out

  if (reduce || typeof doc.startViewTransition !== "function") {
    applyTheme(next, true);
    return cleanUp();
  }

  // The clouds that fly past thin out around the portrait (see "Clouds thin out around the portrait" in globals.css):
  // measure where the face is right now. Only the home page has a portrait, elsewhere nothing is set.
  const portraitBox = document.querySelector<HTMLElement>(".portrait-top");
  if (portraitBox) {
    const r = portraitBox.getBoundingClientRect();
    if (r.width > 2 && r.height > 2) {
      html.style.setProperty("--pt-cx", `${r.left + r.width * 0.5}px`);
      html.style.setProperty("--pt-cy", `${r.top + r.height * 0.45}px`);
      html.style.setProperty("--pt-rx", `${r.width * 0.62}px`);
      html.style.setProperty("--pt-ry", `${r.height * 0.8}px`);
      html.dataset.pt = "1";
    }
  }
  html.dataset.vt = next === "light" ? "to-light" : "to-dark"; // also switches off colour glides while it runs
  try {
    const vt = doc.startViewTransition(() => applyTheme(next, false));
    vt.finished.then(cleanUp, cleanUp);
    window.setTimeout(cleanUp, 9000); // safety net (longer than the journey, --theme-time in globals.css)
  } catch {
    applyTheme(next, true);
    cleanUp();
  }
}
