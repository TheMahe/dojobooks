import Link from "next/link";
import { getAllBooks, getBooks } from "@/lib/books";
import { getTopAuthors } from "@/lib/authors";
import { getTopPublishers } from "@/lib/publishers";
import { BookCard } from "@/components/BookCard";
import { BookCover } from "@/components/BookCover";
import { AuthorAvatar } from "@/components/AuthorAvatar";
import { DojoLogo } from "@/components/DojoLogo";
import { CommunityCTA } from "@/components/CommunityCTA";
import { READING_PATHS } from "@/lib/readingPaths";
import { PROGRAM_RANGES } from "@/prisma/programAssignments";
import { CHESSDOJO_URL, CATEGORIES } from "@/lib/constants";

export const dynamic = "force-dynamic";

const FEATURED_SLUGS = [
  "logical-chess-move-by-move",
  "silmans-complete-endgame-course",
  "how-to-reassess-your-chess",
  "chess-structures-a-grandmaster-guide",
] as const;

// Shared section header: title + one-line description left, outline CTA right.
function SectionHeader({
  title,
  description,
  href,
  cta,
}: {
  title: React.ReactNode;
  description: string;
  href?: string;
  cta?: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-3xl uppercase tracking-tight text-white sm:text-4xl">
          {title}
        </h2>
        <p className="mt-1 text-neutral-400">{description}</p>
      </div>
      {href && cta && (
        <Link
          href={href}
          className="shrink-0 rounded-lg border border-line px-5 py-2.5 font-heading text-sm font-semibold uppercase tracking-wide text-white transition-colors hover:border-accent hover:text-accent"
        >
          {cta} →
        </Link>
      )}
    </div>
  );
}

