# DojoBooks — Project Handoff

A self-contained guide so a new session can continue this project without the chat
history. Read this first, then `README.md` for user-facing setup.

DojoBooks is a **ChessDojo-branded chess book library**: browse/curated books by
level and topic, connect books with ChessDojo review videos, show the official
ChessDojo training-program assignments, and let logged-in (Discord) users leave
reviews. It is **not** a bookstore, not a generic SaaS app, not a "community project".

---

## 1. Tech stack (important — not vanilla)

- **Next.js 16.2.9**, App Router, **React 19.2.4**, Turbopack. `next build` compiles + typechecks; run `npm run lint` separately.
- **TypeScript**, strict.
- **Tailwind CSS v4** (CSS-first config in `app/globals.css` via `@theme`; there is **no** `tailwind.config.js`).
- **Prisma 7.8** with the **new `prisma-client` generator** → output to `generated/prisma/` (import from `@/generated/prisma/client`, NOT `@prisma/client`). Prisma 7 uses **driver adapters**: the client is built with `new PrismaClient({ adapter })` using `@prisma/adapter-better-sqlite3`. See `lib/prisma.ts`.
- **SQLite** — local file `dev.db` at the repo root. `DATABASE_URL="file:./dev.db"` lives in `.env` (loaded by Next and by `prisma.config.ts` via `dotenv/config`).
- **Auth.js / NextAuth v5** (`next-auth@5.0.0-beta.31`) + `@auth/prisma-adapter` v2, **database sessions**, Discord provider.
- Node has global `fetch`; `tsx` runs the TS scripts.
- **This is not the Next.js most references describe.** Next 16 changed App Router conventions in ways that break silently — `params`/`searchParams` are **Promises** and must be `await`ed. When an API looks unfamiliar, read the version-specific docs bundled in `node_modules/next/dist/docs/` instead of assuming older behaviour.

---

## 2. Project structure

