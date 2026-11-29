"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import { EMAIL } from "@/content/content";

/**
 * Shown when something breaks while a page is drawing. It never shows the error itself (no message, no stack):
 * the details only go to the browser console, for you.
 */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[page error]", error.digest ?? "no digest");
  }, [error]);

  return (
    <section>
      <Container wide className="grid min-h-dvh place-content-center justify-items-center gap-5 py-32 text-center">
        <p className="text-sm uppercase tracking-[0.4em] text-muted">Something went wrong</p>
        <h1 className="text-metal text-4xl font-extralight tracking-tight bp-sm:text-6xl">
          <b className="font-extrabold">Oops,</b> that didn&apos;t work
        </h1>
        <p className="max-w-md font-light text-muted">
          Something broke on my side while loading this page. Please try again, or head back home.
          {EMAIL && (
            <>
              {" "}
              If it keeps happening, email me at{" "}
              <a href={`mailto:${EMAIL}`} className="focus-ring break-all underline underline-offset-2">
                {EMAIL}
              </a>
              .
            </>
          )}
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-4">
          <Button onClick={() => reset()}>Try again</Button>
          <ButtonLink href="/" variant="outline">
            Back home
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
