import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export default function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("flower-chip inline-flex items-center rounded-full border border-line px-3 py-1 text-xs text-foreground/90", className)}>
      {children}
    </span>
  );
}
