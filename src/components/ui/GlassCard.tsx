import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export default function GlassCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flower-card rounded-3xl border border-line bg-glass backdrop-blur-xl", className)}>
      {children}
    </div>
  );
}
