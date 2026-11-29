"use client";

import { useEffect } from "react";
import "./globals.css";

// Runs before first paint, like the one in layout.tsx: keeps the visitor's dark/light choice.
const THEME_GATE = `try{if(localStorage.getItem("sa-theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

/**
 * Last resort: shown when the root layout itself breaks. It replaces the whole page, so it brings its own <html> and
 * <body> and uses plain elements (no site components that might be what failed). Never shows the error itself.
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[global error]", error.digest ?? "no digest");
  }, [error]);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_GATE }} />
      </head>
      <body>
        <main className="grid min-h-dvh place-content-center justify-items-center gap-5 px-6 py-24 text-center">
          <p className="text-sm uppercase tracking-[0.4em] text-muted">Something went wrong</p>
          <h1 className="text-metal text-4xl font-extralight tracking-tight sm:text-6xl">
            <b className="font-extrabold">Oops,</b> that didn&apos;t work
          </h1>
          <p className="max-w-md font-light text-muted">
            The site hit a problem while loading. Please try again, or go back to the homepage.
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => reset()}
              className="flower-btn focus-ring inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-medium text-black"
            >
              Try again
            </button>
            {/* A plain link on purpose: it reloads the whole app, which is what we want after a root failure */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              className="flower-btn-outline focus-ring inline-flex items-center justify-center rounded-full border border-white/60 px-6 py-3 text-sm font-medium text-foreground"
            >
              Back home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