```
auth.ts                     NextAuth config (Discord + Prisma adapter, DB sessions, user.id in session)
next.config.ts              (minimal)
prisma.config.ts            Prisma 7 config: schema path, migrations, seed cmd, DATABASE_URL
.env                        DATABASE_URL + AUTH_* — gitignored, never committed; create it from .env.example
.env.example                local template (tracked)
.env.production.example     production template (tracked)

app/
  layout.tsx                Fonts (Anton/Oswald/Inter), <Navbar/>, {children}, <Footer/>, metadata
  globals.css               Tailwind v4 @theme tokens (colors, fonts, .bg-board texture)
  page.tsx                  Home (landing)
  library/page.tsx          Browse + filters
  program-books/page.tsx    ChessDojo program books + program filters
  books/[slug]/page.tsx     Book detail (the big one)
  faq/page.tsx              FAQ (accordions) + CTAs
  actions.ts                Server Action: saveReview (auth-checked upsert)
  auth-actions.ts           Server Actions: signInWithDiscord / signOutAction
  api/auth/[...nextauth]/route.ts   NextAuth GET/POST handlers

components/
  Navbar.tsx                server — calls auth(), renders NavbarClient
  NavbarClient.tsx          client — links, mobile menu, auth UI (usePathname)
  Footer.tsx                brand + Explore links + Discord/ChessDojo
  DojoLogo.tsx              official gi mark (next/image → /chessdojo-gi.png)
  BookCard.tsx              standard book card (badges, Amazon footer button)
  ProgramBookCard.tsx       card for /program-books (program range/category)
  BookCover.tsx             client — optimized next/image cover with branded placeholder fallback
  library/                  the /library faceted search system (2026-07-11):
    useLibraryUrl.ts        client hook — parse current URL → state, apply()/clearAll() (push/replace)
    LibrarySearch.tsx       client — debounced ?q= box + suggestions (books/authors/publishers/topics)
    LibraryFilters.tsx      client — the facet panel (chips, searchable checklists, tri-states, year range)
    FilterDrawer.tsx        client — mobile slide-over (focus trap, scroll lock, Apply/Clear)
    ActiveFilterChips.tsx   client — removable chips + Clear all + active count
    SortSelect.tsx          client — 9 sort options (URL-synced)
    LibraryViewSwitcher.tsx client — grid / list / table view toggle (URL-synced)
    BookResults.tsx         server — results header, grid/list/table renderers, empty state
  ProgramFilters.tsx        client — /program-books filter bar (URL-driven)
  VideoFilters.tsx          client — /videos filter bar (search/category/strength, URL-driven)
  SearchBox.tsx             client — reusable debounced ?q= search input (authors/publishers/ratings/detail pages)
  AuthorAvatar.tsx          optimized licensed portrait or deterministic illustrated DojoBooks avatar
  AuthorCard.tsx            /authors card (counts + View Books)
  PublisherCard.tsx         /publishers card (counts + View Books)
  VideoBookCard.tsx         /videos card (video thumb + book + Watch Review/View Book)
  ReviewForm.tsx            client — logged-in review form (uses saveReview)
  SignInPanel.tsx           logged-out review prompt
  DiscordButton.tsx         client — Discord sign-in form button
  Avatar.tsx                image or initials fallback
  ShareButtons.tsx          client — X/Facebook/Reddit/LinkedIn/Telegram/Copy
  StarRating.tsx            partial-fill star display
  RatingInput.tsx           client — 1–5 star input
  VideoThumb.tsx            client — optimized YouTube thumbnail w/ fallback + play overlay
  Pagination.tsx            shared server pagination used by library/authors/program/videos
  CommunityCTA.tsx          "Join a community…" section (Discord + ChessDojo)
  SuggestBookCTA.tsx        "Missing a book?" → Discord

lib/
  prisma.ts                 PrismaClient singleton (better-sqlite3 adapter)
  books.ts                  queries + matchesQuery global search + filter/sort + stats + slugify + parseList + types
  libraryParams.ts          CLIENT-SAFE /library state ↔ URL: parseLibrarySearchParams/serializeLibrarySearchParams, slug maps, sort/view constants (understands legacy params: category=Opening, strength=, video=1, program=1, sort=beginner)
  libraryFilter.ts          server-side /library engine: filterBooks (AND between groups, OR within), sortBooks, buildLibraryFacets (counts = all OTHER groups + option), librarySearchText (adds book type/year/format to the global search fields)
  authors.ts                DERIVED author browsing: splitAuthors, getAuthors/getTopAuthors/getAuthorBySlug, AUTHOR_BIOS (short curated), AUTHOR_IMAGES (59/84 authors; the rest render illustrated placeholder avatars) + AUTHOR_IMAGE_CREDITS/AUTHOR_IMAGE_REJECTED
  publishers.ts             DERIVED publisher browsing: getPublishers/getTopPublishers/getPublisherBySlug, UNKNOWN_PUBLISHER bucket
  constants.ts              CATEGORIES, STRENGTH_RANGES, DIFFICULTIES, SORT_OPTIONS, CHESSDOJO_URL, DISCORD_URL, strengthOrder
  bookGuidance.ts           DERIVED study guidance, badges, book types, next-books (see §5)
  readingPaths.ts           static homepage reading paths (slug lists)
  needsReviewVideos.ts      the 8 playlist videos that aren't a single-book review (roundups/interviews/vlogs) — DISPLAYED in the "More from the playlist" section on /videos; also exports UNAVAILABLE_PLAYLIST_VIDEO_COUNT (9 private/deleted)
  needsCoverReview.ts       books with no cover (currently empty)

prisma/
  schema.prisma             Book, Review, User/Account/Session/VerificationToken
  booksData.ts              THE 60 core books (content) + manualMeta + manualAffiliate + slugify + v() video helper
  programBooksData.ts       THE 45 program-only books (content)
  programAssignments.ts     official program list 1:1 (slug -> ranges/categories/notes) + PROGRAM_RANGES
  bookmeta.json             GENERATED: slug -> cover + publisher/pages/year + forwardChessUrl
  videometa.json            GENERATED: videoId -> duration + amazonLinks + affiliateUrl
  seed.ts                   merges all of the above into DB rows
  migrations/               single migration reflecting the full current schema

scripts/ (one-off data prep, run with tsx; NOT used at runtime)
  fetch-playlist.mjs        extract ChessDojo "Book Reviews" playlist (videoId + title) — pages through InnerTube continuations (initial HTML only carries ~60 items)
  fetch-new-book-meta.ts    INCREMENTAL: covers/metadata/video-meta ONLY for slugs missing from bookmeta/videometa/localcovers, merged in (use this when adding a few books — never re-run the full regenerators, they'd clobber hand-fixed entries)
  fetch-covers.ts           resolve covers+metadata (Forward Chess → Open Library → manual) -> bookmeta.json. OL picks the LARGEST candidate scan (probes dimensions, accepts ≥400px immediately)
  audit-covers.ts           probe every cover URL for status + pixel size -> prisma/coveraudit.json (feeds the Cover quality section of docs/metadata-needed.md)
  imageSize.ts              shared PNG/JPEG dimension parser for the two scripts above
  fetch-videometa.ts        per attached video: duration + Amazon links from description -> videometa.json
  generate-reports.ts       writes docs/all-books.md, docs/affiliate-links-needed.md, docs/program-books-needed-review.md, docs/metadata-needed.md

public/
  chessdojo-logo.png        official ChessDojo logo (full lockup)
  chessdojo-gi.png          gi mark only (used in UI via DojoLogo)

Reports in docs/ (GENERATED — never hand-edit; re-run scripts/generate-reports.ts):
  docs/all-books.md, docs/affiliate-links-needed.md, docs/program-books-needed-review.md, docs/metadata-needed.md
generated/prisma/           generated Prisma client (gitignored)
```

---

## 3. Pages / routes

