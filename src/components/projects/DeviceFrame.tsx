import Image from "next/image";

/** Simple laptop frame (pure CSS) around one screenshot, for the top of a project page. */
export default function DeviceFrame({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="mx-auto w-full max-w-[640px]">
      <div className="rounded-[18px] border border-white/20 bg-black p-2 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
        <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-black">
          <Image src={src} alt={alt} fill priority sizes="(min-width: 1024px) 40vw, 92vw" className="object-cover" />
        </div>
      </div>
      <div aria-hidden="true" className="mx-auto -mt-px h-3 w-[108%] -translate-x-[3.7%] rounded-b-2xl bg-gradient-to-b from-white/30 to-white/5" />
    </div>
  );
}
