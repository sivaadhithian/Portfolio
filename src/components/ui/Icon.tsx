import {
  BookOpen, Bot, BrainCircuit, CalendarDays, Camera, Cloud, CodeXml, Container, Cpu, Database, Dumbbell,
  FileUp, Film, Gamepad2, GitBranch, Globe, GraduationCap, Heart, Infinity as InfinityIcon,
  Laptop, Layers, Lightbulb, Link, MapPin, MessageSquare, Music, Palette, Plane, Puzzle,
  Rocket, Search, ServerCog, ShieldCheck, Smartphone, Terminal, Trophy, Users, Utensils,
  UserRound, Volleyball, Workflow, Wrench, Zap,
  type LucideIcon,
} from "lucide-react";

// Icons are picked by name in src/content/content.ts. To offer a new icon, import it above
// and add one line here; its name then becomes available in the content file.
const ICONS = {
  "ball": Volleyball,
  "book-open": BookOpen,
  "bot": Bot,
  "brain": BrainCircuit,
  "calendar-days": CalendarDays,
  "camera": Camera,
  "cloud": Cloud,
  "code-xml": CodeXml,
  "container": Container,
  "cpu": Cpu,
  "database": Database,
  "dumbbell": Dumbbell,
  "file-up": FileUp,
  "film": Film,
  "gamepad-2": Gamepad2,
  "git-branch": GitBranch,
  "globe": Globe,
  "graduation-cap": GraduationCap,
  "heart": Heart,
  "infinity": InfinityIcon,
  "laptop": Laptop,
  "layers": Layers,
  "lightbulb": Lightbulb,
  "link": Link,
  "map-pin": MapPin,
  "message-square": MessageSquare,
  "music": Music,
  "palette": Palette,
  "plane": Plane,
  "puzzle": Puzzle,
  "rocket": Rocket,
  "search": Search,
  "server": ServerCog,
  "shield": ShieldCheck,
  "smartphone": Smartphone,
  "terminal": Terminal,
  "trophy": Trophy,
  "user": UserRound,
  "users": Users,
  "utensils": Utensils,
  "workflow": Workflow,
  "wrench": Wrench,
  "zap": Zap,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

export function isIconName(name: string | null | undefined): name is IconName {
  return !!name && Object.prototype.hasOwnProperty.call(ICONS, name);
}

export default function Icon({ name, className }: { name: IconName; className?: string }) {
  const Cmp: LucideIcon | undefined = ICONS[name];
  if (!Cmp) return null; // unknown name: render nothing rather than break the page
  return <Cmp className={className} aria-hidden="true" strokeWidth={1.5} />;
}
