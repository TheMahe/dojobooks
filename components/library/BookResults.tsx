import Link from "next/link";
import { BookCard } from "@/components/BookCard";
import { BookCover } from "@/components/BookCover";
import { StarRating } from "@/components/StarRating";
import type { BookWithStats } from "@/lib/books";
import {
  emptyLibraryFilterState,
  libraryHref,
  librarySortLabel,
  type LibraryFilterState,
} from "@/lib/libraryParams";

// Server-rendered /library results: header line + grid / compact list /
// detailed table views + the empty state. The visible page slice is passed in;
// filtering/sorting/pagination happen in the page.

function ClearFiltersLink({
  state,
  className,
  children,
}: {
  state: LibraryFilterState;
  className: string;
  children: React.ReactNode;
}) {
  // Keep the chosen sort + view; drop every filter.
  const href = libraryHref({
    ...emptyLibraryFilterState(),
    sort: state.sort,
    view: state.view,
  });
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export function ResultsHeader({
  total,
  pageStart,
  pageEnd,
  state,
  hasFilters,
}: {
  total: number;
  pageStart: number;
  pageEnd: number;
  state: LibraryFilterState;
  hasFilters: boolean;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <p className="text-sm text-neutral-400" aria-live="polite" role="status">
        {total > 0 ? (
          <>
            <span className="font-semibold text-white">
              {total} {total === 1 ? "book" : "books"} found
            </span>
            {total > pageEnd - pageStart && (
              <span>
                {" "}
                · showing {pageStart + 1}–{pageEnd}
              </span>
            )}
          </>
        ) : (
          <span className="font-semibold text-white">
            No books match these filters.
          </span>
        )}
      </p>
      <p className="text-xs text-neutral-500">
        Sorted by {librarySortLabel(state.sort)}
        {hasFilters && (
          <>
            {" · "}
            <ClearFiltersLink
              state={state}
              className="text-accent hover:underline"
            >
              Clear filters
            </ClearFiltersLink>
          </>
        )}
      </p>
    </div>
  );
}

export function EmptyState({ state }: { state: LibraryFilterState }) {
  return (
    <div className="mt-8 rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center">
      <p className="font-heading text-xl uppercase tracking-wide text-white">
        No books match these filters.
      </p>
      <p className="mx-auto mt-2 max-w-md text-neutral-400">
        Try removing one filter or searching for a different title, author,
        topic, or rating range.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <ClearFiltersLink
          state={state}
          className="rounded-lg bg-accent px-5 py-2.5 font-heading text-sm font-semibold uppercase tracking-wide text-black transition-colors hover:bg-accent-600"
        >
          Clear filters
        </ClearFiltersLink>
        <Link
          href="/library"
          className="rounded-lg border border-line px-5 py-2.5 font-heading text-sm font-semibold uppercase tracking-wide text-white transition-colors hover:border-accent hover:text-accent"
        >
          Browse all books
        </Link>
      </div>
    </div>
  );
}

// ── Grid ─────────────────────────────────────────────────────────────────────
function GridView({ books }: { books: BookWithStats[] }) {
  return (
    <div className="stagger mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}

// ── Compact list ─────────────────────────────────────────────────────────────
function ListView({ books }: { books: BookWithStats[] }) {
  return (
    <ul className="stagger mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
      {books.map((book) => (
        <li key={book.id}>
          <Link
            href={`/books/${book.slug}`}
            className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-surface-2"
          >
            <div className="w-12 shrink-0">
              <BookCover
                coverUrl={book.coverUrl}
                title={book.title}
                author={book.author}
                category={book.category}
                className="rounded border border-line"
                sizes="48px"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-heading text-sm font-semibold uppercase tracking-wide text-white">
                {book.title}
              </p>
              <p className="truncate text-sm text-neutral-400">{book.author}</p>
              <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-neutral-500">
                <span className="text-accent">{book.category}</span>
                <span>{book.strengthRange}</span>
                {book.reviewCount > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <StarRating rating={book.avgRating} className="text-xs" />
                    {book.avgRating.toFixed(1)}
                  </span>
                )}
              </p>
            </div>
            <div className="hidden shrink-0 text-right sm:block">
              {book.dojoVideoUrl ? (
                <span className="font-heading text-[11px] uppercase tracking-wide text-accent">
                  ▶ Dojo Review
                </span>
              ) : (
                <span className="font-heading text-[11px] uppercase tracking-wide text-neutral-600">
                  No review yet
                </span>
              )}
              {book.isProgramBook && (
                <p className="mt-0.5 font-heading text-[11px] uppercase tracking-wide text-neutral-400">
                  Program book
                </p>
              )}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// ── Detailed table ───────────────────────────────────────────────────────────
function TableView({ books }: { books: BookWithStats[] }) {
  const th =
    "px-3 py-2.5 text-left font-heading text-[11px] font-semibold uppercase tracking-widest text-neutral-400";
  const td = "px-3 py-2.5 text-sm";
  return (
    // Horizontally scrollable on smaller screens; the table keeps its width.
    <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-surface">
      <table className="w-full min-w-[64rem] border-collapse">
        <thead className="border-b border-line bg-surface-2/60">
          <tr>
            <th scope="col" className={th}>Title</th>
            <th scope="col" className={th}>Author</th>
            <th scope="col" className={th}>Publisher</th>
            <th scope="col" className={th}>Year</th>
            <th scope="col" className={th}>Category</th>
            <th scope="col" className={th}>Rating Range</th>
            <th scope="col" className={th}>Difficulty</th>
            <th scope="col" className={th}>Program</th>
            <th scope="col" className={th}>Dojo Review</th>
            <th scope="col" className={th}>Amazon</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {books.map((book) => (
            <tr key={book.id} className="transition-colors hover:bg-surface-2/50">
              <td className={`${td} max-w-64`}>
                <Link
                  href={`/books/${book.slug}`}
                  className="font-medium text-white hover:text-accent"
                >
                  {book.title}
                </Link>
              </td>
              <td className={`${td} text-neutral-300`}>{book.author}</td>
              <td className={`${td} text-neutral-400`}>
                {book.publisher && book.publisher !== "Unknown"
                  ? book.publisher
                  : "—"}
              </td>
              <td className={`${td} text-neutral-400`}>{book.year ?? "—"}</td>
              <td className={`${td} text-accent`}>{book.category}</td>
              <td className={`${td} text-neutral-300`}>{book.strengthRange}</td>
              <td className={`${td} text-neutral-400`}>{book.difficulty}</td>
              <td className={`${td} text-neutral-300`}>
                {book.isProgramBook ? "✓ Program" : "—"}
              </td>
              <td className={td}>
                {book.dojoVideoUrl ? (
                  <a
                    href={book.dojoVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:underline"
                    aria-label={`Watch the ChessDojo review of ${book.title}`}
                  >
                    ▶ Watch
                  </a>
                ) : (
                  <span className="text-neutral-600">—</span>
                )}
              </td>
              <td className={td}>
                {book.affiliateUrl ? (
                  <a
                    href={book.affiliateUrl}
                    target="_blank"
                    rel="noopener noreferrer sponsored nofollow"
                    className="text-neutral-300 hover:text-accent"
                    aria-label={`Open the Amazon affiliate link for ${book.title}`}
                  >
                    Amazon (affiliate) ↗
                  </a>
                ) : (
                  <span className="text-neutral-600">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function BookResults({
  books,
  state,
}: {
  books: BookWithStats[];
  state: LibraryFilterState;
}) {
  if (state.view === "list") return <ListView books={books} />;
  if (state.view === "table") return <TableView books={books} />;
  return <GridView books={books} />;
}
