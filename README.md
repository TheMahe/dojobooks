# DojoBooks

**The curated ChessDojo book library.** Find the right chess books for your level,
read community reviews, and watch the matching ChessDojo review before you commit
your training time.

Built with **Next.js (App Router) · TypeScript · Tailwind CSS · Prisma · SQLite**.
Runs entirely locally — no MongoDB, no external services.

---

## Quick start

```bash
npm install            # install deps (also runs `prisma generate`)
cp .env.example .env   # then fill in the values (see "Discord login" below)
npx prisma migrate dev # create the SQLite database + tables
npx prisma db seed     # load the curated book + video data
npm run dev            # http://localhost:3000
```

> Already set up? Just `npm run dev`. To wipe and reload data, run `npm run db:reset`.
> Browsing works without any login; **leaving a review requires signing in with Discord.**
> Optional sample reviews are local-demo data only: set `SEED_DEMO_REVIEWS=1` before seeding.

---

## Discord login (Auth.js / NextAuth)

Reviews are tied to a logged-in Discord account — there is no anonymous review
submission. Auth uses **Auth.js v5 (NextAuth)** with the **Prisma adapter** and
**database sessions** (`User` / `Account` / `Session` / `VerificationToken` tables).

### 1. Create a Discord OAuth app

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications) → **New Application**.
2. Open **OAuth2** → copy the **Client ID** and reset/copy a **Client Secret**.
3. Under **OAuth2 → Redirects**, add the callback URL:

   ```
   http://localhost:3000/api/auth/callback/discord
   ```

   (For production, add `https://YOUR_DOMAIN/api/auth/callback/discord` too.)

### 2. Set environment variables

Copy `.env.example` to `.env` and fill in:

| Variable              | What it is                                                        |
| --------------------- | ----------------------------------------------------------------- |
| `AUTH_SECRET`         | Session-signing secret. Generate with `npx auth secret`.          |
| `AUTH_DISCORD_ID`     | Discord application **Client ID**.                                |
| `AUTH_DISCORD_SECRET` | Discord application **Client Secret**.                            |
| `NEXTAUTH_URL`        | `http://localhost:3000` for local development.                    |
| `DATABASE_URL`        | `file:./dev.db` (SQLite — already set).                           |

Never commit real secrets — `.env` is gitignored; only `.env.example` is tracked.

### 3. Run it

`npm run dev`, open `http://localhost:3000`, and click **Sign in with Discord** in
the navbar (or on a book page). The first login auto-creates your `User` + `Account`.

---

## Pages

| Route           | What it is                                                          |
| --------------- | ------------------------------------------------------------------- |
| `/`             | **Landing page** — hero, Featured Books, Books With a ChessDojo Review, Browse by Training Area, Why DojoBooks, "You don't have to study alone", and a community CTA. |
| `/library`      | **Main browse page** — search, category + rating + difficulty filters, a "Has Dojo Video" toggle, sorting, and the full responsive grid of real covers. |
| `/books/[slug]` | **Book detail** — product-style page with cover, metadata, the **ChessDojo Review** block, share buttons, community reviews, and a review form. |
| `/program-books` | **ChessDojo Program Books** — every book assigned in the ChessDojo training program, with search, program rating-range filters (0-300 → 2400+), and training-area filters. |
| `/faq`          | **FAQ** — a ChessDojo guide to the library, finding books, reviews, and training, in collapsible sections, with a community CTA. |

Every page ends with a **Join the Discord / Train at ChessDojo** community CTA
([`components/CommunityCTA.tsx`](components/CommunityCTA.tsx)).

Books are **curated only** — there is no public "add book" page. All books come from
the static datasets in [`prisma/booksData.ts`](prisma/booksData.ts) and
[`prisma/programBooksData.ts`](prisma/programBooksData.ts). Users can still leave
reviews.

**Program books:** assignments mirror the official ChessDojo program list 1:1 in
[`prisma/programAssignments.ts`](prisma/programAssignments.ts) (rating ranges,
training areas, and notes like "Parts 1-2"). **Purchase links:** a **Find on Amazon**
button appears only when the project has a verified affiliate URL for that exact book
(supplied by the DojoBooks team or taken from its ChessDojo review-video description,
`rel="sponsored nofollow"`, never invented). The site clearly labels affiliate links
and includes a public affiliate disclosure.
Amazon search URLs and Forward Chess URLs stay internal reference data only. Reports (regenerate with
`npx tsx scripts/generate-reports.ts`): [`all-books.md`](all-books.md) (every book +
its affiliate status + a ready Amazon search link), [`affiliate-links-needed.md`](affiliate-links-needed.md)
(the 9 still needing a real affiliate link), and
[`program-books-needed-review.md`](program-books-needed-review.md).

