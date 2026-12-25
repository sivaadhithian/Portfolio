import type { IconName } from "@/components/ui/Icon";
import type { ProjectCategory } from "@/types/portfolio";

/* ------------------------------ 1. YOU + HOMEPAGE ---------------------------------- */

/** Your email address. Used on the Contact page and the email icon. "" = hidden. */
export const EMAIL = "sivaadhithian@gmail.com";

/** Link to your resume PDF. Put the file in `public/` and type e.g. "/resume.pdf". "" = button disabled. */
export const RESUME_HREF = "/resume.pdf";

/** Footer copyright line: "© <year> <name>". */
export const COPYRIGHT = { year: "2026", name: "Sivaadhithian" };

/** Shown in the footer as "Last updated: <this text>". Type it by hand (e.g. "November 2026") whenever you update the site. "" = hidden. */
<<<<<<< HEAD
export const LAST_UPDATED = "25 December 2026";
=======
export const LAST_UPDATED = "24 December 2026";
>>>>>>> 80d5a0f62e75937c07968f3e76ecbefde762cd4d

export const HERO = {
  greeting: "HI, I'M",
  firstName: "SIVA", // shown light
  lastName: "ADHITHIAN", // shown bold
  tagline: "CSE Student | Building Unique Things | Learning by Doing",
};

/** The three quick-question buttons in the KK chat card on the homepage. */
export const KK_SUGGESTIONS = [
  "What is he learning?",
  "Tell me about his projects",
  "What are his skills?",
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
  { title: "Loves Unique Things", description: "Enjoys building ideas in my own way and making things unique", icon: "lightbulb" },
  { title: "Always Exploring", description: "Interested in learning how new technologies work", icon: "graduation-cap" },
];

/** The chips under "My Interests". */
const INTERESTS: readonly Interest[] = [
  { label: "Web Development", icon: "globe" },
  { label: "Artificial Intelligence", icon: "brain" },
  { label: "DevOps", icon: "infinity" },
  { label: "Cloud Computing", icon: "cloud" }, // NOTE: add "cloud" to IconName / Icon.tsx if it isn't there yet
  { label: "Problem Solving", icon: "puzzle" },
  { label: "Music", icon: "music" },
  { label: "Sports", icon: "ball" },
  { label: "Exploring Foods", icon: "utensils" },
];

