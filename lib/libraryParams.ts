// /library faceted-search state ↔ URL query-string mapping.
//
// CLIENT-SAFE: no prisma imports. The server page and the client filter
// controls both use parseLibrarySearchParams / serializeLibrarySearchParams so
// a copied URL always restores the exact same state.
//
// URL format (empty/default params are omitted, multi-values are
// comma-separated stable slugs):
//   /library?q=calculation&author=jacob-aagaard&publisher=quality-chess
//     &category=calculation&rating=1800-2000&difficulty=advanced
//     &bookType=exercise-book&dojoReview=true&programBook=true&amazon=true
//     &yearMin=2015&yearMax=2026&format=physical&sort=title&view=grid&page=2

import { CATEGORIES, DIFFICULTIES } from "./constants";

export type SearchParamValue = string | string[] | undefined;

// Same slug rules as lib/books.ts slugify (duplicated because books.ts pulls
// in prisma and must stay server-only).
export function facetSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

// ── Rating ranges: stable slugs (slugify would map "2000+" to a bare "2000") ──
export const RATING_RANGE_SLUGS: Record<string, string> = {
  "Under 1000": "under-1000",
  "1000-1200": "1000-1200",
  "1200-1500": "1200-1500",
  "1500-1800": "1500-1800",
  "1800-2000": "1800-2000",
  "2000+": "2000-plus",
};
export const RATING_SLUG_TO_RANGE: Record<string, string> = Object.fromEntries(
  Object.entries(RATING_RANGE_SLUGS).map(([label, slug]) => [slug, label])
);

export const CATEGORY_SLUGS: Record<string, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c, facetSlug(c)])
);
export const CATEGORY_SLUG_TO_NAME: Record<string, string> = Object.fromEntries(
  CATEGORIES.map((c) => [facetSlug(c), c])
);

export const DIFFICULTY_SLUG_TO_NAME: Record<string, string> = Object.fromEntries(
  DIFFICULTIES.map((d) => [facetSlug(d), d])
);

// ── Sorting ──────────────────────────────────────────────────────────────────
export const LIBRARY_SORT_OPTIONS = [
  { value: "rating", label: "Highest Rated" },
  { value: "reviews", label: "Most Reviewed" },
  { value: "title", label: "Title A-Z" },
  { value: "author", label: "Author A-Z" },
  { value: "year-new", label: "Newest Publication" },
  { value: "year-old", label: "Oldest Publication" },
  { value: "recent", label: "Recently Added" },
  { value: "range-asc", label: "Rating Range: Low to High" },
  { value: "range-desc", label: "Rating Range: High to Low" },
] as const;

export type LibrarySortValue = (typeof LIBRARY_SORT_OPTIONS)[number]["value"];
export const DEFAULT_LIBRARY_SORT: LibrarySortValue = "rating";

export function librarySortLabel(sort: LibrarySortValue): string {
  return (
    LIBRARY_SORT_OPTIONS.find((o) => o.value === sort)?.label ??
    LIBRARY_SORT_OPTIONS[0].label
  );
}

// ── View modes ───────────────────────────────────────────────────────────────
export const LIBRARY_VIEW_MODES = [
  { value: "grid", label: "Grid" },
  { value: "list", label: "List" },
  { value: "table", label: "Table" },
] as const;

export type LibraryViewMode = (typeof LIBRARY_VIEW_MODES)[number]["value"];
export const DEFAULT_LIBRARY_VIEW: LibraryViewMode = "grid";

