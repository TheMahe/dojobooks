import type { Metadata } from "next";
import { getProgramBooks, matchesQuery, parseList } from "@/lib/books";
import { ProgramBookCard } from "@/components/ProgramBookCard";
import { ProgramFilters } from "@/components/ProgramFilters";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CommunityCTA } from "@/components/CommunityCTA";
import { Pagination } from "@/components/Pagination";
import {
  PROGRAM_RANGES,
  programAssignments,
} from "@/prisma/programAssignments";
import { strengthOrder } from "@/lib/constants";
import { allowedParam, firstParam, type SearchParam } from "@/lib/params";

export const dynamic = "force-dynamic";

const PROGRAM_CATEGORIES = [
  "Main Recommendations",
  "Tactics",
  "Endgames",
] as const;
const PAGE_SIZE = 24;

export const metadata: Metadata = {
  title: "ChessDojo Program Books — DojoBooks",
  description:
    "Books and courses assigned in the ChessDojo training program, organized by rating range and training area.",
};

type SearchParams = Promise<{
  q?: SearchParam;
  range?: SearchParam;
  category?: SearchParam;
  page?: SearchParam;
}>;

export default async function ProgramBooksPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const raw = await searchParams;
  const sp = {
    q: firstParam(raw.q),
    range: allowedParam(raw.range, PROGRAM_RANGES),
    category: allowedParam(raw.category, PROGRAM_CATEGORIES),
    page: firstParam(raw.page),
  };
  const all = await getProgramBooks();

  // Filter chips come from the data itself.
  const rangesInData = PROGRAM_RANGES.filter((r) =>
    all.some((b) => parseList(b.programRatingRanges).includes(r))
  );
  const categoriesInData = PROGRAM_CATEGORIES.filter(
    (c) => all.some((b) => parseList(b.programCategories).includes(c))
  );

  const q = sp.q?.trim();
  let books = all;
  if (q) {
    books = books.filter((b) => matchesQuery(b, q));
  }
  if (sp.range || sp.category) {
    books = books.filter((book) =>
      (programAssignments[book.slug] ?? []).some(
        (assignment) =>
          (!sp.range || assignment.range === sp.range) &&
          (!sp.category || assignment.category === sp.category)
      )
    );
  }

  // Order: by first program range (weakest first), then title.
  const firstRangeIndex = (b: (typeof books)[number]) => {
    const ranges = parseList(b.programRatingRanges);
    const idx = ranges.length
      ? PROGRAM_RANGES.indexOf(ranges[0] as (typeof PROGRAM_RANGES)[number])
      : -1;
    return idx === -1 ? PROGRAM_RANGES.length + strengthOrder(b.strengthRange) : idx;
  };
  books = [...books].sort(
    (a, b) => firstRangeIndex(a) - firstRangeIndex(b) || a.title.localeCompare(b.title)
  );
  const requestedPage = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const totalPages = Math.max(1, Math.ceil(books.length / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const visibleBooks = books.slice(pageStart, pageStart + PAGE_SIZE);

  return (
    <>
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { label: "Program Books" },
          ]}
        />
        <header className="mb-8 mt-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-heading text-xs uppercase tracking-widest text-accent">
            The Training Program
          </span>
          <h1 className="mt-4 font-display text-5xl uppercase tracking-tight text-white sm:text-6xl">
            ChessDojo Program Books
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-neutral-300">
            Books and courses assigned in the ChessDojo training program,
            organized by rating range and training area.
          </p>
        </header>

        <ProgramFilters
          key={sp.q ?? ""}
          q={sp.q}
          range={sp.range}
          category={sp.category}
          ranges={rangesInData}
          categories={categoriesInData}
        />

        <p className="mt-6 text-sm text-neutral-400">
          {books.length > 0
            ? `Showing ${pageStart + 1}–${Math.min(pageStart + PAGE_SIZE, books.length)} of ${books.length}`
            : "0"}{" "}
          {books.length === 1 ? "item" : "items"}
          {sp.range ? ` assigned at ${sp.range}` : ""}
          {sp.category ? ` · ${sp.category}` : ""}.
        </p>

        {books.length > 0 ? (
          <div className="stagger mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleBooks.map((book) => (
              <ProgramBookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center text-neutral-400">
            No program books match your filters.
          </div>
        )}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          basePath="/program-books"
          label="Program catalog pages"
          params={{ q: sp.q, range: sp.range, category: sp.category }}
        />
      </main>
      <CommunityCTA />
    </>
  );
}