| Route | File | What it does |
| --- | --- | --- |
| `/` | `app/page.tsx` | Landing: hero, Featured Books, ChessDojo Program Books (4), Books With a ChessDojo Review (4, → /videos), Browse by Training Area, **Top Authors (6, → /authors)**, **Browse by Rating + Browse by Publisher band (→ /ratings, /publishers)**, Why DojoBooks, Reading Paths, CommunityCTA. |
| `/library` | `app/library/page.tsx` | **Faceted search (2026-07-11)**: debounced search w/ suggestions; multi-select author/publisher/topic/category/rating/difficulty/bookType/format facets w/ counts; tri-state Dojo review / program / Amazon; year range; 9 sorts; grid/list/table views; removable chips; mobile filter drawer. Everything URL-synced (`lib/libraryParams.ts`); legacy param names still parse. |
| `/program-books` | `app/program-books/page.tsx` | All program books, filter by program rating range (0-300 … 2400+) + training area (Main Recommendations/Tactics/Endgames) + search, ordered by first assigned range. |
| `/authors` | `app/authors/page.tsx` | Browse by author: search, Top Authors (by book count), all authors A–Z by surname. Cards show book/program/video counts + avatar (curated image or initials placeholder). |
| `/authors/[slug]` | `app/authors/[slug]/page.tsx` | Author shelf: avatar, short curated bio (if any), stat chips, search-within, BookCard grid. Slug = `slugify(author name)`; co-authors split on `" & "`. |
| `/publishers` | `app/publishers/page.tsx` | Browse by publisher: search, Top Publishers, all publishers (the "Unknown" bucket sorts last, labeled "Publisher not verified yet"). |
| `/publishers/[slug]` | `app/publishers/[slug]/page.tsx` | Publisher shelf: stat chips, search-within, BookCard grid. |
| `/videos` | `app/videos/page.tsx` | All 53 books with a ChessDojo review: search + category + strength filters, VideoBookCard. Below: **"More from the playlist"** — the 8 non-single-book playlist videos (roundups/interviews) + a note about the 9 private/deleted entries, so all 59 watchable playlist videos are on the site. |
| `/ratings` | `app/ratings/page.tsx` | The 23 program ranges (0-300 … 2400+) as sections: program books grouped by Main Recommendations/Tactics/Endgames with per-range notes, jump-chips nav, "View all" → `/program-books?range=X`. Joins `programAssignments.ts` directly (the DB flattens the range→category pairing). |
| `/books/[slug]` | `app/books/[slug]/page.tsx` | Book detail (see §6). |
| `/faq` | `app/faq/page.tsx` | Accordion FAQ + SuggestBookCTA + CommunityCTA. |
| `/api/auth/[...nextauth]` | route handler | NextAuth endpoints (signin/callback/session/signout). |

**Global search**: the pure matcher lives in `lib/search.ts` (client-safe, NO prisma) —
case/diacritic-insensitive, token-based partial matching, typo-tolerant (Damerau-
Levenshtein ≤1 for tokens of 5+ chars). `lib/books.ts` exposes `bookSearchText()` +
`matchesQuery()` over title, author, publisher, category, topics, strength range,
difficulty, program ranges/areas, and video title. Used by `/library`,
`/program-books`, `/videos`, `/ratings`, and search-within on author/publisher pages.
**Navbar search modal** (`components/SearchModal.tsx`): opened by the navbar ⌕ button
or the `/` key, Esc closes; it fetches a cached compact index from
`/api/search-index` on first hover/focus/open instead of shipping it on every page. Empty state shows
suggestions (popular authors, training areas, rating ranges, quick links); results are
grouped with match highlighting and program/review badges.
Navbar: Home, Browse Books, Program Books, Authors, Publishers, Videos, FAQ,
ChessDojo.club, ⌕ (hamburger below `lg`); `/ratings` is linked from the footer +
homepage, not the navbar.

All book/list pages are `export const dynamic = "force-dynamic"` (they read the DB; the
navbar reads the session so everything is dynamic anyway). Catalog/detail Prisma
results are cross-request cached for 5 minutes and tag-invalidated after review writes.
The navbar search index is fetched from `/api/search-index` only when search is opened.

---

## 4. Where book data lives (data flow)

Books are **curated / static** — there is NO public "add book" flow. Content is authored
in TypeScript, enriched by generated JSON, then seeded into SQLite.

```
prisma/booksData.ts (60)  ─┐
prisma/programBooksData.ts (45) ─┤
prisma/programAssignments.ts ────┼─►  prisma/seed.ts  ──►  dev.db (Book rows)  ──►  lib/books.ts queries  ──►  pages
prisma/bookmeta.json (covers) ───┤
prisma/videometa.json (video) ───┘
```