// ── Filter state ─────────────────────────────────────────────────────────────
export interface LibraryFilterState {
  q: string;
  /** Author slugs (facetSlug of each individual author name). */
  authors: string[];
  /** Publisher slugs ("unknown" = publisher not verified yet). */
  publishers: string[];
  /** Topic slugs. */
  topics: string[];
  /** Category slugs (subset of CATEGORY_SLUG_TO_NAME keys). */
  categories: string[];
  /** Rating-range slugs (subset of RATING_SLUG_TO_RANGE keys). */
  ratings: string[];
  /** Difficulty slugs — matched as substrings ("Beginner to Intermediate"). */
  difficulties: string[];
  /** Derived book-type slugs (from lib/bookGuidance bookTypes). */
  bookTypes: string[];
  /** Format slugs (from the Book.format column values present in the data). */
  formats: string[];
  /** undefined = All, true = has ChessDojo review, false = none. */
  dojoReview?: boolean;
  /** undefined = All, true = program books only, false = non-program. */
  programBook?: boolean;
  /** undefined = All, true = has Amazon link, false = none. */
  amazon?: boolean;
  yearMin?: number;
  yearMax?: number;
  sort: LibrarySortValue;
  view: LibraryViewMode;
  page: number;
}

export function emptyLibraryFilterState(): LibraryFilterState {
  return {
    q: "",
    authors: [],
    publishers: [],
    topics: [],
    categories: [],
    ratings: [],
    difficulties: [],
    bookTypes: [],
    formats: [],
    sort: DEFAULT_LIBRARY_SORT,
    view: DEFAULT_LIBRARY_VIEW,
    page: 1,
  };
}

/** Number of active filter values (used for the "Filters (n)" badge). */
export function countActiveFilters(state: LibraryFilterState): number {
  return (
    (state.q.trim() ? 1 : 0) +
    state.authors.length +
    state.publishers.length +
    state.topics.length +
    state.categories.length +
    state.ratings.length +
    state.difficulties.length +
    state.bookTypes.length +
    state.formats.length +
    (state.dojoReview !== undefined ? 1 : 0) +
    (state.programBook !== undefined ? 1 : 0) +
    (state.amazon !== undefined ? 1 : 0) +
    (state.yearMin !== undefined || state.yearMax !== undefined ? 1 : 0)
  );
}

// ── Parsing ──────────────────────────────────────────────────────────────────
function first(value: SearchParamValue): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function list(value: SearchParamValue, allowed?: Set<string>): string[] {
  const raw = first(value);
  if (!raw) return [];
  const items = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const filtered = allowed ? items.filter((s) => allowed.has(s)) : items;
  return [...new Set(filtered)];
}

function bool(value: SearchParamValue): boolean | undefined {
  const raw = first(value);
  if (raw === "true" || raw === "1") return true;
  if (raw === "false" || raw === "0") return false;
  return undefined;
}

function year(value: SearchParamValue): number | undefined {
  const raw = first(value);
  if (!raw) return undefined;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n >= 1000 && n <= 9999 ? n : undefined;
}

const CATEGORY_ALLOWED = new Set(Object.keys(CATEGORY_SLUG_TO_NAME));
const RATING_ALLOWED = new Set(Object.keys(RATING_SLUG_TO_RANGE));
const DIFFICULTY_ALLOWED = new Set(Object.keys(DIFFICULTY_SLUG_TO_NAME));

/**
 * Parse raw Next.js searchParams into a complete filter state. Unknown values
 * are dropped, duplicates removed, and legacy /library params from the old
 * filter bar (category=Opening, strength=1500-1800, publisher=Quality Chess,
 * video=1, program=1, sort=beginner) are still understood so old shared URLs
 * keep working.
 */