export const ABOUT = {
  intro:
    "I'm Siva Adhithian, a Computer Science Engineering student at Amrita University. I'm still learning and exploring different areas of software development, and I learn best by trying things out through projects. I like making things unique, so I enjoy building ideas in my own way. I'm currently interested in web development, AI, DevOps and cloud computing, and I'm focused on improving one step at a time.",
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
    slug: "amrita-timetable",
    title: "Amrita Timetable",
    summary: "An Android app for Amrita students to see today's classes, manage their timetable and academic calendar, and share it with classmates.",
    category: "other",
    tags: ["Kotlin", "Jetpack Compose", "Room", "Android"],
    githubUrl: "https://github.com/sivaadhithian/AmritaTimetable",
    liveUrl: "",
    coverImage: "/images/AT/coverimage1.png",
    domain: "Android Development",
    role: "Student Developer",
    timeline: "1 month",
    teamSize: "Individual Project",
    overview: "Amrita Timetable is an Android app built around the college day. It shows today's classes, lets students edit their weekly timetable and courses, and follows an academic calendar with holidays and days that run on another day's timetable. It also offers a home screen widget, class notifications and timetable sharing between students.",
    features: [
      { title: "Today View", description: "See the day's classes, and cancel or replace a class for that day only." },
      { title: "Timetable Editor", description: "Add courses and arrange classes and multi-slot sessions across the week." },
      { title: "Academic Calendar", description: "Handle holidays and working days that follow another day's timetable." },
      { title: "Events and Reminders", description: "Add dated events and attach short reminders to courses." },
      { title: "Notifications", description: "Show the current and next class on class days." },
      { title: "Home Screen Widget", description: "Check today's timetable without opening the app." },
      { title: "Timetable Sharing", description: "Share a timetable as a text code or QR code and import a classmate's." },
    ],
    techStack: ["Kotlin", "Jetpack Compose", "Material 3", "Room", "Jetpack Glance", "ZXing", "Google Code Scanner", "JUnit"],
    screenshots: [
      { src: "/images/AT/coverimage1.png", alt: "Amrita Timetable cover" },
      { src: "/images/AT/Homepage.png", alt: "Amrita Timetable home screen" },
      { src: "/images/AT/timetable.png", alt: "Amrita Timetable timetable screen" },
      { src: "/images/AT/calendar.png", alt: "Amrita Timetable academic calendar" },
      { src: "/images/AT/events.png", alt: "Amrita Timetable events screen" },
      { src: "/images/AT/settings.png", alt: "Amrita Timetable settings screen" },
      { src: "/images/AT/widget1.png", alt: "Amrita Timetable home screen widget, view 1" },
      { src: "/images/AT/widget2.png", alt: "Amrita Timetable home screen widget, view 2" },
      { src: "/images/AT/widget3.png", alt: "Amrita Timetable home screen widget, view 3" },
    ],
    learned: "This project gave me practice building an Android app with Kotlin and Jetpack Compose, storing data with Room, keeping the schedule logic separate so it can be tested, and working with widgets, notifications and alarms.",
  },
  {
    slug: "portfolio-website",
    title: "Portfolio Website",
    summary: "A personal portfolio built with Next.js and TypeScript, with project pages, a contact form and an AI assistant named KK.",
    category: "web",
    tags: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS"],
    githubUrl: "",
    liveUrl: "",
    coverImage: "/images/portfolio/portfolio-banner.png",
    domain: "Web Development",
    role: "Student Developer",
    timeline: "3 months",
    teamSize: "Individual Project",
    overview: "My personal portfolio website, built over about three months to present my background, interests and projects. It is made with Next.js and TypeScript, with a dark and light theme, animated page transitions, a contact form that saves messages to a database, and KK, an assistant that answers questions about me. I built it while learning modern web development, from components and routing to databases, APIs and deployment.",
    features: [
      { title: "Project Pages", description: "Show each project with its summary, features, tech stack and screenshots." },
      { title: "Dark and Light Themes", description: "Switch between a night-sky theme and a daytime theme, and the choice is remembered." },
      { title: "Animated Interface", description: "A galaxy intro, a twinkling star background and page transitions drawn with the HTML canvas." },
      { title: "Contact Form", description: "Messages are checked, protected against spam and saved in a Supabase database." },
      { title: "KK Assistant", description: "A chat assistant that answers questions about me using Gemini and facts stored in the database." },
    ],
    techStack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Supabase", "Framer Motion", "Gemini API", "Vercel"],
    screenshots: [
      { src: "/images/portfolio/portfolio-banner.png", alt: "Portfolio website banner" },
      { src: "/images/portfolio/supabase.png", alt: "Portfolio website database in Supabase" },
      { src: "/images/portfolio/gemini.png", alt: "Portfolio website KK assistant using Gemini" },
    ],
    learned: "Building this portfolio helped me understand how pages, components and routes fit together in Next.js, and how TypeScript describes data. I also learned how a database and an AI API can be connected safely through server-side code, how to protect a public contact form with validation and rate limiting, and how to deploy a site with GitHub and Vercel.",
  },
  {
    slug: "easy-learning-platform",
    title: "Easy Learning Platform (ELP)",
    summary: "A group UID project exploring interactive, learning activities for children.",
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
      "Object-Oriented Programming",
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
  /** Slideshow pictures shown beside the text, e.g. { src: "/images/experience/team.jpg", alt: "Our team" }. Leave out for no slideshow. */
  images?: { src: string; alt: string }[];
}

export const EXPERIENCE: readonly ExperienceContent[] = [
  // Add internships, club roles, hackathons or other real experience here when you want to include them.
  // SAMPLE FOR TESTING ONLY (not real). Delete this block before publishing.
  /*{
    role: "SAMPLE: Software Intern",
    organization: "SAMPLE Company",
    location: "Coimbatore, India",
    start: "2026-06",
    end: "",
    responsibilities: [
      "SAMPLE: Built and tested small features for a web application.",
      "SAMPLE: Fixed bugs and wrote documentation for the team.",
      "SAMPLE: Learned Git workflows by reviewing code with teammates.",
    ],
    // SAMPLE pictures borrowed from ELP. Replace with your own.
    images: [
      { src: "/images/elp/elps4.png", alt: "SAMPLE picture 1" },
      { src: "/images/elp/elps5.png", alt: "SAMPLE picture 2" },
      { src: "/images/elp/elps6.png", alt: "SAMPLE picture 3" },
      { src: "/images/elp/elps7.png", alt: "SAMPLE picture 4" },
    ],
  },*/
];

