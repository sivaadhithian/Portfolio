"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { currentTheme, nextTheme, switchTheme, warmFlowerPortrait, type Theme } from "@/lib/theme/switchTheme";
import { cn } from "@/lib/utils";

// The <html data-theme="..."> attribute is the single source of truth; React just watches it.
const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
};
const server = (): Theme => "dark";

const META_COLOR: Record<Theme, string> = { dark: "#050505", light: "#4a9ae6" };

/**
 * Dark / light switch. Dark = the night-sky site. Light = a blue daytime sky with drifting clouds, colourful
 * widgets and coloured dots (the stars' counterpart) that carry you to the next page. Clicking pushes one theme off
 * to the left while the other travels in (see src/lib/theme/switchTheme.ts). Left icon = dark, right icon = light.
 * All of its looks are CSS (see .theme-* in globals.css), so there is no flash on load.
 */
export default function ThemeToggle({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, currentTheme, server);

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", META_COLOR[currentTheme()]);
  }, []);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={theme === "light"}
      aria-label="Light mode"
      title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
      onClick={() => void switchTheme(nextTheme())}
      onPointerEnter={warmFlowerPortrait}
      onFocus={warmFlowerPortrait}
      className={cn(
        "focus-ring relative inline-block h-9 w-[68px] shrink-0 rounded-full border border-white/50 bg-white/[0.06] transition-colors hover:border-white/80",
        className,
      )}
    >
      <span aria-hidden="true" className="theme-knob absolute left-[3px] top-[3px] size-[28px] rounded-full bg-white" />
      <Moon aria-hidden="true" className="theme-moon absolute left-[8px] top-1/2 size-[18px] -translate-y-1/2" />
      <Sun aria-hidden="true" className="theme-sun absolute left-[42px] top-1/2 size-[18px] -translate-y-1/2" />
    </button>
  );
}
