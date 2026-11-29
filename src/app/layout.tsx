import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import PageMorph from "@/components/layout/PageMorph";
import StarField from "@/components/layout/StarField";
import DaySky from "@/components/layout/DaySky";
import ThemeTravel from "@/components/layout/ThemeTravel";
import UniverseSky from "@/components/layout/UniverseSky";
import { INTRO_ONCE_PER_SESSION } from "@/data/site";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Sivaadhithian | Portfolio", template: "%s | Sivaadhithian" },
  description: "Personal portfolio of Sivaadhithian: developer, problem solver, lifelong learner.",
};

export const viewport: Viewport = {
  themeColor: "#050505",
  viewportFit: "cover",
};

// Runs before first paint: restores the visitor's dark/light choice (see ThemeToggle).
const THEME_GATE = `try{if(localStorage.getItem("sa-theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

// Runs before first paint: decides whether the homepage galaxy intro should play.
// Skipped for visitors in light mode (the galaxy intro is a night-sky scene) and for those who prefer reduced motion (and, if enabled, after the first play per session).
const INTRO_GATE = `try{var d=document.documentElement;if(location.pathname==="/"&&d.dataset.theme!=="light"&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&(innerWidth>=1280||!matchMedia("(hover: hover) and (pointer: fine)").matches)${
  INTRO_ONCE_PER_SESSION ? '&&!sessionStorage.getItem("sa-intro-seen")' : ""
})d.dataset.intro="active"}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_GATE }} />
        <script dangerouslySetInnerHTML={{ __html: INTRO_GATE }} />
      </head>
      <body>
        <a
          href="#main"
          className="focus-ring sr-only z-[70] rounded-full bg-white px-4 py-2 text-black focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        {/* Horizontal blur filters for the theme-switch push (see "Theme switch" in globals.css). Draws nothing. */}
        <svg aria-hidden="true" focusable="false" width="0" height="0" className="pointer-events-none absolute">
          <defs>
            {[2, 4, 8, 12, 17].map((blur, i) => (
              <filter key={blur} id={`theme-hb-${i + 1}`} x="-5%" y="0" width="110%" height="100%" colorInterpolationFilters="sRGB">
                <feGaussianBlur stdDeviation={`${blur} 0`} />
              </filter>
            ))}
          </defs>
        </svg>
        {/* The three sky layers in one box, so the theme switch can move the sky separately from the page. Looks the same as before. */}
        <div aria-hidden="true" className="sky-stack pointer-events-none fixed inset-0 -z-10">
          <UniverseSky />
          <StarField />
          <DaySky />
        </div>
        {/* Clouds / stars that fly past while the theme switches. Hidden except during a switch. */}
        <ThemeTravel />
        <Navbar />
        <PageMorph />
        <main id="main" className="relative z-10 min-h-dvh">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