export default async function Home() {
  const [all, shelf] = await Promise.all([getBooks(), getAllBooks()]);
  const bySlug = new Map(all.map((b) => [b.slug, b]));
  const featured = FEATURED_SLUGS.map((slug) => bySlug.get(slug)).filter(
    (book): book is NonNullable<typeof book> => Boolean(book)
  );
  const withVideo = all.filter((b) => b.dojoVideoUrl).slice(0, 4);
  const heroShelf = withVideo.slice(0, 3);
  const programFeatured = all.filter((b) => b.isProgramBook).slice(0, 4);
  const topAuthors = getTopAuthors(shelf, 6);
  const topPublishers = getTopPublishers(shelf, 6);
  const categoryCounts = CATEGORIES.map((c) => ({
    name: c,
    count: all.filter((b) => b.category === c).length,
  })).filter((c) => c.count > 0);

  return (
    <main>
      {/* Hero */}
      <section className="bg-board border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-[1fr_400px]">
            <div>
              <div className="flex items-center gap-3">
                <DojoLogo className="h-10 w-auto" />
                <span className="font-heading text-xs uppercase tracking-[0.25em] text-neutral-400">
                  A ChessDojo Library
                </span>
              </div>
              <h1 className="mt-6 font-display text-5xl uppercase leading-[0.9] tracking-tight text-white sm:text-7xl lg:text-8xl">
                Dojo<span className="text-accent">Books</span>
              </h1>
              <p className="mt-6 max-w-2xl text-lg text-neutral-200 sm:text-2xl">
                A ChessDojo library for finding the right chess books for your
                level.
              </p>
              <p className="mt-3 max-w-2xl text-neutral-400">
                Find books that fit your training. Browse by rating range, topic,
                and difficulty — and watch the ChessDojo review before you commit
                the time.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/library"
                  className="rounded-lg bg-accent px-6 py-3 font-heading text-sm font-semibold uppercase tracking-wide text-black transition-colors hover:bg-accent-600"
                >
                  Browse Library
                </Link>
                <a
                  href={CHESSDOJO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-line px-6 py-3 font-heading text-sm font-semibold uppercase tracking-wide text-white transition-colors hover:border-accent hover:text-accent"
                >
                  Train at ChessDojo ↗
                </a>
              </div>
            </div>

            {/* Featured shelf: top-rated books with a ChessDojo review */}
            <div className="hidden lg:block">
              <div className="flex items-end justify-center">
                {heroShelf.map((b, i) => {
                  const pose = [
                    "w-36 -rotate-6 translate-x-5 z-0",
                    "z-10 w-48 -translate-y-4",
                    "w-36 rotate-6 -translate-x-5 z-0",
                  ][i];
                  return (
                    <Link
                      key={b.slug}
                      href={`/books/${b.slug}`}
                      className={`block shrink-0 ${pose}`}
                      aria-label={b.title}
                    >
                      <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-[0_25px_60px_-15px_rgba(0,0,0,0.95)] transition-colors hover:border-accent">
                        <BookCover
                          coverUrl={b.coverUrl}
                          title={b.title}
                          author={b.author}
                          category={b.category}
                          sizes="192px"
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>
              <p className="mt-8 text-center font-heading text-xs uppercase tracking-[0.2em] text-neutral-500">
                ▶ Connected with ChessDojo reviews
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-14 grid max-w-2xl grid-cols-3 divide-x divide-line rounded-xl border border-line bg-surface/60">
            {[
              { value: all.length, label: "Curated books" },
              { value: categoryCounts.length, label: "Training areas" },
              {
                value: all.filter((b) => b.dojoVideoUrl).length,
                label: "ChessDojo reviews",
              },
            ].map((stat) => (
              <div key={stat.label} className="px-5 py-4 sm:px-7">
                <p className="font-display text-3xl text-accent sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1 font-heading text-[11px] uppercase tracking-widest text-neutral-400">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <SectionHeader
          title="Featured Books"
          description="Curated starting points from the Dojo library."
          href="/library"
          cta="View All Books"
        />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>

      {/* ChessDojo Program Books */}
      <section className="border-t border-line bg-surface/30">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <SectionHeader
            title={
              <>
                ChessDojo <span className="text-accent">Program</span> Books
              </>
            }
            description="Books assigned in the ChessDojo training program, organized by rating range and training area."
            href="/program-books"
            cta="View Program Books"
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {programFeatured.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </div>
      </section>

      {/* With ChessDojo videos */}
      <section className="border-y border-line bg-surface/30">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <SectionHeader
            title={
              <>
                Books With a <span className="text-accent">ChessDojo</span> Review
              </>
            }
            description="Watch the Dojo break it down before you commit your training time."
            href="/videos"
            cta="View Videos"
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {withVideo.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </div>
      </section>

      {/* Browse by Training Area */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <SectionHeader
          title="Browse by Training Area"
          description="Jump straight to the part of your game you want to sharpen."
          href="/library"
          cta="Browse Library"
        />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categoryCounts.map((c) => (
            <Link
              key={c.name}
              href={`/library?category=${encodeURIComponent(c.name)}`}
              className="group flex items-center justify-between rounded-xl border border-line bg-surface p-5 transition-colors hover:border-accent"
            >
              <span className="font-heading text-lg uppercase tracking-wide text-white group-hover:text-accent">
                {c.name}
              </span>
              <span className="font-heading text-sm text-neutral-500">
                {c.count}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Top Authors */}
      <section className="border-t border-line bg-surface/30">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <SectionHeader
            title="Top Authors"
            description="The authors the Dojo keeps coming back to."
            href="/authors"
            cta="View Authors"
          />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {topAuthors.map((author) => (
              <Link
                key={author.slug}
                href={`/authors/${author.slug}`}
                className="group flex flex-col items-center rounded-xl border border-line bg-surface p-4 text-center transition-colors hover:border-accent"
              >
                <AuthorAvatar name={author.name} image={author.image} size={52} />
                <span className="mt-3 font-heading text-sm font-semibold uppercase leading-tight tracking-wide text-white group-hover:text-accent">
                  {author.name}
                </span>
                <span className="mt-1 font-heading text-xs text-neutral-500">
                  {author.bookCount} {author.bookCount === 1 ? "book" : "books"}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Browse by Rating / Browse by Publisher */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="flex flex-col rounded-2xl border border-line bg-surface p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl uppercase tracking-tight text-white sm:text-3xl">
                  Browse by Rating
                </h2>
                <p className="mt-1 text-sm text-neutral-400">
                  The program books for your exact rating range.
                </p>
              </div>
              <Link
                href="/ratings"
                className="shrink-0 rounded-lg border border-line px-4 py-2 font-heading text-xs font-semibold uppercase tracking-wide text-white transition-colors hover:border-accent hover:text-accent"
              >
                Browse Ratings →
              </Link>
            </div>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {PROGRAM_RANGES.map((range) => (
                <Link
                  key={range}
                  href={`/ratings#r-${range.replace("+", "-plus")}`}
                  className="rounded-full border border-line bg-surface-2 px-3 py-1.5 font-heading text-xs uppercase tracking-wide text-neutral-300 transition-colors hover:border-accent hover:text-accent"
                >
                  {range}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col rounded-2xl border border-line bg-surface p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl uppercase tracking-tight text-white sm:text-3xl">
                  Browse by Publisher
                </h2>
                <p className="mt-1 text-sm text-neutral-400">
                  The publishers behind the Dojo shelf.
                </p>
              </div>
              <Link
                href="/publishers"
                className="shrink-0 rounded-lg border border-line px-4 py-2 font-heading text-xs font-semibold uppercase tracking-wide text-white transition-colors hover:border-accent hover:text-accent"
              >
                View Publishers →
              </Link>
            </div>
            <ul className="mt-5 space-y-1.5">
              {topPublishers.map((publisher) => (
                <li key={publisher.slug}>
                  <Link
                    href={`/publishers/${publisher.slug}`}
                    className="group flex items-baseline justify-between gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-surface-2/60"
                  >
                    <span className="font-heading text-sm uppercase tracking-wide text-neutral-200 group-hover:text-accent">
                      {publisher.name}
                    </span>
                    <span className="font-heading text-xs text-neutral-500">
                      {publisher.bookCount} {publisher.bookCount === 1 ? "book" : "books"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Why DojoBooks — compact band */}
      <section className="border-t border-line bg-surface/30">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <SectionHeader
            title="Why DojoBooks"
            description="A hand-checked shelf built for training — not a random list."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Curated by level",
                body: "Every book is tagged by rating range and difficulty, so you study what fits your game.",
              },
              {
                title: "Built around training",
                body: "Each page explains what a book teaches, how to study it, and who should skip it.",
              },
              {
                title: "Connected with ChessDojo reviews",
                body: "Watch the ChessDojo review before you commit your time.",
              },
              {
                title: "Honest recommendations",
                body: "Straight guidance and Dojo takes — study with purpose.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-xl border border-line bg-surface p-4"
              >
                <h3 className="font-heading text-sm uppercase tracking-wide text-accent">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-sm text-neutral-300">{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reading Paths */}
      <section className="border-t border-line bg-surface/30">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <SectionHeader
            title="Reading Paths"
            description="Not sure what to study next? Follow a path in order."
          />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {READING_PATHS.map((path) => (
              <div
                key={path.title}
                className="flex flex-col rounded-2xl border border-line bg-surface p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-heading text-lg font-semibold uppercase leading-tight tracking-wide text-white">
                    {path.title}
                  </h3>
                  <span className="shrink-0 rounded border border-accent/40 px-2 py-0.5 font-heading text-[11px] uppercase tracking-wide text-accent">
                    {path.ratingRange}
                  </span>
                </div>
                <p className="mt-1 text-sm text-neutral-400">{path.description}</p>
                <ol className="mt-4 space-y-2">
                  {path.slugs.map((slug, i) => {
                    const b = bySlug.get(slug);
                    if (!b) return null;
                    return (
                      <li key={slug}>
                        <Link
                          href={`/books/${slug}`}
                          className="group flex items-baseline gap-2.5"
                        >
                          <span className="font-heading text-sm text-accent">
                            {i + 1}
                          </span>
                          <span className="text-neutral-200 transition-colors group-hover:text-accent">
                            {b.title}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CommunityCTA />
    </main>
  );
}
