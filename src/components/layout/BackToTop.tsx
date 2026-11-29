"use client";

import { ArrowUp } from "lucide-react";

export default function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
      className="focus-ring flower-btn-outline inline-flex items-center gap-2 rounded-full border border-white/35 px-5 py-2.5 text-sm transition-colors hover:bg-white/10"
    >
      <ArrowUp className="size-4" aria-hidden="true" /> Back to top
    </button>
  );
}
