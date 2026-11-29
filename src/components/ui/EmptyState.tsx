import type { ReactNode } from "react";
import GlassCard from "./GlassCard";

export default function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <GlassCard className="mx-auto grid max-w-xl justify-items-center gap-3 px-6 py-14 text-center">
      <h2 className="text-xl font-semibold">{title}</h2>
      {text && <p className="font-light text-muted">{text}</p>}
      {action && <div className="mt-2">{action}</div>}
    </GlassCard>
  );
}
