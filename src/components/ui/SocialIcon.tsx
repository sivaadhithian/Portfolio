import type { ComponentType, SVGProps } from "react";
import { Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import type { SocialEntry, SocialPlatform } from "@/content/content";
import { cn } from "@/lib/utils";

type IconType = ComponentType<SVGProps<SVGSVGElement>>;
export const SOCIAL_ICONS: Record<SocialPlatform, IconType> = {
  github: GithubIcon,
  linkedin: LinkedinIcon,
  email: Mail,
};

/** Icon-only link. With no URL yet it shows dimmed and is not a link. */
export default function SocialIcon({ entry, className }: { entry: SocialEntry; className?: string }) {
  const Icon = SOCIAL_ICONS[entry.platform];
  const icon = <Icon className={cn("size-6", className)} aria-hidden="true" />;
  if (entry.href) {
    return (
      <a
        href={entry.href}
        aria-label={entry.label}
        target={entry.platform === "email" ? undefined : "_blank"}
        rel="noopener noreferrer"
        className="focus-ring flower-social rounded-md p-1 text-white transition-opacity hover:opacity-70"
      >
        {icon}
      </a>
    );
  }
  return (
    <span role="img" aria-label={`${entry.label} (link coming soon)`} title="Link coming soon" className="p-1 text-white/35">
      {icon}
    </span>
  );
}
