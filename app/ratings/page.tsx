import Link from "next/link";
import type { Metadata } from "next";
import { getProgramBooks, matchesQuery, type BookWithStats } from "@/lib/books";
import { PROGRAM_RANGES, programAssignments } from "@/prisma/programAssignments";
import { BookCover } from "@/components/BookCover";
import { SearchBox } from "@/components/SearchBox";
import { firstParam, type SearchParam } from "@/lib/params";
import { CommunityCTA } from "@/components/CommunityCTA";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Browse by Rating — DojoBooks",
  description:
    "ChessDojo program books for every rating range, from 0-300 to 2400+, organized by training area.",
};

type SearchParams = Promise<{ q?: SearchParam }>;

const PROGRAM_CATEGORIES = ["Main Recommendations", "Tactics", "Endgames"] as const;

type RangeRow = { book: BookWithStats; note?: string };

// Anchor-safe id for a range ("2400+" → "r-2400-plus").
function rangeId(range: string): string {
  return `r-${range.replace("+", "-plus")}`;
}

function BookRow({ book, note }: RangeRow) {
  return (
    <li>
      <Link
        href={`/books/${book.slug}`}
        className="group flex items-center gap-3 rounded-lg border border-transparent px-2 py-1.5 transition-colors hover:border-line hover:bg-surface-2/60"
      >
        <div className="w-8 shrink-0">
          <BookCover
            coverUrl={book.coverUrl}
            title={book.title}
            author={book.author}
            category={book.category}
            className="rounded-sm border border-line"
            sizes="32px"
          />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm text-neutral-200 transition-colors group-hover:text-accent">
            {book.title}
            {book.dojoVideoUrl && (
              <span className="ml-2 font-heading text-[10px] font-semibold uppercase tracking-wide text-accent">
                ▶ Dojo Review
              </span>
            )}
          </p>
          <p className="truncate text-xs text-neutral-500">
            {book.author}
            {note ? ` · ${note}` : ""}
          </p>
        </div>
      </Link>
    </li>
  );
}

export default async function RatingsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const raw = await searchParams;
  const sp = { q: firstParam(raw.q) };
  const q = sp.q?.trim();
  const books = await getProgramBooks();
  const bySlug = new Map(books.map((b) => [b.slug, b]));

  // Per range, the program books grouped by training area — straight from the
  // official assignment list, so range → category pairing stays exact.
  const sections = PROGRAM_RANGES.map((range) => {
    const groups = PROGRAM_CATEGORIES.map((category) => {
      const rows: RangeRow[] = [];
      for (const [slug, entries] of Object.entries(programAssignments)) {
        const entry = entries.find(
          (e) => e.range === range && e.category === category
        );
        if (!entry) continue;
        const book = bySlug.get(slug);
        if (!book) continue;
        if (q && !matchesQuery(book, q)) continue;
        rows.push({ book, note: entry.note });
      }
      rows.sort((a, b) => a.book.title.localeCompare(b.book.title));
      return { category, rows };
    }).filter((g) => g.rows.length > 0);
    const total = groups.reduce((sum, g) => sum + g.rows.length, 0);
    return { range, groups, total };
  }).filter((s) => s.total > 0);

  return (
    <>
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <header className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-heading text-xs uppercase tracking-widest text-accent">
            The Program, By Rating
          </span>
          <h1 className="mt-4 font-display text-5xl uppercase tracking-tight text-white sm:text-6xl">
            Browse by Rating
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-neutral-300">
            The ChessDojo program books for every rating range — main
            recommendations, tactics, and endgames, exactly as assigned in the
            training program.
          </p>
        </header>

        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <SearchBox
            key={sp.q ?? ""}
            q={sp.q}
            placeholder="Search program books by title, author, or topic…"
            label="Search program books"
          />
          {!q && (
            <div className="mt-5">
              <p className="mb-2 font-heading text-xs uppercase tracking-widest text-neutral-500">
                Jump to your rating
              </p>
              <div className="flex flex-wrap gap-1.5">
                {sections.map((s) => (
                  <a
                    key={s.range}
                    href={`#${rangeId(s.range)}`}
                    className="rounded-full border border-line bg-surface-2 px-3 py-1.5 font-heading text-xs uppercase tracking-wide text-neutral-300 transition-colors hover:border-accent hover:text-accent"
                  >
                    {s.range}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {sections.length === 0 && (
          <div className="mt-10 rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center text-neutral-400">
            No program books match your search.
          </div>
        )}

        <div className="mt-10 space-y-8">
          {sections.map((section) => (
            <section
              key={section.range}
              id={rangeId(section.range)}
              className="content-auto scroll-mt-24 rounded-2xl border border-line bg-surface p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-baseline gap-3">
                  <h2 className="font-display text-3xl uppercase tracking-tight text-accent">
                    {section.range}
                  </h2>
                  <span className="font-heading text-xs uppercase tracking-widest text-neutral-500">
                    {section.total} {section.total === 1 ? "book" : "books"}
                  </span>
                </div>
                <Link
                  href={`/program-books?range=${encodeURIComponent(section.range)}`}
                  className="rounded-lg border border-line px-4 py-2 font-heading text-xs font-semibold uppercase tracking-wide text-white transition-colors hover:border-accent hover:text-accent"
                >
                  View all {section.range} books →
                </Link>
              </div>

              <div className="mt-5 grid gap-6 md:grid-cols-3">
                {section.groups.map((group) => (
                  <div key={group.category}>
                    <h3 className="mb-2 border-b border-line pb-2 font-heading text-sm uppercase tracking-widest text-neutral-400">
                      {group.category}
                    </h3>
                    <ul className="space-y-1">
                      {group.rows.map((row) => (
                        <BookRow key={row.book.slug} {...row} />
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
      <CommunityCTA />
    </>
  );
}
