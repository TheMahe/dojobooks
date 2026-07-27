// /library faceted filtering, sorting, and facet-count computation.
// Server-side only (operates on BookWithStats from lib/books.ts).
//
// FILTER SEMANTICS (documented per spec):
//   • Different filter groups combine with AND — a book must match the search
//     text AND the author group AND the category group AND … to appear.
//   • Values inside one multi-select group combine with OR — Category =
//     Tactics + Calculation shows books in either category.
//   • The free-text search is one more AND-ed group and works together with
//     every active filter.
//
// FACET COUNTS (documented per spec §6): the count next to option X of group G
// is the number of books that match every OTHER active group (search included)
// AND option X — i.e. "how many results would I get if I picked X". This is
// the standard faceted-search behavior, and at ~100 books it is computed in
// one pass per group with no caching needed.

import { strengthOrder } from "./constants";
import { bookSearchText, parseList, type BookWithStats } from "./books";
import { matchesText } from "./search";
import { getGuidance } from "./bookGuidance";
import { splitAuthors } from "./authors";
import { publisherName, UNKNOWN_PUBLISHER } from "./publishers";
import {
  CATEGORY_SLUGS,
  DIFFICULTY_SLUG_TO_NAME,
  facetSlug,
  RATING_RANGE_SLUGS,
  type LibraryFilterState,
  type LibrarySortValue,
} from "./libraryParams";

// ── Derived per-book facet values ────────────────────────────────────────────

export function bookTypesOf(book: BookWithStats): string[] {
  return getGuidance(book).bookTypes;
}

// The /library search text: the global search fields (title, author,
// publisher, category, topics, rating range, difficulty, program tags, video
// title) plus book type, publication year, and format.
export function librarySearchText(book: BookWithStats): string {
  return [
    bookSearchText(book),
    ...bookTypesOf(book),
    book.year ? String(book.year) : "",
    book.format ?? "",
  ].join(" | ");
}

// ── Group predicates ─────────────────────────────────────────────────────────
// Each entry answers "does this book satisfy this filter group?" (an inactive
// group always passes). Keeping them in one table lets the facet-count pass
// reuse the same logic with one group excluded.

type GroupKey =
  | "q"
  | "authors"
  | "publishers"
  | "topics"
  | "categories"
  | "ratings"
  | "difficulties"
  | "bookTypes"
  | "formats"
  | "dojoReview"
  | "programBook"
  | "amazon"
  | "year";

function groupPredicates(
  state: LibraryFilterState
): Record<GroupKey, (book: BookWithStats) => boolean> {
  const q = state.q.trim();
  const authors = new Set(state.authors);
  const publishers = new Set(state.publishers);
  const topics = new Set(state.topics);
  const categories = new Set(state.categories);
  const ratings = new Set(state.ratings);
  const difficultyNames = state.difficulties
    .map((slug) => DIFFICULTY_SLUG_TO_NAME[slug])
    .filter(Boolean)
    .map((name) => name.toLowerCase());
  const bookTypes = new Set(state.bookTypes);
  const formats = new Set(state.formats);

  return {
    q: q ? (b) => matchesText(q, librarySearchText(b)) : () => true,
    authors: authors.size
      ? (b) => splitAuthors(b.author).some((name) => authors.has(facetSlug(name)))
      : () => true,
    publishers: publishers.size
      ? (b) => publishers.has(facetSlug(publisherName(b)))
      : () => true,
    topics: topics.size
      ? (b) =>
          b.topics
            .split(",")
            .some((topic) => topics.has(facetSlug(topic.trim())))
      : () => true,
    categories: categories.size
      ? (b) => categories.has(CATEGORY_SLUGS[b.category] ?? facetSlug(b.category))
      : () => true,
    ratings: ratings.size
      ? (b) =>
          ratings.has(RATING_RANGE_SLUGS[b.strengthRange] ?? facetSlug(b.strengthRange))
      : () => true,
    // Difficulty values can be compound ("Beginner to Intermediate"), so a
    // selected bucket matches as a substring — same rule the old filter used.
    difficulties: difficultyNames.length
      ? (b) => {
          const d = b.difficulty.toLowerCase();
          return difficultyNames.some((name) => d.includes(name));
        }
      : () => true,
    bookTypes: bookTypes.size
      ? (b) => bookTypesOf(b).some((t) => bookTypes.has(facetSlug(t)))
      : () => true,
    formats: formats.size
      ? (b) => (b.format ? formats.has(facetSlug(b.format)) : false)
      : () => true,
    dojoReview:
      state.dojoReview === undefined
        ? () => true
        : (b) => Boolean(b.dojoVideoUrl) === state.dojoReview,
    programBook:
      state.programBook === undefined
        ? () => true
        : (b) => b.isProgramBook === state.programBook,
    amazon:
      state.amazon === undefined
        ? () => true
        : (b) => Boolean(b.affiliateUrl) === state.amazon,
    // Books without a publication year can't match an active year filter —
    // missing metadata is never treated as a match (see docs/metadata-needed.md).
    year:
      state.yearMin === undefined && state.yearMax === undefined
        ? () => true
        : (b) =>
            b.year != null &&
            (state.yearMin === undefined || b.year >= state.yearMin) &&
            (state.yearMax === undefined || b.year <= state.yearMax),
  };
}

