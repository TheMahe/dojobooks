import type { Metadata } from "next";
import { getAllBooks } from "@/lib/books";
import { getAuthors } from "@/lib/authors";
import { getPublishers, UNKNOWN_PUBLISHER } from "@/lib/publishers";
import {
  buildLibraryFacets,
  filterBooks,
  sortBooks,
} from "@/lib/libraryFilter";
import {
  countActiveFilters,
  facetSlug,
  parseLibrarySearchParams,
  serializeLibrarySearchParams,
  type SearchParamValue,
} from "@/lib/libraryParams";
import {
  LibrarySearch,
  type LibrarySuggestions,
} from "@/components/library/LibrarySearch";
import { LibraryFilters } from "@/components/library/LibraryFilters";
import { FilterDrawer } from "@/components/library/FilterDrawer";
import { ActiveFilterChips } from "@/components/library/ActiveFilterChips";
import { SortSelect } from "@/components/library/SortSelect";
import { LibraryViewSwitcher } from "@/components/library/LibraryViewSwitcher";
import {
  BookResults,
  EmptyState,
  ResultsHeader,
} from "@/components/library/BookResults";
import { CommunityCTA } from "@/components/CommunityCTA";
import { SuggestBookCTA } from "@/components/SuggestBookCTA";
import { Pagination } from "@/components/Pagination";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 24;

export const metadata: Metadata = {
  title: "DojoBooks Library — Browse chess books by level & category",
  description:
    "Search and filter the curated DojoBooks library by author, publisher, topic, category, rating range, difficulty, book type, year, and ChessDojo review availability.",
};

// Compact suggestion lists for the search box (kept lightweight on purpose).
function buildSuggestions(books: Awaited<ReturnType<typeof getAllBooks>>): LibrarySuggestions {
  const topicCounts = new Map<string, { label: string; slug: string; count: number }>();
  for (const book of books) {
    for (const raw of book.topics.split(",")) {
      const label = raw.trim();
      if (!label) continue;
      const slug = facetSlug(label);
      const entry = topicCounts.get(slug) ?? { label, slug, count: 0 };
      entry.count += 1;
      topicCounts.set(slug, entry);
    }
  }
  return {
    books: books.map((b) => ({ label: b.title, sub: b.author, slug: b.slug })),
    authors: getAuthors(books).map((a) => ({ label: a.name, slug: a.slug })),
    publishers: getPublishers(books)
      .filter((p) => p.name !== UNKNOWN_PUBLISHER)
      .map((p) => ({ label: p.name, slug: p.slug })),
    topics: [...topicCounts.values()]
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
      .slice(0, 60)
      .map((t) => ({ label: t.label, slug: t.slug })),
  };
}

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, SearchParamValue>>;
}) {
  const raw = await searchParams;
  const state = parseLibrarySearchParams(raw);

  const shelf = await getAllBooks();
  // Only surface books with a real cover — no placeholder tiles in the library.
  const catalog = shelf.filter((b) => Boolean(b.coverUrl));

  // One filtering pass (AND between groups, OR within a group), one facet pass.
  const results = sortBooks(filterBooks(catalog, state), state.sort);
  const facets = buildLibraryFacets(catalog, state);
  const suggestions = buildSuggestions(catalog);

  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const currentPage = Math.min(state.page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageEnd = Math.min(pageStart + PAGE_SIZE, results.length);
  const visibleBooks = results.slice(pageStart, pageEnd);

  const hasFilters = countActiveFilters(state) > 0;
  // Everything except `page`, for pagination links.
  const paginationParams = Object.fromEntries(
    new URLSearchParams(serializeLibrarySearchParams({ ...state, page: 1 }))
  );

  return (
    <>
      <main id="browse" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6">
        <header className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-heading text-xs uppercase tracking-widest text-accent">
            The Library
          </span>
          <h1 className="mt-4 font-display text-5xl uppercase tracking-tight text-white sm:text-6xl">
            DojoBooks Library
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-neutral-300">
            Curated chess books by level. Combine filters for author, publisher,
            training area, rating range, and more — the URL always carries your
            exact selection, ready to share.
          </p>
        </header>

        {/* Toolbar: search + sort + view + (mobile) filters button */}
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface p-4">
          <LibrarySearch suggestions={suggestions} />
          <div className="flex flex-wrap items-center gap-3">
            <FilterDrawer facets={facets} resultCount={results.length} />
            <SortSelect />
            <LibraryViewSwitcher />
          </div>
        </div>

        <div className="mt-6 gap-8 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
          {/* Desktop facet sidebar (the drawer covers < lg) */}
          <aside className="hidden lg:block" aria-label="Filters">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl border border-line bg-surface px-4 py-2">
              <LibraryFilters facets={facets} />
            </div>
          </aside>

          <section aria-label="Results">
            <div className="space-y-3">
              <ActiveFilterChips facets={facets} />
              <ResultsHeader
                total={results.length}
                pageStart={pageStart}
                pageEnd={pageEnd}
                state={state}
                hasFilters={hasFilters}
              />
            </div>

            {results.length > 0 ? (
              <>
                <BookResults books={visibleBooks} state={state} />
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  basePath="/library"
                  label="Library pages"
                  params={paginationParams}
                />
              </>
            ) : (
              <EmptyState state={state} />
            )}
          </section>
        </div>

        <div className="mt-10">
          <SuggestBookCTA />
        </div>
      </main>
      <CommunityCTA />
    </>
  );
}