- **Book identity = `slug` = `slugify(title)`** (defined in `booksData.ts` / `lib/books.ts`). Every data file keys off this slug, so titles must be stable. If you add a book, its slug must match across `bookmeta.json`, `programAssignments.ts`, etc.
- **105 books total** (60 core + 45 program-only). **69** are program books, **53** have ChessDojo videos (51 unique), **96/105 have a verified affiliate link**, **105/105 have covers** (all mirrored locally in `public/covers/`). Sample reviews are opt-in local-demo data (`SEED_DEMO_REVIEWS=1`); normal seeds create no sample social proof.
- **Playlist status (2026-07-11):** the "Book Reviews" playlist lists 68 videos; **9 are private/deleted on YouTube** (the playlist page itself reports "9 unavailable"), so **59 are watchable**. 51 unique videos are attached to books (two videos each cover two books: the 1001-beginners/club pair and Turbo-Charge 1+2), and the remaining 8 (roundups/method talks/interviews) display in /videos "More from the playlist". 11 books were added from playlist research (Geller's Application of Chess Theory, Taimanov's I Was a Victim of Bobby Fischer, Zaitsev's Attacking the Strongpoint, Turbo-Charge 2, 1001 Advanced Club Players, Coaching Kasparov II, Vasiukov, Triple Exclam!!!, Dark Squares, The Grass Arena, Intermezzo) and 9 existing books got their review videos attached (both 1001s, Modern Ideas, Techniques of Positional Play, NY 1924, Turbo-Charge 1, The Best Move, Recognizing Your Opponent's Resources, My Great Predecessors).
- To add/edit a book: edit `booksData.ts` (or `programBooksData.ts`), then re-run cover/video scripts if needed, then `npm run db:reset` (or `db:seed`).
- **`manualMeta`** (in `booksData.ts`) holds publisher/pages/year for non-Forward-Chess books.

### Book field groups (schema.prisma → Book)
- Identity/meta: `title, slug, author, coverUrl, category, strengthRange, difficulty, publisher, pages, year, format`
- Content: `description` (multi-paragraph, `\n\n`), `teaches, bestFor, whyDojo, howToStudy, dojoTake, whoShouldSkip, topics` (comma-separated). NOTE: `whyDojo` and `howToStudy` are legacy — the detail page now uses the derived guidance (§5) for the "How to study this book" section, so those two DB columns are largely unused in UI.
- Links: `amazonUrl` (internal Amazon **search** URL, fallback), `affiliateUrl`, `affiliateSource`, `needsAffiliateLink`, `forwardChessUrl` (internal reference only — NOT shown publicly).
- Video: `dojoVideoTitle, dojoVideoUrl, dojoVideoThumbnailUrl, dojoVideoDuration, dojoVideoChannel`.
- Program: `isProgramBook, programRatingRanges (JSON string[]), programCategories (JSON string[]), programNotes (JSON string[]), programSource, needsProgramReview, materialType`.

Parse the JSON-string columns with `parseList()` from `lib/books.ts`.

---

## 5. Study guidance / badges / next-books (NOT in the database)

`lib/bookGuidance.ts` computes per-book study info **at render time** — it is **not** stored
in the DB and won't appear in the schema. A new session must know this exists.

- `getGuidance(book)` → `{ bookTypes, badges, prerequisites, studyMethod, useBoard, studyPace, repeatAdvice, commonMistake }`. Values are derived from `category` + `difficulty` via default functions, then overridden per-slug by the `OVERRIDES` map (~28 curated books). Badges come only from `OVERRIDES` (0–3 per book): Dojo Pick, Start Here, Best for Beginners, Best With a Board, Hard But Worth It, Not First Book, Great for Review, Calculation Heavy, Practical Choice.
- `getBadges(book)` → badges only (used on cards).
- `getNextBooks(current, all)` → 2–4 "Best next books" (same category + slightly higher rating + prefers video), returned as normal `BookWithStats` for `<BookCard/>`.
- `lib/readingPaths.ts` → 6 static homepage reading paths (each a list of slugs in study order).

To give a specific book better study notes: add/extend its entry in `OVERRIDES`.

---

## 6. Book detail page anatomy (`app/books/[slug]/page.tsx`)

Order of sections: back link → 2-col grid `[cover | details]`:
- **Left (sticky):** cover, **Find on Amazon** CTA (§7), Watch Dojo Review (if video).
- **Right:** badges row (category/strength/difficulty + Dojo Video + ChessDojo Program Book) + ShareButtons; title; author; rating; Dojo badges + Book type tags; facts panel (difficulty/category/rating/year/publisher/pages/format); **ChessDojo Program Assignment** (if program book: ranges, training area, notes); About this book; ChessDojo Review block (thumbnail + Watch button); Before you read this (prerequisites); What this book teaches / Best for; How to study this book; Common mistake; Dojo take; Who should skip it; Main topics.
Below the grid: **Best next books** (BookCards) → **Community Reviews** (list + ReviewForm or SignInPanel).

---

## 7. Affiliate / Amazon links

