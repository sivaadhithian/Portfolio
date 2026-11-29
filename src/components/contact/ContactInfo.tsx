import { Mail, MapPin } from "lucide-react";
import { SOCIAL_ICONS } from "@/components/ui/SocialIcon";
import { EMAIL, SOCIALS } from "@/content/content";
import { cn } from "@/lib/utils";

function InfoCard({ icon, title, lines }: { icon: React.ReactNode; title: string; lines: [string, string?] }) {
  return (
    <li className="flower-tile flex items-center gap-5 rounded-2xl border border-line bg-white/[0.03] p-5 backdrop-blur-sm">
      <span className="flower-icon grid size-16 shrink-0 place-items-center rounded-2xl border border-line bg-white/[0.06]">{icon}</span>
      <div className="min-w-0">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="mt-0.5 break-words text-base font-light">{lines[0]}</p>
        {lines[1] && <p className="mt-0.5 text-sm font-light text-muted">{lines[1]}</p>}
      </div>
    </li>
  );
}

export default function ContactInfo({ emailNote, locationTitle, locationNote }: { emailNote: string; locationTitle: string; locationNote: string }) {
  return (
    <>
      <ul className="space-y-4">
        {EMAIL && <InfoCard icon={<Mail className="size-7" strokeWidth={1.5} aria-hidden="true" />} title="Email" lines={[EMAIL, emailNote]} />}
        {locationTitle && <InfoCard icon={<MapPin className="size-7" strokeWidth={1.5} aria-hidden="true" />} title="Location" lines={[locationTitle, locationNote]} />}
      </ul>

      <section aria-labelledby="find-me" className="mt-10">
        <h2 id="find-me" className="text-2xl font-semibold">
          Find me on
        </h2>
        <ul className="mt-5 flex flex-wrap gap-3">
          {SOCIALS.map((s) => {
            const Icon = SOCIAL_ICONS[s.platform];
            const body = (
              <>
                <Icon className="size-5" aria-hidden="true" /> {s.label}
              </>
            );
            const cls = "flower-chip inline-flex items-center gap-2.5 rounded-full border px-5 py-3 text-[15px]";
            return (
              <li key={s.platform}>
                {s.href ? (
                  <a
                    href={s.href}
                    target={s.platform === "email" ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    className={cn(cls, "focus-ring border-white/40 transition-colors hover:bg-white/10")}
                  >
                    {body}
                  </a>
                ) : (
                  <span className={cn(cls, "border-white/15 text-white/35")} title="Link coming soon">
                    {body}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
