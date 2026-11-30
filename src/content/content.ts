/* =====================================================================================
   YOUR CONTENT: type everything here. This is the only file you need to edit for text.
   -------------------------------------------------------------------------------------
   HOW TO EDIT
   - Change the text between the quote marks "like this". Keep the quotes and commas.
   - "" (empty quotes) means "not set yet". Empty links and images are hidden automatically.
   - Lists use square brackets: ["one", "two", "three"].
   - Save the file; the website updates (run `npm run dev` to preview).
   - If you make a typo, the terminal shows an error naming the line. Fix it or send it to me.
   - Icons: type one of the names in src/components/ui/Icon.tsx (e.g. "infinity", "server").
   - Images: put files in the `public` folder, then type the path, e.g. "/projects/my-app/1.webp".
   Nothing in this file may claim something that is not true. Do not invent anything.
   ===================================================================================== */

import type { IconName } from "@/components/ui/Icon";
import type { ProjectCategory } from "@/types/portfolio";

/* ------------------------------ 1. YOU + HOMEPAGE ---------------------------------- */

/** Your email address. Used on the Contact page and the email icon. "" = hidden. */
export const EMAIL = "sivaadhithian@gmail.com";

/** Link to your resume PDF. Put the file in `public/` and type e.g. "/resume.pdf". "" = button disabled. */
export const RESUME_HREF = "";

/** Footer copyright line: "© <year> <name>". */
export const COPYRIGHT = { year: "2026", name: "Sivaadhithian" };

/** Shown in the footer as "Last updated: <this text>". Type it by hand (e.g. "November 2026") whenever you update the site. "" = hidden. */
export const LAST_UPDATED = "29 November 2026";

export const HERO = {
  greeting: "HI, IM",
  firstName: "SIVA", // shown light
  lastName: "ADHITHIAN", // shown bold
  tagline: "CSE Student | Learning by Building | Curious Problem Solver",
};

/** The three quick-question buttons in the KK chat card on the homepage. */
export const KK_SUGGESTIONS = [
  "What is he learning?",
  "Tell me about his projects",
  "What is he working toward?",
];

export type SocialPlatform = "github" | "linkedin" | "email";
export interface SocialEntry {
  platform: SocialPlatform;
  label: string;
  href: string; // "" = icon shown dimmed, not clickable
}