- **Find on Amazon is shown ONLY when `affiliateUrl` exists** (96/105 books) — on cards (secondary footer link) and the detail sidebar. Links are visibly marked as affiliate links and use `rel="... sponsored nofollow"`.
  - `affiliateUrl` = a REAL affiliate link (only from that book's ChessDojo video description). Auto-extracted when the description has exactly ONE Amazon link; when it has several labeled links, the right one is hand-picked into `manualAffiliate` in `booksData.ts` (`affiliateSource: "manually-added"`).
  - `amazonUrl` (search URL) still exists in the DB/reports for sourcing links, but is **no longer a public CTA** — no search-fallback buttons anywhere (polish pass decision: not an ecommerce shop).
- **NEVER invent/fabricate affiliate links.** Search URLs are fine (they aren't affiliate links).
- Affiliate links are extracted by `scripts/fetch-videometa.ts` → `prisma/videometa.json`, and only when a video description has **exactly one** Amazon link (the generic `amazon.com/shop/chessdojo` storefront is excluded). Currently **96 / 105** have real affiliate links.
- Forward Chess (`forwardChessUrl`) is internal reference data only — no public Forward Chess button anywhere.
- Reports: `docs/all-books.md` (all 105 + status + ready search links), `docs/affiliate-links-needed.md` (the 9 missing). Regenerate: `npx tsx scripts/generate-reports.ts`.
- When you get a real affiliate link, add it to the book data (e.g. an override/map) with `affiliateSource: "manually-added"` and re-seed.

---

## 8. How Discord auth works

- Config in `auth.ts`: `NextAuth({ adapter: PrismaAdapter(prisma), providers: [Discord], session: { strategy: "database" }, trustHost: true, callbacks: { session sets user.id } })`. The adapter arg is cast to satisfy the generated-client type.
- Route handlers: `app/api/auth/[...nextauth]/route.ts` (`export const { GET, POST } = handlers`).
- Server actions: `app/auth-actions.ts` → `signInWithDiscord(formData?)` (reads optional `redirectTo`), `signOutAction()`.
- Navbar: `components/Navbar.tsx` (server) calls `await auth()` and passes the user to `NavbarClient.tsx` (client) which shows **Sign in with Discord** OR avatar + username + **Sign out**.
- Env vars (in `.env`): `AUTH_SECRET`, `AUTH_DISCORD_ID`, `AUTH_DISCORD_SECRET`, `NEXTAUTH_URL=http://localhost:3000`. Discord OAuth callback URL: `http://localhost:3000/api/auth/callback/discord`.
- Type augmentation `types/next-auth.d.ts` adds `user.id` to Session.
- **Session type augmentation** and adapter models live in the schema: `User/Account/Session/VerificationToken`.
- Note: `.env` is **gitignored and has never been committed** — no secret ships in this repository. A local dev `AUTH_SECRET` must exist for `next build` / `auth()` to run, so create `.env` from `.env.example` on a fresh clone. A real Discord app + credentials are needed to actually log in; the flow was verified up to the OAuth redirect only (no live Discord app in dev).

---

## 9. How reviews work

- Model `Review { bookId, userId, rating (1–5), text, createdAt, updatedAt }` with `@@unique([bookId, userId])` (one review per user per book).
- Submission: `app/actions.ts` → `saveReview` (Server Action). It **re-checks `auth()` on the server** (rejects if no session), validates, and **upserts** by `(bookId, userId)` — so a user can edit their own review. Then `revalidatePath`.
- UI: `components/ReviewForm.tsx` (client, `useActionState`) shows for logged-in users, pre-filled with the user's existing review for editing; logged-out users see `components/SignInPanel.tsx`. No manual name field — the Discord profile is used.
- Display: reviews list on the detail page shows Avatar + Discord username + stars + text + date, with a "You" tag on your own.
- **Sample reviews:** only seeded and displayed in non-production when `SEED_DEMO_REVIEWS=1`; accountless sample users are excluded by normal runtime queries, so they cannot become production social proof. Normal seeds create no sample users/reviews. Average rating / review count is computed in `lib/books.ts` (`withStats`).

---

## 10. Features already implemented

- Curated library of **105 books** with real covers (Forward Chess / Open Library / retailer), branded placeholder fallback.
- Filters: category, rating range, difficulty, Has Dojo Video, ChessDojo Program Books; sorts: highest rated / most reviewed / beginner friendly / A–Z. Search by title/author.
- **ChessDojo Program Books**: `/program-books` page, program badges on cards/detail, program-assignment section (ranges/categories/notes) from the official list, homepage section.
- **ChessDojo review videos** (53 books / 51 unique videos) with thumbnail + Watch button + duration.
- **Amazon "Find on Amazon"** only for the 96 books with a verified affiliate URL; no public search fallback.
- **Discord auth** + **auth-gated reviews** (one per book, editable) + community review display.
- Per-book study guidance: About, Before you read this, How to study this book, Common mistake, Dojo take, Who should skip it, Book type tags, Dojo recommendation badges.
- **Best next books** recommendations; homepage **Reading Paths**.
- **Browse pages**: `/authors` (+ detail w/ curated bios), `/publishers` (+ detail), `/videos` (all 53 reviewed books w/ Watch/View buttons), `/ratings` (23 program ranges grouped by training area). Global search across title/author/publisher/category/topics/ranges/program tags/video titles.
- **Polish pass (2026-07-09)**: hero has a 3-cover featured shelf (lg+) + boxed stats; all homepage section headers share one `SectionHeader` (outline "View X →" CTAs; orange = primary actions only); `Breadcrumbs` component on book/author/publisher detail + program-books; `/library` has a publisher select + compact filter panel + "Try clearing one filter." empty state; program cards show per-range notes; `<html data-scroll-behavior="smooth">` (Next 16 requirement).
- **Search/animations pass (2026-07-09)**: navbar search modal (⌕ / `/` key); fuzzy search core (`lib/search.ts`); removable active-filter chips; SearchBox has a clear ✕; subtle CSS-only page/modal/card motion inside `prefers-reduced-motion: no-preference`.
- **Performance/accessibility pass (2026-07-10)**: `next/image` for local covers, author portraits, publisher logos, and YouTube thumbnails; 24-item library/author/program pagination and 12-item video pagination; lazy navbar search-index fetch with relevance ranking; catalog/detail caching with review invalidation; exact paired program filters; safe repeated-query normalization; skip link, focus-trapped search dialog, `aria-current`, filter pressed states, radio-group ratings, readable muted text, and hardened review validation.
- **Author images** (`public/authors/`, credits in `prisma/authorimages.json`): downloaded by `scripts/fetch-author-images.ts` (Wikipedia lead images) + `scripts/fetch-author-images-commons.ts` (Commons file-search second pass) — clearly free licenses (PD/CC0/CC BY/CC BY-SA). **59/84 authors have one.** Four (Perelshteyn, Kavutskiy, Hellsten from chess.com profile photos with site-owner permission; Grabinsky from Commons PD as "Volodymyr Hrabinskyi") were added manually — the chess.com three record `license: "chess.com"` + source link; Hellsten's was cropped with `sharp` to remove a caption bar. The remaining 25 have NO photo on Wikipedia/Commons (pseudonyms Benedictine/CraftyRaf + non-notable authors; reasons per author in docs/metadata-needed.md); `lib/authors.ts` builds `AUTHOR_IMAGES` from the JSON and exports `AUTHOR_IMAGE_CREDITS` (attribution link shown under the avatar on author detail) + `AUTHOR_IMAGE_REJECTED` (reasons in docs/metadata-needed.md). The script throttles ~1s/request and honors Retry-After — Wikipedia 429s hard otherwise. Never add unverified images (user asked for Google Images; declined — copyright).
- **Local covers (final-dev pass, 2026-07-09)**: all covers are mirrored into `public/covers/` by `scripts/download-covers.ts` → `prisma/localcovers.json`; the seed prefers the local path (fast loads, no third-party latency). Re-run the script after changing `bookmeta.json`, then re-seed. Detail-page + hero covers load eager/high-priority; the rest lazy. **Chessable course covers** (Visualize 1, Common Chess Patterns, Endgame Studies 101, Mastering Time, It's About Time — 650×650 og:image from the course page) come from `scripts/fetch-chessable-covers.ts` (pinned course URLs).
- **All 105 books now have covers.** The last ~25 were filled from user-provided reference images: I matched each to its real source (Amazon **cover-by-ASIN** `m.media-amazon.com/images/P/{ASIN}.01._SCLZZZZZZZ_.jpg`; Chessable/Forward Chess og:image; publisher pages; **AbeBooks** `pictures.abebooks.com/isbn/{ISBN13}-us.jpg` for out-of-print titles like The Test of Time & The Best Move), verified it visually against the user's image, and mirrored it into `public/covers/` + `prisma/localcovers.json`. Cover source per book is in `prisma/bookmeta.json` `coverSource`. `coveraudit.json` / docs/metadata-needed.md's cover section are now empty of gaps. Note: `excelling-at-combinational-play-2` is a duplicate of the single Aagaard title (no real vol.2) and reuses vol.1's cover.
- **Evaluate Like a Grandmaster** is NOT Chessable — independently published (Perelshteyn & Solon), publisher "Independently Published" in manualMeta.
- **Publisher logos**: Dover's was a blank grab — replaced with the real blue "DOVER" badge (40×40) from the store's favicon (`store.doverpublications.com`). 9/14 publisher logos now present.
- **Publisher logos** (`public/publishers/`, map in `prisma/publisherlogos.json`): `scripts/fetch-publisher-logos.ts` pulls each publisher's icon/logo from its OWN official site (curated domain map; 8/14 succeeded — New in Chess/Everyman/Gambit/Russell/Elk&Ruby/Faber block bots → white-circle monogram fallback in `PublisherCard`). Publishers page: Top Publishers = centered logo cards (4-col), All Publishers = A–Z letter directory with inline search; "Has Amazon Link" filter was removed from /library per user request.
- **Publisher fills**: ~24 previously-Unknown publishers filled in `manualMeta` (booksData.ts) — editor-verified standard editions only (Chessable courses, Russell/Gambit/Batsford classics, Pergamon's Test of Time, etc.); 7 books remain "Unknown" (tracked in docs/metadata-needed.md). Do not guess the rest.
- **Animations (final)**: page fade, modal overlay/panel, image fade-in on load, staggered card-grid entrance (`.stagger` in globals.css, nth-child delays), navbar underline slide. Hover zoom on covers was tried and removed per user request. All motion inside `prefers-reduced-motion: no-preference`.
- FAQ, Share buttons (X/FB/Reddit/LinkedIn/Telegram/Copy), CommunityCTA + SuggestBookCTA.
- Official ChessDojo gi logo (navbar/hero/footer).
- Responsive: navbar collapses to a hamburger below `lg` (1024px); verified no horizontal overflow at 375 / 768 / 1280.
- Reports: `docs/all-books.md`, `docs/affiliate-links-needed.md`, `docs/program-books-needed-review.md`.
- **Playlist completion + faceted library (2026-07-11)**: all 59 watchable playlist videos represented (see §4); 11 new books; 18 new affiliate links (35 total). `/library` rebuilt as a full faceted search: sidebar facet panel (desktop) / slide-over drawer (mobile, focus-trapped), 12 URL-synced filter groups with live counts, 9 sorts, grid/list/table views, active-filter chips, search suggestions, legacy-URL compatibility. Old `components/Filters.tsx` was removed in favor of `components/library/*`.

---

## 11. What still needs to be done / TODO

- **4 low-res covers remain** (How to Calculate Chess Tactics 125px — worst; The Anand Files, The Best Move, Zurich 1953 ~250-290px). All Open Library's best available scans; Gambit's site was unreachable when checked (2026-07-09). Listed with possible sources in `docs/metadata-needed.md` → Cover quality. Re-run `scripts/audit-covers.ts` after any cover change.
- **Author portraits: 25 authors still lack a verified licensed photo** (incl. the 7 authors added 2026-07-11: Geller, Healy, Rensch, Zaitsev, Rooney, Shabazz, Taimanov). They render unique, explicitly illustrated DojoBooks avatars (not fabricated likenesses). Replace only with verified/licensed portraits and keep credits in `authorimages.json`; `scripts/fetch-author-images.ts` can be re-run for the new names.
- **Publisher unknown for 7 / 105 books** (stored as `"Unknown"`, incl. new Dark Squares + Triple Exclam!!!) — verify and add to `manualMeta` in `booksData.ts` or `bookmeta.json`, then re-seed. Listed in `docs/metadata-needed.md`.
- **Author bios**: ~31 curated one-liners exist in `AUTHOR_BIOS`; the rest show no bio (by design — don't invent). Extend as verified facts allow.
- **Affiliate links: 9 / 105 still missing** real links. Source them (see `docs/affiliate-links-needed.md` / `docs/all-books.md`), add to `manualAffiliate` in `booksData.ts`, and run the safe catalog sync. Some videos had multiple Amazon links in the description → pick the right one manually (flagged in the report).
- **Cover quality:** all 105 items have local covers; 4 are still low resolution (tracked in `docs/metadata-needed.md`).
- **`needsProgramReview` items** (materialType `unknown`): verify exact edition/format — Common Chess Patterns, Endgame Studies 101 (Chessable courses), Excelling at Combinational Play 2, Calculation! (Shankland).
- **Descriptions** for the 45 newly-added program books are original but brief — expand the marquee ones.
- **Live Discord login** was never exercised against a real Discord OAuth app (needs real `AUTH_DISCORD_ID/SECRET`).
- Optional cleanup: drop the now-unused `whyDojo` / `howToStudy` DB columns (would need a migration + removing them from `booksData.ts` / `programBooksData.ts`).

---

## 12. Known bugs / limitations

- **Guidance is derived, not stored** — don't look for `badges`/`prerequisites`/`studyMethod` in the DB; they're in `lib/bookGuidance.ts`. Same for **authors and publishers** — no Author/Publisher models; both are aggregated at render time from Book rows (`lib/authors.ts`, `lib/publishers.ts`). Author bios/images live in curated maps there.
- **Publisher "Unknown"**: the seed stores the literal string `"Unknown"` when no publisher is verified (7/105 books). `/publishers` shows that bucket last as "Publisher not verified yet"; `docs/metadata-needed.md` tracks them.
- Discord OAuth callbacks are registered against **port 3000**, so run the dev server there; a different port breaks sign-in until a matching redirect URL is added in the Discord Developer Portal.
- **`materialType`/`needsProgramReview`** are set in the seed from the data-file field but are **not** currently surfaced in the UI.
- **Program range order** relies on `PROGRAM_RANGES` in `programAssignments.ts`; `strengthRange` (the general level) is a different vocabulary (`STRENGTH_RANGES` in `constants.ts`) — don't conflate them.
- **Dev migration workflow** historically did `rm -rf prisma/migrations` before `migrate dev` (so there's a single migration reflecting the whole schema). A clean setup (`migrate dev` → `db:seed`) works; a fresh clone needs `.env` created from `.env.example` first (a dev `AUTH_SECRET` must exist or `next build` / `auth()` errors).
- **Preview screenshots were flaky** in the dev environment used (they time out or capture the top of the page); DOM/`eval` checks and `preview_resize` were reliable. Not a site bug.
- Two Open-Library covers are edition-matched by title/author — a wrong edition is possible; add an `FC_OVERRIDE`/`MANUAL_COVERS` entry if you spot one.
- `dojoVideoDuration` exists for the 51 attached videos; other video metadata (view counts etc.) is not fetched.

---

## 13. Commands

```bash
npm install                 # installs deps; postinstall runs `prisma generate`
cp .env.example .env        # then fill AUTH_* (a dev AUTH_SECRET is required for build)
npx prisma migrate dev      # create dev.db + tables
npx prisma db seed          # or: npm run db:seed  (loads all book data into the DB)
npm run dev                 # http://localhost:3000

npm run build               # production build (also typechecks + lints)
npm run db:reset            # drop + recreate + reseed
npm run db:studio           # Prisma Studio

# Data-prep (one-off; re-run after adding/editing books). Order matters:
npx tsx scripts/fetch-covers.ts       # -> prisma/bookmeta.json   (needs internet)
npx tsx scripts/fetch-videometa.ts    # -> prisma/videometa.json  (needs internet)
npx tsx scripts/generate-reports.ts   # -> docs/*.md reports
# then: npm run db:reset
```

If you change `prisma/schema.prisma`, run `npx prisma migrate dev --name <change>` then
`npx prisma generate` (the app imports the client from `@/generated/prisma/client`).

Note: `dev.db` locks while the dev server runs — stop the preview/dev server before
`migrate`/`reset` (otherwise "database is busy").

---

## 14. Design / style rules (ChessDojo)

- **Palette (tokens in `app/globals.css`):** near-black background `#0a0a0b` (`bg-background`), dark-gray cards `bg-surface` / `bg-surface-2`, subtle border `border-line`, orange accent **`#F5820D`** (`bg-accent` / `text-accent` / `border-accent`, hover `accent-600`), white/neutral text.
- **Type:** display font **Anton** (`font-display`, big uppercase headings), **Oswald** (`font-heading`, condensed uppercase labels/badges), **Inter** (`font-sans`, body). Headings are **bold, UPPERCASE, tracking-tight/condensed**.
- **Texture:** `.bg-board` = subtle chessboard pattern for hero/CTA sections.
- **Components:** rounded cards (`rounded-xl`/`rounded-2xl`), `border border-line`, orange primary buttons (black text) / outline secondary buttons, badges = orange pill or bordered chip.
- **Tone / copy (ChessDojo, direct, training-focused).** Use: "curated by level", "built around training", "connected with ChessDojo reviews", "find books that fit your training", "watch the ChessDojo review before you commit the time". **Never** use: "real covers, real data", "discover your next great read", "ultimate book library", "community project", "Buy now"/"Shop now", generic SaaS/marketing filler, or **Forward Chess as a public purchase CTA**.
- **Responsive:** mobile-first; desktop navbar only at `lg+`, hamburger below; test 375 / 768 / 1280, no horizontal overflow; book covers keep 2:3 aspect (`object-contain`, never stretched); real cover with branded placeholder fallback.
- **Safety when editing:** don't remove existing books/reviews, Discord login, ChessDojo video links, FAQ, or share buttons. The site must still work if a book has no affiliate link, no video, no cover, or needs review.
- **Links:** external links `target="_blank" rel="noopener noreferrer"` (+ `sponsored` for affiliate, `nofollow` for search). `CHESSDOJO_URL` and `DISCORD_URL` are single-sourced in `lib/constants.ts`.

---

## 15. Quick "where do I…" index

- Add/edit a book → `prisma/booksData.ts` (or `prisma/programBooksData.ts`) → re-seed.
- Author bio or image → `AUTHOR_BIOS` / `AUTHOR_IMAGES` in `lib/authors.ts` (no re-seed needed).
- Fix a publisher → `manualMeta` in `booksData.ts` or `bookmeta.json` → re-seed.
- Extend global search fields → `matchesQuery` in `lib/books.ts` (site-wide) or `librarySearchText` in `lib/libraryFilter.ts` (/library only).
- Add/adjust a /library filter group → `lib/libraryParams.ts` (state + URL) + `lib/libraryFilter.ts` (predicate + facet) + `components/library/LibraryFilters.tsx` (UI) + `ActiveFilterChips.tsx` (chip).
- Change a program assignment → `prisma/programAssignments.ts` (mirror the official list).
- Add a real affiliate link → book data (`affiliateSource: "manually-added"`) → re-seed.
- Fix/add a cover → `scripts/fetch-covers.ts` (`FC_OVERRIDE` / `MANUAL_COVERS`) → run it → re-seed.
- Better study notes/badges for a book → `OVERRIDES` in `lib/bookGuidance.ts`.
- Reading paths → `lib/readingPaths.ts`.
- Colors/fonts → `app/globals.css`. Categories/ranges/URLs → `lib/constants.ts`.
- Auth behavior → `auth.ts`, `app/auth-actions.ts`, `components/NavbarClient.tsx`.
- Review logic → `app/actions.ts`, `components/ReviewForm.tsx`.
```
