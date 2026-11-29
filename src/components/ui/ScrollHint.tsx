import type { CSSProperties } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/** Decorative "SCROLL DOWN" marker from the mockups. `intro` lets the homepage galaxy intro morph into it. */
export default function ScrollHint({
  className,
  style,
  intro = false,
}: {
  className?: string;
  style?: CSSProperties;
  intro?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      style={style}
      className={cn(
        "absolute bottom-[5vh] left-[calc(var(--vw)*7)] hidden h-[60px] flex-col items-start justify-between border-l-2 border-white pl-4 bp-md:flex",
        className,
      )}
    >
      <span {...(intro ? { "data-intro-s": "" } : {})} className="text-sm font-light tracking-[0.2em] text-muted">
        SCROLL DOWN
      </span>
      <ChevronDown className="size-5 motion-safe:animate-bounce" />
    </div>
  );
}
