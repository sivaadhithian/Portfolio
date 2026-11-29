"use client";

import { useState } from "react";
import Image from "next/image";
import type { Project } from "@/types/portfolio";

function initials(title: string): string {
  return title
    .replace(/\(.*?\)/g, "")
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

/**
 * Cover image when the project has one; otherwise (or if the file fails to load) a neutral
 * tile with the project's initials. No fake screenshots.
 */
export default function ProjectPreview({ project }: { project: Pick<Project, "title" | "cover_image_url"> }) {
  const [failed, setFailed] = useState(false);
  const showImage = project.cover_image_url && !failed;

  return (
    <div className="relative aspect-[16/7] overflow-hidden rounded-xl border border-line bg-gradient-to-br from-white/[0.10] via-white/[0.03] to-black/40">
      {showImage ? (
        <Image
          src={project.cover_image_url!}
          alt={`${project.title} preview`}
          fill
          sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 92vw"
          className="object-cover"
          onError={() => setFailed(true)}
          // an image that already failed before this page became interactive
          ref={(el) => {
            if (el && el.complete && el.naturalWidth === 0) setFailed(true);
          }}
        />
      ) : (
        <div aria-hidden="true" className="grid h-full place-items-center">
          <span className="text-metal text-4xl font-extrabold tracking-tight">{initials(project.title)}</span>
        </div>
      )}
    </div>
  );
}