/** Paste your full profile URLs (they must start with https://). */
export const SOCIALS: readonly SocialEntry[] = [
  { platform: "github", label: "GitHub", href: "https://github.com/sivaadhithian" },
  { platform: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/siva-adhithian-217a18366" },
  { platform: "email", label: "Email", href: EMAIL ? `mailto:${EMAIL}` : "" },
];

/* ---------------------------------- 2. ABOUT PAGE ---------------------------------- */

export interface Highlight {
  title: string;
  description: string;
  icon: IconName;
}
export interface Interest {
  label: string;
  icon: IconName;
}

/** The four cards on the right. Add or remove lines freely (4 looks best). */
const HIGHLIGHTS: readonly Highlight[] = [
  { title: "CSE Student", description: "Learning computer science through coursework and projects", icon: "graduation-cap" },
  { title: "Learning by Building", description: "Trying ideas out by making small, practical projects", icon: "code-xml" },
  { title: "Curious Problem Solver", description: "Enjoys breaking problems down and exploring solutions", icon: "lightbulb" },
  { title: "Always Exploring", description: "Interested in learning how new technologies work", icon: "graduation-cap" },
];

/** The chips under "My Interests". */
const INTERESTS: readonly Interest[] = [
  { label: "Web Development", icon: "globe" },
  { label: "Artificial Intelligence", icon: "brain" },
  { label: "DevOps", icon: "infinity" },
  { label: "Problem Solving", icon: "puzzle" },
  { label: "Robotics", icon: "bot" },
  { label: "Music", icon: "music" },
  { label: "Sports", icon: "ball" },
  { label: "Exploring Foods", icon: "utensils" },
];

export const ABOUT = {
  intro:
    "I'm Siva Adhithian, a Computer Science Engineering student at Amrita University. I'm still learning and exploring different areas of software development, and I learn best by trying things out through projects. I'm currently interested in web development, AI, DevOps and robotics, and I'm focused on improving one step at a time.",
  highlights: HIGHLIGHTS,
  interests: INTERESTS,
};

/* ---------------------------------- 3. PROJECTS ------------------------------------ */
/* One block per project. The card on /projects uses the top part; the page that opens
   when you click a card (/projects/<slug>) uses everything. Copy a whole block to add a
   project; delete a block to remove one. Fill what you know, leave the rest empty.     */

export interface ProjectContent {
  /** Web address part: /projects/<slug>. Lowercase letters, numbers and hyphens only. Must be unique. */
  slug: string;
  title: string;
  /** One or two sentences shown on the card. */
  summary: string;
  /** "web" | "ai_ml" | "desktop" | "databases" | "other" (decides the filter button) */
  category: ProjectCategory;
  /** Small chips on the card (3 to 4 work best). */
  tags: string[];
  githubUrl: string; // "" = no GitHub button
  liveUrl: string; // "" = no Live Demo button
  /** Card picture, e.g. "/projects/docin-lens/cover.webp". "" = a neutral tile with initials. */
  coverImage: string;

  /* ---- details page ---- */
  domain: string; // e.g. "AI / NLP"
  role: string; // e.g. "Full Stack Developer"
  timeline: string; // e.g. "2 Months"
  teamSize: string; // e.g. "Individual Project"
  overview: string; // a paragraph about the project
  features: { title: string; description: string; icon?: IconName }[];
  /** Full list for the "Tech Stack" section. Empty = the card chips are used. */
  techStack: string[];
  /** Slideshow pictures, in order. */
  screenshots: { src: string; alt: string }[];
  /** "What I learned" paragraph. */
  learned: string;
}

export const PROJECTS: readonly ProjectContent[] = [
  /*{
    slug: "billing-software",
    title: "Billing Software (BSV)",
    summary: "A desktop billing tool for selecting products, preparing bills and keeping shipping details organised.",
    category: "desktop",
    tags: ["Electron", "JavaScript", "HTML", "JSON"],
    githubUrl: "https://github.com/sivaadhithian/SVBS.git",
    liveUrl: "",
    coverImage: "",
    domain: "Desktop Application",
    role: "Student Developer",
    timeline: "",
    teamSize: "",
    overview: "A desktop application project built to practise creating a simple billing workflow. The interface is planned around a product list and a bill view, with shipping details stored separately.",
    features: [
      { title: "Product Selection", description: "Use plus and minus controls to adjust product quantities for a bill." },
      { title: "Bill View", description: "Review selected products and quantities in a dedicated bill area." },
      { title: "Shipping Details", description: "Keep customer and shipping information separate from the product bill data." },
    ],
    techStack: ["Electron", "JavaScript", "HTML", "CSS", "JSON"],
    screenshots: [],
    learned: "This project is helping me practise building desktop interfaces with Electron, organising application data in JSON, and separating different parts of a workflow.",
  },*/
  {
    slug: "portfolio-website",
    title: "Portfolio Website",
    summary: "A personal portfolio built with Next.js and TypeScript, with project pages and an AI assistant concept named KK.",
    category: "web",
    tags: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS"],
    githubUrl: "",
    liveUrl: "",
    coverImage: "/images/portfolio/portfolio-banner.png",
    domain: "Web Development",
    role: "Student Developer",
    timeline: "",
    teamSize: "Individual Project",
    overview: "My personal portfolio website, where I can present my background, interests and projects. I'm building it while learning more about modern frontend development and connecting a data backend.",
    features: [
      { title: "Project Pages", description: "Present project summaries and details in one place." },
      { title: "Responsive Interface", description: "Use a dark visual style and animated interface elements to shape the browsing experience." },
      { title: "KK Assistant", description: "A portfolio assistant concept intended to answer questions about my background and projects." },
    ],
    techStack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Supabase", "Framer Motion", "Gemini API"],
    screenshots: [],
    learned: "Working on this portfolio is helping me understand how pages and components fit together in Next.js, how TypeScript describes data, and how a backend and an AI API can be connected. The assistant still depends on its API configuration to work fully.",
  },
  {
    slug: "easy-learning-platform",
    title: "Easy Learning Platform (ELP)",
    summary: "A group UID project exploring interactive, gamified learning activities for children.",
    category: "web",
    tags: ["HTML", "CSS", "JavaScript", "Firebase", "ElectronJS"],
    githubUrl: "https://github.com/sivaadhithian/Easy-Learning-Platform.git",
    liveUrl: "",
    coverImage: "/images/elp/ELP1.png", // file: public/images/elp/ELP1.png (capital letters must match exactly)
    domain: "Educational Software",
    role: "Student Developer",
    timeline: "1 month",
    teamSize: "Group Project",
    overview: "A user-interface design project focused on making learning more interactive for children. The project includes learning activities, daily quizzes and a streak-style motivation feature.",
    features: [
      { title: "Authentication", description: "Provide a sign-in flow for users." },
      { title: "Learning Activities", description: "Organise learning content in an interactive interface." },
      { title: "Daily Quiz", description: "Give learners a way to practise through quizzes." },
      { title: "Learning Streaks", description: "Use streaks to encourage learners to return regularly." },
    ],
    techStack: ["Firebase", "ElectronJS", "EmailJS", "HTML", "CSS", "JavaScript"],
     screenshots: [
        { src: "/images/elp/ELP1.png", alt: "Easy Learning Platform cover" },
        { src: "/images/elp/elps1.png", alt: "ELP login screen" },
        { src: "/images/elp/elps2.png", alt: "ELP create account screen" },
        { src: "/images/elp/elps3.png", alt: "ELP forgot password screen" },
        { src: "/images/elp/elps4.png", alt: "ELP home page with learning options" },
        { src: "/images/elp/elps5.png", alt: "ELP challenges page showing topics" },
        { src: "/images/elp/elps6.png", alt: "ELP progress page with streak and quiz scores" },
        { src: "/images/elp/elps7.png", alt: "ELP admin panel for adding quiz questions" },
      ],
    learned: "I gained practice working with Firebase and combining HTML, CSS and JavaScript into a group project. It also gave me experience thinking about how interface choices can make learning feel more engaging.",
  },
];

/* ----------------------------------- 4. SKILLS -------------------------------------- */
/* Plain text only: no logos, no percentages. Add, remove or rename groups and items freely. */

export const SKILLS_PAGE = {
  intro:
    "A collection of technologies, tools, and concepts I've learned and worked with.",
};

export interface SkillGroup {
  name: string;
  description: string;
  items: string[];
}

export const SKILLS: readonly SkillGroup[] = [
  {
    name: "Programming Languages",
    description: "Languages I use to solve problems and build applications.",
    items: ["Python", "Java", "C", "C++", "JavaScript", "TypeScript"],
  },
  {
    name: "Frameworks & Libraries",
    description: "Frameworks and libraries I use to build modern applications.",
    items: ["Next.js", "React", "Tailwind CSS", "Electron"],
  },
  {
    name: "Databases",
    description: "Databases I use for data storage and management.",
    items: ["MySQL", "Firebase", "Supabase"],
  },
  {
    name: "Tools & Platforms",
    description: "Tools I use for development, deployment and more.",
    items: ["Git", "GitHub", "VS Code", "Vercel", "Linux"],
  },
  {
    name: "Other Skills",
    description: "Other concepts and domains I have experience with.",
    items: [
      "Data Structures & Algorithms",
      "DataBase Management System",
      "Web Development",
      "Problem Solving",
    ],
  },
];

/* --------------------------------- 5. EXPERIENCE ------------------------------------ */
/* Leave the list empty if you have none yet: the page then shows the friendly note below. */

export const EXPERIENCE_PAGE = {
  intro: "I'm still building experience through coursework, personal projects and learning by doing.",
  emptyTitle: "My experience is still growing",
  emptyText: "I haven't added formal roles or internships yet. For now, feel free to explore the projects I've been learning through.",
};

export interface ExperienceContent {
  role: string;
  organization: string;
  location: string; // "" to hide
  start: string; // "2025-06" (year-month)
  end: string; // "" = present
  responsibilities: string[];
}

export const EXPERIENCE: readonly ExperienceContent[] = [
  // Add internships, club roles, hackathons or other real experience here when you want to include them.
];

/* ------------------------------ 5b. ACHIEVEMENTS & CERTIFICATES -------------------- */
/* Shown as a section at the bottom of the Experience page. While the list is empty the whole section is hidden.
   Add one block per achievement. Only add real ones: nothing here may claim something that is not true.
   date is year-month ("2026-03"). link: "" = no link, otherwise a full https:// address (opens in a new tab).
   kind is optional: "hackathon" | "certificate" | "award" | "other" (leave it out for no label). */

export type AchievementKind = "hackathon" | "certificate" | "award" | "other";
export interface Achievement {
  title: string;
  issuer: string; // who gave it: organisation, platform, event
  date: string; // "2026-03"
  link?: string; // "" or left out = no link
  kind?: AchievementKind;
}

export const ACHIEVEMENTS_TITLE = "Achievements & Certificates";

export const ACHIEVEMENTS: readonly Achievement[] = [
  // PLACEHOLDER EXAMPLES (not real, so they are commented out and nothing false is ever shown).
  // To use one: copy it above this comment, remove the // marks, and replace EVERY value with your real details.
  //
  // {
  //   title: "EXAMPLE ONLY: Hackathon Participant",
  //   issuer: "EXAMPLE ONLY: Some Hackathon",
  //   date: "2026-01",
  //   link: "",
  //   kind: "hackathon",
  // },
  // {
  //   title: "EXAMPLE ONLY: Course Completion Certificate",
  //   issuer: "EXAMPLE ONLY: Some Learning Platform",
  //   date: "2026-02",
  //   link: "https://example.com/certificate",
  //   kind: "certificate",
  // },
];

/* ----------------------------------- 6. CONTACT ------------------------------------- */
/* (Contact page is built in Phase 7.) */

export const CONTACT = {
  intro: "I'm open to connecting with people who enjoy building, learning and sharing ideas.",
  emailNote: "Feel free to reach out with a question, project idea or just to say hello.",
  locationTitle: "",
  locationNote: "",
  formIntro: "Have a question or an idea to share? I'd be happy to hear from you.",
};
