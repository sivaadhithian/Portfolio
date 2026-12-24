
import { Fragment, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import ScrollHint from "@/components/ui/ScrollHint";
import { HERO } from "@/content/content";
import DotPortrait from "./DotPortrait";
import KKPreview from "./KKPreview";

/** "A | B | C" -> its parts */
const TAGLINE_PARTS = HERO.tagline
  .split("|")
  .map((part) => part.trim())
  .filter(Boolean);

export default function Hero() {
  return (
    <section
      className="relative overflow-hidden bp-md:min-h-dvh"
      aria-labelledby="hero-name"
    >
      {/* Your portrait */}
      <DotPortrait
        className="portrait-top intro-fade pointer-events-none relative mx-auto mt-[calc(56px+env(safe-area-inset-top))] aspect-[1270/1239] w-[min(100%,430px)] select-none bp-md:absolute bp-md:right-[calc(var(--vw)*-2)] bp-md:bottom-0 bp-md:mx-0 bp-md:mt-0 bp-md:aspect-auto bp-md:h-dvh bp-md:w-[calc(100dvh*1270/1239)] bp-md:max-w-none"
        style={{ "--d": "0.4s" } as CSSProperties}
      />

      <div
        className="intro-fade relative z-10 mx-auto -mt-10 flex w-full max-w-[1600px] flex-col px-[calc(var(--vw)*6.5)] pb-16 bp-md:mt-0 bp-md:min-h-dvh bp-md:justify-center bp-md:pb-40 bp-md:pt-32"
        style={{ "--d": "0.5s" } as CSSProperties}
      >
        <div className="max-w-[760px]">
          <p
            data-intro-s=""
            className="mb-1.5 text-xl font-light tracking-[0.35em] text-muted"
          >
            {HERO.greeting}
          </p>

          <h1
            id="hero-name"
            className="text-metal w-fit text-[clamp(44px,calc(var(--vw)*6.4),100px)] font-extralight leading-none tracking-tight bp-md:whitespace-nowrap"
          >
            <span data-intro-s="">{HERO.firstName}</span>{" "}
            <b data-intro-s="" className="font-extrabold">
              {HERO.lastName}
            </b>
          </h1>

          <p
            data-intro-s=""
            className="my-6 text-lg font-light tracking-[0.22em] text-muted bp-sm:text-[21px]"
          >
            {TAGLINE_PARTS.map((part, i) => (
              <Fragment key={`${i}-${part}`}>
                {i > 0 && (
                  <>
                    {" "}
                    <span className={`tag-sep-${Math.min(i, 2)}`}>|</span>{" "}
                  </>
                )}
                <span className={`tag-seg-${Math.min(i, 2)}`}>
                  {part}
                </span>
              </Fragment>
            ))}
          </p>

          <KKPreview />

          {/* Homepage buttons */}
          <div className="mt-7 flex flex-wrap gap-4">
            <ButtonLink
              href="/projects"
              intro
              className="px-8 py-4 text-lg"
            >
              <span data-intro-s="">View My Projects</span>
              <ArrowRight className="size-5" aria-hidden="true" />
            </ButtonLink>

            <ButtonLink
              href="/contact"
              variant="outline"
              intro
              className="px-8 py-4 text-lg"
            >
              <span data-intro-s="">Let&apos;s Connect</span>
            </ButtonLink>
          </div>
        </div>
      </div>

      <ScrollHint
        intro
        className="intro-fade"
        style={{ "--d": "1.2s" } as CSSProperties}
      />
    </section>
  );
}
