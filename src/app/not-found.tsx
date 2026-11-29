import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import Container from "@/components/ui/Container";

export const metadata: Metadata = { title: "Page not found" };

/** "Lost in space": CSS-only stars and a floating planet for the 0 (see "404 page" at the end of globals.css). */
export default function NotFound() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden="true" className="lost-stars" />
      <Container wide className="relative z-10 grid min-h-dvh place-content-center justify-items-center gap-5 py-32 text-center">
        <p className="text-sm uppercase tracking-[0.4em] text-muted">Error 404</p>
        <div aria-hidden="true" className="lost-404 text-metal">
          <span>4</span>
          <span className="lost-planet" />
          <span>4</span>
        </div>
        <h1 className="text-metal text-4xl font-extralight tracking-tight bp-sm:text-6xl">
          <b className="font-extrabold">Lost</b> in space
        </h1>
        <p className="max-w-md font-light text-muted">
          This page drifted out of orbit. It doesn&apos;t exist, or it has moved.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-4">
          <ButtonLink href="/">Back home</ButtonLink>
          <ButtonLink href="/projects" variant="outline">
            View projects
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