export function parseLibrarySearchParams(
  raw: Record<string, SearchParamValue>
): LibraryFilterState {
  const state = emptyLibraryFilterState();

  state.q = (first(raw.q) ?? "").slice(0, 200);

  state.authors = list(raw.author);
  state.publishers = list(raw.publisher).map((p) =>
    // Legacy URLs carried the display name ("Quality Chess"); slugs pass through.
    facetSlug(p)
  );
  state.topics = list(raw.topic);
  state.formats = list(raw.format);
  state.bookTypes = list(raw.bookType);

  // Category / rating / difficulty accept slugs; legacy display names are
  // mapped through facetSlug first ("Game Collection" -> game-collection).
  state.categories = list(raw.category)
    .map((c) => (CATEGORY_ALLOWED.has(c) ? c : facetSlug(c)))
    .filter((c) => CATEGORY_ALLOWED.has(c));
  const ratingRaw = [...list(raw.rating), ...list(raw.strength)];
  state.ratings = [
    ...new Set(
      ratingRaw
        .map((r) => (RATING_ALLOWED.has(r) ? r : RATING_RANGE_SLUGS[r] ?? facetSlug(r)))
        .map((r) => (r === "2000" ? "2000-plus" : r))
        .filter((r) => RATING_ALLOWED.has(r))
    ),
  ];
  state.difficulties = list(raw.difficulty)
    .map((d) => (DIFFICULTY_ALLOWED.has(d) ? d : facetSlug(d)))
    .filter((d) => DIFFICULTY_ALLOWED.has(d));

  state.dojoReview = bool(raw.dojoReview) ?? (first(raw.video) === "1" ? true : undefined);
  state.programBook =
    bool(raw.programBook) ?? (first(raw.program) === "1" ? true : undefined);
  state.amazon = bool(raw.amazon);

  state.yearMin = year(raw.yearMin);
  state.yearMax = year(raw.yearMax);
  if (
    state.yearMin !== undefined &&
    state.yearMax !== undefined &&
    state.yearMin > state.yearMax
  ) {
    [state.yearMin, state.yearMax] = [state.yearMax, state.yearMin];
  }

  const sortRaw = first(raw.sort);
  // Legacy "beginner" sort = weakest rating range first.
  const sort = sortRaw === "beginner" ? "range-asc" : sortRaw;
  state.sort = LIBRARY_SORT_OPTIONS.some((o) => o.value === sort)
    ? (sort as LibrarySortValue)
    : DEFAULT_LIBRARY_SORT;

  const view = first(raw.view);
  state.view = LIBRARY_VIEW_MODES.some((v) => v.value === view)
    ? (view as LibraryViewMode)
    : DEFAULT_LIBRARY_VIEW;

  const page = Number.parseInt(first(raw.page) ?? "1", 10);
  state.page = Number.isFinite(page) && page > 1 ? page : 1;

  return state;
}

// ── Serializing ──────────────────────────────────────────────────────────────
/**
 * Serialize state back to a query string. Empty and default values are
 * omitted so URLs stay clean; key order is stable so equal states produce
 * byte-identical URLs.
 */
export function serializeLibrarySearchParams(
  state: LibraryFilterState
): string {
  const params = new URLSearchParams();
  const q = state.q.trim();
  if (q) params.set("q", q);
  if (state.authors.length) params.set("author", state.authors.join(","));
  if (state.publishers.length) params.set("publisher", state.publishers.join(","));
  if (state.topics.length) params.set("topic", state.topics.join(","));
  if (state.categories.length) params.set("category", state.categories.join(","));
  if (state.ratings.length) params.set("rating", state.ratings.join(","));
  if (state.difficulties.length)
    params.set("difficulty", state.difficulties.join(","));
  if (state.bookTypes.length) params.set("bookType", state.bookTypes.join(","));
  if (state.formats.length) params.set("format", state.formats.join(","));
  if (state.dojoReview !== undefined)
    params.set("dojoReview", String(state.dojoReview));
  if (state.programBook !== undefined)
    params.set("programBook", String(state.programBook));
  if (state.amazon !== undefined) params.set("amazon", String(state.amazon));
  if (state.yearMin !== undefined) params.set("yearMin", String(state.yearMin));
  if (state.yearMax !== undefined) params.set("yearMax", String(state.yearMax));
  if (state.sort !== DEFAULT_LIBRARY_SORT) params.set("sort", state.sort);
  if (state.view !== DEFAULT_LIBRARY_VIEW) params.set("view", state.view);
  if (state.page > 1) params.set("page", String(state.page));
  return params.toString();
}

export function libraryHref(state: LibraryFilterState): string {
  const qs = serializeLibrarySearchParams(state);
  return `/library${qs ? `?${qs}` : ""}`;
}
