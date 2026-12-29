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
export const LAST_UPDATED = "26 December 2026";

export const HERO = {
  greeting: "HI, I'M",
  firstName: "SIVA", // shown light
  lastName: "ADHITHIAN", // shown bold
  tagline: "Computer Science Undergraduate | Aspiring DevOps & Cloud Engineer",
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
  { title: "Computer Science Undergraduate", description: "Building a foundation in computer science through coursework, problem-solving and practical projects.", icon: "graduation-cap" },
  { title: "Project-Driven Learner", description: "Turning ideas into working applications and learning from the process of building them.", icon: "code-xml" },
  { title: "Web & Application Development", description: "Exploring modern web technologies and developing useful applications for real needs.", icon: "lightbulb" },
  { title: "DevOps & Cloud Enthusiast", description: "Developing Linux and systems fundamentals while exploring automation, DevOps and cloud engineering.", icon: "cloud" },
];

/** The chips under "My Interests". */
const INTERESTS: readonly Interest[] = [
  { label: "Web Development", icon: "globe" },
  { label: "Artificial Intelligence", icon: "brain" },
  { label: "DevOps", icon: "infinity" },
  { label: "Cloud Computing", icon: "cloud" },
  { label: "Problem Solving", icon: "puzzle" },
  { label: "Music", icon: "music" },
  { label: "Sports", icon: "ball" },
  { label: "Exploring Foods", icon: "utensils" },
];

