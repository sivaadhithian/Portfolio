
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type CSSProperties } from "react";
import { FileText } from "lucide-react";
import SocialIcon from "@/components/ui/SocialIcon";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { ButtonLink } from "@/components/ui/Button";
import { SOCIALS } from "@/content/content";
import { NAV_LINKS } from "@/data/site";
import { cn } from "@/lib/utils";

const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname.startsWith(href);

export default function Navbar() {
  const pathname = usePathname();
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const strip = stripRef.current;
    const current = strip?.querySelector<HTMLElement>(
      '[aria-current="page"]'
    );

    if (strip && current) {
      strip.scrollTo({
        left: Math.max(0, current.offsetLeft - 16),
        behavior: "instant",
      });
    }
  }, [pathname]);

  return (
    <>
      {/* Desktop header */}
      <header
        className="site-nav intro-fade absolute inset-x-0 top-0 z-30 hidden px-[calc(var(--vw)*5)] pt-7 bp-md:block"
        style={{ "--d": "0.2s" } as CSSProperties}
      >
        <div className="mx-auto grid max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center gap-6">

          {/* Logo */}
          <Link
            href="/"
            aria-label="SA, home"
            className="focus-ring w-fit rounded-md"
          >
            <Image
              src="/logo-sa.png"
              alt="SA"
              width={733}
              height={464}
              priority
              data-intro-img=""
              className="h-12 w-auto"
            />
          </Link>

          {/* Navigation */}
          <nav aria-label="Main" className="flex items-center gap-9">
            {NAV_LINKS.map((l) => {
              const active = isActive(pathname, l.href);

              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "focus-ring border-b-2 pb-1.5 text-base font-light transition-colors",
                    active
                      ? "border-white text-white"
                      : "border-transparent text-muted hover:text-white"
                  )}
                >
                  <span data-intro-s="">{l.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Social icons + Resume + Theme */}
          <div className="flex items-center justify-end gap-3">

            <div className="hidden items-center gap-3 bp-lg:flex">
              {SOCIALS.map((s) => (
                <SocialIcon key={s.platform} entry={s} />
              ))}
              <span
                className="mx-2 h-9 w-px bg-white/60"
                aria-hidden="true"
              />
            </div>

            {/* Resume button */}
            <ButtonLink
              href="/resume.pdf"
              external
              variant="outline"
              className="px-5 py-2.5 text-sm"
            >
              <FileText className="size-4" aria-hidden="true" />
              <span>Resume</span>
            </ButtonLink>

            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Mobile header */}
      <div
        className="site-nav intro-fade fixed inset-x-0 top-0 z-30 border-b border-white/10 bg-black/65 pt-[env(safe-area-inset-top)] backdrop-blur-xl bp-md:hidden"
        style={{ "--d": "0.2s" } as CSSProperties}
      >
        <div className="flex h-14 items-center gap-1 pl-4">

          <Link
            href="/"
            aria-label="SA, home"
            className="focus-ring shrink-0 rounded-md"
          >
            <Image
              src="/logo-sa.png"
              alt="SA"
              width={733}
              height={464}
              data-intro-img=""
              className="h-8 w-auto"
            />
          </Link>

          <nav aria-label="Main" className="min-w-0 flex-1">
            <div
              ref={stripRef}
              className="nav-strip no-scrollbar relative flex items-center gap-1 overflow-x-auto py-2 pl-3 pr-8"
            >
              {NAV_LINKS.map((l) => {
                const active = isActive(pathname, l.href);

                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "focus-ring shrink-0 rounded-full px-3.5 py-2 text-[15px] transition-colors",
                      active
                        ? "bg-white/15 font-medium text-white"
                        : "font-light text-muted"
                    )}
                  >
                    {l.label}
                  </Link>
                );
              })}
            </div>
          </nav>

          <ThemeToggle className="mr-3" />
        </div>
      </div>
    </>
  );
}