// ── Filtering + sorting ──────────────────────────────────────────────────────

export function filterBooks(
  books: BookWithStats[],
  state: LibraryFilterState
): BookWithStats[] {
  const predicates = Object.values(groupPredicates(state));
  return books.filter((book) => predicates.every((p) => p(book)));
}

export function sortBooks(
  books: BookWithStats[],
  sort: LibrarySortValue
): BookWithStats[] {
  const sorted = [...books];
  sorted.sort((a, b) => {
    switch (sort) {
      case "reviews":
        return b.reviewCount - a.reviewCount || b.avgRating - a.avgRating ||
          a.title.localeCompare(b.title);
      case "title":
        return a.title.localeCompare(b.title);
      case "author":
        return (
          splitAuthors(a.author)[0].localeCompare(splitAuthors(b.author)[0]) ||
          a.title.localeCompare(b.title)
        );
      // Books without a year sort after dated books in both year sorts.
      case "year-new":
        return (b.year ?? -Infinity) - (a.year ?? -Infinity) ||
          a.title.localeCompare(b.title);
      case "year-old":
        return (a.year ?? Infinity) - (b.year ?? Infinity) ||
          a.title.localeCompare(b.title);
      // "Recently Added" = catalog insertion order (the whole catalog is
      // seeded together, so row id is the only stable added-order signal).
      case "recent":
        return b.id - a.id;
      case "range-asc":
        return (
          strengthOrder(a.strengthRange) - strengthOrder(b.strengthRange) ||
          a.title.localeCompare(b.title)
        );
      case "range-desc":
        return (
          strengthOrder(b.strengthRange) - strengthOrder(a.strengthRange) ||
          a.title.localeCompare(b.title)
        );
      case "rating":
      default:
        return b.avgRating - a.avgRating || b.reviewCount - a.reviewCount ||
          a.title.localeCompare(b.title);
    }
  });
  return sorted;
}

// ── Facets ───────────────────────────────────────────────────────────────────

export type FacetOption = {
  /** Stable URL slug. */
  value: string;
  /** Display label. */
  label: string;
  /** Books matching all OTHER active groups + this option. */
  count: number;
};

export type LibraryFacets = {
  authors: FacetOption[];
  publishers: FacetOption[];
  topics: FacetOption[];
  categories: FacetOption[];
  ratings: FacetOption[];
  difficulties: FacetOption[];
  bookTypes: FacetOption[];
  formats: FacetOption[];
  /** Counts for the Yes side of each toggle (against all other groups). */
  dojoReviewCount: number;
  programBookCount: number;
  amazonCount: number;
  /** Min/max publication year present in the catalog; null when no metadata. */
  yearBounds: { min: number; max: number } | null;
  /** How many books carry a publication year at all. */
  yearKnownCount: number;
};

/** Books matching every group except `exclude`. */
function matchExcept(
  books: BookWithStats[],
  predicates: Record<GroupKey, (b: BookWithStats) => boolean>,
  exclude: GroupKey
): BookWithStats[] {
  const active = (Object.entries(predicates) as [GroupKey, (b: BookWithStats) => boolean][])
    .filter(([key]) => key !== exclude)
    .map(([, p]) => p);
  return books.filter((b) => active.every((p) => p(b)));
}