The dataset holds **105 books and courses** (60 core + 45 program-only),
**53 linked to a real ChessDojo review video**. **All 105 have a cover.** Any item
that ever loses its cover source is hidden from the library/homepage and listed in
[`lib/needsCoverReview.ts`](lib/needsCoverReview.ts) (currently empty).

## Features

- **Faceted library search** — a debounced search (title, author, publisher,
  category, topics, rating range, difficulty, book type, year, format, program tags,
  video title) with suggestions, plus multi-select filters for **author**,
  **publisher**, **topic**, **category**, **rating range**, **difficulty**,
  **book type**, and **format**, tri-state **ChessDojo review / program / Amazon**
  toggles, and a **publication-year range** — all with live counts, removable chips,
  nine sort orders, and **grid / list / table** views. Every choice lives in the URL,
  so a copied link restores the exact collection; on mobile the filters open in a
  slide-over drawer.
- **Book cards** — real cover, category, strength and rating, review count, and an
  orange **Dojo Video** badge when a ChessDojo review is attached.
- **Book detail** — a study-focused page: real cover, author, rating, **Dojo
  recommendation badges** and **book type tags**, a facts panel (difficulty, category,
  rating range, year, publisher, pages, format), and sections for "About this book",
  "Before you read this" (prerequisites), "What this book teaches", "Best for", "How to
  study this book", a "Common mistake" callout, a "Dojo take" note, "Who should skip
  it", main-topic chips, and **Best next books** — plus the **ChessDojo Review** block,
  **share buttons** (X, Facebook, Reddit, LinkedIn, Telegram, Copy link), plus a
  verified Amazon affiliate link when one exists.
- **Reading Paths** — the homepage shows 6 curated study orders (Start Here, Build Your
  Tactics, Endgame Foundation, Calculation Training, Positional Understanding, Game
  Collections), each with a rating range and books listed in order.
- **Study guidance** — study advice, prerequisites, type tags, badges, and "best next
  books" live in [`lib/bookGuidance.ts`](lib/bookGuidance.ts) (derived by category /
  difficulty with curated per-book overrides); reading paths in
  [`lib/readingPaths.ts`](lib/readingPaths.ts).
- **Reviews (Discord-gated)** — only signed-in Discord users can post. The form (1–5
  stars + comment, no manual name — it uses your Discord profile) is saved via a Server
  Action that re-checks the session on the server. One review per user per book, with
  in-place editing. Reviews show the Discord username and avatar; average ratings are
  computed from reviews.

## Book covers & metadata

Every visible book uses a **real cover image** — no placeholder tiles in the library.
Covers and product metadata (publisher, pages, year) are resolved **once** by the
data-prep script [`scripts/fetch-covers.ts`](scripts/fetch-covers.ts), in priority
order:

1. **Forward Chess** product page (`og:image` + publisher/pages/year + the FC link),
2. **Open Library** cover,
3. a hand-verified retailer CDN URL (`MANUAL_COVERS` in the script).

Results are written to [`prisma/bookmeta.json`](prisma/bookmeta.json) — committed
**static data, never fetched at runtime.** The seed merges this with per-book metadata
in [`prisma/booksData.ts`](prisma/booksData.ts) (`manualMeta`). Books with no real
cover are excluded from the library/homepage (see
[`lib/books.ts`](lib/books.ts)) and listed in `lib/needsCoverReview.ts`. The
[`BookCover`](components/BookCover.tsx) component still falls back to the branded
placeholder if an image fails to load at runtime.

All **105 of 105** covers are resolved and mirrored under `public/covers/` for fast,
reliable delivery. To refresh after editing the dataset, run the cover scripts and
then re-seed.

## Branding

The navbar, footer, and homepage hero use the **official ChessDojo gi logo**, downloaded
to [`public/chessdojo-logo.png`](public/chessdojo-logo.png) (full lockup) and cropped to
[`public/chessdojo-gi.png`](public/chessdojo-gi.png) (mark only, used by
[`DojoLogo`](components/DojoLogo.tsx)).

## ChessDojo videos

Each book can carry ChessDojo "Book Reviews" video metadata:
`dojoVideoTitle`, `dojoVideoUrl`, `dojoVideoThumbnailUrl`, `dojoVideoDuration`,
`dojoVideoChannel`.

