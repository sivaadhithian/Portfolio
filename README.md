# Portfolio

Next.js 16 + TypeScript + Tailwind + Supabase.

## Where things live

| What | Where |
| --- | --- |
| All your text: about, projects, skills, experience, contact text, links | `src/content/content.ts` (the only file you edit for text) |
| Contact-form messages, the rate-limit counter, KK facts | Supabase (private tables) |

## Supabase setup (Phase 8)

1. Create a Supabase project. In the **SQL editor** run, in this order:
   1. `supabase/migrations/0001_schema.sql`
   2. `supabase/migrations/0002_rls.sql`
   3. `supabase/kk_knowledge.sql`
2. Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
   (dashboard > Project Settings > API). The service-role key is a secret: only `.env.local` and your host's
   environment settings, never GitHub.
3. `npm install`, then `npm run dev`. Send yourself a message on `/contact`, then look in
   Table editor > `contact_messages`.

On Vercel, add the same environment variables in Project Settings > Environment Variables.

## Contact email notifications

After a message is saved in Supabase it is also emailed to you with Resend. Set `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and
(optionally) `CONTACT_FROM_EMAIL` in `.env.local` and your host's environment settings (server-only, never `NEXT_PUBLIC_`). Hit
Reply in your inbox to answer the visitor (Reply-To is their email). If the variables are missing or sending fails, the
form still succeeds and only the failure is logged. Code: `src/lib/contact/notify.ts`.

## KK assistant (Phase 9)

KK is the chat card on the homepage. A visitor's question goes to `/api/kk`, which loads the active facts from
Supabase (`kk_knowledge`), sends them plus the question to Gemini, and returns a short answer. KK is told to use
only those facts, to say "I don't know" when something is missing, and to talk about Siva in the third person.

1. Get a free key at https://aistudio.google.com/apikey and set `GEMINI_API_KEY` in `.env.local`
   (and in your host's environment settings). Server-only secret, never `NEXT_PUBLIC_`.
2. The model defaults to `gemini-3.5-flash-lite`. If your key can't use it, set `GEMINI_MODEL` to another model.
3. Limits: 20 questions per hour per visitor, 300 questions per day in total (protects your free quota).
   Change `PER_VISITOR` / `GLOBAL_DAILY` at the top of `src/app/api/kk/route.ts`.
4. Without a key (or without Supabase) KK says it is not switched on yet; it never fakes an answer.

## Portrait (star dots)

The homepage portrait is a collection of star-like dots, not the photo. In the light theme your flower portrait, `public/portrait-flowers.webp` (same framing as `portrait.webp`), is shown instead. The dots live in
`public/portrait-dots.bin` and are drawn by `src/components/home/DotPortrait.tsx`. The galaxy intro flies
its particles to these same dots, and they stay as the portrait; the page morph reuses them too.

To rebuild the dots (new photo, more or fewer dots): replace `public/portrait.webp` (transparent background),
then run `pip install numpy scipy pillow opencv-python` and `python3 scripts/make-dot-portrait.py`.
Coat and skin: after building the dots, `python3 scripts/boost-coat-skin.py` adds stars to the coat (`COAT_MORE`, 2.3 = 2.3 times the coat's stars) and brightens the skin stars (`SKIN_GAIN`, 20). It reads `scripts/portrait-dots.full.bin` (the untouched build) and writes `public/portrait-dots.bin`, so running it twice never adds twice; after rebuilding with `make-dot-portrait.py`, copy the new `public/portrait-dots.bin` over `scripts/portrait-dots.full.bin` first. The portrait is now about 107,900 dots.
Number of dots: the `N` line near the top of that script (by default automatic: `DENSITY` stars per unit of picture density, about 92,800 now; 6 bytes each. Give a number as the 3rd argument to force an exact count. `SKIN_CUT` is how much thinner the skin is). The look (contrast, the glasses
outline, the mouth line) is set by the constants and the two masks in that script; to tweak the glasses or lips, change
them there and regenerate from `public/portrait.webp`.
The smile lines (the creases from the nose down around the mouth corners) are drawn by the `SMILE` block in that script: `SMILE` is their strength
(0 = none, 1 = very strong; now 0.7) and `_FOLD_L` / `_TICK_L` are their positions in `portrait.webp` pixels (the right side is mirrored).
How many dots are shown: desktops show all of them; phones, tablets and weak computers (touch screens, 4 or fewer cores, or
4 GB or less of memory) show 60% (`LOW_END_SHARE` / `isLowEndDevice()` in `src/lib/portrait/dots.ts`), and everyone gets fewer
dots on a smaller portrait. The page morph's star budget (`STARS_FULL` / `STARS_LOW` at the top of `src/lib/morph/engine.ts`)
follows the same two tiers. The file's own dot count is read from its header, so nothing else needs changing when you change `N`.
A few dots twinkle: `TWINKLE_SHARE` at the top of `DotPortrait.tsx` (0 = perfectly still).

## Galaxy intro timing

The galaxy -> page transition is in `src/components/home/introEngine.ts`. The timing constants are at the top
(`REVEAL`, `REAL_DELAY`, `REAL_FADE`, `FADE_AT`, `FADE_LEN`). If you change the CSS fade length of `.intro-fade`
in `globals.css`, change `REAL_FADE` to match.

## Dark / light theme (prototype)

The switch at the top of every page toggles `<html data-theme="light">` (remembered in the browser, key `sa-theme`).

- **Dark**: the night-sky site (stars, galaxy intro, star page-morph).
- **Light**: a blue daytime sky with very slowly drifting clouds (`src/components/layout/DaySky.tsx`; the speed is
  `FAR_CLOUDS_SECONDS` / `NEAR_CLOUDS_SECONDS` at the top of that file: seconds per screen-width, bigger = slower).
- **Flowers instead of stars.** Page changes use many tiny coloured flowers (`style = "flowers"` in `src/lib/morph/engine.ts`;
  soft petal colours `PETALS`, the tiny sizes `SIZE_SMALL` / `SIZE_BIG` and `MAX_FLOWERS`, and the timings are at the top of that file). Flowers that form a picture
  (the flower portrait) take its real colours (`src/lib/morph/sample.ts`); flowers that form text and boxes take petal colours.
  They start small and bloom as they land. The flowers have their own timing (`FLOWER_TIMING`): they all land and hold
  the formed page for a moment before the real page shows through, so the overlap is exact. While a morph runs, page
  entrance animations are frozen in place (`[data-reveal]` rule in `globals.css`) so the page is read where it ends up.
- **Switching theme (both directions)** is a "flow", like Canva's Flow transition: the old page is pushed out to the left
  while the new one flows in from the right behind it, speeding up then settling, with a sideways motion blur while it
  moves. The page is split into layers that move on their own: the page (`main` + `footer`), the navigation (a little
  quicker), and the sky, which does not slide with the page but drifts slowly past (a gentle zoom and slide) while it melts from the old sky into the new one as a soft gradient (black to blue
  on the way to light, blue to black on the way back), starting a moment after the page begins to move. The page content
  stays as it is; only the theme travels. It uses the browser's View Transitions API (`src/lib/theme/switchTheme.ts`).
  The look is "Theme switch" at the end of `src/app/globals.css`: `--theme-time` (how long: 4.6s), `--theme-ease`,
  `--theme-sky-delay` / `--theme-sky-length` (when the sky melts) and `--theme-sky-soft` (how soft the gradient is). The
  blur strength is the `[2, 4, 8, 12, 17]` list of filters in `src/app/layout.tsx`. The sky layers are wrapped in
  `.sky-stack` there so they can move separately. Browsers without View Transitions, or reduced motion, just glide the colours.
  While it travels, scenery flies past: clouds when going to light, stars when going to dark, plus a sunrise / dusk glow riding the edge of the sky melt, a sun that rises (to light) or sets (to dark), and a horizon haze (`src/components/layout/ThemeTravel.tsx`; looks in the "Scenery that flies past" block of `globals.css`; it exists only during a switch). Clouds fade out around the portrait with a soft ellipse (the portrait box is measured in `switchTheme.ts`); never cut the portrait silhouette out of them, it shows as a black shadow.
  Switching also stops any running page morph at once, so flowers or stars can never keep playing in the other theme, and two
  quick clicks always end on the right theme. The flower photo starts loading as you reach for the switch (`warmFlowerPortrait`).
  The galaxy intro is skipped in light mode.
- **Flower portrait edge.** `public/portrait-flowers.webp` is snapped to the clean outline of `portrait.webp` (no bumps, a smooth
  anti-aliased edge). After replacing the flower picture, run `python scripts/clean-flower-edge.py` (needs `pip install pillow numpy`).
- **Multicolour fonts (light mode).** Headings (`text-metal`) run blue, violet, magenta, orange; the hero name has its own
  (SIVA in blues, ADHITHIAN in the full range) and the tagline's parts (split at each `|` in `HERO.tagline`) get navy,
  indigo-violet and pink-coral. All in the "Light theme: multicolour fonts" block of `globals.css`.
- **Colourful widgets.** In light mode cards, tiles, chips, icon boxes, buttons, numbers and social icons take petal colours
  (each tile/chip in its own colour) and tiles get a small flower. This is the "colourful flower widgets" block at the end of
  `src/app/globals.css`, driven by the `.flower-card / .flower-tile / .flower-chip / .flower-icon / .flower-btn /
  .flower-btn-outline / .flower-num / .flower-dot / .flower-social / .flower-input` classes on the components. Give a new widget
  one of those classes to make it colourful in light mode.
- **Planets (dark mode).** The same `.flower-tile` boxes get a small planet in the top-right corner in dark mode (Earth, Mars,
  Saturn, Jupiter, Neptune, the Moon, then it repeats): the "Planets on the tiles" block at the end of `globals.css`. It is a
  pure decoration (an absolutely positioned `::before` that takes no space), so adding content or a new box never moves
  anything: give a new box the `flower-tile` class and it gets the next planet and the next flower colour automatically.
- All colours flip through two variables, `--color-white` and `--color-black` (see the LIGHT THEME block at the end of
  `src/app/globals.css`), so new components that use `text-white`, `bg-black/30` and similar work in both themes.

## After you edit content.ts

Run `npm run kk:sql`, then paste the new `supabase/kk_knowledge.sql` into the SQL editor and run it.
This refreshes the facts KK may use (it can take up to 5 minutes to show on the site). It replaces only rows with `source = 'content'`; rows you add by hand
(`source = 'manual'`) are never touched.

## Security model

All three tables have Row Level Security on and no public access at all. The public (anon) key cannot read or
write them. Only server code using the service-role key (`/api/contact`, later `/api/kk`) can.
Visitor IPs are stored only as a salted hash.

## Images

Put project images in `public/` and type their path in `content.ts` (e.g. `/images/elp/ELP1.png`,
capital letters must match exactly). A missing file stops `npm run build` with a clear message.
