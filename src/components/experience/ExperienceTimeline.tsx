import ExperiencePlanets from "@/components/experience/ExperiencePlanets";
import { formatMonth } from "@/data/experience";
import type { Experience } from "@/types/portfolio";

/** Server part: works out the date text (formatMonth is server-only), then hands over to the clickable planets. */
export default function ExperienceTimeline({ items }: { items: readonly Experience[] }) {
  const entries = items.map((e) => ({
    item: e,
    dateLabel:
      e.end_date === e.start_date
        ? formatMonth(e.start_date)
        : `${formatMonth(e.start_date)} – ${e.end_date ? formatMonth(e.end_date) : "Present"}`,
  }));
  return <ExperiencePlanets entries={entries} />;
}
