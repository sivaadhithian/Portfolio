# Portfolio — Siva Adhithian

A personal portfolio website built with **Next.js 16**, **React 19**, **TypeScript** and **Tailwind CSS**. It presents my background, projects, skills and experience, and includes a contact form backed by **Supabase** and **KK**, an AI assistant powered by **Google Gemini** that answers questions about me.

---

## Table of contents

1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Project structure](#project-structure)
4. [Getting started](#getting-started)
5. [Environment variables](#environment-variables)
6. [Database setup](#database-setup)
7. [Scripts](#scripts)
8. [Editing content](#editing-content)
9. [KK assistant](#kk-assistant)
10. [Contact form](#contact-form)
11. [Visual systems](#visual-systems)
12. [Customisation reference](#customisation-reference)
13. [Deployment](#deployment)
14. [Security](#security)
15. [Accessibility and performance](#accessibility-and-performance)
16. [Troubleshooting](#troubleshooting)

---

## Features

- **Six pages:** Home, About, Projects (with filtering and search), project detail pages, Skills, Experience and Contact.
- **Dark and light themes** with a directional "flow" transition, remembered between visits.
- **Galaxy intro** and **star-to-star page transitions** built on the HTML canvas (flowers in the light theme).
- **Dot portrait** made of tens of thousands of star-like dots, replaced by a flower portrait in the light theme.
- **Project gallery** with a screenshot slideshow, autoplay controls and keyboard support.
- **Contact form** with server-side validation, spam traps, rate limiting and email notifications.
- **KK assistant** that answers only from facts stored in the database.
- **Content-driven:** all text lives in one file and is validated at build time.
- **Accessible:** skip link, focus rings, ARIA labels, and full support for reduced-motion preferences.

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Animation | Framer Motion, HTML canvas, View Transitions API |
| Database | Supabase (PostgreSQL with Row Level Security) |
| AI | Google Gemini API |
| Email | Resend (optional) |
| Hosting | Vercel, with source on GitHub |

## Project structure

```text
.
├── public/
│   ├── images/                    Project screenshots (e.g. images/elp/)
│   ├── logo-sa.png                SA logo
│   ├── portrait.webp              Source portrait (transparent background)
│   ├── portrait-flowers.webp      Flower portrait shown in the light theme
│   └── portrait-dots.bin          Dot data for the star portrait
├── scripts/
│   ├── kk-sql.mjs                 Generates supabase/kk_knowledge.sql from content.ts
│   ├── make-dot-portrait.py       Builds portrait-dots.bin from portrait.webp
│   ├── boost-coat-skin.py         Tunes coat and skin dots
│   ├── thin-glasses-dots.py       Tunes the glasses outline
│   ├── clean-flower-edge.py       Snaps the flower portrait to a clean outline
│   └── portrait-dots.full.bin     Untouched dot build used by the tuning scripts
├── supabase/
│   ├── migrations/
│   │   ├── 0001_schema.sql        Tables and the rate-limit function
│   │   └── 0002_rls.sql           Row Level Security and permissions
│   └── kk_knowledge.sql           Facts KK may use
└── src/
    ├── app/
    │   ├── layout.tsx             Root layout, theme and intro scripts, sky stack
    │   ├── page.tsx               Home
    │   ├── globals.css            Theme variables and visual styles
    │   ├── about/  projects/  skills/  experience/  contact/
    │   ├── projects/[slug]/page.tsx   Project detail pages
    │   ├── api/contact/route.ts   Contact form endpoint
    │   ├── api/kk/route.ts        KK assistant endpoint
    │   ├── error.tsx  global-error.tsx  not-found.tsx
    │   └── favicon.ico  icon.png  apple-icon.png
    ├── components/
    │   ├── home/                  Hero, KKPreview, DotPortrait, IntroOverlay, introEngine
    │   ├── layout/                Navbar, Footer, PageMorph, UniverseSky, StarField, DaySky, ThemeTravel
    │   ├── projects/              ProjectBrowser, ProjectCard, Slideshow, DeviceFrame, ProjectSections
    │   ├── about/  contact/  experience/  skills/
    │   └── ui/                    Shared building blocks (Button, GlassCard, Icon, Reveal, ThemeToggle, ...)
    ├── content/content.ts         All site text, links and project data
    ├── data/                      Shapes content for pages and validates it (projects.ts, site.ts, ...)
    ├── lib/
    │   ├── contact/               validate.ts, rate-limit.ts, deliver.ts, notify.ts
    │   ├── kk/                    prompt.ts, gemini.ts, knowledge.ts
    │   ├── morph/                 engine.ts, sample.ts, events.ts
    │   ├── portrait/dots.ts       Dot loading and device tiers
    │   ├── supabase/admin.ts      Server-only Supabase client
    │   └── theme/switchTheme.ts   Theme switch animation
    └── types/portfolio.ts         Shared TypeScript types
```

## Getting started

**Prerequisites:** Node.js 20.9 or later, npm, and a free [Supabase](https://supabase.com) project.

```bash
# 1. Install dependencies
npm install

# 2. Create your local environment file
cp .env.example .env.local
# then fill in the values (see "Environment variables")

# 3. Run the development server
npm run dev
```

Open <http://localhost:3000>. Only one dev server can run per project folder; stop the old one before starting another.

## Environment variables

Set these in `.env.local` for local development and in your host's settings (Vercel: *Project Settings → Environment Variables*). `.env*` files are git-ignored. After changing a variable on Vercel, redeploy for it to take effect.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL (not secret) |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-only database access. **Secret.** |
| `GEMINI_API_KEY` | For KK | Google Gemini key. **Secret.** Free key at <https://aistudio.google.com/apikey> |
| `GEMINI_MODEL` | No | Overrides the default model (`gemini-3.5-flash-lite`) |
| `CONTACT_HASH_SALT` | Recommended | Random text used to hash visitor IPs |
| `RESEND_API_KEY` | No | Enables email notifications. **Secret.** |
| `CONTACT_TO_EMAIL` | With Resend | Inbox that receives notifications |
| `CONTACT_FROM_EMAIL` | No | Sender address (defaults to `Portfolio <onboarding@resend.dev>`) |
| `CONTACT_DELIVERY=console` | No | Development only: print messages in the terminal instead of saving |

Never prefix a secret with `NEXT_PUBLIC_`, and never commit real values.

## Database setup

In the Supabase **SQL Editor**, run these files in order:

1. `supabase/migrations/0001_schema.sql`: creates `contact_messages`, `rate_limits`, `kk_knowledge` and the `check_rate_limit` function.
2. `supabase/migrations/0002_rls.sql`: enables Row Level Security with no public access.
3. `supabase/kk_knowledge.sql`: loads the facts KK may use.

To test: send a message on `/contact`, then check *Table Editor → `contact_messages`*.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server (Turbopack) |
| `npm run build` | Production build. Also validates `content.ts` and checks that every referenced image exists |
| `npm start` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Generate Next.js route types, then run the TypeScript compiler |
| `npm run kk:sql` | Regenerate `supabase/kk_knowledge.sql` from `src/content/content.ts` |

Run `npm run build` before every deployment.

## Editing content

Almost all text is edited in **`src/content/content.ts`**: hero text, About, projects, skills, experience, achievements, contact text and social links. Components are never touched for text changes.

- **Add a project:** copy a block in the `PROJECTS` array and change its values. The page `/projects/<slug>` is created automatically.
- **Images:** put files under `public/images/<project>/` and reference them as `/images/<project>/<file>`. Capital letters must match exactly, because production runs on Linux. A missing file stops `npm run build` with a clear message.
- **Resume:** put the PDF in `public/` and set `RESUME_HREF`, for example `"/resume.pdf"`. While empty, the button is disabled.
- **Footer date:** update `LAST_UPDATED` whenever you publish changes.

Project content is validated in `src/data/projects.ts` (slugs, categories, `https://` links, alt text and image files).

## KK assistant

KK is the chat card on the home page (`src/components/home/KKPreview.tsx`).

**Flow:** the browser posts the question to `/api/kk` (`src/app/api/kk/route.ts`), which checks the request, applies rate limits, loads active facts from Supabase (`src/lib/kk/knowledge.ts`), builds a strict system prompt (`src/lib/kk/prompt.ts`), calls Gemini (`src/lib/kk/gemini.ts`) and returns a short bulleted answer.

- **Grounded answers:** KK uses only the facts provided. When something is missing it says so and points to the Contact page.
- **Limits:** 20 questions per hour per visitor and 300 per day in total. Adjust `PER_VISITOR` and `GLOBAL_DAILY` at the top of the route file.
- **Caching:** facts are cached for 5 minutes per server instance, so changes can take up to 5 minutes to appear.
- **Without a key or Supabase:** KK reports that it is not switched on and never fakes an answer.

### Updating what KK knows

Two options:

1. **From the website content:** run `npm run kk:sql`, then paste `supabase/kk_knowledge.sql` into the Supabase SQL Editor. This replaces only rows with `source = 'content'`.
2. **Directly in Supabase:** open *Table Editor → `kk_knowledge`* and add or edit rows. Use `source = 'manual'` so the script never overwrites them. Each fact must be 2,000 characters or fewer, and KK reads at most 30,000 characters in total. Set `is_active` to false to switch a fact off.

To change how KK answers (format, tone, rules), edit `src/lib/kk/prompt.ts`.

## Contact form

Endpoint: `src/app/api/contact/route.ts`. Every message goes through these steps:

1. JSON and same-site origin checks, and a 20,000-byte body limit.
2. Spam traps: a hidden `website` field and a minimum fill time of 2.5 seconds. Trapped requests receive a fake success and are not stored.
3. Server-side validation (`src/lib/contact/validate.ts`): name up to 100 characters, a valid email, subject up to 150, message 10 to 5,000 characters with at most 3 links.
4. Rate limiting per visitor (`src/lib/contact/rate-limit.ts`).
5. Saved to `contact_messages` with the visitor IP stored only as a salted SHA-256 hash (`src/lib/contact/deliver.ts`).
6. Optional email notification through Resend (`src/lib/contact/notify.ts`). Reply-To is the visitor's address. If sending fails, the message is still saved and the form still succeeds.

## Visual systems

| System | Files | Summary |
| --- | --- | --- |
| Themes | `src/lib/theme/switchTheme.ts`, `src/components/ui/ThemeToggle.tsx`, `src/app/layout.tsx` | `data-theme` on `<html>`, saved as `sa-theme` in `localStorage` and restored before first paint. The switch uses the View Transitions API. Browsers without it, or users who prefer reduced motion, get a colour fade |
| Sky | `UniverseSky.tsx`, `StarField.tsx`, `DaySky.tsx`, `ThemeTravel.tsx` in `src/components/layout/` | Night sky and twinkling stars (dark), blue sky with drifting clouds (light), and the scenery that flies past during a switch |
| Galaxy intro | `src/components/home/IntroOverlay.tsx`, `introEngine.ts` | Click-to-enter particle intro that builds the home page. Skipped in the light theme, with reduced motion, and on narrow non-touch windows |
| Page transitions | `src/components/layout/PageMorph.tsx`, `src/lib/morph/` | Reads the current page into points, flies them to the next page's shape, then reveals it. Stars in dark mode, flowers in light mode |
| Dot portrait | `src/components/home/DotPortrait.tsx`, `src/lib/portrait/dots.ts`, `public/portrait-dots.bin` | About 107,900 dots drawn on a canvas. Weak and touch devices draw about 22% of them |

### Rebuilding the portrait dots

```bash
pip install numpy scipy pillow opencv-python
python3 scripts/make-dot-portrait.py      # reads public/portrait.webp
python3 scripts/boost-coat-skin.py        # optional tuning; reads scripts/portrait-dots.full.bin
```

After a fresh build, copy the new `public/portrait-dots.bin` over `scripts/portrait-dots.full.bin` before running the tuning script. After replacing the flower portrait, run `python3 scripts/clean-flower-edge.py` (needs `pillow` and `numpy`).

## Customisation reference

| What to change | Where |
| --- | --- |
| KK rate limits | `PER_VISITOR`, `GLOBAL_DAILY` in `src/app/api/kk/route.ts` |
| KK answer style and rules | `src/lib/kk/prompt.ts` |
| Page-transition star budget | `STARS_FULL`, `STARS_LOW` in `src/lib/morph/engine.ts` |
| Flower colours in the light-theme morph | `DOT_COLORS` in `src/lib/morph/engine.ts` |
| Time allowed for the next page to load before a transition is skipped | `READY_TIMEOUT_MS` in `src/components/layout/PageMorph.tsx` |
| Share of dots shown on weak devices | `LOW_END_SHARE` in `src/lib/portrait/dots.ts` |
| Portrait twinkle (0 = still) | `TWINKLE_SHARE` in `src/components/home/DotPortrait.tsx` |
| Light-theme cloud speed | `FAR_CLOUDS_SECONDS`, `NEAR_CLOUDS_SECONDS` in `src/components/layout/DaySky.tsx` |
| Theme switch duration and sky melt | `--theme-time`, `--theme-sky-delay`, `--theme-sky-length` in `src/app/globals.css` |
| Galaxy intro timing | `REVEAL`, `REAL_DELAY`, `REAL_FADE`, `FADE_AT`, `FADE_LEN` in `src/components/home/introEngine.ts` |
| Play the intro once per session | `INTRO_ONCE_PER_SESSION` in `src/data/site.ts` |
| Navigation links | `NAV_LINKS` in `src/data/site.ts` |
| Tab icons | `src/app/favicon.ico`, `icon.png`, `apple-icon.png` |

## Deployment

The site is deployed on **Vercel** from this GitHub repository. Every push to `main` triggers a production build.

1. Push the repository to GitHub.
2. In Vercel choose *Add New → Project* and import the repository (framework: Next.js, default settings).
3. Add the environment variables from the table above, then deploy.
4. Run the three SQL files in Supabase if you have not already.

**Before every deployment:** `npm run lint`, `npm run typecheck` and `npm run build` should all pass.

**Custom domain:** *Project → Settings → Domains*, then add the DNS records Vercel shows at your registrar.

**Rollback:** in *Deployments*, open the last working deployment and choose *Promote to Production*.

**Dependencies:** run `npm audit --omit=dev` periodically and keep `next` on a patched release.

## Security

- Row Level Security is on for all tables, with no public policies. The anon key cannot read or write anything; only server code with the service-role key can.
- `src/lib/supabase/admin.ts` and the KK modules import `server-only`, so the build fails if they are ever imported into browser code.
- Secrets live only in environment variables. `.env*` is git-ignored.
- Visitor IP addresses are stored only as salted hashes.
- Email headers and HTML are sanitised in `src/lib/contact/notify.ts` to prevent header and HTML injection.
- Visitor text is never inserted into the KK system prompt, which reduces prompt-injection risk.
- Every API failure returns a friendly message; logs contain status codes only, never message content.

## Accessibility and performance

- Skip-to-content link, visible focus rings, semantic landmarks and ARIA labels (chat log, slideshow, theme switch).
- Screenshot alt text is required and enforced at build time.
- Reduced-motion preferences disable the intro, page transitions, slideshow autoplay and theme animation.
- Canvas layers draw once and are reused; weak devices get fewer particles.
- Images go through `next/image`. Keep screenshots to about 1600 px wide for fast loading.

## Troubleshooting

| Problem | Likely cause and fix |
| --- | --- |
| `Another next dev server is already running` | Stop the old process (`kill <PID>`), delete `.next`, then run `npm run dev` again |
| `npm run build` fails on an image | A path in `content.ts` does not exist in `public/`, or the capital letters differ |
| `Cannot find name 'PageProps'` from a bare `tsc` | Use `npm run typecheck`, which generates those types first |
| Contact form or KK says it is "not configured" | A Supabase or Gemini variable is missing or misspelled. Fix it and redeploy |
| KK returns errors | Your key may not support the default model. Set `GEMINI_MODEL` |
| KK still shows old facts | Facts are cached for up to 5 minutes. Redeploy to refresh immediately |
| Page transition shows no dots | The next page took longer than `READY_TIMEOUT_MS`, or reduced motion is enabled |
| Old tab icon | Browsers cache favicons. Try a private window |
| `npm run kk:sql` says `package.json` not found | Run it from the project folder, not your home directory |

---

**Author:** Siva Adhithian, Computer Science Engineering student, Amrita University
**GitHub:** <https://github.com/sivaadhithian> · **LinkedIn:** <https://www.linkedin.com/in/siva-adhithian-217a18366>
