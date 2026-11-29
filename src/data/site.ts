// Site structure and switches. Your TEXT lives in src/content/content.ts, not here.

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "Skills", href: "/skills" },
  { label: "Experience", href: "/experience" },
  { label: "Contact", href: "/contact" },
] as const;

/** true = galaxy intro plays once per browser session; false = every time the homepage loads. */
export const INTRO_ONCE_PER_SESSION = false;