export const ABOUT = {
  intro:
    "I'm Siva Adhithian, a Computer Science and Engineering undergraduate at Amrita University, Coimbatore. I enjoy turning ideas into practical software projects and learning how the systems behind them work. I've built projects across Android and web development, and I'm currently strengthening my foundations in Linux, programming and systems while working towards DevOps and Cloud Engineering. I value learning by building, experimenting and improving step by step.",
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
  {
    slug: "amrita-timetable",
    title: "Amrita Timetable",
    summary: "An Android app for managing weekly classes, checking daily schedules, keeping track of academic dates and sharing timetables with classmates.",
    category: "other",
    tags: ["Kotlin", "Jetpack Compose", "Room", "Android"],
    githubUrl: "https://github.com/sivaadhithian/AmritaTimetable",
    liveUrl: "",
    coverImage: "/images/AT/coverimage1.png",
    domain: "Android Development",
    role: "Student Developer",
    timeline: "1 month",
    teamSize: "Individual Project",
    overview: "Amrita Timetable is an Android app designed to help students manage their college schedule. Students can add courses and arrange weekly classes, including sessions that take more than one slot. The daily view shows the selected date's timetable and allows one-day changes, while the academic calendar supports holidays and days that follow another weekday's timetable. The app also includes events, course reminders, home-screen widgets, class notifications and timetable sharing through a code or QR code. It includes an assisted timetable setup flow where a timetable photo or PDF can be processed with an external AI assistant and the returned timetable can be previewed before saving.",
    features: [
      { title: "Timetable Editor", description: "Add courses and arrange weekly classes, including labs, mentoring hours, electives and sessions that use multiple slots." },
      { title: "Daily Timetable", description: "Browse dates and view the schedule for each day. Cancel a class, replace its course or add a class for one date without changing the regular weekly timetable." },
      { title: "Academic Calendar", description: "Manage holidays and special working days that follow another weekday's timetable. Import calendar data using a share code." },
      { title: "AI-Assisted Setup", description: "Use the in-app instructions to send a timetable photo or PDF to an external AI assistant, then paste its reply and preview the timetable before saving." },
      { title: "Events and Reminders", description: "Add personal events and short reminders for courses. Receive a notification for your own events." },
      { title: "Class Notifications", description: "Get a class notification on class days showing the current and next class, a countdown and the venue, with display options in Settings." },
      { title: "Home-Screen Widgets", description: "View timetable, calendar and events information from an Android home-screen widget." },
      { title: "Timetable Sharing", description: "Share classes, course names and rooms as a code or QR code, then scan or enter a code to import another timetable. Calendar information can be shared separately, and personal reminders are not shared." },
    ],
    techStack: ["Kotlin", "Jetpack Compose", "Material 3", "Room", "Jetpack Glance", "ZXing", "Google Code Scanner", "JUnit"],
    screenshots: [
      { src: "/images/AT/coverimage1.png", alt: "Amrita Timetable cover" },
      { src: "/images/AT/Homepage.png", alt: "Amrita Timetable home screen" },
      { src: "/images/AT/timetable.png", alt: "Amrita Timetable timetable screen" },
      { src: "/images/AT/calendar.png", alt: "Amrita Timetable academic calendar" },
      { src: "/images/AT/events.png", alt: "Amrita Timetable events screen" },
      { src: "/images/AT/settings.png", alt: "Amrita Timetable settings screen" },
      { src: "/images/AT/widget1.png", alt: "Amrita Timetable home-screen widget, view 1" },
      { src: "/images/AT/widget2.png", alt: "Amrita Timetable home-screen widget, view 2" },
      { src: "/images/AT/widget3.png", alt: "Amrita Timetable home-screen widget, view 3" },
    ],
    learned: "Building this app gave me practical experience with Kotlin and Jetpack Compose, local data storage using Room, Android notifications and home-screen widgets. I also worked on timetable and calendar logic, QR-code sharing, importing data, and keeping date-specific timetable changes separate from the regular weekly schedule.",
  },
  {
    slug: "portfolio-website",
    title: "Portfolio Website",
    summary: "A personal portfolio built with Next.js and TypeScript to present my background and projects, featuring a database-backed contact form and an AI assistant named KK.",
    category: "web",
    tags: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS"],
    githubUrl: "",
    liveUrl: "https://sivaadhithian.vercel.app/",
    coverImage: "/images/portfolio/portfolio-banner.png",
    domain: "Web Development",
    role: "Student Developer",
    timeline: "3 months",
    teamSize: "Individual Project",
    overview: "My personal portfolio website, built with Next.js and TypeScript to present my background, interests and projects. It includes dark and light themes, animated page transitions, a contact form that stores messages in Supabase, and KK, an AI assistant that answers questions about my work using information stored in the database. Building it gave me practical experience with modern web development, application routing, server-side APIs, database integration and deployment.",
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
    summary: "A group user-interface design project for children, bringing learning activities, daily quizzes and progress-based motivation together in an interactive application.",
    category: "web",
    tags: ["HTML", "CSS", "JavaScript", "Firebase", "ElectronJS"],
    githubUrl: "https://github.com/sivaadhithian/Easy-Learning-Platform.git",
    liveUrl: "",
    coverImage: "/images/elp/ELP1.png", // file: public/images/elp/ELP1.png (capital letters must match exactly)
    domain: "Educational Software",
    role: "Student Developer",
    timeline: "1 month",
    teamSize: "Group Project",
    overview: "Easy Learning Platform is a group user-interface design project focused on making learning more interactive for children. It brings together learning activities, daily quizzes and a streak-style motivation feature in an accessible application interface.",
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
    "Technologies, tools and computer science foundations I've studied and applied while building projects. This list reflects my current learning and practical experience.",
};

export interface SkillGroup {
  name: string;
  description: string;
  items: string[];
}

export const SKILLS: readonly SkillGroup[] = [
  {
    name: "Programming Languages",
    description: "Languages I've studied and used to solve problems and build applications.",
    items: ["Python", "Java", "C", "C++", "JavaScript", "TypeScript"],
  },
  {
    name: "Web Development",
    description: "Frameworks and technologies used to build responsive web applications.",
    items: ["React", "Next.js", "Tailwind CSS", "HTML", "CSS"],
  },
  {
    name: "Application Development",
    description: "Tools and frameworks used in desktop and Android application projects.",
    items: ["Kotlin", "Jetpack Compose", "Electron"],
  },
  {
    name: "Databases & Backend",
    description: "Platforms and databases I've worked with for application data and backend features.",
    items: ["MySQL", "Firebase", "Supabase"],
  },
  {
    name: "Systems & Development Tools",
    description: "Development tools and systems foundations used in my learning and project workflow.",
    items: ["Linux", "Bash", "Networking Fundamentals", "Git", "GitHub", "VS Code", "Vercel"],
  },
  {
    name: "Computer Science Foundations",
    description: "Core concepts I practise through coursework and programming exercises.",
    items: [
      "Data Structures & Algorithms",
      "Object-Oriented Programming",
      "Database Management Systems",
      "Problem Solving",
    ],
  },
];

/* --------------------------------- 5. EXPERIENCE ------------------------------------ */
/* Leave the list empty if you have none yet: the page then shows the friendly note below. */

export const EXPERIENCE_PAGE = {
  intro: "I'm building practical experience through independent projects, collaborative work and continuous technical learning.",
  emptyTitle: "My professional experience is growing",
  emptyText: "I haven't listed a formal internship or professional role here yet. In the meantime, explore my projects to see the applications I've built and the technologies I've worked with.",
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
    {
    slug: "oracle-java-foundations",
    title: "Oracle Java Foundations",
    issuer: "Oracle",
    date: "2026-04",
    summary: "Completed Oracle Java Foundations and strengthened my foundation in Java programming.",
    description: [
      "Completed the Oracle Java Foundations learning path, developing a foundation in Java programming.",
      "The coursework strengthened my understanding of Java fundamentals and object-oriented programming."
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
  intro: "Have a project idea, a question or an opportunity to discuss? I'd be glad to connect.",
  emailNote: "For project discussions, collaboration or general enquiries, reach me by email or use the contact form.",
  locationTitle: "",
  locationNote: "",
  formIntro: "Share a few details about your message and I'll get back to you as soon as I can.",
};
