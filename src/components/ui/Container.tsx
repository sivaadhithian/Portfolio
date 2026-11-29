import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** `wide` matches the page margins used in the design mockups (and the homepage). */
export default function Container({
  children,
  className,
  wide = false,
}: {
  children: ReactNode;
  className?: string;
  wide?: boolean;
}) {
  return (
    <div className={cn("mx-auto w-full", wide ? "max-w-[1600px] px-[calc(var(--vw)*6.5)]" : "max-w-7xl px-[calc(var(--vw)*5)]", className)}>
      {children}
    </div>
  );
}