/* ------------------------------ 5b. ACHIEVEMENTS & CERTIFICATES -------------------- */
/* Shown as a section at the bottom of the Experience page. While the list is empty the whole section is hidden.
   Add one block per achievement. Only add real ones: nothing here may claim something that is not true.
   date is year-month ("2026-03"). link: "" = no link, otherwise a full https:// address (opens in a new tab).
   kind is optional: "hackathon" | "certificate" | "award" | "other" (leave it out for no label). */

export type AchievementKind = "hackathon" | "certificate" | "award" | "other";
export interface Achievement {
  /** Used in the page address: /achievements/<slug>. Lowercase letters, numbers and hyphens only. Must be unique. */
  slug: string;
  title: string;
  issuer: string; // who gave it: organisation, platform, event
  date: string; // "2026-03"
  /** Short line shown on the card in the list. */
  summary?: string;
  /** Your explanation, shown on the detail page. One string per paragraph. */
  description?: string[];
  /** Badge, certificate or any pictures, shown as a slideshow on the detail page. { src: "/images/achievements/cert.png", alt: "Certificate" } */
  images?: { src: string; alt: string }[];
  link?: string; // credential / verify link. "" or left out = no link. Full https:// address, opens in a new tab.
  kind?: AchievementKind;
}

export const ACHIEVEMENTS_TITLE = "Achievements & Certificates";

export const ACHIEVEMENTS: readonly Achievement[] = [
  // SAMPLE ENTRIES FOR TESTING ONLY (not real). Delete this block before publishing.
  /*{
    slug: "sample-hackathon",
    title: "SAMPLE: Hackathon Participant",
    issuer: "SAMPLE Hackathon",
    date: "2026-11",
    summary: "SAMPLE: Built a working prototype with a team in 24 hours.",
    description: [
      "SAMPLE: This is where you explain what the event was, what your team built and what you learned.",
      "SAMPLE: Each string in this list becomes its own paragraph on the detail page.",
    ],
    images: [
      { src: "/images/portfolio/portfolio-banner.png", alt: "SAMPLE picture 1" },
      { src: "/images/portfolio/supabase.png", alt: "SAMPLE picture 2" },
    ],
    kind: "hackathon",
  },*/
  // PLACEHOLDER EXAMPLES (not real, so they are commented out and nothing false is ever shown).
  // To use one: copy it above this comment, remove the // marks, and replace EVERY value with your real details.
  //
  // {
  //   slug: "example-hackathon",
  //   title: "EXAMPLE ONLY: Hackathon Participant",
  //   issuer: "EXAMPLE ONLY: Some Hackathon",
  //   date: "2026-01",
  //   link: "",
  //   kind: "hackathon",
  // },
  // {
  //   slug: "example-certificate",
  //   title: "EXAMPLE ONLY: Course Completion Certificate",
  //   issuer: "EXAMPLE ONLY: Some Learning Platform",
  //   date: "2026-02",
  //   link: "https://example.com/certificate",
  //   kind: "certificate",
  // },
    {
    slug: "oracle-java-foundations",
    title: "Oracle Java Foundations",
    issuer: "Oracle",
    date: "2026-04",
    summary: "Successfully completed the Oracle Java Foundations course in 2026.",
    description: [
      "Completed Oracle Java Foundations, building a foundation in Java programming.",
      "This certification strengthened my understanding of Java and object-oriented programming."
    ],
    images: [
      {
        src: "/images/achievements/oracle-java-foundations.png",
        alt: "Oracle Java Foundations Certificate"
      }
    ],
    link: "https://mylearn.oracle.com/ou/learning-path/java-explorer/79726",
    kind: "certificate",
  },
];

/* ----------------------------------- 6. CONTACT ------------------------------------- */
/* (Contact page is built in Phase 7.) */

export const CONTACT = {
  intro: "I'm open to questions, collaboration and new opportunities in software development and technology.",
  emailNote: "For project inquiries or general questions, you can reach me by email or through the form.",
  locationTitle: "",
  locationNote: "",
  formIntro: "Send me a message with a few details and I'll get back to you as soon as I can.",
};
