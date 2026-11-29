/** Eyebrow + "Bold rest" title + short rule, shared by every inner page. */
export default function PageHeading({
  eyebrow,
  bold,
  rest,
  className,
}: {
  eyebrow: string;
  bold: string;
  rest: string;
  className?: string;
}) {
  return (
    <header className={className}>
      <p className="text-sm uppercase tracking-[0.4em] text-muted">{eyebrow}</p>
      <h1 className="text-metal mt-2 w-fit text-[clamp(38px,calc(var(--vw)*4.9),76px)] font-extralight leading-[1.05] tracking-tight whitespace-nowrap">
        <b className="font-extrabold">{bold}</b> {rest}
      </h1>
      <div aria-hidden="true" className="mt-5 h-px w-14 bg-white/50" />
    </header>
  );
}