Videos are **static data — never scraped at runtime.** The full
[ChessDojo Book Reviews playlist](https://www.youtube.com/playlist?list=PLH4lD9b6ZgbfTYQyp72VRBqn3Zl9Fu659)
lists 68 entries; **9 are private or deleted on YouTube**, so **59 are watchable** —
and every one of them is on the site. **51 unique videos are attached to the books
they review** (53 books — two videos each cover a pair of books), extracted via
[`scripts/fetch-playlist.mjs`](scripts/fetch-playlist.mjs) and verified against each
video's own description.

The 8 playlist videos that aren't a single-book review — roundups, method talks,
interviews, and training vlogs — are shown in the **"More from the playlist"** section
of `/videos`, defined in [`lib/needsReviewVideos.ts`](lib/needsReviewVideos.ts). To
attach one later, add its book to `prisma/booksData.ts` with the video fields and
re-seed.

## Tech & architecture

- **Next.js 16 App Router** with React Server Components.
- **Server Action** ([`app/actions.ts`](app/actions.ts)) handles review submission with
  validation and `revalidatePath`.
- **Prisma 7 + SQLite** via the `better-sqlite3` driver adapter. Client singleton in
  [`lib/prisma.ts`](lib/prisma.ts); datasource URL in
  [`prisma.config.ts`](prisma.config.ts) (`DATABASE_URL="file:./dev.db"`).
- **Tailwind CSS v4** ChessDojo theme in [`app/globals.css`](app/globals.css):
  near-black background, white text, `#F5820D` orange accent, dark-gray cards,
  condensed display type (Anton / Oswald).

## Production deployment

The production-ready container setup uses a single Node.js instance with persistent
SQLite storage and a separate backup volume. It validates required secrets and URLs,
applies migrations, safely synchronizes the catalog without deleting users or
reviews, exposes `/api/health`, and starts Next.js. See
[`DEPLOYMENT.md`](DEPLOYMENT.md) and [`.env.production.example`](.env.production.example).

## Project layout

```
auth.ts                 NextAuth config (Discord + Prisma adapter, db sessions)
types/next-auth.d.ts    Adds `user.id` to the Session type
app/
  page.tsx              Landing page
  library/page.tsx      Main browse page (search / filter / sort)
  books/[slug]/page.tsx Book detail + ChessDojo Review + reviews (auth-gated form)
  actions.ts            Server Action: saveReview (checks session, upserts)
  auth-actions.ts       Server Actions: signInWithDiscord / signOutAction
  api/auth/[...nextauth]/route.ts   NextAuth route handlers
  globals.css           Theme tokens
  layout.tsx            Fonts, Navbar, Footer
public/chessdojo-logo.png   Official ChessDojo logo (full lockup)
public/chessdojo-gi.png     Official gi mark, cropped (used in the UI)
components/             Navbar (server) + NavbarClient, Footer, DojoLogo, Avatar,
                       DiscordButton, SignInPanel, BookCard, BookCover,
                       StarRating, RatingInput, ReviewForm, VideoThumb, ShareButtons
components/library/     The /library faceted search UI (search, facet panel,
                       drawer, chips, sort, view switcher, results renderer)
lib/
  prisma.ts             Prisma client singleton
  books.ts              Queries + filter/sort + rating stats + slugify
  libraryParams.ts      /library filter state ↔ URL (client-safe)
  libraryFilter.ts      /library filtering, sorting, facet counts (server)
  constants.ts          Categories, strength ranges, sort options
  needsReviewVideos.ts  Non-single-book playlist videos shown on /videos
  needsCoverReview.ts   Books hidden until a real cover is found
prisma/
  schema.prisma         Book, Review (userId), and Auth.js models
  booksData.ts          The curated book dataset + per-book manualMeta
  bookmeta.json         slug -> cover + publisher/pages/year (generated, static)
  seed.ts               Loads books; optional sample reviews require SEED_DEMO_REVIEWS=1
scripts/                One-off data-prep helpers (not used at runtime)
  fetch-playlist.mjs    Extract the ChessDojo playlist (videoId + title)
  fetch-covers.ts       Resolve covers + metadata -> prisma/bookmeta.json
```

## Scripts

| Script               | Description                              |
| -------------------- | ---------------------------------------- |
| `npm run dev`        | Start the dev server                     |
| `npm run build`      | Production build                         |
| `npm start`          | Run the production server                |
| `npm run db:migrate` | Create/apply a migration                 |
| `npm run db:reset`   | Drop, recreate, and re-seed the database |
| `npm run db:seed`    | Seed data (`npx prisma db seed` works too) |
| `npm run db:studio`  | Open Prisma Studio                       |

---

DojoBooks is the ChessDojo book library — find the right books for your training, and
put them to work with the [ChessDojo](https://www.chessdojo.club) program.
