import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "outline";

const base =
  "focus-ring inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-colors duration-200";
const variants: Record<Variant, string> = {
  primary: "flower-btn bg-white text-black hover:bg-white/85",
  outline: "flower-btn-outline border border-white/60 text-foreground hover:bg-white/10",
};

interface CommonProps {
  variant?: Variant;
  className?: string;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  className,
  children,
  ...rest
}: CommonProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">) {
  return (
    <button className={cn(base, variants[variant], className)} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  className,
  children,
  href,
  external = false,
  intro = false,
}: CommonProps & { href: string; external?: boolean; intro?: boolean }) {
  const cls = cn(base, variants[variant], className);
  // data-intro-* marks elements the galaxy intro morphs into (see introEngine.ts)
  const introAttrs = intro
    ? { "data-intro-b": "", ...(variant === "primary" ? { "data-intro-fill": "" } : {}) }
    : {};
  if (external) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer" {...introAttrs}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...introAttrs}>
      {children}
    </Link>
  );
}
