import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import SocialIcon from "@/components/ui/SocialIcon";
import { CONTACT, COPYRIGHT, EMAIL, HERO, LAST_UPDATED, SOCIALS } from "@/content/content";
import { NAV_LINKS } from "@/data/site";
import BackToTop from "./BackToTop";

const linkCls = "focus-ring rounded-md text-[15px] font-light text-foreground/75 transition-colors hover:text-white";

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-line bg-black/30 backdrop-blur-sm">
      <Container wide className="py-14">
        <div className="grid gap-10 bp-md:grid-cols-[1.4fr_1fr_1.2fr]">
          <div>
            <Link href="/" aria-label="SA, home" className="focus-ring inline-block rounded-md">
              <Image src="/logo-sa.png" alt="SA" width={733} height={464} className="h-10 w-auto" />
            </Link>
            <p className="mt-4 max-w-xs text-[15px] font-light leading-relaxed text-muted">{HERO.tagline}</p>
            <div className="mt-5 flex items-center gap-3">
              {SOCIALS.map((s) => (
                <SocialIcon key={s.platform} entry={s} />
              ))}
            </div>
          </div>

          <nav aria-label="Quick links">
            <h2 className="text-base font-semibold">Quick Links</h2>
            <ul className="mt-4 space-y-2.5">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkCls}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-base font-semibold">Get in Touch</h2>
            <ul className="mt-4 space-y-2.5 text-[15px] font-light text-foreground/75">
              {EMAIL && (
                <li>
                  <a href={`mailto:${EMAIL}`} className={linkCls}>
                    {EMAIL}
                  </a>
                </li>
              )}
              <li>{CONTACT.locationTitle}</li>
              <li>
                <Link href="/contact" className={linkCls}>
                  Send me a message
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <p className="mt-12 border-t border-line pt-6 text-center text-sm font-light text-muted">
          <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[13px] text-foreground/90">console.log(&quot;Found a bug?&quot;)</code>{" "}
          Then report it on the{" "}
          <Link href="/contact" className="focus-ring rounded-md underline underline-offset-4 transition-colors hover:text-white">
            Contact page
          </Link>
          .
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <p className="text-sm font-light text-muted">
            © {COPYRIGHT.year} {COPYRIGHT.name}. All rights reserved.
            {LAST_UPDATED && <span className="block bp-sm:ml-3 bp-sm:inline">Last updated: {LAST_UPDATED}</span>}
          </p>
          <BackToTop />
        </div>
      </Container>
    </footer>
  );
}