function tally(
  books: BookWithStats[],
  valuesOf: (b: BookWithStats) => { value: string; label: string }[]
): Map<string, FacetOption> {
  const map = new Map<string, FacetOption>();
  for (const book of books) {
    for (const { value, label } of valuesOf(book)) {
      const entry = map.get(value) ?? { value, label, count: 0 };
      entry.count += 1;
      map.set(value, entry);
    }
  }
  return map;
}

export function buildLibraryFacets(
  books: BookWithStats[],
  state: LibraryFilterState
): LibraryFacets {
  const predicates = groupPredicates(state);

  const authorPool = matchExcept(books, predicates, "authors");
  const publisherPool = matchExcept(books, predicates, "publishers");
  const topicPool = matchExcept(books, predicates, "topics");
  const categoryPool = matchExcept(books, predicates, "categories");
  const ratingPool = matchExcept(books, predicates, "ratings");
  const difficultyPool = matchExcept(books, predicates, "difficulties");
  const bookTypePool = matchExcept(books, predicates, "bookTypes");
  const formatPool = matchExcept(books, predicates, "formats");
  const dojoPool = matchExcept(books, predicates, "dojoReview");
  const programPool = matchExcept(books, predicates, "programBook");
  const amazonPool = matchExcept(books, predicates, "amazon");

  const authors = [
    ...tally(authorPool, (b) =>
      splitAuthors(b.author).map((name) => ({ value: facetSlug(name), label: name }))
    ).values(),
  ].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  // Publishers A-Z with the not-verified bucket pinned last (never at the top).
  const publishers = [
    ...tally(publisherPool, (b) => {
      const name = publisherName(b);
      return [
        {
          value: facetSlug(name),
          label: name === UNKNOWN_PUBLISHER ? "Not verified yet" : name,
        },
      ];
    }).values(),
  ].sort((a, b) => {
    if (a.value === facetSlug(UNKNOWN_PUBLISHER)) return 1;
    if (b.value === facetSlug(UNKNOWN_PUBLISHER)) return -1;
    return a.label.localeCompare(b.label);
  });

  const topics = [
    ...tally(topicPool, (b) =>
      b.topics
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .map((t) => ({ value: facetSlug(t), label: t }))
    ).values(),
  ].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  const categoryCounts = tally(categoryPool, (b) => [
    { value: CATEGORY_SLUGS[b.category] ?? facetSlug(b.category), label: b.category },
  ]);
  const categories = Object.entries(CATEGORY_SLUGS).map(([label, value]) => ({
    value,
    label,
    count: categoryCounts.get(value)?.count ?? 0,
  }));

  const ratingCounts = tally(ratingPool, (b) => [
    {
      value: RATING_RANGE_SLUGS[b.strengthRange] ?? facetSlug(b.strengthRange),
      label: b.strengthRange,
    },
  ]);
  const ratings = Object.entries(RATING_RANGE_SLUGS).map(([label, value]) => ({
    value,
    label,
    count: ratingCounts.get(value)?.count ?? 0,
  }));

  // Difficulty buckets count via substring (compound values count in every
  // bucket they span).
  const difficulties = Object.entries(DIFFICULTY_SLUG_TO_NAME).map(
    ([value, label]) => ({
      value,
      label,
      count: difficultyPool.filter((b) =>
        b.difficulty.toLowerCase().includes(label.toLowerCase())
      ).length,
    })
  );

  const bookTypes = [
    ...tally(bookTypePool, (b) =>
      bookTypesOf(b).map((t) => ({ value: facetSlug(t), label: t }))
    ).values(),
  ].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  const formats = [
    ...tally(formatPool, (b) =>
      b.format ? [{ value: facetSlug(b.format), label: b.format }] : []
    ).values(),
  ].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  const dated = books.filter((b) => b.year != null);
  const yearBounds = dated.length
    ? {
        min: Math.min(...dated.map((b) => b.year!)),
        max: Math.max(...dated.map((b) => b.year!)),
      }
    : null;

  return {
    authors,
    publishers,
    topics,
    categories,
    ratings,
    difficulties,
    bookTypes,
    formats,
    dojoReviewCount: dojoPool.filter((b) => Boolean(b.dojoVideoUrl)).length,
    programBookCount: programPool.filter((b) => b.isProgramBook).length,
    amazonCount: amazonPool.filter((b) => Boolean(b.affiliateUrl)).length,
    yearBounds,
    yearKnownCount: dated.length,
  };
}

// Re-export for the page (parseList is used to render program tags in table view).
export { parseList };
